/* Moatfolio beta: Camelot Score engine, the Round Table council of 10 knights, and Archimedes' news desk.
   EDUCATION ONLY. All data is EXAMPLE data. Formulas are explained in our own words. */
(() => {
const W = window.W, {M, L, o, money, nf, pct, esc} = W;
const RF = .04, CAP = .35, COUNCIL_W = .15, FF = 'https://flowfund.ai';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lin = (x, a, b) => clamp((x - a) / (b - a));
W.RF = RF; W.CAP = CAP; W.COUNCIL_W = COUNCIL_W;
/* ---- Arthur: the example user (a role label, not a real person) ---- */
W.ARTHUR = {goalMonthly: 1500, horizon: 20, risk: 'moderate', legacy: 500000, legacyYears: 25, start: 25000, monthly: 600, yield: 3.2, growth: 6, step: 2};
/* ---- Extra example fundamentals for the EXAMPLE companies (all fictional) ---- */
W.EXP = {
 JNJ: {eps: 6.6, bvps: 34, fcfps: 8.5, g: 5, wacc: 7, ic: 27, estab: 5, beta: .5, vol: 15, mu: 7},
 KO: {eps: 3.0, bvps: 6.3, fcfps: 2.2, g: 4, wacc: 7, ic: 12, estab: 5, beta: .6, vol: 15, mu: 7},
 'BRK.B': {eps: 22, bvps: 330, fcfps: 18, g: 6, wacc: 8, ic: 40, estab: 5, beta: .9, vol: 17, mu: 9},
 ADBE: {eps: 17, bvps: 40, fcfps: 20, g: 9, wacc: 9, ic: 30, estab: 4, beta: 1.2, vol: 30, mu: 11},
 EXRAIL: {eps: 6.4, bvps: 52, fcfps: 5.6, g: 6, wacc: 8, ic: 9, estab: 4, beta: .9, vol: 19, mu: 9},
 EXSODA: {eps: 3.1, bvps: 16, fcfps: 3.0, g: 5, wacc: 7, ic: 12, estab: 5, beta: .6, vol: 15, mu: 8},
 EXINSR: {eps: 3.6, bvps: 38, fcfps: 4.0, g: 6, wacc: 8.5, ic: 20, estab: 4, beta: .8, vol: 18, mu: 10},
 EXCNDY: {eps: 2.4, bvps: 11, fcfps: 2.5, g: 5, wacc: 8, ic: 15, estab: 4, beta: .7, vol: 17, mu: 9},
 EXADR: {eps: 1.5, bvps: 14, fcfps: 1.6, g: 4, wacc: 10, ic: 5, estab: 3, beta: 1.1, vol: 26, mu: 10},
 EXUTIL: {eps: 4.4, bvps: 55, fcfps: 2.2, g: 3, wacc: 7, ic: 3.2, estab: 4, beta: .5, vol: 16, mu: 6},
 EXHYPE: {eps: -.8, bvps: 12, fcfps: -.5, g: 15, wacc: 12, ic: .8, estab: 1, beta: 1.9, vol: 60, mu: 12}
};
/* ---- Simulated monthly return series (60 months), seeded so the demo is stable ---- */
const gauss = r => { let u = 0, v = 0; while (!u) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const mean = a => a.reduce((s, x) => s + x, 0) / a.length, sdv = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const MKT = (() => { const r = W.rng('MKT-camelot'), a = []; for (let i = 0; i < 60; i++) a.push(.0085 + .042 * gauss(r)); [-.09, -.07, -.06].forEach((x, i) => a[28 + i] = x); return a; })();
const SDM = sdv(MKT), cache = {};
const fieldKeys = ['eps', 'bvps', 'fcfps', 'g', 'wacc', 'ic', 'estab', 'beta', 'vol', 'mu'];
W.profile = c => { const a = {...(W.EXP[c.ticker] || {}), ...(c.adv || {})}, pr = c.price || 1, d = {eps: pr / 18, bvps: pr / 3, fcfps: pr * .05, g: 5, wacc: 9, ic: 8, estab: 3, beta: 1, vol: 25, mu: 9}, P = {assumed: []};
 fieldKeys.forEach(k => { if (a[k] == null || isNaN(a[k])) { P[k] = d[k]; P.assumed.push(k); } else P[k] = +a[k]; });
 const key = [c.ticker, P.beta, P.vol, P.mu].join('|');
 if (!cache[key]) { const r = W.rng(c.ticker + '-ret'), rfm = RF / 12, sig = P.vol / 100 / Math.sqrt(12), idio = Math.sqrt(Math.max(sig * sig - P.beta ** 2 * SDM ** 2, (.3 * sig) ** 2));
  let s = MKT.map(m => rfm + P.beta * (m - rfm) + idio * gauss(r)); const sh = P.mu / 100 / 12 - mean(s); s = s.map(x => x + sh); cache[key] = s; }
 P.ret = cache[key];
 const s = P.ret, m = mean(s), sd = sdv(s), ex = m * 12 - RF, av = sd * Math.sqrt(12);
 P.annRet = m * 12; P.annVol = av; P.sharpe = av ? ex / av : 0;
 const dd = Math.sqrt(mean(s.map(x => Math.min(0, x - RF / 12) ** 2))) * Math.sqrt(12); P.dsd = dd; P.sortino = dd ? ex / dd : 0;
 let pk = 1, v = 1, mdd = 0; s.forEach(x => { v *= 1 + x; pk = Math.max(pk, v); mdd = Math.max(mdd, 1 - v / pk); }); P.mdd = mdd;
 const mm = mean(MKT); P.betaM = s.reduce((q, x, i) => q + (x - m) * (MKT[i] - mm), 0) / MKT.reduce((q, x) => q + (x - mm) ** 2, 0);
 P.excess = ex; P.kFull = av ? Math.max(0, ex / (av * av)) : 0; P.kHalf = P.kFull / 2;
 P.mom12 = s.slice(-12).reduce((q, x) => q * (1 + x), 1) - 1;
 return P; };
W.corr = (a, b) => { const ma = mean(a), mb = mean(b); let sab = 0, sa = 0, sb = 0; a.forEach((x, i) => { sab += (x - ma) * (b[i] - mb); sa += (x - ma) ** 2; sb += (b[i] - mb) ** 2; }); return sab / Math.sqrt(sa * sb || 1); };
W.MKT = MKT;
/* ---- Archimedes' news desk (illustrative, seeded by ticker + day) ---- */
const NEWS = {
 pre: [[1, 'Guidance raised overnight', 'Guía elevada durante la noche'], [1, 'Dividend raised', 'Dividendo aumentado'], [0, 'No material news', 'Sin noticias relevantes'], [0, 'Earnings date in two weeks', 'Reporte de resultados en dos semanas'], [-1, 'Analyst downgrade', 'Rebaja de un analista'], [-1, 'Guidance trimmed overnight', 'Guía recortada durante la noche']],
 mkt: [[1, 'Insider purchase disclosed', 'Compra de un directivo divulgada'], [1, 'Buyback announced', 'Recompra de acciones anunciada'], [0, 'Investor day scheduled', 'Día del inversionista programado'], [0, 'Dividend declared, unchanged', 'Dividendo declarado, sin cambios'], [-1, 'Competitor price cut', 'Competidor recorta precios'], [-1, 'Insider sale disclosed', 'Venta de un directivo divulgada']],
 post: [[1, 'Earnings beat after hours', 'Resultados superan lo esperado tras el cierre'], [1, 'Dividend raised after the close', 'Dividendo aumentado tras el cierre'], [0, 'Annual letter published', 'Carta anual publicada'], [0, 'No filings today', 'Sin reportes hoy'], [-1, 'Earnings miss after hours', 'Resultados por debajo de lo esperado tras el cierre'], [-1, 'Regulatory inquiry disclosed', 'Consulta regulatoria divulgada']]
};
W.news = (p, ses) => { if (p.real) return {s: 0, m: M('Simulated headline: no real news (example data)', 'Titular simulado: sin noticias reales (datos de ejemplo)'), ses}; const day = new Date().toISOString().slice(0, 10), r = W.rng(p.ticker + ses + day + 'news'), x = r(), list = NEWS[ses], band = x < .33 ? 1 : x < .73 ? 0 : -1, pool = list.filter(n => n[0] === band), n = pool[Math.floor(r() * pool.length)]; return {s: n[0], m: M(n[1], n[2]), ses}; };
W.alerts = (ps, ses) => ps.map(p => ({p, ...W.news(p, ses)}));
/* ---- Camelot Score components ---- */
const dcfOf = (P) => { if (P.fcfps <= 0) return 0; const r = Math.max(P.wacc, 6) / 100, g = clamp(P.g, 0, 12) / 100, gt = .03; let pv = 0, x = P.fcfps; for (let k = 1; k <= 10; k++) { x *= 1 + g; pv += x / (1 + r) ** k; } return pv + x * (1 + gt) / (r - gt) / (1 + r) ** 10; };
const mosOf = (iv, pr) => iv > 0 ? clamp((iv - pr) / iv, -1, 1) : -1;
function components(c, P) {
 const gn = P.eps > 0 && P.bvps > 0 ? Math.sqrt(22.5 * P.eps * P.bvps) : 0, dc = dcfOf(P), mIV = mosOf(c.iv, c.price), mG = mosOf(gn, c.price), mD = mosOf(dc, c.price), mc = .5 * mIV + .25 * mD + .25 * mG;
 const spread = c.roic - P.wacc, kc = Math.min(P.kHalf, CAP);
 const link = FF;
 return [
 {id: 'mos', w: 20, p: lin(mc, -.1, .33), raw: `${pct(mc, 0)}`, sub: o(`Your estimate ${pct(mIV, 0)} · Graham number ${gn ? money(gn, 0) + ' (' + pct(mG, 0) + ')' : 'n/a'} · DCF ${dc ? money(dc, 0) + ' (' + pct(mD, 0) + ')' : 'n/a'}`, `Tu estimado ${pct(mIV, 0)} · Número de Graham ${gn ? money(gn, 0) + ' (' + pct(mG, 0) + ')' : 'n/d'} · DCF ${dc ? money(dc, 0) + ' (' + pct(mD, 0) + ')' : 'n/d'}`),
  n: M('Margin of safety', 'Margen de seguridad'), f: 'MoS = (value − price) ÷ value',
  e: M('How far today\'s price sits below value. We blend three yardsticks: your own estimate (50%), a ten-year cash-flow model (25%) and Graham\'s earnings-and-book ceiling (25%). 33%+ earns full marks; at or below −10% earns none. Graham\'s ceiling is harsh on asset-light businesses, so it only carries a quarter of the weight.', 'Qué tan por debajo del valor está el precio de hoy. Combinamos tres vara de medir: tu propio estimado (50%), un modelo de flujo de caja a diez años (25%) y el techo de Graham basado en utilidades y libros (25%). 33% o más da el puntaje completo; −10% o menos, nada. El techo de Graham es duro con negocios ligeros en activos, por eso pesa solo una cuarta parte.')},
 {id: 'moat', w: 15, p: lin(spread, 0, 10), raw: `${spread >= 0 ? '+' : ''}${nf(spread, 1)} pts`, sub: o(`ROIC ${nf(c.roic, 0)}% vs. cost of capital (WACC) ${nf(P.wacc, 1)}%`, `ROIC ${nf(c.roic, 0)}% vs. costo de capital (WACC) ${nf(P.wacc, 1)}%`),
  n: M('Moat spread (ROIC − WACC)', 'Brecha del foso (ROIC − WACC)'), f: 'spread = ROIC − WACC',
  e: M('A moat shows up as earning more on invested money than that money costs. Zero or negative spread means no moat; a spread of 10 points or more earns full marks.', 'Un foso se nota cuando el dinero invertido rinde más de lo que cuesta. Una brecha de cero o negativa significa que no hay foso; 10 puntos o más da el puntaje completo.')},
 {id: 'bal', w: 12, p: .5 * (1 - lin(c.de, .5, 2.5)) + .5 * lin(P.ic, 1.5, 10), raw: `D/E ${nf(c.de, 1)} · ${nf(P.ic, 1)}×`, sub: o('Debt-to-equity and interest coverage (earnings ÷ interest)', 'Deuda/capital y cobertura de intereses (utilidad ÷ intereses)'),
  n: M('Debt & interest coverage', 'Deuda y cobertura de intereses'), f: 'coverage = EBIT ÷ interest expense',
  e: M('Low debt and comfortable coverage keep a business from being forced to sell at the worst time. D/E at or under 0.5 and coverage of 10× or more earn full marks; D/E over 2.5 or coverage under 1.5× earns none.', 'Poca deuda y buena cobertura evitan que un negocio se vea obligado a vender en el peor momento. D/C de 0.5 o menos y cobertura de 10× o más dan el puntaje completo; D/C mayor a 2.5 o cobertura menor a 1.5× no suma nada.')},
 {id: 'est', w: 8, p: (P.estab - 1) / 4, raw: `${nf(P.estab, 0)} / 5`, sub: o('Rating of how steady ten years of earnings were (5 = very steady)', 'Calificación de qué tan estables fueron diez años de utilidades (5 = muy estables)'),
  n: M('Earnings stability', 'Estabilidad de utilidades'), f: 'steadiness ≈ 1 − (swings in EPS ÷ average EPS)',
  e: M('Businesses whose profits wobble are harder to value and harder to hold through a bad year. Steadier earnings earn more points.', 'Los negocios cuyas utilidades se tambalean son más difíciles de valuar y de mantener en un mal año. Utilidades más estables suman más puntos.')},
 {id: 'sha', w: 10, p: lin(P.sharpe, 0, 1), raw: nf(P.sharpe, 2), sub: o(`Return ${pct(P.annRet, 1)} vs. cash ${pct(RF, 1)}, volatility ${pct(P.annVol, 1)}`, `Rendimiento ${pct(P.annRet, 1)} vs. efectivo ${pct(RF, 1)}, volatilidad ${pct(P.annVol, 1)}`),
  n: M('Sharpe ratio', 'Razón de Sharpe'), f: 'Sharpe = (annual return − cash rate) ÷ volatility',
  e: M('Extra return earned per unit of bumpiness. Computed here from 60 simulated monthly returns. 0 or lower earns nothing; 1.0 or higher earns full marks.', 'Rendimiento extra ganado por cada unidad de turbulencia. Se calcula aquí con 60 rendimientos mensuales simulados. 0 o menos no suma; 1.0 o más da el puntaje completo.')},
 {id: 'sor', w: 8, p: lin(P.sortino, 0, 1.5), raw: nf(P.sortino, 2), sub: o(`Downside volatility ${pct(P.dsd, 1)}`, `Volatilidad a la baja ${pct(P.dsd, 1)}`),
  n: M('Sortino ratio', 'Razón de Sortino'), f: 'Sortino = (annual return − cash rate) ÷ downside volatility',
  e: M('Like Sharpe, but only the bad months count as risk. Owners rarely mind surprise gains. 1.5 or more earns full marks.', 'Como Sharpe, pero solo los meses malos cuentan como riesgo. A los dueños casi nunca les molestan las sorpresas buenas. 1.5 o más da el puntaje completo.')},
 {id: 'mdd', w: 8, p: 1 - lin(P.mdd, .10, .55), raw: `−${pct(P.mdd, 0)}`, sub: o('Worst peak-to-trough fall in the 60 months', 'Peor caída de pico a valle en los 60 meses'),
  n: M('Maximum drawdown', 'Caída máxima'), f: 'drawdown = 1 − value ÷ highest value so far',
  e: M('The deepest hole the stock fell into before recovering. A fall of 10% or less earns full marks; 55% or more earns none.', 'El hoyo más profundo en el que cayó la acción antes de recuperarse. Una caída de 10% o menos da el puntaje completo; 55% o más no suma nada.')},
 {id: 'bet', w: 5, p: 1 - lin(P.betaM, .7, 1.6), raw: nf(P.betaM, 2), sub: o('Sensitivity to the overall market', 'Sensibilidad al mercado en general'),
  n: M('Beta', 'Beta'), f: 'beta = covariance(stock, market) ÷ variance(market)',
  e: M('How much the stock tends to move when the market moves. Under 0.7 earns full marks; 1.6 or more earns none.', 'Cuánto tiende a moverse la acción cuando se mueve el mercado. Menos de 0.7 da el puntaje completo; 1.6 o más no suma nada.')},
 {id: 'kel', w: 14, p: kc / CAP, raw: `${pct(kc, 0)}`, sub: o(`Full Kelly ${pct(P.kFull, 0)} · half-Kelly ${pct(P.kHalf, 0)} · cap ${pct(CAP, 0)}`, `Kelly completo ${pct(P.kFull, 0)} · medio Kelly ${pct(P.kHalf, 0)} · tope ${pct(CAP, 0)}`),
  n: M('Kelly sizing (edge)', 'Tamaño Kelly (ventaja)'), f: 'full Kelly ≈ (expected return − cash) ÷ variance',
  e: M('Kelly says how much to bet when you have an edge. We use half of it (full Kelly is wildly aggressive) and cap any one name at 35% for a 3–5 stock portfolio. No edge means 0%. The bigger the capped half-Kelly, the more points.', 'Kelly indica cuánto apostar cuando tienes una ventaja. Usamos la mitad (el Kelly completo es muy agresivo) y limitamos cualquier acción a 35% en un portafolio de 3 a 5. Sin ventaja es 0%. Mientras mayor el medio Kelly limitado, más puntos.')}
 ].map(x => ({...x, link, pts: x.p * x.w})); }
/* ---- The council of 10 knights ---- */
const KN = [
 {id: 'moat', n: M('Sir Moat', 'Sir Foso'), d: M('ROIC vs. WACC', 'ROIC vs. WACC'), v: (c, P) => { const s = c.roic - P.wacc; return {v: s >= 6 ? 1 : s >= 2 ? 0 : -1, why: o(`ROIC ${nf(c.roic, 0)}% vs. WACC ${nf(P.wacc, 1)}%: a ${nf(s, 1)}-point spread.`, `ROIC ${nf(c.roic, 0)}% vs. WACC ${nf(P.wacc, 1)}%: brecha de ${nf(s, 1)} puntos.`)}; }},
 {id: 'mar', n: M('Sir Margin', 'Sir Margen'), d: M('Margin of safety', 'Margen de seguridad'), v: (c, P, x) => ({v: x.mc >= .25 ? 1 : x.mc >= .05 ? 0 : -1, why: o(`Blended margin of safety is ${pct(x.mc, 0)}.`, `El margen de seguridad combinado es ${pct(x.mc, 0)}.`)})},
 {id: 'led', n: M('Sir Ledger', 'Sir Libro'), d: M('Balance sheet', 'Balance'), v: (c, P) => ({v: c.de <= 1 && P.ic >= 6 ? 1 : c.de <= 2 && P.ic >= 3 ? 0 : -1, why: o(`Debt/equity ${nf(c.de, 1)}, interest covered ${nf(P.ic, 1)}×.`, `Deuda/capital ${nf(c.de, 1)}, intereses cubiertos ${nf(P.ic, 1)}×.`)})},
 {id: 'ste', n: M('Sir Steward', 'Sir Mayordomo'), d: M('Management & capital allocation', 'Dirección y asignación de capital'), v: (c, P) => { const s = c.mgmt + (c.divyrs >= 10 ? .5 : 0) + (c.roic > P.wacc ? .5 : 0); return {v: s >= 4.5 ? 1 : s >= 3.5 ? 0 : -1, why: o(`Candor rated ${c.mgmt}/5, ${c.divyrs} years of dividend growth, ROIC ${c.roic > P.wacc ? 'above' : 'below'} the cost of capital.`, `Franqueza ${c.mgmt}/5, ${c.divyrs} años de dividendos crecientes, ROIC ${c.roic > P.wacc ? 'por encima' : 'por debajo'} del costo de capital.`)}; }},
 {id: 'har', n: M('Sir Harvest', 'Sir Cosecha'), d: M('Dividends & FCF yield', 'Dividendos y rendimiento FCF'), v: (c, P) => { const fy = P.fcfps / c.price, ok1 = c.yield >= 1.5, ok2 = fy >= .04; return {v: ok1 && ok2 ? 1 : ok1 || ok2 ? 0 : -1, why: o(`Dividend yield ${nf(c.yield, 1)}%, free-cash-flow yield ${pct(fy, 1)}.`, `Rendimiento por dividendo ${nf(c.yield, 1)}%, rendimiento de flujo de caja libre ${pct(fy, 1)}.`)}; }},
 {id: 'sty', n: M('Sir Steady', 'Sir Estable'), d: M('Earnings stability', 'Estabilidad de utilidades'), v: (c, P) => ({v: P.estab >= 4 ? 1 : P.estab >= 3 ? 0 : -1, why: o(`Earnings steadiness rated ${nf(P.estab, 0)}/5.`, `Estabilidad de utilidades ${nf(P.estab, 0)}/5.`)})},
 {id: 'sen', n: M('Sir Sentinel', 'Sir Centinela'), d: M('News & sentiment (the Watchtower)', 'Noticias y sentimiento (La Atalaya)'), v: c => { const ns = ['pre', 'mkt', 'post'].map(s => W.news(c, s)), ln = W.liveNet ? W.liveNet(c.ticker) : 0, net = ns.reduce((q, n) => q + n.s, 0) + ln; return {v: net >= 1 ? 1 : net === 0 ? 0 : -1, why: o(`Pre-market, market hours and after hours net ${net > 0 ? '+' : ''}${net}: ${ns.map(n => L(n.m)).join('; ')}.`, `Premercado, mercado y después del cierre suman ${net > 0 ? '+' : ''}${net}: ${ns.map(n => L(n.m)).join('; ')}.`)}; }, w: .5},
 {id: 'val', n: M('Sir Valor', 'Sir Valor'), d: M('Risk: Sharpe, volatility, drawdown', 'Riesgo: Sharpe, volatilidad, caída'), v: (c, P) => ({v: P.sharpe >= .6 && P.mdd <= .30 ? 1 : P.sharpe < .2 || P.mdd > .5 ? -1 : 0, why: o(`Sharpe ${nf(P.sharpe, 2)}, volatility ${pct(P.annVol, 0)}, worst drawdown −${pct(P.mdd, 0)}.`, `Sharpe ${nf(P.sharpe, 2)}, volatilidad ${pct(P.annVol, 0)}, peor caída −${pct(P.mdd, 0)}.`)})},
 {id: 'mea', n: M('Sir Measure', 'Sir Medida'), d: M('Kelly sizing', 'Tamaño Kelly'), v: (c, P) => ({v: P.kHalf >= .15 ? 1 : P.kHalf >= .05 ? 0 : -1, why: o(`Half-Kelly is ${pct(P.kHalf, 0)} (capped at ${pct(CAP, 0)} for a 3–5 stock portfolio).`, `El medio Kelly es ${pct(P.kHalf, 0)} (limitado a ${pct(CAP, 0)} en un portafolio de 3 a 5).`)})},
 {id: 'pat', n: M('Sir Patience', 'Sir Paciencia'), d: M('Mr. Market: price vs. value', 'Sr. Mercado: precio vs. valor'), v: c => { const P = W.profile(c), r = c.price / c.iv; return {v: r <= 1 && P.mom12 < .2 ? 1 : r > 1.05 ? -1 : 0, why: o(`Price is ${pct(r, 0)} of your value estimate; the last 12 months moved ${P.mom12 >= 0 ? '+' : ''}${pct(P.mom12, 0)}. Do not chase.`, `El precio es ${pct(r, 0)} de tu estimado de valor; los últimos 12 meses se movieron ${P.mom12 >= 0 ? '+' : ''}${pct(P.mom12, 0)}. No persigas el precio.`)}; }}
];
W.KNIGHTS = KN;
const KKEY = window.BRAND.key + '.knights.v1'; let kcfg; try { kcfg = JSON.parse(localStorage.getItem(KKEY)) || {}; } catch (e) { kcfg = {}; }
W.kcfg = id => { const d = KN.find(k => k.id === id), c = kcfg[id] || {}; return {on: c.on !== false, w: c.w ?? d.w ?? 1}; };
W.setK = (id, o2) => { kcfg[id] = {...W.kcfg(id), ...o2}; localStorage.setItem(KKEY, JSON.stringify(kcfg)); };
W.camelot = c0 => { const c = {...c0, price: W.livePrice ? W.livePrice(c0) : c0.price}; const P = W.profile(c), comps = components(c, P), mc = .5 * mosOf(c.iv, c.price) + .25 * mosOf(dcfOf(P), c.price) + .25 * mosOf(P.eps > 0 && P.bvps > 0 ? Math.sqrt(22.5 * P.eps * P.bvps) : 0, c.price);
 const votes = KN.map(k => { const r = k.v(c, P, {mc}), cf = W.kcfg(k.id); return {k, v: r.v, why: r.why, on: cf.on, w: cf.w}; });
 const on = votes.filter(v => v.on && v.w > 0), sw = on.reduce((s, v) => s + v.w, 0), sc = sw ? on.reduce((s, v) => s + v.w * v.v, 0) / sw : 0, cp = (sc + 1) / 2 * 100;
 const quant = comps.reduce((s, x) => s + x.pts, 0), score = Math.round(sw ? (1 - COUNCIL_W) * quant + COUNCIL_W * cp : quant);
 const cnt = x => on.filter(v => v.v === x).length, verdict = sc >= .35 ? 'buy' : sc <= -.2 ? 'avoid' : 'hold';
 const frac = {conservative: .25, moderate: .5, growth: .75}[W.profileCfg().risk] || .5, sugg = Math.min(CAP, frac * P.kFull);
 return {P, comps, quant, councilPct: cp, score, votes, buy: cnt(1), hold: cnt(0), avoid: cnt(-1), cs: sc, verdict, used: on.length, kelly: {full: P.kFull, half: P.kHalf, sugg, frac}}; };
/* ---- profile (goals) + calls (Your Call, Arthur) ---- */
const PKEY = window.BRAND.key + '.profile.v1', CKEY = window.BRAND.key + '.calls.v1'; let prof, calls;
try { prof = JSON.parse(localStorage.getItem(PKEY)); } catch (e) {} prof = {goalMonthly: W.ARTHUR.goalMonthly, horizon: W.ARTHUR.horizon, risk: W.ARTHUR.risk, ...(prof || {})};
try { calls = JSON.parse(localStorage.getItem(CKEY)) || []; } catch (e) { calls = []; }
W.profileCfg = () => prof; W.setProfile = o2 => { prof = {...prof, ...o2}; localStorage.setItem(PKEY, JSON.stringify(prof)); };
W.calls = () => calls;
W.saveCall = (tk, call, council, thesis) => { calls = calls.filter(x => x.tk !== tk); calls.unshift({tk, call, council, thesis: thesis.slice(0, 140), at: Date.now()}); localStorage.setItem(CKEY, JSON.stringify(calls)); };
W.demoCalls = () => { const d = n => Date.now() - n * 864e5; return [
 {tk: 'EXRAIL', call: 'buy', thesis: M('Own the toll road: freight moves the economy for decades.', 'Ser dueño de la vía de peaje: el transporte mueve la economía por décadas.'), at: d(3), demo: 1},
 {tk: 'EXCNDY', call: 'hold', thesis: M('Wonderful business. I will wait for a better price.', 'Negocio extraordinario. Esperaré un mejor precio.'), at: d(9), demo: 1},
 {tk: 'EXINSR', call: 'buy', thesis: M('Float that compounds, run by honest stewards.', 'Un flotante que se capitaliza, dirigido por administradores honestos.'), at: d(15), demo: 1},
 {tk: 'EXHYPE', call: 'avoid', thesis: M('Outside my circle of competence. Passing.', 'Fuera de mi círculo de competencia. Paso.'), at: d(22), demo: 1}]; };
W.callLog = () => calls.length ? calls : W.demoCalls();
W.universe = () => { const ps = W.picks(); return ps.length ? ps : W.EX.slice(0, 3).map(e => ({...e, ex: 1})); };
W.flowLink = FF;
})();
