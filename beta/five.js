/* Moatfolio beta: Wise Five screener (8-check, 100-point owner checklist), donut, dashboard pick cards. */
(() => {
const W = window.W, {t, M, L, o, money, nf, pct, esc, C, SLICE} = W;
const KEY = window.BRAND.key + '.candidates.v1';
W.EX = [
 /* Arthur's Camelot: three well-known companies used ONLY as hypothetical teaching examples. Every figure below is a rounded, illustrative SAMPLE input (not current, not sourced, not a valuation opinion). */
 {ticker: 'KO', real: 1, role: 'Core', name: M('Coca-Cola (KO)', 'Coca-Cola (KO)'), price: 70, iv: 70, roic: 15, de: 1.7, fcf: 10, yield: 2.9, divyrs: 64, moat: 4, mgmt: 4, circle: true},
 {ticker: 'BRK.B', real: 1, role: 'Core', name: M('Berkshire Hathaway Class B (BRK.B)', 'Berkshire Hathaway Clase B (BRK.B)'), price: 575, iv: 575, roic: 17, de: 0.2, fcf: 10, yield: 0, divyrs: 0, moat: 5, mgmt: 5, circle: true},
 {ticker: 'ADBE', real: 1, role: 'Growth', name: M('Adobe (ADBE)', 'Adobe (ADBE)'), price: 220, iv: 220, roic: 50, de: 0.6, fcf: 10, yield: 0, divyrs: 0, moat: 4, mgmt: 4, circle: true},
 {ticker: 'JNJ', real: 1, role: 'Income', name: M('Johnson & Johnson (JNJ)', 'Johnson & Johnson (JNJ)'), price: 270, iv: 270, roic: 22, de: 0.55, fcf: 10, yield: 2.0, divyrs: 64, moat: 4, mgmt: 4, circle: true},
 {ticker: 'EXRAIL', name: M('Example Rail Co.', 'Ferrocarril Ejemplo'), price: 92, iv: 140, roic: 16, de: 0.8, fcf: 10, yield: 2.4, divyrs: 15, moat: 5, mgmt: 4, circle: true},
 {ticker: 'EXSODA', name: M('Example Beverage Co.', 'Bebidas Ejemplo'), price: 58, iv: 74, roic: 24, de: 1.2, fcf: 10, yield: 3.1, divyrs: 30, moat: 5, mgmt: 4, circle: true},
 {ticker: 'EXINSR', name: M('Example Insurance Group', 'Grupo Asegurador Ejemplo'), price: 41, iv: 63, roic: 14, de: 0.3, fcf: 9, yield: 1.9, divyrs: 11, moat: 4, mgmt: 5, circle: true},
 {ticker: 'EXCNDY', name: M('Example Candy Brands', 'Dulces Ejemplo'), price: 33, iv: 44, roic: 28, de: 0.4, fcf: 10, yield: 2.8, divyrs: 18, moat: 4, mgmt: 4, circle: true},
 {ticker: 'EXADR', name: M('Andes Telecom ADR (example)', 'Andes Telecom ADR (ejemplo)'), price: 18, iv: 25, roic: 12, de: 0.9, fcf: 8, yield: 4.6, divyrs: 9, moat: 3, mgmt: 3, circle: true},
 {ticker: 'EXUTIL', name: M('Example Power & Water', 'Energía y Agua Ejemplo'), price: 71, iv: 76, roic: 8, de: 1.6, fcf: 9, yield: 4.2, divyrs: 22, moat: 3, mgmt: 3, circle: true},
 {ticker: 'EXHYPE', name: M('Example Hype Robotics', 'Robótica de Moda Ejemplo'), price: 210, iv: 60, roic: -5, de: 2.6, fcf: 2, yield: 0, divyrs: 0, moat: 2, mgmt: 2, circle: false}
];
W.score = c => { const mos = (c.iv - c.price) / c.iv; let s = c.moat / 5 * 20;
 s += mos >= .33 ? 20 : mos >= .2 ? 14 : mos >= .1 ? 8 : mos >= 0 ? 3 : 0;
 s += c.roic >= 20 ? 15 : c.roic >= 15 ? 12 : c.roic >= 10 ? 7 : 2 * (c.roic > 0);
 s += c.de <= .5 ? 10 : c.de <= 1 ? 7 : c.de <= 2 ? 3 : 0;
 s += Math.min(10, Math.max(0, c.fcf));
 s += c.mgmt / 5 * 10;
 s += (c.yield >= 1.5 && c.yield <= 6 ? 5 : c.yield > 6 ? 2 : c.yield > 0 ? 3 : 0) + Math.min(5, c.divyrs / 2);
 s += c.circle ? 5 : 0;
 s = Math.round(Math.max(0, Math.min(100, s)));
 const v = !c.circle ? 'r' : s >= 80 ? 'g' : s >= 65 ? 'y' : 'r';
 return {s, mos, v, vk: !c.circle ? 'v.rc' : 'v.' + v}; };
let st; try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { st = null; }
if (!st) st = {cands: W.EX.map(e => ({...e, ex: 1})), picks: ['KO', 'BRK.B', 'ADBE', 'JNJ'], demo: 3}; /* Arthur's Camelot (example) on first launch */
if (st.demo && st.demo !== 3 && !st.picks.includes('KO')) st = {cands: W.EX.map(e => ({...e, ex: 1})), picks: ['KO', 'BRK.B', 'ADBE', 'JNJ'], demo: 3}; /* migrate old example state */
/* migrate saved example state: the former first example ticker is now KO */
if ((st.picks || []).includes('LMT') || (st.cands || []).some(c => c.ticker === 'LMT')) { const ko = W.EX.find(e => e.ticker === 'KO'); st.cands = st.cands.map(c => c.ticker === 'LMT' ? {...ko, ex: 1} : c); st.picks = st.picks.map(p => p === 'LMT' ? 'KO' : p); }
W.allCands = () => st.cands;
const save = () => localStorage.setItem(KEY, JSON.stringify(st));
W.picks = () => st.picks.map(tk => st.cands.find(c => c.ticker === tk)).filter(Boolean);
const nm = c => esc(L(c.name) || c.ticker);
const ring = (s, v) => { const col = v === 'g' ? C.brand : v === 'y' ? '#0077B3' : C.neg, R = 22, L2 = 2 * Math.PI * R; return `<div class="ring-score"><svg viewBox="0 0 52 52"><circle class="bgc" cx="26" cy="26" r="${R}"/><circle class="fg" cx="26" cy="26" r="${R}" style="color:${col};stroke:${col}" stroke-dasharray="${L2}" stroke-dashoffset="${L2 * (1 - s / 100)}"/></svg><b>${s}</b></div>`; };
function donut() { const cv = document.getElementById('donut'); if (!cv) return; const {c, w, h} = W.prep(cv), ps = W.picks(), cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 14;
 c.lineWidth = 18; c.strokeStyle = 'rgba(7,112,137,0.08)'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
 const tot = ps.reduce((s, p) => s + W.score(p).s, 0); let a = -Math.PI / 2;
 ps.forEach((p, i) => { const sw = W.score(p).s / tot * Math.PI * 2; c.beginPath(); c.arc(cx, cy, R, a + .03, a + sw - .03); c.strokeStyle = SLICE[i % 5]; c.shadowColor = SLICE[i % 5]; c.shadowBlur = 14; c.lineCap = 'round'; c.stroke(); c.shadowBlur = 0; a += sw; });
 document.getElementById('donutN').textContent = ps.length; }
W.renderFive = () => {
 const list = document.getElementById('candList'), empty = document.getElementById('emptyMsg');
 empty.style.display = st.cands.length ? 'none' : '';
 const head = `<div class="crow head"><span>${t('th.biz')}</span><span>${t('th.score')}</span><span class="hide-m">${t('th.mos')}</span><span class="hide-m">${t('th.roic')}</span><span class="hide-m">${t('th.de')}</span><span class="hide-m">${t('th.yield')}</span><span class="hide-m">${t('th.verdict')}</span><span></span></div>`;
 const rows = st.cands.map(c => ({c, r: W.score(c)})).sort((a, b) => b.r.s - a.r.s).map(({c, r}) => { const on = st.picks.includes(c.ticker);
  return `<div class="crow"><span><span class="tk">${esc(c.ticker)}</span>${c.ex ? ` <span class="ex">${t('ex')}</span>` : ''}<span class="nm">${nm(c)}</span></span>${ring(r.s, r.v)}<span class="hide-m ${r.mos < 0 ? 'neg' : ''}">${pct(r.mos, 0)}</span><span class="hide-m">${nf(c.roic, 0)}%</span><span class="hide-m">${nf(c.de, 1)}</span><span class="hide-m">${pct(c.yield / 100)}</span><span class="hide-m"><span class="chip ${r.v}">${t(r.vk)}</span></span><span><button class="add-btn ${on ? 'on' : ''}" data-add="${esc(c.ticker)}" type="button">${on ? t('btn.in') : t('btn.add')}</button> </span></div>`; }).join('');
 list.innerHTML = st.cands.length ? head + rows : '';
 const ps = W.picks();
 document.getElementById('seats').innerHTML = [0, 1, 2, 3, 4].map(i => { const p = ps[i]; if (!p) return `<div class="seat"><span class="badge">${i + 1}</span><span class="t"><small>${i < 3 ? t('five.open') : t('five.opt')}</small></span></div>`; const r = W.score(p); return `<div class="seat filled" style="--c:${SLICE[i]}"><span class="badge">${i + 1}</span><span class="t"><b>${esc(p.ticker)}</b><small>${nm(p)}</small></span><span class="s">${r.s}</span><button data-add="${esc(p.ticker)}" type="button" aria-label="Remove">✕</button></div>`; }).join('');
 document.getElementById('pfCount').textContent = t('five.seats', {n: ps.length}) + (ps.length < 3 ? t('five.aim') : '');
 const avg = f => ps.length ? ps.reduce((s, p) => s + f(p), 0) / ps.length : null;
 const as = avg(p => W.score(p).s), ay = avg(p => p.yield), am = avg(p => W.score(p).mos);
 document.getElementById('pfScore').textContent = as == null ? '–' : nf(as, 0);
 document.getElementById('pfYield').textContent = ay == null ? '–' : pct(ay / 100);
 document.getElementById('pfMos').textContent = am == null ? '–' : pct(am, 0);
 donut(); renderDashPicks(); };
const ROLE = {Core: ['Core', 'Base'], Growth: ['Growth', 'Crecimiento'], Income: ['Income', 'Ingresos']};
const role = p => { const r = ROLE[p.role] || [p.role, p.role]; return o(r[0], r[1]); };
/* QRC 6-factor screen (F1-F6): EXAMPLE educational snapshot, 2 Dec 2026, S&P Global Market Intelligence via StockAnalysis.com. p = Passes, w = Watch, f = Fails. */
const SCREEN = {
 KO: [['f', '2.3x'], ['p', '$14B'], ['f', '+2%'], ['p', '+18%'], ['p', '90%'], ['f', '3.4']],
 'BRK.B': [['p', 'cash'], ['p', '$119B'], ['f', '+6.2%'], ['w', '-4%'], ['p', '96%'], ['f', 'n/m']],
 ADBE: [['p', '0.1x'], ['p', '$9.9B'], ['f', '+12%'], ['p', '+12%'], ['f', '61%'], ['p', '0.7']],
 JNJ: [['p', '0.8x'], ['p', '$34B'], ['f', '+7.8%'], ['w', '+5%'], ['p', '93%'], ['f', '5.0']]
};
const FNAMES = () => [o('Net debt / EBITDA below 1.0x', 'Deuda neta / EBITDA menor a 1.0x'), o('EBITDA above zero', 'EBITDA mayor a cero'), o('Revenue growth above 20%', 'Crecimiento de ingresos mayor a 20%'), o('EPS positive and improving', 'BPA positivo y mejorando'), o('Price at 70% to 100% of 52-week high', 'Precio entre 70% y 100% del máximo de 52 semanas'), o('Forward PEG below 1.0', 'PEG a futuro menor a 1.0')];
const SYM = {p: '✓', w: '!', f: '✕'}, STXT = () => ({p: o('Passes', 'Pasa'), w: o('Watch', 'Vigilar'), f: o('Fails', 'Falla')});
function screenTable(ps) { const fn = FNAMES(), st2 = STXT(), rows = ps.filter(p => SCREEN[p.ticker]); if (!rows.length) return '';
 const cnt = k => SCREEN[k].filter(x => x[0] === 'p').length;
 return `<div class="sc-wrap"><p class="sc-h"><b>${esc(o('The knights check each example · QRC 6-factor screen', 'Los caballeros revisan cada ejemplo · filtro QRC de 6 factores'))}</b></p>
 <table class="sc-t" aria-label="QRC screen"><thead><tr><th></th>${[1, 2, 3, 4, 5, 6].map(i => `<th title="${esc(fn[i - 1])}">F${i}</th>`).join('')}</tr></thead><tbody>
 ${rows.map(p => `<tr><th scope="row">${esc(p.ticker)}<small>${cnt(p.ticker)}/6</small></th>${SCREEN[p.ticker].map((x, i) => `<td class="${x[0]}" title="${esc('F' + (i + 1) + ' ' + fn[i] + ': ' + st2[x[0]])}" aria-label="${esc('F' + (i + 1) + ' ' + st2[x[0]] + ' ' + x[1])}"><i>${SYM[x[0]]}</i>${esc(x[1])}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <ol class="sc-leg">${fn.map((n, i) => `<li><b>F${i + 1}</b> ${esc(n)}</li>`).join('')}</ol>
 <p class="cn-why">${esc(o('No example here passes all six. That is the lesson: mature, wide-moat businesses rarely clear F3 (growth above 20%), and a stock far below its 52-week high trips F5. The screen is a teaching tool; each knight reads a different part of the business.', 'Ningún ejemplo aquí pasa los seis. Esa es la lección: los negocios maduros con foso amplio rara vez superan F3 (crecimiento mayor a 20%), y una acción muy por debajo de su máximo de 52 semanas falla F5. El filtro es una herramienta de enseñanza; cada caballero lee una parte distinta del negocio.'))}</p>
 <p class="cn-fine">${esc(o('Example snapshot, 2 Dec 2026, from S&P Global Market Intelligence via StockAnalysis.com. Educational only; figures are not current. BRK.B "cash" = net cash. n/m = not meaningful.', 'Muestra de ejemplo, 2 dic 2026, de S&P Global Market Intelligence vía StockAnalysis.com. Solo educativo; las cifras no están actualizadas. BRK.B "cash" = caja neta. n/m = no significativo.'))}</p></div>`; }
function camelotNote() { const el = document.getElementById('camelotNote'); if (!el) return; const ps = W.picks().filter(p => p.real);
 if (!ps.length) { el.innerHTML = ''; return; }
 el.innerHTML = `<p class="cn-flag">${esc(o('Example portfolio — hypothetical, for education. Not a recommendation.', 'Portafolio de ejemplo — hipotético, con fines educativos. No es una recomendación.'))}</p>
 <ul class="cn-list">${ps.map(p => `<li><b>${esc(p.ticker)}</b> <span>${esc(role(p))}</span> <em>${p.yield > 0 ? esc(o('Example yield', 'Rendimiento de ejemplo')) + ' ' + p.yield.toFixed(1) + '%' : esc(o('No dividend (example)', 'Sin dividendo (ejemplo)'))}</em></li>`).join('')}</ul>
 <p class="cn-why"><b>${esc(o('Why an Income holding?', '¿Por qué una posición de ingresos?'))}</b> ${esc(o('A dividend payer sends part of its profits to its owners as cash, which can balance holdings that reinvest everything. Dividends can be changed or cut, and yields move with price.', 'Una empresa que paga dividendos envía parte de sus utilidades a sus dueños en efectivo, lo que puede equilibrar posiciones que reinvierten todo. Los dividendos pueden cambiar o recortarse, y el rendimiento se mueve con el precio.'))}</p>
 ${screenTable(ps)}
 <p class="cn-fine">${esc(o('Prices, yields and scores are rounded sample inputs for teaching, not current market data.', 'Los precios, rendimientos y puntajes son datos de muestra redondeados para enseñar, no datos de mercado actuales.'))}</p>`; }
function renderDashPicks() { camelotNote(); const ps = W.picks(), pc = document.getElementById('pickCards'), wm = document.getElementById('watchMini');
 const heads = document.querySelectorAll('#dash .side-head');
 if (heads[0]) heads[0].innerHTML = `<h3>${o('Stocks', 'Acciones')}</h3><a href="#five" class="link">${o('See all', 'Ver todo')}</a>`;
 if (heads[1]) heads[1].innerHTML = `<h3>${o('Lists', 'Listas')}</h3>`;
 const row = (p) => { const d = W.dayChg(p), ser = W.series(p, '1D'), up = ser.s[ser.s.length - 1] >= ser.base;
  return `<a class="srow" href="#" data-open="${esc(p.ticker)}"><span class="t"><b>${esc(p.ticker)}</b><small>${nm(p)}${p.role ? ` · <em class="role-tag">${esc(role(p))}</em>` : ''}</small></span>${W.spark(ser.s, up)}<span class="right"><span class="px" data-px="${esc(p.ticker)}">${money(W.livePrice(p), 2)}</span><span class="pill sm ${d.abs >= 0 ? 'up' : 'dn'}" data-sm="1" data-chg="${esc(p.ticker)}">${d.abs >= 0 ? '▲' : '▼'} ${pct(Math.abs(d.pct), 2)}</span></span></a>`; };
 pc.innerHTML = ps.length ? ps.map(row).join('') : `<p class="empty-p">${t('dash.empty')}</p>`;
 const wl = (st.cands.length ? st.cands : W.EX.slice(0, 4).map(e => ({...e, ex: 1}))).slice(0, 5);
 wm.innerHTML = wl.map(c => { const r = W.score(c), ser = W.series(c, '1D'), up = ser.s[ser.s.length - 1] >= ser.base;
  const d = W.dayChg(c); return `<a class="srow" href="#" data-open="${esc(c.ticker)}"><span class="t"><b>${esc(c.ticker)}</b><small>${nm(c)}</small></span>${W.spark(ser.s, up)}<span class="right"><span class="px" data-px="${esc(c.ticker)}">${money(W.livePrice(c), 2)}</span><span class="pill sm ${d.abs >= 0 ? 'up' : 'dn'}" data-sm="1" data-chg="${esc(c.ticker)}">${d.abs >= 0 ? '▲' : '▼'} ${pct(Math.abs(d.pct), 2)}</span></span></a>`; }).join(''); }
function addPick(tk) { const i = st.picks.indexOf(tk); if (i >= 0) st.picks.splice(i, 1); else { if (st.picks.length >= 5) return W.toast(t('t.full')); st.picks.push(tk); const c = st.cands.find(x => x.ticker === tk); if (c && !c.circle) W.toast(t('t.circle')); } save(); W.renderFive(); W.renderNW && W.renderNW(); }
W.initFive = () => {
 const f = document.getElementById('stockForm');
 ['moat', 'mgmt'].forEach(n => f[n].addEventListener('input', () => document.getElementById(n + 'Out').textContent = f[n].value));
 f.addEventListener('submit', e => { e.preventDefault(); const g = n => parseFloat(f[n].value) || 0; const c = {ticker: f.ticker.value.trim().toUpperCase().replace(/[^A-Z0-9.\-]/g, '').slice(0, 10), name: f.name.value.trim().slice(0, 40), price: g('price'), iv: g('iv'), roic: g('roic'), de: g('de'), fcf: g('fcf'), yield: g('yield'), divyrs: g('divyrs'), moat: +f.moat.value, mgmt: +f.mgmt.value, circle: f.circle.checked}; const adv = {}; ['eps', 'bvps', 'fcfps', 'g', 'wacc', 'ic', 'estab', 'beta', 'vol', 'mu'].forEach(k => { const v = f['a_' + k].value; if (v !== '' && isFinite(+v)) adv[k] = +v; }); if (Object.keys(adv).length) c.adv = adv;
  const base = W.EX.find(x => x.ticker === c.ticker); if (!base || !c.iv) return; c.name = base.name; c.ex = 1; const was = st.cands.findIndex(x => x.ticker === c.ticker); if (was >= 0) st.cands[was] = c; else st.cands.push(c); save(); W.renderFive(); W.toast(t('t.scored', {t: c.ticker, s: W.score(c).s})); });
 const fill = () => { const c = st.cands.find(x => x.ticker === f.ticker.value) || W.EX.find(x => x.ticker === f.ticker.value); if (!c) return; ['price','iv','roic','de','fcf','yield','divyrs','moat','mgmt'].forEach(n => f[n].value = c[n]); f.circle.checked = !!c.circle; document.getElementById('moatOut').textContent = c.moat; document.getElementById('mgmtOut').textContent = c.mgmt; ['eps','bvps','fcfps','g','wacc','ic','estab','beta','vol','mu'].forEach(k => f['a_' + k].value = (c.adv && c.adv[k] != null) ? c.adv[k] : ''); };
 W.fillEx = () => { const sel = f.ticker, cur = sel.value; sel.innerHTML = W.EX.map(e => `<option value="${e.ticker}">${e.ticker} · ${esc(L(e.name))}</option>`).join(''); sel.value = cur || W.EX[0].ticker; fill(); };
 f.ticker.addEventListener('change', fill); W.fillEx();
 document.getElementById('loadExamples').addEventListener('click', () => { const ex = W.EX.map(e => ({...e, ex: 1})); st.cands = ex; st.picks = ['KO', 'BRK.B', 'ADBE', 'JNJ']; save(); W.renderFive(); W.renderNW && W.renderNW(); W.toast(t('t.ex')); });

 document.addEventListener('click', e => { const a = e.target.closest('[data-add]'), d = e.target.closest('[data-del]');
  if (a) addPick(a.dataset.add);
  if (d) { st.cands = st.cands.filter(c => c.ticker !== d.dataset.del); st.picks = st.picks.filter(x => x !== d.dataset.del); save(); W.renderFive(); W.renderNW && W.renderNW(); } });
 document.getElementById('sendToIncome').addEventListener('click', () => { const ps = W.picks(); if (!ps.length) return W.toast(t('t.need')); const y = Math.max(.5, Math.min(8, ps.reduce((s, p) => s + p.yield, 0) / ps.length)); const el = document.getElementById('inYield'); el.value = y.toFixed(1); el.dispatchEvent(new Event('input', {bubbles: true})); document.getElementById('income').scrollIntoView({behavior: 'smooth'}); });
};
})();
