/* Moatfolio beta: app shell, The Watchtower, Lab, Library, Ask Archimedes, boot. */
(() => {
const W = window.W, {t, M, L, o, money, nf, pct, esc, C} = W;
const $ = id => document.getElementById(id);
const LAB = window.MOAT_LAB(W), KB = window.MOAT_KB(M), LIB = window.MOAT_LIB(M);
let currentLab = 'all', nwS = 'pre';
function applyI18n() { document.documentElement.lang = W.lang === 'es' ? 'es' : 'en';
 document.querySelectorAll('[data-i18n]').forEach(e => { const v = t(e.dataset.i18n); if (typeof v === 'string') e.textContent = v; });
 document.querySelectorAll('[data-i18n-html]').forEach(e => e.innerHTML = t(e.dataset.i18nHtml));
 document.querySelectorAll('[data-i18n-ph]').forEach(e => e.placeholder = t(e.dataset.i18nPh));
 document.querySelectorAll('.lang [data-lang-link]').forEach(a => { const l = a.dataset.langLink; if (l === W.lang) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); a.setAttribute('href', W.langUrl(l)); });
 document.querySelector('.lang')?.classList.toggle('es', W.lang === 'es');
 $('copy').textContent = t('d.copy', {y: new Date().getFullYear()}); $('currency').value = W.cur;
 document.title = t('meta.title'); const mt = (sel, v) => { const m = document.querySelector(sel); if (m) m.setAttribute('content', v); };
 mt('meta[name=description]', t('meta.desc')); mt('meta[property="og:title"]', t('meta.ogTitle')); mt('meta[property="og:description"]', t('meta.ogDesc'));
 document.querySelectorAll('[data-wordmark]').forEach(e => e.innerHTML = `<span class="wm-c">${BRAND.wordmark[0]}</span>${BRAND.wordmark[1]}<span class="wm-c wm-ai">${BRAND.wordmark[2] || ''}</span>`);
 document.querySelectorAll('[data-brand]').forEach(e => e.textContent = BRAND.name); document.querySelectorAll('a.brand').forEach(e => e.setAttribute('aria-label', BRAND.name));
 document.querySelectorAll('img[alt*="{"]').forEach(e => { e.dataset.alt = e.dataset.alt || e.alt; e.alt = W.tok(e.dataset.alt); }); }
/* ---------- The Watchtower (illustrative, seeded) ---------- */
W.renderNW = () => { const real = W.picks(), ps = real.length ? real : W.EX.slice(0, 3).map(e => ({...e, ex: 1}));
 $('nwTitle').textContent = t({pre: 'nw.preT', mkt: 'nw.mktT', post: 'nw.postT'}[nwS]);
 $('nwEx').textContent = real.length ? '' : t('nw.ex'); $('nwEx').style.display = real.length ? 'none' : '';
 const day = new Date().toISOString().slice(0, 10), news = t('nw.news'), ev = t('nw.events'), ck = t('nw.checks');
 $('nwGrid').innerHTML = ps.map((p, i) => { const r = W.rng(p.ticker + nwS + day), mv = (r() - .45) * (nwS === 'mkt' ? 3.2 : 1.8), up = mv >= 0, price = p.price * (1 + mv / 100), buy = p.iv * .8, gap = price / buy - 1;
  const vals = [100]; for (let k = 0; k < 20; k++) vals.push(vals[k] * (1 + (r() - .5 + mv / 40) * .012));
  const pick = a => a[Math.floor(r() * a.length)];
  const items = nwS === 'pre' ? [`${t('nw.over')}: ${L(W.news(p, 'pre').m)}`, (p.real ? `${t('nw.check')}: ${ck[1]}` : `${t('nw.vsbuy')}: ${t(gap >= 0 ? 'nw.above' : 'nw.below', {d: pct(Math.abs(gap), 0)})}`), `${t('nw.check')}: ${ck[0]}`]
   : nwS === 'mkt' ? [`${t('nw.range')}: ${money(price * (1 - r() * .012), 2)} – ${money(price * (1 + r() * .012), 2)}`, `${t('nw.vol')}: ${nf(70 + r() * 60, 0)}%`, (p.real ? `${t('nw.check')}: ${ck[1]}` : `${t('nw.mos')}: ${pct((p.iv - price) / p.iv, 0)}`)]
   : [`${t('nw.close')}: ${money(price, 2)}`, `${t('nw.filing')}: ${L(W.news(p, 'post').m)}`, `${t('nw.check')}: ${ck[2]}`];
  return `<div class="nw-card" style="animation-delay:${i * 70}ms"><div class="top"><span class="tk">${esc(p.ticker)}${p.ex ? ` <span class="ex">${t('ex')}</span>` : ''}</span><span class="mv ${up ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${pct(Math.abs(mv) / 100, 2)}</span></div><small class="muted">${t('nw.ind')} · ${esc(L(p.name))}</small>${W.spark(vals, up)}<ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`; }).join('');
 $('nwWisdom').textContent = t({pre: 'nw.wPre', mkt: 'nw.wMkt', post: 'nw.wPost'}[nwS]); W.nwSession = nwS; W.renderCam && W.renderCam(); };
/* ---------- Lab ---------- */
const CATS = ['all', 'value', 'risk', 'portfolio', 'alts'];
function renderLab(cat) { currentLab = cat;
 $('labTabs').innerHTML = CATS.map(c => `<button type="button" data-cat="${c}" class="${c === cat ? 'on' : ''}">${t('lab.' + c)}</button>`).join('');
 $('labGrid').innerHTML = LAB.map((x, i) => ({x, i})).filter(({x}) => cat === 'all' || x.cat === cat).map(({x, i}) => `<article class="lcard glass" data-i="${i}"><span class="cat">${t('lab.' + x.cat)}</span><h3>${L(x.t)}</h3><div class="formula">${x.f}</div><p class="mean">${L(x.m)}</p>${x.warn ? `<p class="warn">⚠ ${L(x.warn)}</p>` : ''}<div class="lin">${x.i.map(([k, lb, d, full]) => `<label class="${typeof d === 'string' || full ? 'full' : ''}">${L(lb)}<input data-k="${k}" ${typeof d === 'string' ? 'type="text"' : 'type="number" step="any"'} value="${d}"></label>`).join('')}</div>${x.chart ? '<canvas></canvas>' : ''}<div class="lout"><span class="ex">${t('ex')}</span><span class="res"></span></div><a class="ff" href="https://flowfund.ai" target="_blank" rel="noopener">${t('lab.ff')}</a></article>`).join('');
 $('labGrid').querySelectorAll('.lcard').forEach(calcCard); }
function calcCard(card) { const x = LAB[+card.dataset.i], v = {}; card.querySelectorAll('input').forEach(i => v[i.dataset.k] = i.type === 'text' ? i.value : parseFloat(i.value) || 0);
 let out; try { out = x.c(v, card.querySelector('canvas')); } catch (e) { out = '–'; } card.querySelector('.res').innerHTML = out; }
/* ---------- Library ---------- */
function renderThemes() { $('themes').innerHTML = LIB.themes.map(x => `<article class="theme glass reveal in"><div class="tico">${x.i}</div><h3>${L(x.t)}</h3><p>${L(x.p)}</p><blockquote>${L(x.q)}</blockquote><cite>${L(x.c)}</cite><p class="try">${L(x.y)}</p></article>`).join(''); }
const latest = new Date().getFullYear() - 1;
const urlFor = y => y >= 1977 && y <= 2003 ? `https://www.berkshirehathaway.com/letters/${y}.html` : y >= 2004 && y <= 2024 ? `https://www.berkshirehathaway.com/letters/${y}ltr.pdf` : 'https://www.berkshirehathaway.com/letters/letters.html';
let selY = 1996;
function renderTimeline() { let h = ''; for (let y = 1965; y <= latest; y++) h += `<button type="button" class="yr ${LIB.key[y] ? 'key' : ''} ${y === selY ? 'sel' : ''}" data-y="${y}">${y}</button>`; $('timeline').innerHTML = h; yearNote(); }
function yearNote() { const y = selY, k = LIB.key[y]; $('yearNote').innerHTML = `<b>${t('lib.letterY', {y})}</b> ${k ? L(k) : t('lib.generic')} ${y < 1977 ? `<em>${t('lib.pre')}</em> ` : ''}<a href="${urlFor(y)}" target="_blank" rel="noopener">${t('lib.read')}</a>`; }
/* ---------- Ask Archimedes ---------- */
const addMsg = (who, html, src) => { const d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = `${html}${src ? `<span class="src">${t('owl.src')}${esc(src)}</span>` : ''}`; $('chatLog').appendChild(d); $('chatLog').scrollTop = 1e6; return d; };
function ask(q) { if (!q.trim()) return; addMsg('me', esc(q)); const ty = addMsg('owl', '<span class="typing"><span></span><span></span><span></span></span>');
 const ql = q.toLowerCase(), hit = KB.find(k => k.k.test(ql));
 setTimeout(() => { ty.remove(); hit ? addMsg('owl', L(hit.a), L(hit.s)) : addMsg('owl', t('owl.miss')); }, 650); }
function resetChat() { $('chatLog').innerHTML = ''; addMsg('owl', t('owl.hello'), t('owl.helloSrc')); }
function renderChips() { $('chips').innerHTML = t('chips').map(c => `<button type="button">${esc(c)}</button>`).join(''); }
/* ---------- Background light trails ---------- */
function trails() { const cv = $('trails'); if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c = cv.getContext('2d'); let w, h; const rs = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; }; rs(); addEventListener('resize', rs);
 const T = Array.from({length: 7}, (_, i) => ({y: Math.random(), x: Math.random(), v: .0008 + Math.random() * .0016, d: i % 2 ? 1 : -1, l: 120 + Math.random() * 220}));
 (function f() { c.clearRect(0, 0, w, h); T.forEach(p => { p.x += p.v * p.d; if (p.x > 1.2) p.x = -.2; if (p.x < -.2) p.x = 1.2; const x = p.x * w, y = (.55 + p.y * .45) * h, g = c.createLinearGradient(x - p.l * p.d, y, x, y); g.addColorStop(0, 'rgba(0,153,214,0)'); g.addColorStop(1, 'rgba(6,101,116,0.75)'); c.strokeStyle = g; c.lineWidth = 1.4; c.shadowColor = '#0099D6'; c.shadowBlur = 10; c.beginPath(); c.moveTo(x - p.l * p.d, y); c.lineTo(x, y); c.stroke(); }); requestAnimationFrame(f); })(); }
/* ---------- Observers ---------- */
function observe() { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .08}); document.querySelectorAll('.reveal').forEach(e => io.observe(e));
 const map = {home: 'home', throne: 'home', dash: 'home', avalon: 'income', squire: 'owl', watch: 'watch', why: 'home', compare: 'home', five: 'five', income: 'income', lab: 'lab', library: 'lab', owl: 'owl', family: 'owl'};
 const so = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const id = e.target.id; document.querySelectorAll('.links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id)); document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('active', a.dataset.tab === map[id])); }), {rootMargin: '-45% 0px -50% 0px'});
 /* scroll-spy replaced by the view tabs (views.js) */
 const fill = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); document.querySelectorAll('input[type=range]').forEach(r => { fill(r); r.addEventListener('input', () => fill(r)); }); }
function renderLibArthur() { $('libArthur').innerHTML = `<div class="la-h"><span class="tag-ex">${o('EXAMPLE', 'EJEMPLO')}</span><b>${o('Arthur\'s reading list', 'Lista de lectura de Arturo')}</b></div><div class="la-g"><span class="done">✓ The Intelligent Investor · Mr. Market</span><span class="done">✓ ${o('Berkshire letter', 'Carta de Berkshire')} 1996</span><span class="now">◔ Seeking Wisdom · ${o('inversion', 'inversión')}</span><span>○ Security Analysis · ${o('margin of safety', 'margen de seguridad')}</span></div><p class="fine">${o('Arthur is an example user; his reading progress is example data.', 'Arturo es un usuario de ejemplo; su progreso de lectura es un dato de ejemplo.')}</p>`; }
function renderAll() { applyI18n(); W.renderFive(); W.calcIncome(); W.renderNW(); renderLab(currentLab); renderThemes(); renderTimeline(); renderChips(); renderLibArthur(); W.initLegacy(); W.renderSquire(); W.renderDash && W.renderDash(); W.renderLiveAll && W.renderLiveAll(); W.renderSheet && W.renderSheet(); W.renderTour && W.renderTour(); document.querySelectorAll('input[type=range]').forEach(r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%')); }
/* ---------- Events ---------- */
document.querySelectorAll('.lang [data-lang-link]').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem(BRAND.key + '.lang', a.dataset.langLink); } catch (e) {} }));
window.addEventListener('hashchange', () => document.querySelectorAll('.lang [data-lang-link]').forEach(a => a.setAttribute('href', W.langUrl(a.dataset.langLink))));
$('currency').addEventListener('change', e => { W.cur = e.target.value; localStorage.setItem(BRAND.key + '.cur', W.cur); renderAll(); W.toast(t('ui.currencyNote')); });
$('nwTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; nwS = b.dataset.s; $('nwTabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); W.renderNW(); });
$('labTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) renderLab(b.dataset.cat); });
$('labGrid').addEventListener('input', e => { const c = e.target.closest('.lcard'); if (c) calcCard(c); });
$('timeline').addEventListener('click', e => { const b = e.target.closest('.yr'); if (!b) return; selY = +b.dataset.y; $('timeline').querySelectorAll('.yr').forEach(x => x.classList.toggle('sel', x === b)); yearNote(); });
$('chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
$('chatForm').addEventListener('submit', e => { e.preventDefault(); ask($('chatText').value); $('chatText').value = ''; });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { W.calcIncome(); W.renderFive(); $('labGrid').querySelectorAll('.lcard').forEach(calcCard); }, 150); });
/* ---------- Boot ---------- */
W.renderAll = renderAll; W.initFive(); W.initIncome(); renderAll(); resetChat(); observe(); trails(); W.initLive(); W.initTour(); setTimeout(() => $('splash') && $('splash').classList.add('done'), /[?&]splash=0/.test(location.search) ? 0 : 1300); $('heroTour').addEventListener('click', () => W.startTour());
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === '#') e.preventDefault(); });
})();
