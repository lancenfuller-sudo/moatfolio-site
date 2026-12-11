#!/usr/bin/env python3
"""Moatfolio Squire feeds: fetches free, keyless public sources and writes JSON for the static site.
Headlines only (title, source, time, link). No article text is stored.
Output: <out>/news.json, filings.json, fx.json, rates.json  (default out = beta/data)
Sources: Google News RSS (per ticker, Bing News RSS fallback), CNBC + MarketWatch RSS (market news),
SEC EDGAR submissions API (filings), Frankfurter/ECB (FX), US Treasury daily par yield curve XML (FRED DGS* fallback),
New York Fed markets API (EFFR, SOFR).
Stdlib only. Each source fails independently; a failed source keeps the previous JSON value."""
import json, os, sys, re, time, datetime as dt, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'beta', 'data')
os.makedirs(OUT, exist_ok=True)
UA = 'Mozilla/5.0 (compatible; MoatfolioSquire/1.0; +https://moatfolio.ai; lfuller@quantumridgecapital.com)'
SEC_UA = 'Quantum Ridge Capital LLC lfuller@quantumridgecapital.com'
NOW = dt.datetime.now(dt.timezone.utc)
TICKERS = {  # ticker: (company name for news search, SEC CIK)
 'LMT': ('Lockheed Martin', 936468), 'BRK.B': ('Berkshire Hathaway', 1067983), 'ADBE': ('Adobe', 796343), 'JNJ': ('Johnson & Johnson', 200406),
 'NOC': ('Northrop Grumman', 1133421), 'GD': ('General Dynamics', 40533), 'RTX': ('RTX Corporation', 101829), 'MSFT': ('Microsoft', 789019),
 'CRM': ('Salesforce', 1108524), 'INTU': ('Intuit', 896878), 'ABT': ('Abbott Laboratories', 1800), 'MRK': ('Merck', 310158),
 'PFE': ('Pfizer', 78003), 'CB': ('Chubb', 896159), 'MKL': ('Markel', 1096343)}
MARKET_FEEDS = [('CNBC', 'https://www.cnbc.com/id/100003114/device/rss/rss.html'), ('CNBC', 'https://www.cnbc.com/id/20910258/device/rss/rss.html'),
 ('MarketWatch', 'https://feeds.content.dowjones.io/public/rss/mw_topstories'), ('MarketWatch', 'https://feeds.content.dowjones.io/public/rss/mw_marketpulse')]
FX = ['EUR', 'GBP', 'JPY', 'MXN', 'BRL', 'CAD', 'CNY']

def get(url, ua=UA, timeout=20):
    req = urllib.request.Request(url, headers={'User-Agent': ua, 'Accept': '*/*'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

def load(name):
    try:
        with open(os.path.join(OUT, name)) as f: return json.load(f)
    except Exception: return {}

def save(name, obj):
    p = os.path.join(OUT, name)
    with open(p + '.tmp', 'w') as f: json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(p + '.tmp', p)

def iso(s):
    try:
        d = parsedate_to_datetime(s)
        if d.tzinfo is None: d = d.replace(tzinfo=dt.timezone.utc)
        return d.astimezone(dt.timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')
    except Exception: return None

def clean(t): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', t or '')).strip()

def rss(url, default_src, limit=10, strip_src=False):
    root = ET.fromstring(get(url)); out = []
    for it in root.iter('item'):
        title = clean(it.findtext('title')); link = (it.findtext('link') or '').strip(); src = default_src
        se = it.find('source')
        if se is not None and (se.text or '').strip(): src = se.text.strip()
        if strip_src and src and title.endswith(' - ' + src): title = title[: -len(src) - 3]
        if not title or not link.startswith('http'): continue
        out.append({'t': title[:220], 's': src[:60], 'u': link, 'd': iso(it.findtext('pubDate') or '')})
        if len(out) >= limit: break
    return out

status = {}
# ---- per-ticker + market news ----
prev = load('news.json'); tick = dict(prev.get('tickers', {}))
for tk, (name, _) in TICKERS.items():
    q = urllib.parse.quote(f'"{name}" stock')
    try:
        items = rss(f'https://news.google.com/rss/search?q={q}&hl=en-US&gl=US&ceid=US:en', 'Google News', 10, strip_src=True); src = 'Google News RSS'
        if not items: raise ValueError('empty')
    except Exception as e:
        try: items = rss(f'https://www.bing.com/news/search?q={q}&format=rss', 'Bing News', 10); src = 'Bing News RSS'
        except Exception as e2: items = None; status[f'news:{tk}'] = f'fail {e2}'
    if items:
        items.sort(key=lambda x: x['d'] or '', reverse=True); tick[tk] = {'items': items, 'via': src, 'as_of': NOW.isoformat(timespec='seconds').replace('+00:00', 'Z')}
    time.sleep(0.4)
mk = []; ok = 0
for src, url in MARKET_FEEDS:
    try: mk += rss(url, src, 15); ok += 1
    except Exception as e: status[f'market:{url}'] = f'fail {e}'
seen = set(); market = []
for x in sorted(mk, key=lambda x: x['d'] or '', reverse=True):
    k = x['t'].lower()[:80]
    if k in seen: continue
    seen.add(k); market.append(x)
market = market[:30] if ok else prev.get('market', {}).get('items', [])
save('news.json', {'as_of': NOW.isoformat(timespec='seconds').replace('+00:00', 'Z'), 'note': 'Third-party headlines only (title, source, time, link). Not QRC opinion or advice.',
                   'market': {'items': market, 'via': 'CNBC RSS, MarketWatch RSS'}, 'tickers': tick, 'status': status})

# ---- SEC filings ----
prev = load('filings.json'); fil = dict(prev.get('tickers', {})); fst = {}
for tk, (_, cik) in TICKERS.items():
    try:
        j = json.loads(get(f'https://data.sec.gov/submissions/CIK{cik:010d}.json', SEC_UA)); r = j['filings']['recent']; items = []
        desc = r.get('primaryDocDescription') or [''] * len(r['form']); minor = {'3', '4', '5', '144', '3/A', '4/A', '5/A'}; n4 = 0
        for i in range(min(len(r['form']), 120)):
            if r['form'][i] in minor:
                n4 += 1; continue
            acc = r['accessionNumber'][i].replace('-', ''); doc = r['primaryDocument'][i]
            items.append({'f': r['form'][i], 'd': r['filingDate'][i], 'u': f'https://www.sec.gov/Archives/edgar/data/{cik}/{acc}/{doc}' if doc else f'https://www.sec.gov/Archives/edgar/data/{cik}/{acc}/', 'x': (desc[i] or '')[:80]})
            if len(items) >= 10: break
        fil[tk] = {'items': items, 'cik': cik, 'insider_forms_recent': n4}
    except Exception as e: fst[tk] = f'fail {e}'
    time.sleep(0.25)
save('filings.json', {'as_of': NOW.isoformat(timespec='seconds').replace('+00:00', 'Z'), 'via': 'SEC EDGAR submissions API', 'tickers': fil, 'status': fst})

# ---- FX ----
prev = load('fx.json')
try:
    lat = json.loads(get('https://api.frankfurter.dev/v1/latest?base=USD&symbols=' + ','.join(FX)))
    start = (NOW - dt.timedelta(days=45)).date().isoformat()
    ts = json.loads(get(f'https://api.frankfurter.dev/v1/{start}..?base=USD&symbols=' + ','.join(FX)))
    hist = {c: [[d, v[c]] for d, v in sorted(ts['rates'].items()) if c in v] for c in FX}
    save('fx.json', {'as_of': NOW.isoformat(timespec='seconds').replace('+00:00', 'Z'), 'date': lat['date'], 'base': 'USD', 'rates': lat['rates'], 'hist': hist, 'via': 'Frankfurter (European Central Bank reference rates)'})
except Exception as e:
    prev['status'] = f'fail {e}'; save('fx.json', prev) if prev else None

# ---- Rates ----
prev = load('rates.json'); rates = dict(prev) if prev else {}
TEN = ['1MONTH', '2MONTH', '3MONTH', '4MONTH', '6MONTH', '1YEAR', '2YEAR', '3YEAR', '5YEAR', '7YEAR', '10YEAR', '20YEAR', '30YEAR']
LBL = ['1M', '2M', '3M', '4M', '6M', '1Y', '2Y', '3Y', '5Y', '7Y', '10Y', '20Y', '30Y']
def treasury():
    rows = []
    for m in [NOW.strftime('%Y%m'), (NOW.replace(day=1) - dt.timedelta(days=1)).strftime('%Y%m')]:
        x = get(f'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value_month={m}')
        root = ET.fromstring(x); ns = {'m': 'http://schemas.microsoft.com/ado/2007/08/dataservices/metadata', 'd': 'http://schemas.microsoft.com/ado/2007/08/dataservices'}
        for p in root.iter('{%s}properties' % ns['m']):
            d = (p.findtext('d:NEW_DATE', '', ns) or '')[:10]; pts = []
            for k, l in zip(TEN, LBL):
                v = p.findtext('d:BC_' + k, '', ns)
                if v not in (None, ''): pts.append([l, float(v)])
            if d and pts: rows.append((d, pts))
        if len(rows) >= 2: break
    rows.sort(); return rows, 'U.S. Treasury daily par yield curve'
def fred():
    ids = [('DGS1MO', '1M'), ('DGS3MO', '3M'), ('DGS6MO', '6M'), ('DGS1', '1Y'), ('DGS2', '2Y'), ('DGS3', '3Y'), ('DGS5', '5Y'), ('DGS7', '7Y'), ('DGS10', '10Y'), ('DGS20', '20Y'), ('DGS30', '30Y')]
    start = (NOW - dt.timedelta(days=20)).date().isoformat()
    txt = get('https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + ','.join(i for i, _ in ids) + '&cosd=' + start).decode()
    lines = [l.split(',') for l in txt.strip().splitlines()[1:]]; rows = []
    for l in lines:
        if l[0] < start: continue
        pts = [[lab, float(v)] for (_, lab), v in zip(ids, l[1:]) if v not in ('', '.')]
        if len(pts) >= 8: rows.append((l[0], pts))
    return rows, 'U.S. Treasury constant-maturity yields via FRED (St. Louis Fed)'
for fn in (treasury, fred):
    try:
        rows, src = fn()
        if rows:
            rates['curve'] = {'date': rows[-1][0], 'pts': rows[-1][1], 'prev': {'date': rows[-2][0], 'pts': rows[-2][1]} if len(rows) > 1 else None, 'via': src}
            break
    except Exception as e: rates.setdefault('status', {})[fn.__name__] = f'fail {e}'
try:
    j = json.loads(get('https://markets.newyorkfed.org/api/rates/all/latest.json')); ref = {}
    for r in j.get('refRates', []):
        if r.get('type') in ('EFFR', 'SOFR', 'OBFR') and 'percentRate' in r:
            ref[r['type']] = {'rate': r['percentRate'], 'date': r['effectiveDate'], 'lo': r.get('targetRateFrom'), 'hi': r.get('targetRateTo')}
    if ref: rates['nyfed'] = {'rates': ref, 'via': 'Federal Reserve Bank of New York markets API'}
except Exception as e: rates.setdefault('status', {})['nyfed'] = f'fail {e}'
rates['as_of'] = NOW.isoformat(timespec='seconds').replace('+00:00', 'Z')
save('rates.json', rates)
print(json.dumps({'news_tickers': len(tick), 'market': len(market), 'filings': len(fil), 'fx': os.path.exists(os.path.join(OUT, 'fx.json')), 'curve': rates.get('curve', {}).get('via'), 'nyfed': list(rates.get('nyfed', {}).get('rates', {}).keys()), 'status': {**status, **fst, **rates.get('status', {})}}, indent=1))
