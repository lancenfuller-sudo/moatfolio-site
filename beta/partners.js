/* Moatfolio beta: Flow Fund links follow the app language.
   Flow's Spanish edition (Flow Familia) is not live yet, so ES uses the ?lang=es hand-off from Flow's EN|ES spec.
   When the Spanish site launches, change FLOW_ES only. */
(() => {
const W = window.W, FLOW_EN = 'https://flowfund.ai/', FLOW_ES = 'https://flowfund.ai/?lang=es';
W.flowUrl = () => (W.lang === 'es' ? FLOW_ES : FLOW_EN);
function fix(root) { (root || document).querySelectorAll('a[href^="https://flowfund.ai"]').forEach(a => { const want = W.flowUrl(); if (a.href !== want) a.href = want; if (W.lang === 'es') a.setAttribute('hreflang', 'es'); else a.removeAttribute('hreflang'); }); }
let q = 0; const sched = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; fix(); }); };
new MutationObserver(sched).observe(document.body, {childList: true, subtree: true});
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.lang button, [data-lang]')) setTimeout(fix, 60); }, true);
fix();
})();
/* Plus section is hidden unless BRAND.SHOW_PLUS is true (brand.js). */
(() => { const on = !!(window.BRAND && window.BRAND.SHOW_PLUS === true); document.querySelectorAll('[data-plus]').forEach(e => { e.hidden = !on; }); })();
