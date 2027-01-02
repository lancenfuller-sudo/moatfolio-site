/* Moatfolio beta core: i18n helpers, formatting, and canvas charts. Shared via window.W. */
(() => {
const D = window.MOAT_I18N;
const W = window.W = {};
/* Language comes from the URL path: /es/beta/ is the Spanish edition (like flowfund.ai/es/). Old ?lang= links are redirected in each page's <head>. */
W.lang = /\/es\/beta\/(index\.html)?$/.test(location.pathname) ? 'es' : 'en';
/* Other-language URL for this same beta page, keeping view/lesson/tour parameters and the hash. */
W.langUrl = l => { const es = /\/es\/beta\/(index\.html)?$/.test(location.pathname); const q = new URLSearchParams(location.search); q.delete('lang'); const s = q.toString();
  const base = l === 'es' ? (es ? './' : '../es/beta/') : (es ? '../../beta/' : './'); return base + (s ? '?' + s : '') + location.hash; };
W.cur = localStorage.getItem(window.BRAND.key + '.cur') || 'USD';
W.loc = () => W.lang === 'es' ? 'es-419' : 'en-US';
W.tok = s => typeof s !== 'string' ? s : s.replace(/\{(brand|owl|domain|sloganA|sloganB|tag2|arthur|lab)\}/g, (m, k) => { const b = window.BRAND, v = k === 'brand' ? b.name : k === 'domain' ? b.domain : b[k]; return v && typeof v === 'object' ? (v[W.lang] ?? v.en) : v; });
W.t = (k, v) => { let s = (D[W.lang] && D[W.lang][k]) ?? D.en[k] ?? k; if (v && typeof s === 'string') for (const x in v) s = s.split('{' + x + '}').join(v[x]); return W.tok(s); };
W.M = (en, es) => ({en, es});
W.L = m => W.tok((m && typeof m === 'object' && 'en' in m) ? (m[W.lang] ?? m.en) : m);
W.o = (en, es) => W.tok(W.lang === 'es' ? es : en);
W.money = (n, d = 0) => { try { return new Intl.NumberFormat(W.loc(), {style: 'currency', currency: W.cur, maximumFractionDigits: d, minimumFractionDigits: d}).format(n); } catch (e) { return W.cur + ' ' + W.nf(n, d); } };
W.nf = (n, d = 0) => new Intl.NumberFormat(W.loc(), {maximumFractionDigits: d, minimumFractionDigits: d}).format(n);
W.pct = (n, d = 1) => new Intl.NumberFormat(W.loc(), {style: 'percent', maximumFractionDigits: d, minimumFractionDigits: d}).format(n);
W.esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
W.C = {core: '#0B1620', ice: '#066174', hi: '#0077B3', cyan: '#0077B3', brand: '#0099D6', deep: '#0078A8', fill: '#D3EEFB', slate: '#384047', neg: '#BA0A1B', caution: '#0B1620'};
W.SLICE = ['#0099D6', '#0F6B90', '#0078A8', '#0B1620', '#BA0A1B'];
W.rng = seed => { let s = 0; for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let x = s; x = Math.imul(x ^ x >>> 15, x | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
W.series = s => String(s).split(/[\s,;]+/).filter(x => x !== '').map(Number).filter(isFinite);
W.mean = a => a.reduce((s, x) => s + x, 0) / a.length;
W.sd = a => { const m = W.mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
W.prep = cv => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); const w = Math.max(10, r.width), h = Math.max(10, r.height); cv.width = w * dpr; cv.height = h * dpr; const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); return {c, w, h}; };
W.toast = msg => { let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); } el.textContent = msg; el.classList.add('show'); clearTimeout(W._tt); W._tt = setTimeout(() => el.classList.remove('show'), 2600); };
W.spark = (vals, up) => { const w = 90, h = 30, mn = Math.min(...vals), mx = Math.max(...vals), r = mx - mn || 1; const pts = vals.map((v, i) => `${(i / (vals.length - 1) * w).toFixed(1)},${(h - 3 - (v - mn) / r * (h - 6)).toFixed(1)}`).join(' '); const col = up ? W.C.cyan : W.C.neg; return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 3px ${col})"/></svg>`; };
/* Generic glowing line chart used by Lab cards */
W.lineChart = (cv, pts, opt = {}) => { const {c, w, h} = W.prep(cv), C = W.C, pad = {l: 44, r: 12, t: 14, b: 26}; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); if (opt.goal != null) ys.push(opt.goal); const x0 = Math.min(...xs), x1 = Math.max(...xs); let y0 = Math.min(...ys), y1 = Math.max(...ys); if (y0 === y1) { y0 -= 1; y1 += 1; } const yr = y1 - y0; y0 -= yr * .08; y1 += yr * .08; const X = x => pad.l + (x - x0) / (x1 - x0 || 1) * (w - pad.l - pad.r), Y = y => pad.t + (1 - (y - y0) / (y1 - y0)) * (h - pad.t - pad.b);
 c.font = '10px Outfit, sans-serif'; c.fillStyle = C.slate; c.strokeStyle = 'rgba(7,112,137,0.1)'; c.lineWidth = 1;
 for (let i = 0; i <= 4; i++) { const v = y0 + (y1 - y0) * i / 4, y = Y(v); c.beginPath(); c.moveTo(pad.l, y); c.lineTo(w - pad.r, y); c.stroke(); c.fillText(Math.abs(v) >= 1000 ? W.nf(v / 1000, 0) + 'k' : W.nf(v, Math.abs(v) < 10 ? 1 : 0), 4, y + 3); }
 if (y0 < 0 && y1 > 0) { c.strokeStyle = 'rgba(6,116,116,0.35)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(pad.l, Y(0)); c.lineTo(w - pad.r, Y(0)); c.stroke(); c.setLineDash([]); }
 if (opt.goal != null) { c.strokeStyle = C.ice; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(pad.l, Y(opt.goal)); c.lineTo(w - pad.r, Y(opt.goal)); c.stroke(); c.setLineDash([]); c.fillStyle = C.ice; c.fillText(W.o('Goal', 'Meta'), pad.l + 4, Y(opt.goal) - 5); }
 if (opt.xl) c.fillText(opt.xl, w - pad.r - c.measureText(opt.xl).width, h - 6);
 const g = c.createLinearGradient(0, pad.t, 0, h - pad.b); g.addColorStop(0, 'rgba(0,153,214,0.35)'); g.addColorStop(1, 'rgba(0,153,214,0)');
 c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.lineTo(X(x1), h - pad.b); c.lineTo(X(x0), h - pad.b); c.closePath(); c.fillStyle = g; c.fill();
 c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.strokeStyle = C.cyan; c.lineWidth = 2; c.shadowColor = C.cyan; c.shadowBlur = 10; c.stroke(); c.shadowBlur = 0;
 if (opt.mark) { const [a, av, b, bv] = opt.mark; c.strokeStyle = C.neg; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(X(a), Y(av)); c.lineTo(X(b), Y(bv)); c.stroke(); c.setLineDash([]); [[a, av], [b, bv]].forEach(([x, y]) => { c.beginPath(); c.arc(X(x), Y(y), 4, 0, 7); c.fillStyle = C.neg; c.fill(); }); }
};
W.scatter = (cv, pts, pf) => { const {c, w, h} = W.prep(cv), C = W.C, pad = {l: 40, r: 14, t: 14, b: 28}; const all = pts.concat([pf]); const sx = all.map(p => p.s), rx = all.map(p => p.r); const s0 = 0, s1 = Math.max(...sx) * 1.15, r0 = Math.min(0, ...rx), r1 = Math.max(...rx) * 1.2; const X = s => pad.l + (s - s0) / (s1 - s0) * (w - pad.l - pad.r), Y = r => pad.t + (1 - (r - r0) / (r1 - r0)) * (h - pad.t - pad.b);
 c.font = '10px Outfit, sans-serif'; c.strokeStyle = 'rgba(7,112,137,0.1)'; c.fillStyle = C.slate;
 for (let i = 0; i <= 4; i++) { const y = pad.t + i / 4 * (h - pad.t - pad.b); c.beginPath(); c.moveTo(pad.l, y); c.lineTo(w - pad.r, y); c.stroke(); c.fillText(W.nf(r1 - (r1 - r0) * i / 4, 0) + '%', 4, y + 3); }
 c.fillText(W.o('Risk σ →', 'Riesgo σ →'), w - pad.r - 60, h - 8); c.fillText(W.o('E(R) ↑', 'E(R) ↑'), pad.l + 4, pad.t + 10);
 pts.forEach(p => { c.beginPath(); c.arc(X(p.s), Y(p.r), 6, 0, 7); c.fillStyle = 'rgba(7,112,137,0.25)'; c.fill(); c.strokeStyle = C.hi; c.lineWidth = 1.5; c.stroke(); c.fillStyle = C.ice; c.fillText(p.n, X(p.s) + 9, Y(p.r) + 3); });
 c.beginPath(); c.arc(X(pf.s), Y(pf.r), 8, 0, 7); c.fillStyle = C.core; c.shadowColor = C.cyan; c.shadowBlur = 16; c.fill(); c.shadowBlur = 0; c.fillStyle = C.core; c.font = '600 11px Outfit, sans-serif'; c.fillText(W.o('Table', 'Mesa'), X(pf.s) + 11, Y(pf.r) - 8);
};
})();
