/* Moatfolio beta: Squire live feeds (headlines, SEC filings, FX, rates).
   Data: data/*.json written by scripts/fetch_feeds.py (free, keyless public sources), refreshed in the browser where the
   source allows it (Frankfurter/ECB FX, New York Fed rates, CNBC + MarketWatch RSS, SEC EDGAR). Headlines only: title,
   source, time, link. Third-party headlines are not QRC opinion or advice. Stock prices in Squire remain example data. */
(() => {
const W = window.W, {o, esc} = W;
const FXC = ['EUR', 'GBP', 'JPY', 'MXN', 'BRL', 'CAD', 'CNY'];
const D = {news: null, filings: null, fx: null, rates: null, live: {}, src: {}, fxSel: 'EUR'};
const EX = { // labeled example fallback if every source fails
 fx: {date: null, base: 'USD', rates: {EUR: 0.92, GBP: 0.77, JPY: 155, MXN: 19.5, BRL: 5.5, CAD: 1.40, CNY: 7.1}, hist: {}, via: 'example'},
 rates: {curve: {date: null, pts: [['1M', 4.3], ['3M', 4.3], ['6M', 4.4], ['1Y', 4.5], ['2Y', 4.6], ['5Y', 4.7], ['10Y', 4.9], ['30Y', 5.2]], via: 'example'}, nyfed: {rates: {EFFR: {rate: 4.0}, SOFR: {rate: 4.0}}, via: 'example'}}};
const getJSON = (u, ms = 9000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, {signal: c.signal, cache: 'no-cache'}).then(r => { clearTimeout(t); if (!r.ok) throw new Error(r.status); return r.json(); }); };
const getText = (u, ms = 9000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, {signal: c.signal}).then(r => { clearTimeout(t); if (!r.ok) throw new Error(r.status); return r.text(); }); };
const isoZ = d => d ? new Date(d).toISOString().replace(/\.\d+Z$/, 'Z') : null;
let timer = 0; const rerender = () => { clearTimeout(timer); timer = setTimeout(() => { try { W.renderSquireTerm && W.renderSquireTerm(); } catch (e) { console.error(e); } }, 60); };
/* ---- time ---- */
W.sqWhen = d => { if (!d) return ''; const t = new Date(d); if (isNaN(t)) return ''; try { return new Intl.DateTimeFormat(W.loc(), {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'}).format(t); } catch (e) { return t.toISOString(); } };
const ago = d => { const m = (Date.now() - new Date(d)) / 60000; if (!isFinite(m)) return ''; if (m < 1) return o('just now', 'ahora'); if (m < 60) return o(`${Math.round(m)}m ago`, `hace ${Math.round(m)} min`); if (m < 1440) return o(`${Math.round(m / 60)}h ago`, `hace ${Math.round(m / 60)} h`); return o(`${Math.round(m / 1440)}d ago`, `hace ${Math.round(m / 1440)} d`); };
const dayFmt = d => { if (!d) return ''; try { return new Intl.DateTimeFormat(W.loc(), {month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'}).format(new Date(d + 'T12:00:00Z')); } catch (e) { return d; } };
/* ---- loading ---- */
function load() {
 const files = ['news', 'filings', 'fx', 'rates'];
 return Promise.all(files.map(f => getJSON(`data/${f}.json?t=${Math.floor(Date.now() / 300000)}`).then(j => { D[f] = j; D.src[f] = 'json'; }).catch(() => { D.src[f] = 'fail'; }))).then(rerender).then(liveAll);
}
function liveAll() { liveFX(); liveNYFed(); liveMarket(); }
function liveFX() { getJSON('https://api.frankfurter.dev/v1/latest?base=USD&symbols=' + FXC.join(',')).then(j => { D.fx = Object.assign({}, D.fx || {hist: {}}, {date: j.date, rates: j.rates, base: 'USD', via: 'Frankfurter (European Central Bank reference rates)', live_at: isoZ(Date.now())}); D.live.fx = 1; rerender(); }).catch(() => {}); }
function liveNYFed() { getJSON('https://markets.newyorkfed.org/api/rates/all/latest.json').then(j => { const ref = {}; (j.refRates || []).forEach(r => { if (['EFFR', 'SOFR', 'OBFR'].includes(r.type) && r.percentRate != null) ref[r.type] = {rate: r.percentRate, date: r.effectiveDate, lo: r.targetRateFrom, hi: r.targetRateTo}; }); if (Object.keys(ref).length) { D.rates = Object.assign({}, D.rates || {}, {nyfed: {rates: ref, via: 'Federal Reserve Bank of New York markets API', live_at: isoZ(Date.now())}}); D.live.rates = 1; rerender(); } }).catch(() => {}); }
function parseRSS(txt, src) { const x = new DOMParser().parseFromString(txt, 'text/xml'); return [...x.querySelectorAll('item')].slice(0, 15).map(it => ({t: (it.querySelector('title') || {}).textContent || '', s: src, u: ((it.querySelector('link') || {}).textContent || '').trim(), d: isoZ(Date.parse((it.querySelector('pubDate') || {}).textContent || '')) })).filter(i => i.t && /^https?:/.test(i.u)); }
function liveMarket() { const F = [['CNBC', 'https://www.cnbc.com/id/100003114/device/rss/rss.html'], ['MarketWatch', 'https://feeds.content.dowjones.io/public/rss/mw_topstories']];
 Promise.allSettled(F.map(([s, u]) => getText(u).then(t => parseRSS(t, s)))).then(rs => { const got = rs.filter(r => r.status === 'fulfilled').flatMap(r => r.value); if (!got.length) return;
  const all = [...got, ...((D.news && D.news.market && D.news.market.items) || [])], seen = new Set(), out = [];
  all.sort((a, b) => (b.d || '').localeCompare(a.d || '')).forEach(i => { const k = i.t.toLowerCase().slice(0, 80); if (!seen.has(k)) { seen.add(k); out.push(i); } });
  D.news = Object.assign({tickers: {}}, D.news || {}); D.news.market = {items: out.slice(0, 30), via: 'CNBC RSS, MarketWatch RSS', live_at: isoZ(Date.now())}; D.live.market = 1; rerender(); }); }
const secTried = {};
W.sqLiveFilings = (tk, cik) => { return; /* SEC EDGAR blocks browser (CORS) requests; filings come from data/filings.json, refreshed by scripts/fetch_feeds.py */ if (secTried[tk] || !cik) return; secTried[tk] = 1;
 getJSON(`https://data.sec.gov/submissions/CIK${String(cik).padStart(10, '0')}.json`).then(j => { const r = j.filings.recent, minor = new Set(['3', '4', '5', '144', '3/A', '4/A', '5/A']), items = []; let n4 = 0;
  for (let i = 0; i < Math.min(r.form.length, 120) && items.length < 10; i++) { if (minor.has(r.form[i])) { n4++; continue; } const acc = r.accessionNumber[i].replace(/-/g, ''), doc = r.primaryDocument[i]; items.push({f: r.form[i], d: r.filingDate[i], u: `https://www.sec.gov/Archives/edgar/data/${cik}/${acc}/${doc || ''}`, x: ((r.primaryDocDescription || [])[i] || '').slice(0, 80)}); }
  D.filings = Object.assign({tickers: {}}, D.filings || {}); D.filings.tickers[tk] = {items, cik, insider_forms_recent: n4, live_at: isoZ(Date.now())}; rerender(); }).catch(() => {}); };
setInterval(() => { if (document.visibilityState === 'visible' && document.body.dataset.vw === 'research') liveAll(); }, 10 * 60 * 1000);
/* ---- accessors ---- */
const fx = () => (D.fx && D.fx.rates ? D.fx : EX.fx), rates = () => ({curve: (D.rates && D.rates.curve) || EX.rates.curve, nyfed: (D.rates && D.rates.nyfed) || EX.rates.nyfed, as_of: D.rates && D.rates.as_of});
const isEx = v => v && v.via === 'example';
const exTag = () => `<span class="sq-sim">${esc(o('EXAMPLE', 'EJEMPLO'))}</span>`;
const nf = (n, d) => (n == null || !isFinite(n)) ? '—' : Number(n).toLocaleString(W.loc(), {minimumFractionDigits: d, maximumFractionDigits: d});
const fxDec = c => c === 'JPY' ? 2 : 4;
function fxChg(c) { const h = (fx().hist || {})[c]; if (!h || h.length < 2) return null; const last = fx().rates[c], prev = h[h.length - 1][0] === fx().date ? h[h.length - 2][1] : h[h.length - 1][1]; return (last / prev - 1) * 100; }
function curvePt(l) { const p = rates().curve.pts.find(x => x[0] === l); return p ? p[1] : null; }
function curvePrev(l) { const pv = rates().curve.prev; if (!pv) return null; const p = pv.pts.find(x => x[0] === l); return p ? p[1] : null; }
const asOf = (label, iso, via) => `<p class="sq-asof">${esc(label)} ${esc(iso ? W.sqWhen(iso) : o('unavailable', 'no disponible'))}${via ? ' · ' + esc(via) : ''}</p>`;
const asOfDay = (label, d, via) => `<p class="sq-asof">${esc(label)} ${esc(d ? dayFmt(d) : o('unavailable', 'no disponible'))}${via ? ' · ' + esc(via) : ''}</p>`;
const third = () => `<p class="sq-third">${esc(o('Third-party headlines — not QRC opinion or advice.', 'Titulares de terceros — no son opinión ni asesoría de QRC.'))}</p>`;
/* ---- tape ---- */
W.sqTape = () => { const F = fx(), R = rates(), items = [];
 FXC.forEach(c => { const ch = fxChg(c); items.push(`<span class="tp"><b>USD/${c}</b> ${nf(F.rates[c], fxDec(c))}${ch == null ? '' : ` <em class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '▲' : '▼'}${nf(Math.abs(ch), 2)}%</em>`}</span>`); });
 ['2Y', '10Y', '30Y'].forEach(l => { const v = curvePt(l), pv = curvePrev(l); if (v == null) return; const bp = pv == null ? null : Math.round((v - pv) * 100); items.push(`<span class="tp"><b>UST ${l}</b> ${nf(v, 2)}%${bp == null ? '' : ` <em class="${bp >= 0 ? 'up' : 'dn'}">${bp >= 0 ? '+' : '−'}${Math.abs(bp)}bp</em>`}</span>`); });
 const N = R.nyfed.rates || {}; if (N.EFFR) items.push(`<span class="tp"><b>${esc(o('Fed funds (EFFR)', 'Fondos Fed (EFFR)'))}</b> ${nf(N.EFFR.rate, 2)}%${N.EFFR.lo != null ? ` <i>${esc(o('target', 'meta'))} ${nf(N.EFFR.lo, 2)}–${nf(N.EFFR.hi, 2)}</i>` : ''}</span>`); if (N.SOFR) items.push(`<span class="tp"><b>SOFR</b> ${nf(N.SOFR.rate, 2)}%</span>`);
 const ex = isEx(F) || isEx(R.curve) ? exTag() : `<span class="tp-live">${esc(o('LIVE FEEDS', 'EN VIVO'))}</span>`, row = items.join('<i class="sep">•</i>');
 return `<div class="sq-tape" aria-label="${esc(o('FX and rates ticker', 'Cinta de divisas y tasas'))}">${ex}<div class="tp-vp"><div class="tp-run">${row}<i class="sep">•</i>${row}<i class="sep">•</i></div></div></div>`; };
/* ---- news lists ---- */
const newsList = (items, n) => items && items.length ? `<ul class="sq-hl">${items.slice(0, n).map(i => `<li><a href="${esc(i.u)}" target="_blank" rel="noopener noreferrer"><span class="h">${esc(i.t)}</span><span class="m"><b>${esc(i.s || '')}</b>${i.d ? ` · <time datetime="${esc(i.d)}" title="${esc(W.sqWhen(i.d))}">${esc(ago(i.d))}</time>` : ''} <i>↗</i></span></a></li>`).join('')}</ul>` : `<p class="sq-muted">${esc(o('No headlines available right now. Try again shortly.', 'No hay titulares disponibles en este momento. Intenta de nuevo pronto.'))}</p>`;
W.sqTop = (mini) => { const m = D.news && D.news.market, its = m ? m.items : [];
 if (mini) return newsList(its, 6) + third();
 return `${newsList(its, 30)}${third()}${asOf(o('As of', 'Actualizado'), m && (m.live_at || D.news.as_of), m && m.via)}`; };
W.sqTkNews = (tk, name) => { const t = D.news && D.news.tickers && D.news.tickers[tk], mk = D.news && D.news.market ? D.news.market.items : [];
 const nm = name.replace(/\s*\(.*\)/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), reN = new RegExp('\\b' + nm + '\\b', 'i'), reT = tk.length >= 3 ? new RegExp('\\b' + tk.replace('.', '\\.') + '\\b') : null, extra = mk.filter(i => reN.test(i.t) || (reT && reT.test(i.t)));
 const its = [...extra, ...(t ? t.items : [])], seen = new Set(), out = []; its.sort((a, b) => (b.d || '').localeCompare(a.d || '')).forEach(i => { const k = i.t.toLowerCase().slice(0, 80); if (!seen.has(k)) { seen.add(k); out.push(i); } });
 return `${newsList(out, 12)}${third()}${asOf(o('As of', 'Actualizado'), t && t.as_of, t && t.via)}`; };
W.sqFilings = (tk, cik, mini) => { W.sqLiveFilings(tk, cik); const f = D.filings && D.filings.tickers && D.filings.tickers[tk]; if (!f || !f.items.length) return '';
 return `<ul class="sq-fil">${f.items.slice(0, mini ? 4 : 10).map(i => `<li><a href="${esc(i.u)}" target="_blank" rel="noopener"><b>${esc(i.f)}</b><span>${esc(i.x || '')}</span><time>${esc(dayFmt(i.d))}</time><i>↗</i></a></li>`).join('')}</ul>${!mini && f.insider_forms_recent ? `<p class="sq-muted">${esc(o(`Plus ${f.insider_forms_recent} recent insider forms (3/4/5/144), see all filings.`, `Más ${f.insider_forms_recent} formularios recientes de internos (3/4/5/144), ver todos los reportes.`))}</p>` : ''}${mini ? '' : asOf(o('As of', 'Actualizado'), f.live_at || (D.filings && D.filings.as_of), 'SEC EDGAR')}`; };
/* ---- FX ---- */
function spark(h, w = 90, ht = 26) { if (!h || h.length < 2) return ''; const v = h.map(x => x[1]), mn = Math.min(...v), mx = Math.max(...v), rg = (mx - mn) || 1; return `<svg class="sq-spark" viewBox="0 0 ${w} ${ht}" aria-hidden="true"><polyline points="${v.map((y, i) => `${(i / (v.length - 1) * w).toFixed(1)},${(ht - 2 - (y - mn) / rg * (ht - 4)).toFixed(1)}`).join(' ')}"/></svg>`; }
function bigChart(h, fmt) { if (!h || h.length < 2) return `<p class="sq-muted">${esc(o('History unavailable.', 'Historial no disponible.'))}</p>`; const w = 640, ht = 200, p = 44, v = h.map(x => x[1]), mn = Math.min(...v), mx = Math.max(...v), rg = (mx - mn) || 1, X = i => p + i / (v.length - 1) * (w - p - 10), Y = y => ht - 22 - (y - mn) / rg * (ht - 40);
 return `<svg class="sq-svg" viewBox="0 0 ${w} ${ht}" role="img" aria-label="FX chart">${[0, .5, 1].map(f => { const y = mn + rg * f; return `<line class="g" x1="${p}" x2="${w - 10}" y1="${Y(y)}" y2="${Y(y)}"/><text x="2" y="${Y(y) + 4}">${esc(fmt(y))}</text>`; }).join('')}<polyline class="l l0" points="${v.map((y, i) => `${X(i).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}"/><text x="${p}" y="${ht - 4}">${esc(dayFmt(h[0][0]))}</text><text x="${w - 10}" y="${ht - 4}" text-anchor="end">${esc(dayFmt(h[h.length - 1][0]))}</text></svg>`; }
W.sqFX = (mini) => { const F = fx(), ex = isEx(F);
 const rows = FXC.map(c => { const ch = fxChg(c); return `<button type="button" class="sq-fxr${!mini && c === D.fxSel ? ' on' : ''}" data-sqfx="${c}"><b>USD/${c}</b><span>${nf(F.rates[c], fxDec(c))}</span><em class="${ch == null ? '' : ch >= 0 ? 'up' : 'dn'}">${ch == null ? '—' : (ch >= 0 ? '+' : '−') + nf(Math.abs(ch), 2) + '%'}</em>${mini ? '' : spark((F.hist || {})[c])}</button>`; }).join('');
 if (mini) return `<div class="sq-fxg mini">${rows}</div>${ex ? exTag() : ''}`;
 return `<div class="sq-fxg">${rows}</div>${ex ? `<p>${exTag()} ${esc(o('Live FX unavailable; showing example values.', 'Divisas en vivo no disponibles; se muestran valores de ejemplo.'))}</p>` : `<h4 class="sq-sub">USD/${D.fxSel} · ${esc(o('last 30 trading days', 'últimos 30 días hábiles'))}</h4>${bigChart((F.hist || {})[D.fxSel], y => nf(y, fxDec(D.fxSel)))}`}
 <p class="sq-muted">${esc(o('Units of each currency per 1 US dollar. Change vs. the prior ECB reference day. ECB rates are set once per business day around 16:00 CET.', 'Unidades de cada moneda por 1 dólar estadounidense. Cambio frente al día de referencia anterior del BCE. El BCE fija sus tasas una vez por día hábil cerca de las 16:00 CET.'))}</p>${asOfDay(o('ECB reference rates for', 'Tasas de referencia del BCE del'), F.date, F.via === 'example' ? '' : F.via)}${F.live_at ? asOf(o('Checked', 'Consultado'), F.live_at, '') : ''}`; };
/* ---- RATES ---- */
function curveChart(c) { const w = 640, ht = 230, p = 40, pts = c.pts, pv = c.prev ? c.prev.pts : null, all = [...pts.map(x => x[1]), ...(pv || []).map(x => x[1])], mn = Math.floor(Math.min(...all) * 4) / 4 - .25, mx = Math.ceil(Math.max(...all) * 4) / 4 + .1, rg = mx - mn, n = pts.length, X = i => p + i / (n - 1) * (w - p - 16), Y = y => ht - 26 - (y - mn) / rg * (ht - 44);
 const xi = l => pts.findIndex(x => x[0] === l);
 return `<svg class="sq-svg" viewBox="0 0 ${w} ${ht}" role="img" aria-label="${esc(o('US Treasury yield curve', 'Curva de rendimientos del Tesoro de EE. UU.'))}">${[0, .5, 1].map(f => { const y = mn + rg * f; return `<line class="g" x1="${p}" x2="${w - 16}" y1="${Y(y)}" y2="${Y(y)}"/><text x="2" y="${Y(y) + 4}">${nf(y, 2)}%</text>`; }).join('')}
 ${pv ? `<polyline class="l l2" points="${pv.filter(x => xi(x[0]) >= 0).map(x => `${X(xi(x[0])).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(' ')}"/>` : ''}<polyline class="l l0" points="${pts.map((x, i) => `${X(i).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(' ')}"/>
 ${pts.map((x, i) => `<circle class="dot" cx="${X(i).toFixed(1)}" cy="${Y(x[1]).toFixed(1)}" r="3"/><text x="${X(i)}" y="${ht - 6}" text-anchor="middle">${x[0]}</text>`).join('')}</svg>
 <div class="sq-leg"><span class="k0">${esc(c.date ? dayFmt(c.date) : o('Example', 'Ejemplo'))}</span>${pv ? `<span class="k2">${esc(dayFmt(c.prev.date))}</span>` : ''}</div>`; }
W.sqRates = (mini) => { const R = rates(), c = R.curve, N = R.nyfed.rates || {}, ex = isEx(c);
 const s2 = curvePt('2Y'), s10 = curvePt('10Y'), sp = s2 != null && s10 != null ? Math.round((s10 - s2) * 100) : null;
 const kv = [[o('Fed funds (EFFR)', 'Fondos Fed (EFFR)'), N.EFFR ? nf(N.EFFR.rate, 2) + '%' : '—', N.EFFR && N.EFFR.lo != null ? o('Target ', 'Meta ') + nf(N.EFFR.lo, 2) + '–' + nf(N.EFFR.hi, 2) + '%' : ''], ['SOFR', N.SOFR ? nf(N.SOFR.rate, 2) + '%' : '—', N.SOFR ? dayFmt(N.SOFR.date) : ''], ['UST 2Y', s2 != null ? nf(s2, 2) + '%' : '—', ''], ['UST 10Y', s10 != null ? nf(s10, 2) + '%' : '—', ''], [o('10Y–2Y spread', 'Diferencial 10A–2A'), sp != null ? (sp >= 0 ? '+' : '−') + Math.abs(sp) + ' bp' : '—', sp != null && sp < 0 ? o('inverted', 'invertida') : ''], ['UST 30Y', curvePt('30Y') != null ? nf(curvePt('30Y'), 2) + '%' : '—', '']];
 const kvH = `<div class="sq-kv k3">${kv.map(([a, b, cc]) => `<div><small>${esc(a)}</small><b>${esc(b)}</b>${cc ? `<small>${esc(cc)}</small>` : ''}</div>`).join('')}</div>`;
 if (mini) return kvH + (ex ? exTag() : '');
 return `${ex ? `<p>${exTag()} ${esc(o('Live rates unavailable; showing example values.', 'Tasas en vivo no disponibles; se muestran valores de ejemplo.'))}</p>` : ''}${kvH}<h4 class="sq-sub">${esc(o('U.S. Treasury yield curve, 1M–30Y', 'Curva de rendimientos del Tesoro de EE. UU., 1M–30A'))}</h4>${curveChart(c)}
 <p class="sq-muted">${esc(o('Par yields at each maturity, published once per U.S. business day. Dashed line: the prior day. The fed funds target range is set by the FOMC; EFFR and SOFR are published each morning by the New York Fed for the prior business day.', 'Rendimientos a la par en cada plazo, publicados una vez por día hábil en EE. UU. Línea punteada: el día anterior. El rango meta de fondos federales lo fija el FOMC; la Fed de Nueva York publica EFFR y SOFR cada mañana para el día hábil anterior.'))}</p>
 ${asOfDay(o('Curve for', 'Curva del'), c.date, ex ? '' : c.via)}${asOfDay(o('EFFR / SOFR for', 'EFFR / SOFR del'), N.EFFR && N.EFFR.date, ex ? '' : R.nyfed.via)}${asOf(o('Feed updated', 'Feed actualizado'), R.as_of, '')}`; };
W.sqLive = D;
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sqfx]'); if (!b) return; D.fxSel = b.dataset.sqfx; const S = W.sqState && W.sqState(); if (S && S.mod !== 'fx') { S.mod = 'fx'; } rerender(); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
