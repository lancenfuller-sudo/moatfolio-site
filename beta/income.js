/* Moatfolio beta: second-income projection, bar chart, and Robinhood-style dashboard line. Illustrative math only. */
(() => {
const W = window.W, {t, o, money, nf, pct, C} = W;
const $ = id => document.getElementById(id);
let range = 20, hover = null;
const inp = () => ({start: +$('inStart').value || 0, monthly: +$('inMonthly').value || 0, y: +$('inYield').value / 100, g: +$('inGrowth').value / 100, yrs: +$('inYears').value, drip: $('inDrip').checked});
W.inp = inp;
W.sim = (p, N) => { let val = p.start, contrib = p.start, out = [], given = 0, tt = p.tithe || 0;
 for (let yr = 1; yr <= N; yr++) { let inc = 0; for (let m = 0; m < 12; m++) { val += p.monthly; contrib += p.monthly; const d = val * p.y / 12; inc += d; given += d * tt; val *= 1 + p.g / 12; if (p.drip && yr < N) val += d * (1 - tt); } out.push({yr, inc, val, contrib, given}); }
 return out; };
W.project = yrs => { const p = inp(); return W.sim(p, yrs ?? p.yrs); };
W.calcIncome = () => { const p = inp(); $('outYield').textContent = pct(p.y); $('outGrowth').textContent = pct(p.g, 0); $('outYears').textContent = p.yrs;
 document.querySelectorAll('.cur-tag').forEach(e => e.textContent = W.cur);
 const rows = W.project(), last = rows[rows.length - 1];
 $('kLabel').textContent = t('inc.kAnnual', {y: p.yrs}); $('kAnnual').textContent = money(last.inc); $('kMonthly').textContent = t('inc.perMonth', {m: money(last.inc / 12)});
 $('kContrib').textContent = money(last.contrib); $('kValue').textContent = money(last.val); $('kYoc').textContent = pct(last.inc / Math.max(1, last.contrib));
 const ms = [[100, 'inc.ms1'], [500, 'inc.ms2'], [1000, 'inc.ms3'], [2000, 'inc.ms4']].map(([m, k]) => { const r = rows.find(x => x.inc / 12 >= m); return r ? `<span>${t('inc.msY', {y: r.yr, m: money(m), l: t(k)})}</span>` : ''; }).filter(Boolean);
 $('milestones').innerHTML = ms.length ? ms.join('') : `<span>${t('inc.keep')}</span>`;
 drawIncome(rows); W.drawDash(); W.renderThrone && W.renderThrone(); W.renderLegacy && W.renderLegacy(); };
function drawIncome(rows) { const {c, w, h} = W.prep($('incomeChart')), pad = {l: 52, r: 10, t: 16, b: 26}, mx = Math.max(...rows.map(r => r.inc)) * 1.1 || 1, bw = (w - pad.l - pad.r) / rows.length;
 c.font = '10px Outfit, sans-serif'; c.fillStyle = C.slate; c.strokeStyle = 'rgba(111,227,255,.08)';
 for (let i = 0; i <= 4; i++) { const y = pad.t + i / 4 * (h - pad.t - pad.b); c.beginPath(); c.moveTo(pad.l, y); c.lineTo(w - pad.r, y); c.stroke(); c.fillText(money(mx * (1 - i / 4)), 2, y + 3); }
 rows.forEach((r, i) => { const bh = r.inc / mx * (h - pad.t - pad.b), x = pad.l + i * bw + bw * .18, y = h - pad.b - bh; const g = c.createLinearGradient(0, y, 0, h - pad.b); g.addColorStop(0, C.ice); g.addColorStop(.25, C.cyan); g.addColorStop(1, 'rgba(10,79,107,.35)'); c.fillStyle = g; c.shadowColor = C.cyan; c.shadowBlur = i === rows.length - 1 ? 18 : 6; c.fillRect(x, y, bw * .64, bh); c.shadowBlur = 0;
  if (rows.length <= 20 || i % 5 === 4 || i === 0) { c.fillStyle = C.slate; c.fillText(r.yr, x + bw * .32 - 4, h - 8); } });
}
W.drawDash = () => {};
W.initIncome = () => { ['inStart', 'inMonthly', 'inYield', 'inGrowth', 'inYears', 'inDrip'].forEach(id => $(id).addEventListener('input', W.calcIncome));};
})();
