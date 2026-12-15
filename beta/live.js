/* Moatfolio beta: market-hours-aware SIMULATED live engine (ET clock), animated scrub charts, Owl Cam live events.
   "Simulated live data (beta)": no real quotes are fetched and no keys are needed. */
(() => {
const W = window.W, {M, L, o, money, nf, pct, esc, C} = W;
const $ = id => document.getElementById(id);
const A = () => o('Arthur', 'Arturo');
W.ARTHUR.shares = {JNJ: 25, KO: 150, 'BRK.B': 20, ADBE: 25, EXRAIL: 120, EXSODA: 200, EXINSR: 180, EXCNDY: 250};
/* ---- ET clock + session ---- */
const fmt = new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: false});
W.et = () => { const p = Object.fromEntries(fmt.formatToParts(new Date()).map(x => [x.type, x.value])), h = (+p.hour) % 24, mins = h * 60 + +p.minute, wk = !['Sat', 'Sun'].includes(p.weekday);
 const ses = !wk ? 'closed' : mins >= 240 && mins < 570 ? 'pre' : mins >= 570 && mins < 960 ? 'mkt' : mins >= 960 && mins < 1200 ? 'post' : 'closed';
 return {mins, ses, time: `${(h % 12) || 12}:${String(+p.minute).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'} ET`}; };
const SESN = () => ({pre: o('Pre-market', 'Premercado'), mkt: o('Market open', 'Mercado abierto'), post: o('After hours', 'Después del cierre'), closed: o('Market closed', 'Mercado cerrado')});
/* ---- price state ---- */
const gauss = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
const live = W.live = {px: {}, prev: {}, base: {}, intra: {}}, rngL = W.rng('live-' + Date.now());
const known = () => { const m = new Map(); W.EX.forEach(e => m.set(e.ticker, e)); (W.allCands ? W.allCands() : []).forEach(c => m.set(c.ticker, c)); return [...m.values()]; };
W.ensureLive = c => { if (live.px[c.ticker] != null && live.base[c.ticker] === c.price) return; const g = (W.rng(c.ticker + 'gap')() - .5) * .03; live.base[c.ticker] = c.price; live.prev[c.ticker] = c.price / (1 + g); live.px[c.ticker] = c.price; };
W.livePrice = c => { W.ensureLive(c); return live.px[c.ticker]; };
W.dayChg = c => { W.ensureLive(c); const p = live.px[c.ticker], pv = live.prev[c.ticker]; return {abs: p - pv, pct: p / pv - 1}; };
const pillHtml = (abs, p, big) => `${abs >= 0 ? '▲' : '▼'} ${money(Math.abs(abs), 2)} (${pct(Math.abs(p), 2)})`;
/* ---- history series ---- */
const daily = {};
function dailyOf(c) { const tk = c.ticker; if (daily[tk] && daily[tk].b === c.price) return daily[tk].a; const P = W.profile(c), r = W.rng(tk + 'hist'), vol = P.vol / 100 / Math.sqrt(252), mu = P.mu / 100 / 252, a = Array(1260); a[1259] = c.price; for (let i = 1259; i > 0; i--) a[i - 1] = a[i] / (1 + mu + vol * gauss(r)); daily[tk] = {a, b: c.price}; return a; }
function barsToday() { const e = W.et(); return Math.max(14, Math.min(192, Math.floor((e.ses === 'closed' ? 1200 - 240 : Math.max(0, (e.ses === 'post' || e.ses === 'closed' ? 1200 : e.mins) - 240)) / 5))); }
function intraOf(c, n) { const tk = c.ticker; W.ensureLive(c); const key = tk + n; if (live.intra[tk] && live.intra[tk].k === key) return live.intra[tk].a; const P = W.profile(c), r = W.rng(tk + 'intra' + n), sd = P.vol / 100 / Math.sqrt(252 * 78) * 1.6, a = [live.prev[tk]]; for (let i = 1; i < n; i++) a.push(a[i - 1] * (1 + sd * gauss(r)));
 const end = live.px[tk], k = end / a[n - 1]; const out = a.map((x, i) => x * Math.pow(k, i / (n - 1))); live.intra[tk] = {k: key, a: out}; return out; }
W.series = (c, rng) => { W.ensureLive(c); const d = dailyOf(c), cur = live.px[c.ticker]; let s, base;
 if (rng === '1D') { s = intraOf(c, barsToday()).slice(); base = live.prev[c.ticker]; }
 else if (rng === '1W') { const w = d.slice(-6), r = W.rng(c.ticker + 'wk'), P = W.profile(c), sd = P.vol / 100 / Math.sqrt(252 * 6); s = [w[0]]; for (let i = 1; i < w.length; i++) { for (let k = 1; k <= 6; k++) s.push(w[i - 1] + (w[i] - w[i - 1]) * k / 6 + w[i] * sd * (k < 6 ? gauss(r) : 0)); } base = s[0]; }
 else { const n = {'1M': 22, '3M': 64, '1Y': 253}[rng]; s = rng === 'ALL' ? d.filter((x, i) => i % 5 === 4 || i === 1259) : d.slice(-n); base = s[0]; }
 s[s.length - 1] = cur; return {s, base}; };
W.portSeries = (ps, rng) => { const n = null; let tot = null, base = 0; ps.forEach(c => { const sh = W.ARTHUR.shares[c.ticker] ?? Math.max(1, Math.round(10000 / c.price)), {s, base: b} = W.series(c, rng); if (!tot) tot = s.map(() => 0); s.forEach((x, i) => tot[i] += x * sh); base += b * sh; }); return {s: tot, base}; };
W.portValue = ps => ps.reduce((q, c) => q + (W.ARTHUR.shares[c.ticker] ?? Math.max(1, Math.round(10000 / c.price))) * W.livePrice(c), 0);
W.portPrev = ps => ps.reduce((q, c) => q + (W.ARTHUR.shares[c.ticker] ?? Math.max(1, Math.round(10000 / c.price))) * (W.ensureLive(c), live.prev[c.ticker]), 0);
/* ---- scrub chart ---- */
W.makeChart = (cv, get, onHover, opt = {}) => { let hover = null, prog = 1, raf = 0, data = null;
 const draw = () => { if (!cv.isConnected) return; const {c, w, h} = W.prep(cv), {s, base} = data || (data = get()), n = s.length, mn = Math.min(...s, base), mx = Math.max(...s, base), up = s[n - 1] >= base, col = up ? C.cyan : C.neg, pad = {l: 6, r: 6, t: 16, b: 10}, X = i => pad.l + i / (n - 1) * (w - pad.l - pad.r), Y = v => pad.t + (1 - (v - mn) / ((mx - mn) || 1)) * (h - pad.t - pad.b);
  c.save(); c.beginPath(); c.rect(0, 0, w * prog, h); c.clip();
  c.setLineDash([2, 5]); c.strokeStyle = 'rgba(59,78,96,0.45)'; c.beginPath(); c.moveTo(0, Y(base)); c.lineTo(w, Y(base)); c.stroke(); c.setLineDash([]);
  const path = () => { c.beginPath(); c.moveTo(X(0), Y(s[0])); for (let i = 1; i < n; i++) { const xm = (X(i - 1) + X(i)) / 2; c.bezierCurveTo(xm, Y(s[i - 1]), xm, Y(s[i]), X(i), Y(s[i])); } };
  path(); c.lineTo(X(n - 1), h); c.lineTo(X(0), h); c.closePath(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, up ? 'rgba(0,119,179,0.28)' : 'rgba(186,10,27,0.26)'); g.addColorStop(1, 'rgba(11,22,32,0)'); c.fillStyle = g; c.fill();
  path(); c.strokeStyle = col; c.lineWidth = 2.2; c.lineJoin = 'round'; c.lineCap = 'round'; if (!up) { c.shadowColor = 'rgba(186,10,27,0.7)'; c.shadowBlur = 7; } c.stroke(); c.shadowBlur = 0; c.restore();
  const hi = hover == null ? n - 1 : Math.max(0, Math.min(n - 1, Math.round((hover - pad.l) / (w - pad.l - pad.r) * (n - 1))));
  if (hover != null) { c.strokeStyle = 'rgba(6,116,116,0.45)'; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X(hi), 0); c.lineTo(X(hi), h); c.stroke(); c.setLineDash([]); }
  if (prog >= 1) { const px = X(hi), py = Y(s[hi]); c.beginPath(); c.arc(px, py, hover == null ? 9 : 5.5, 0, 7); c.fillStyle = hover == null ? (up ? 'rgba(0,119,179,0.18)' : 'rgba(186,10,27,0.18)') : 'transparent'; c.fill(); c.beginPath(); c.arc(px, py, 4.2, 0, 7); c.fillStyle = '#0B1620'; if (!up) { c.shadowColor = 'rgba(186,10,27,0.7)'; c.shadowBlur = 7; } c.fill(); c.shadowBlur = 0; }
  onHover && onHover(hover == null ? null : hi, data); };
 const anim = () => { prog = 0; const t0 = performance.now(); cancelAnimationFrame(raf); const f = now => { prog = Math.min(1, (now - t0) / 650); prog = 1 - Math.pow(1 - prog, 3); draw(); if (prog < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
 const mv = e => { const r = cv.getBoundingClientRect(); hover = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; draw(); }, lv = () => { hover = null; draw(); };
 cv.addEventListener('mousemove', mv); cv.addEventListener('touchstart', mv, {passive: true}); cv.addEventListener('touchmove', mv, {passive: true}); ['mouseleave', 'touchend', 'touchcancel'].forEach(ev => cv.addEventListener(ev, lv));
 return {refresh: (animate) => { data = null; hover == null || animate ? (data = get(), animate ? anim() : draw()) : (data = get(), draw()); }, redraw: () => draw(), animate: () => { data = get(); anim(); }}; };
/* ---- dashboard: Arthur's Moatfolio value ---- */
let dashRange = '1D', dashChart, scrubbing = false;
function dashHeader(idx, d) { const ps = W.universe(), {s, base} = d || {s: [], base: 1}; const v = idx == null ? s[s.length - 1] : s[idx], ch = v - base, p = ch / base, up = ch >= 0;
 $('dashNum').textContent = money(v, 2); const pl = $('dashPill'); if (pl) { pl.className = 'pill ' + (up ? 'up' : 'dn'); pl.textContent = pillHtml(ch, p); } const sub = $('dashSub'); if (sub) sub.textContent = idx == null ? `${dashRange === '1D' ? o('Today', 'Hoy') : dashRange}` : o('Scrubbing', 'Explorando');
 document.body.classList.toggle('up-day', up); document.body.classList.toggle('dn-day', !up); W.renderBuyPower && W.renderBuyPower(); }
W.renderDash = () => { const cv = $('dashChart'); if (!cv) return; const fl = $('dashExFlag'); if (fl) fl.textContent = o('Example portfolio — hypothetical, for education. Not a recommendation.', 'Portafolio de ejemplo — hipotético, con fines educativos. No es una recomendación.'); $('dashLabelTxt').textContent = o(`${A()}'s Camelot value`, `Valor del Camelot de ${A()}`); W.renderBuyPower && W.renderBuyPower(); W.renderHomeNews && W.renderHomeNews();
 document.querySelectorAll('#ranges button').forEach(b => b.classList.toggle('on', b.dataset.r === dashRange));
 if (!dashChart) dashChart = W.makeChart(cv, () => W.portSeries(W.universe(), dashRange), (i, d) => { scrubbing = i != null; dashHeader(i, d); }); dashChart.animate(); };
/* ---- status bar + ticking ---- */
function status() { const e = W.et(), bar = $('liveBar'); if (!bar) return; const sn = SESN()[e.ses]; bar.className = 'live-bar ' + e.ses; bar.innerHTML = `<i class="live"></i><b>${esc(sn)}</b><span>${esc(e.time)}</span><span class="sep">·</span><span class="sim">${o('Simulated live data (beta)', 'Datos en vivo simulados (beta)')}</span>${W.livePaused ? `<span class="sep">·</span><span>${o('Paused', 'En pausa')}</span>` : ''}`; }
let flashT = {};
function tick() { const e = W.et(); const all = known(); all.forEach(c => W.ensureLive(c)); status();
 if (W.livePaused) return; if (e.ses === 'closed') { return paint(); }
 const mult = e.ses === 'mkt' ? 1 : .55;
 all.forEach(c => { const P = W.profile(c), sd = P.vol / 100 / Math.sqrt(252 * 11700 / 1.5) * 9 * mult, k = (live.base[c.ticker] - live.px[c.ticker]) / live.base[c.ticker] * .004; live.px[c.ticker] *= 1 + sd * gauss(rngL) + k; });
 paint(true); }
function paint(flash) { const all = known(), ps = W.universe();
 all.forEach(c => { const p = live.px[c.ticker], d = W.dayChg(c); document.querySelectorAll(`[data-px="${c.ticker}"]`).forEach(el => { const old = +el.dataset.v || p; el.textContent = money(p, 2); el.dataset.v = p; if (flash && Math.abs(p - old) > 1e-9) { el.classList.remove('f-up', 'f-dn'); void el.offsetWidth; el.classList.add(p >= old ? 'f-up' : 'f-dn'); } });
  document.querySelectorAll(`[data-chg="${c.ticker}"]`).forEach(el => { el.className = 'pill ' + (d.abs >= 0 ? 'up' : 'dn') + (el.dataset.sm ? ' sm' : ''); el.textContent = pillHtml(d.abs, d.pct); }); });
 if (dashChart && !scrubbing) { if (dashRange === '1D' || true) dashChart.refresh(false); const d = W.portSeries(ps, dashRange); dashHeader(null, d); }
 W.updateDetail && W.updateDetail(); }
W.renderLiveAll = () => { status(); paint(); };
/* ---- Owl Cam: live events ---- */
const evts = W.liveEvents = [];
W.liveNet = tk => Math.max(-2, Math.min(2, evts.filter(x => x.tk === tk && Date.now() - x.at < 36e5).reduce((q, x) => q + x.s, 0)));
function nextEvent() { if (W.livePaused) return; const ps = W.universe(), e = W.et(), ses = e.ses === 'closed' ? 'post' : e.ses, p = ps[Math.floor(rngL() * ps.length)], x = rngL(), sentiment = x < .45 ? 1 : x < .75 ? 0 : -1;
 const pools = {pre: [[1, 'Guidance raised overnight', 'Guía elevada durante la noche'], [-1, 'Analyst downgrade', 'Rebaja de un analista'], [0, 'Earnings date confirmed', 'Fecha de resultados confirmada']], mkt: [[1, 'Insider purchase disclosed', 'Compra de un directivo divulgada'], [-1, 'Competitor price cut', 'Competidor recorta precios'], [0, 'Investor day scheduled', 'Día del inversionista programado']], post: [[1, 'Earnings beat after hours', 'Resultados superan lo esperado tras el cierre'], [-1, 'Earnings miss after hours', 'Resultados por debajo de lo esperado tras el cierre'], [0, 'Quarterly report filed', 'Reporte trimestral presentado']]}[ses], pick = p.real ? [0, 'Simulated event, no real news', 'Evento simulado, sin noticias reales'] : (pools.find(n => n[0] === sentiment) || pools[2]);
 evts.unshift({tk: p.ticker, s: pick[0], m: M(pick[1], pick[2]), ses, at: Date.now()}); evts.length = Math.min(evts.length, 12);
 W.renderCam && W.renderCam(); W.renderThrone && !busy('throneBox') && W.renderThrone(); W.renderCouncil && !busy('council') && W.renderCouncil();
 W.toast(o(`${window.BRAND.owl.en} spotted: ${pick[1]} · ${p.ticker}`, `${window.BRAND.owl.es} detectó: ${pick[2]} · ${p.ticker}`)); }
function busy(id) { const a = document.activeElement, el = $(id); return !!(a && el && el.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName)); }
W.renderCam = () => { W.renderHomeNews && W.renderHomeNews(); const box = $('camStrip'); if (!box) return; const e = W.et(), ps = W.universe(), ses = W.nwSession || (e.ses === 'closed' ? 'post' : e.ses), sn = {pre: o('Pre-market', 'Premercado'), mkt: o('Market hours', 'Horario de mercado'), post: o('After hours', 'Después del cierre')}[ses];
 const lv = evts.filter(x => x.ses === ses).slice(0, 2).map(x => ({p: {ticker: x.tk}, s: x.s, m: x.m, live: 1})), al = lv.concat(W.alerts(ps, ses).filter(a => a.s !== 0).slice(0, 4 - lv.length));
 const S3 = [['pre', o('Pre-market', 'Premercado')], ['mkt', o('Market', 'Mercado')], ['post', o('After hours', 'Cierre')]];
 box.innerHTML = `<div class="cam-h watch"><span class="wdot"><i class="live"></i></span><span class="wt"><b>${o(`${window.BRAND.owl.en} is watching`, `${window.BRAND.owl.es} está vigilando`)}</b><span class="muted small">${o('Example news for Arthur\'s stocks', 'Noticias de ejemplo de las acciones de Arturo')}</span></span><span class="sess3">${S3.map(x => `<span class="${x[0] === ses ? 'on' : ''}">${x[1]}</span>`).join('')}</span></div>${al.map(a => `<div class="al ${a.s > 0 ? 'up' : a.s < 0 ? 'dn' : ''}"><span class="g">${a.s > 0 ? '▲' : a.s < 0 ? '▼' : '●'}</span><span class="atx"><b>${esc(a.p.ticker)}</b> ${L(a.m)}</span><span class="tt">${a.live ? 'Live' : sn}</span></div>`).join('') || `<div class="al"><span class="g">●</span><span class="atx">${o('All quiet. Nothing needs action.', 'Todo tranquilo. Nada requiere acción.')}</span></div>`}`; };

W.renderBuyPower = () => { const bp = $('buyPower'); if (!bp) return; const cash = (W.paper && W.paper.state) ? W.paper.state().cash : 10000;
  bp.innerHTML = `<button type="button" class="bp-btn" data-go="#practice"><span>${o('Buying power', 'Poder de compra')}</span><b>${money(cash, 2)}</b></button><span class="tag-ex">${o('SIMULATED', 'SIMULADO')}</span>`; };
W.renderHomeNews = () => { const box = $('homeNews'); if (!box) return; const e = W.et(), ps = W.universe(), ses = W.nwSession || (e.ses === 'closed' ? 'post' : e.ses);
  const sn = {pre: o('Pre-market', 'Premercado'), mkt: o('Market hours', 'Mercado'), post: o('After hours', 'Cierre')}[ses];
  const items = (W.alerts ? W.alerts(ps, ses) : []).filter(a => a.s !== 0).slice(0, 5);
  box.innerHTML = `<div class="side-head"><h3>${o('News', 'Noticias')}</h3><a href="#watch" class="link" data-go="#watch">${o('See all', 'Ver todo')}</a></div>` +
    (items.length ? items.map(a => `<button type="button" class="nrow ${a.s > 0 ? 'up' : 'dn'}" data-open="${esc(a.p.ticker)}"><span class="g">${a.s > 0 ? '▲' : '▼'}</span><span class="atx"><b>${esc(a.p.ticker)}</b> ${W.L(a.m)}</span><span class="tt">${sn}</span></button>`).join('') :
      `<p class="empty-p">${o('All quiet. Nothing needs action.', 'Todo tranquilo. Nada requiere acción.')}</p>`); };

W.initLive = () => { status(); $('ranges').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; dashRange = b.dataset.r; scrubbing = false; W.renderDash(); dashHeader(null, W.portSeries(W.universe(), dashRange)); });
 W.renderDash(); setInterval(tick, 1500); setInterval(() => { if (!W.livePaused) { W.renderThrone && !busy('throneBox') && W.renderThrone(); W.renderCouncil && !busy('council') && !document.querySelector('.sheet:not([hidden])') && W.renderCouncil(); } }, 7000); setTimeout(nextEvent, 7000); setInterval(nextEvent, 26000); setInterval(status, 20000); };
W.setLive = on => { W.livePaused = !on; status(); };
})();
