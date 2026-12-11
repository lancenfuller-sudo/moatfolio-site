/* Moatfolio beta: calm app shell. Five tabs (Home, Round Table, Lab, Owl, Throne), sub-pages as clean list rows,
   light/dark toggle. The feature renderers are unchanged; this layer only decides what is visible. */
(() => {
const W = window.W, {o, esc} = W;
const $ = id => document.getElementById(id), qa = s => [...document.querySelectorAll(s)], q1 = s => document.querySelector(s);
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
 crown: '<path d="M5 20V9l3 2 4-6 4 6 3-2v11zM5 20h14"/>', table: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3"/>',
 flask: '<path d="M9 3h6M10 3v6L4 19a1.5 1.5 0 001.3 2h13.4A1.5 1.5 0 0020 19l-6-10V3"/>', owl: '<circle cx="8.5" cy="11" r="3"/><circle cx="15.5" cy="11" r="3"/><path d="M4 6l3 2M20 6l-3 2M11 16l1 1.5 1-1.5"/>',
 coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.5c0-1 1-1.7 2.5-1.7s2.5.7 2.5 1.7-1 1.5-2.5 1.8-2.5.8-2.5 1.8 1 1.7 2.5 1.7 2.5-.7 2.5-1.7"/>',
 tree: '<path d="M12 21V11M12 11c-4 0-6-3-6-6 4 0 6 2 6 6zM12 14c4 0 6-3 6-6-4 0-6 2-6 6z"/>', book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13"/>',
 shield: '<path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/>', card: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
 trade: '<path d="M3 17l5-5 4 4 8-8M15 8h5v5"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>', play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>',
 sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
 grail: '<path d="M6 4h12v4a6 6 0 01-12 0zM12 14v5M8 21h8"/>', code: '<path d="M8 6l-5 6 5 6M16 6l5 6-5 6"/>', back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>'
};
/* ---- structure ---- */
const P = (id, title, els) => ({id, title, els});
const DEF = {
 home: {pages: [P('main', null, ['#simpleHome'])]},
 learn: {pages: [P('main', null, ['#learnBox'])]},
 adv: {pages: [P('main', null, ['#advMenu'])]},
 castle: {pages: [P('main', null, ['.castle-head', '#dash', '#homeCards', '#home'])]},
 five: {pages: [P('table', () => o('Candidates', 'Candidatos'), ['#five .five-layout', '#five .table-wrap']), P('council', () => o('Knights & Score', 'Caballeros y Puntaje'), ['#council']), P('method', () => o('How it works', 'Cómo funciona'), ['#five .method']), P('arthur', () => o('Ask Arthur', 'Pregunta a Arturo'), ['#arthur'])]},
 lab: {pages: [P('merlin', () => o('Ask Merlin', 'Pregunta a Merlín'), ['#merlin']), P('risk', () => o('Risk', 'Riesgo'), ['#riskLab']), P('backtest', () => o('Backtest', 'Backtest'), ['#backtest']), P('grail', () => o('Balance', 'Equilibrio'), ['#grail']), P('blackbelt', () => o('Black Belt', 'Cinturón Negro'), ['#blackbelt']), P('formulas', () => o('Formulas', 'Fórmulas'), ['#lab .cards-h', '#labTabs', '#labGrid', '#lab > .fine'])]},
 owl: {pages: [P('news', () => o('News', 'Noticias'), ['#watch']), P('ask', () => o('Ask the owl', 'Pregunta al búho'), ['#owl'])]},
 research: {pages: [P('main', null, ['#research'])]},
 throne: {pages: [P('menu', null, ['#acctMenu']), P('throne', null, ['#throne']), P('income', null, ['#income']), P('legacy', null, ['#avalon']), P('learn', null, ['#squire']), P('templar', null, ['#templar']), P('practice', null, ['#practice']), P('ips', null, ['#ips']), P('library', null, ['#library']), P('about', null, ['#why', '#compare', '#family'])]}
};
const SEG = ['five', 'lab', 'owl'];           // views that show a segmented page switcher
const cur = {home: 'main', learn: 'main', adv: 'main', castle: 'main', five: 'table', lab: 'risk', owl: 'news', research: 'main', throne: 'menu'};
let view = 'home';
const els = p => p.els.flatMap(qa);
function build() {
 // generated containers
 if (!$('homeCards')) { const d = document.createElement('div'); d.id = 'homeCards'; d.className = 'home-cards'; $('home').before(d); }
 if (!$('acctMenu')) { const d = document.createElement('section'); d.id = 'acctMenu'; d.className = 'acct-menu'; $('throne').before(d); }
 if (!$('owlSeg')) { const d = document.createElement('div'); d.id = 'owlSeg'; d.className = 'segwrap'; $('watch').before(d); }
 SEG.forEach(v => { if (v === 'owl') return; const sec = $(v === 'five' ? 'five' : 'lab'); if (!sec.querySelector(':scope > .segwrap')) { const d = document.createElement('div'); d.className = 'segwrap'; d.dataset.seg = v; const ban = sec.querySelector(':scope > .banner'); ban ? ban.after(d) : sec.prepend(d); } });
 $('owlSeg').dataset.seg = 'owl'; $('owlSeg').dataset.view = 'owl';
 for (const [v, d] of Object.entries(DEF)) d.pages.forEach(p => els(p).forEach(e => { e.dataset.view = v; e.dataset.page = p.id; }));
 // sections that wrap sub-pages carry the view only
 ['five', 'lab'].forEach(id => { const s = $(id); s.dataset.view = id; delete s.dataset.page; s.querySelectorAll(':scope > .banner,:scope > .segwrap').forEach(e => e.dataset.keep = '1'); });
 ['#five .banner', '#lab .banner'].forEach(s => { const b = q1(s); if (b) { b.dataset.view = s.includes('five') ? 'five' : 'lab'; delete b.dataset.page; } });
 // five-layout / table-wrap carry data-page=table so they hide on other pages; section itself has none.
 qa('#five > *:not(.segwrap)').forEach(e => { if (!e.dataset.page) { e.dataset.page = e.matches('.banner') ? '' : e.dataset.page; if (!e.dataset.page) delete e.dataset.page; } });
 // back bars on account sub-pages
 DEF.throne.pages.filter(p => p.id !== 'menu').forEach(p => { const first = qa(p.els[0])[0]; if (first && !first.querySelector(':scope > .backbar')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'backbar'; b.dataset.back = '1'; first.prepend(b); } });
 // banner of Throne-related sections stays small via CSS
}
function pageOf(el) { // which {view,page} shows this element?
 for (const [v, d] of Object.entries(DEF)) for (const p of d.pages) if (els(p).some(e => e === el || e.contains(el))) return {v, p: p.id};
 const sec = el.closest && el.closest('[data-view]'); if (sec) return {v: sec.dataset.view, p: cur[sec.dataset.view]};
 return null;
}
function apply() {
 qa('[data-view]').forEach(e => { if (e.tagName === 'A' || e.tagName === 'BUTTON') return; const on = e.dataset.view === view; e.classList.toggle('v-on', on); if (e.dataset.page) e.classList.toggle('p-on', on && e.dataset.page === cur[view]); });
 qa('a[data-view]').forEach(a => { const on = a.dataset.view === view || (a.dataset.view === 'adv' && !['home', 'learn', 'adv'].includes(view)); a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
 document.body.dataset.vw = view; document.body.dataset.pg = cur[view];
 segs(); document.body.classList.toggle('acct-sub', view === 'throne' && cur.throne !== 'menu');
 backLabels();
}
function segs() {
 SEG.forEach(v => qa(`.segwrap[data-seg="${v}"]`).forEach(w => { w.innerHTML = `<div class="seg" role="tablist">${DEF[v].pages.map(p => `<button type="button" role="tab" data-seg-go="${v}:${p.id}" class="${cur[v] === p.id ? 'on' : ''}" aria-selected="${cur[v] === p.id}">${esc(p.title())}</button>`).join('')}</div>`; }));
}
function backLabels() { qa('.backbar').forEach(b => { b.innerHTML = `${ic(I.back)}<span>${esc(o('Throne', 'Trono'))}</span>`; }); }
function go(v, p, scrollTo) {
 view = v; if (p) cur[v] = p; apply();
 requestAnimationFrame(() => { qa('.reveal').forEach(e => e.classList.add('in')); window.dispatchEvent(new Event('resize')); try { W.renderAll && W.renderAll(); } catch (e) {} });
 if (scrollTo) { const t = typeof scrollTo === 'string' ? q1(scrollTo) : scrollTo; setTimeout(() => t && t.scrollIntoView({behavior: 'smooth', block: 'start'}), 60); } else window.scrollTo({top: 0, behavior: 'auto'});
 W.dispatchView && W.dispatchView(v, cur[v]);
}
W.showFor = sel => { const el = q1(sel); if (!el) return; const r = pageOf(el); if (r && (r.v !== view || r.p !== cur[view])) { view = r.v; cur[r.v] = r.p; apply(); qa('.reveal').forEach(e => e.classList.add('in')); try { W.renderAll && W.renderAll(); } catch (e) {} } };
W.gotoId = id => { const el = $(id) || q1('#' + CSS.escape(id)); if (!el) return false; const r = pageOf(el); if (!r) return false; const isSec = el.matches('section[data-view]') || el.id === 'home' || el.id === 'simpleHome'; go(r.v, r.p, isSec ? null : el); return true; };
W.goView = (v, p) => go(v, p);
/* ---- menus ---- */
const row = (icon, title, sub, attr) => `<button type="button" class="mrow" ${attr}><span class="mi">${ic(icon)}</span><span class="mt"><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="mc">${ic(I.chev)}</span></button>`;
function menus() {
 $('homeCards').innerHTML = `<h3 class="list-h">${esc(o('Explore', 'Explorar'))}</h3><div class="mlist">${[
  [I.trade, o('Practice account', 'Cuenta de práctica'), o('Try buying and selling with $10,000 of pretend money', 'Practica comprar y vender con $10,000 de dinero ficticio'), 'data-go="#practice"'],
  [I.book, o('Squire research terminal', 'Terminal de investigación Escudero'), o('Tear sheets, financials, comps, charts and the QRC screen (example data)', 'Fichas, finanzas, comparables, gráficas y el filtro QRC (datos de ejemplo)'), 'data-go="#research"'],
  [I.crown, o('Ask Arthur', 'Pregunta a Arturo'), o('AI demo: drafts an example Moatfolio from the IPS', 'Demo de IA: redacta un Moatfolio de ejemplo desde el IPS'), 'data-go="#arthur"'],
  [I.flask, o('Ask Merlin', 'Pregunta a Merlín'), o('AI demo: drift, rebalance plan, risk and reward', 'Demo de IA: desvío, plan de rebalanceo, riesgo y recompensa'), 'data-go="#merlin"'],
  [I.table, o('The Round Table', 'La Mesa Redonda'), o('Ten simple tests for any business', 'Diez pruebas simples para cualquier negocio'), 'data-go="#council"'],
  [I.flask, o("Merlin's Lab", 'El Laboratorio de Merlín'), o('Risk, backtests and balance tools', 'Riesgo, backtests y herramientas de equilibrio'), 'data-go="#riskLab"'],
  [I.code, o("The Knight's Code", 'El Código del Caballero'), o('Your own written rules', 'Tus propias reglas escritas'), 'data-go="#kcode"'],
  [I.card, o('Templar card idea', 'Idea de tarjeta Templar'), o('A concept only, not an offer', 'Solo un concepto, no una oferta'), 'data-go="#templar"']].map(r => row(...r)).join('')}</div>`;
 const tt = (W.paper && W.paper.totals) ? W.paper.totals() : {cash: 10000, total: 10000};
 $('acctMenu').innerHTML = `<div class="acct-head"><span class="acct-ic">${ic(I.crown)}</span><div><h2>${esc(o('King Arthur', 'Rey Arturo'))}</h2><small>${esc(o('Example user · all numbers are made up', 'Usuario de ejemplo · todos los números son inventados'))}</small></div></div>
 <button type="button" class="acct-bal" data-go="#practice"><span class="muted">${esc(o('Practice account', 'Cuenta de práctica'))} · ${esc(o('simulated', 'simulado'))}</span><b>${W.money(tt.total, 2)}</b><span class="bp-line">${esc(o('Buying power', 'Poder de compra'))} <b>${W.money(tt.cash, 2)}</b></span></button>
 <div class="mlist">${[
  [I.crown, o('Throne room', 'Sala del trono'), o('Goal, holdings and decisions', 'Meta, posiciones y decisiones'), 'data-go="#throne"'],
  [I.trade, o('Practice account', 'Cuenta de práctica'), o('Simulated trades and options. No real money', 'Operaciones y opciones simuladas. Sin dinero real'), 'data-go="#practice"'],
  [I.coin, o('Treasury', 'Tesorería'), o('Your second-income plan', 'Tu plan de segundo ingreso'), 'data-go="#income"'],
  [I.tree, o("Arthur's Legacy & Tithe", 'Legado de Arturo y Diezmo'), o('Long-term plan and giving', 'Plan a largo plazo y generosidad'), 'data-go="#avalon"'],
  [I.code, o('Investment Policy Statement (IPS)', 'Declaración de Política de Inversión (IPS)'), o("Arthur's example IPS · the Knight's Code", 'IPS de ejemplo de Arturo · el Código del Caballero'), 'data-go="#ips"'],
  [I.crown, o('Ask Arthur', 'Pregunta a Arturo'), o('AI demo with advisor review (example)', 'Demo de IA con revisión de asesor (ejemplo)'), 'data-go="#arthur"'],
  [I.flask, o('Ask Merlin', 'Pregunta a Merlín'), o('AI demo: rebalance and risk-reward', 'Demo de IA: rebalanceo y riesgo-recompensa'), 'data-go="#merlin"'],
  [I.code, o("The Knight's Code", 'El Código del Caballero'), o('Your written rules and pledge', 'Tus reglas escritas y juramento'), 'data-go="#kcode"'],
  [I.book, o('Squire research terminal', 'Terminal de investigación Escudero'), o('Research with example data, plugins and dashboards', 'Investiga con datos de ejemplo, complementos y tableros'), 'data-go="#research"'],
  [I.shield, o('Squire to Knight', 'De Escudero a Caballero'), o('Free lessons and Flow Fund Plus', 'Lecciones gratis y Flow Fund Plus'), 'data-go="#squire"'],
  [I.card, o('Templar card idea', 'Idea de tarjeta Templar'), o('Concept only. Join the waitlist', 'Solo concepto. Únete a la lista'), 'data-go="#templar"'],
  [I.book, o('Library', 'Biblioteca'), o('Ideas that last, for every age', 'Ideas que duran, para todas las edades'), 'data-go="#library"'],
  [I.info, o('About Moatfolio', 'Acerca de Moatfolio'), o('Why it exists, and Flow Fund', 'Por qué existe, y Flow Fund'), 'data-go="#why"']].map(r => row(...r)).join('')}</div>
 <div id="liveWait"></div>
 <div id="agentWait"></div>
 <div class="mlist">${row(I.play, o('Replay the tutorial', 'Repetir el tutorial'), o('A two-minute walk-through', 'Un recorrido de dos minutos'), 'data-act="tour"')}${row(I.sun, o('Light or dark mode', 'Modo claro u oscuro'), o('Dark is the default', 'Oscuro es el predeterminado'), 'data-act="theme"')}${row(I.gear, o('Settings', 'Ajustes'), o('Language, currency, reset', 'Idioma, moneda, restablecer'), 'data-act="settings"')}</div>`;
 W.renderLiveWait && W.renderLiveWait(); W.renderAgentWait && W.renderAgentWait($('agentWait')); W.refreshLegacy && W.refreshLegacy();
}
function refresh() { menus(); segs(); backLabels(); }
/* ---- theme ---- */
function theme(light) { document.documentElement.classList.toggle('light', light); try { localStorage.setItem('moatfolio.theme', light ? 'light' : 'dark'); } catch (e) {} const m = q1('meta[name=theme-color]'); if (m) m.content = light ? '#0B1620' : '#F7F4EE'; W.renderAll && W.renderAll(); window.dispatchEvent(new Event('resize')); }
/* ---- events ---- */
document.addEventListener('click', e => {
 const t = e.target;
 const tv = t.closest('a[data-view]'); if (tv) { e.preventDefault(); if (tv.dataset.view === 'throne' && view === 'throne') cur.throne = 'menu'; if (tv.dataset.view === 'throne') cur.throne = 'menu'; return go(tv.dataset.view); }
 const sg = t.closest('[data-seg-go]'); if (sg) { const [v, p] = sg.dataset.segGo.split(':'); return go(v, p); }
 if (t.closest('[data-back]')) return go('throne', 'menu');
 const g = t.closest('[data-go]'); if (g) { e.preventDefault(); return void W.gotoId(g.dataset.go.slice(1)); }
 const a = t.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1 && !a.closest('#tour')) { const id = a.getAttribute('href').slice(1); if ($(id) && W.gotoId(id)) e.preventDefault(); }
 else if (a && a.getAttribute('href') === '#' && !a.dataset.view && !a.dataset.open) e.preventDefault();
 const ac = t.closest('[data-act]'); if (ac) { const k = ac.dataset.act; if (k === 'tour') W.startTour && W.startTour(); else if (k === 'theme') theme(!document.documentElement.classList.contains('light')); else if (k === 'settings') W.openSettings && W.openSettings(); }
 if (t.closest('#btnTheme')) theme(!document.documentElement.classList.contains('light'));
 if (t.closest('.lang button, #setCur')) setTimeout(refresh, 40);
});
document.addEventListener('change', e => { if (e.target.id === 'currency' || e.target.id === 'setCur') setTimeout(refresh, 40); });
W.refreshViews = refresh;
function boot() {
 build(); menus(); view = 'home'; apply();
 const h = location.hash.slice(1); if (h && h !== 'home') setTimeout(() => W.gotoId(h), 50);
 const q = new URLSearchParams(location.search); if (q.get('view')) go(q.get('view'), q.get('page') || undefined);
 const lb = $('btnTheme'); if (lb) lb.title = 'Light / dark';
 new MutationObserver(() => { if (!$('acctMenu').dataset.lang || $('acctMenu').dataset.lang !== W.lang) { $('acctMenu').dataset.lang = W.lang; refresh(); } }).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
