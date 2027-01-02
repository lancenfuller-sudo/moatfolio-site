(function(){
var URL_='https://moatfolio.ai/';
/* Flow Fund links follow the page language. Flow's Spanish edition (Flow Familia) is not live yet, so ES uses the ?lang=es hand-off from Flow's EN|ES spec; change FLOW_ES to the Spanish site when it launches. */
var FLOW_EN='https://flowfund.ai/',FLOW_ES='https://flowfund.ai/es/';
var KEY='moatfolio.lang'; // same key the beta app uses
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var T={en:{share:'Moatfolio: Build your Moat. Defend your Legacy. Learn value investing in practice mode, in English and Español.',sub:'Moatfolio: Build your Moat. Defend your Legacy.',copied:'Link copied.',copyfail:'Copy this link: ',thanks:'Opening your email app… nothing is stored on this site.',wlsub:'Moatfolio waitlist',wlbody:'Please add me to the Moatfolio waitlist. My email: ',ph:'you@example.com'},
es:{share:'Moatfolio: Construye tu foso. Defiende tu legado. Aprende a invertir con valor en modo práctica, en español e inglés.',sub:'Moatfolio: Construye tu foso. Defiende tu legado.',copied:'Enlace copiado.',copyfail:'Copia este enlace: ',thanks:'Abriendo tu app de correo… este sitio no guarda nada.',wlsub:'Lista de espera de Moatfolio',wlbody:'Por favor agrégame a la lista de espera de Moatfolio. Mi correo: ',ph:'tu@correo.com'}};
$$('[data-es]').forEach(function(e){e.setAttribute('data-en',e.hasAttribute('data-html')?e.innerHTML:e.textContent)});
var title={en:'Moatfolio: Build your Moat. Defend your Legacy.',es:'Moatfolio: Construye tu foso. Defiende tu legado.'};
var lang='en';
/* Language comes from the URL path: /es/ is the Spanish edition (like flowfund.ai/es/). */
var IS_ES=/\/es\/(index\.html)?$/.test(location.pathname);
function pick(){return IS_ES?'es':'en'}
function apply(l){lang=l;document.documentElement.lang=l;document.title=title[l];
 $$('[data-es]').forEach(function(e){var v=e.getAttribute(l==='es'?'data-es':'data-en');if(e.hasAttribute('data-html'))e.innerHTML=v;else e.textContent=v});
 $$('.lang [data-lang-link]').forEach(function(b){if(b.dataset.langLink===l)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 /* Keep the visitor on the same section and keep beta deep links (view, lesson) when switching language. */
 $$('[data-lang-link]').forEach(function(a){var base=a.getAttribute('href').split('#')[0].split('?')[0];a.href=base+(location.search.replace(/([?&])lang=(en|es)(&|$)/,'$1').replace(/[?&]$/,''))+location.hash});
 window.addEventListener('hashchange',function(){$$('[data-lang-link]').forEach(function(a){var base=a.getAttribute('href').split('#')[0];a.href=base+location.hash})});
 $$('[data-beta]').forEach(function(a){var b=a.getAttribute('data-beta')||'beta/';a.href=b});
 $$('a[href^="https://flowfund.ai"]').forEach(function(a){a.href=l==='es'?FLOW_ES:FLOW_EN;if(l==='es')a.setAttribute('hreflang','es');else a.removeAttribute('hreflang')});
 $$('img[data-shot]').forEach(function(i){i.src='assets/shots/'+l+'/'+i.dataset.shot+'.webp'});
 $('#wlEmail').placeholder=T[l].ph;
 var PAGE=URL_+(l==='es'?'es/':'');
 var t=T[l],u=encodeURIComponent(PAGE),x=encodeURIComponent(t.share);
 $('#shX').href='https://twitter.com/intent/tweet?text='+x+'&url='+u;
 $('#shLi').href='https://www.linkedin.com/sharing/share-offsite/?url='+u;
 $('#shWa').href='https://wa.me/?text='+encodeURIComponent(t.share+' '+PAGE);
 $('#shMail').href='mailto:?subject='+encodeURIComponent(t.sub)+'&body='+encodeURIComponent(t.share+'\n\n'+PAGE);
}
$$('[data-lang-link]').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem(KEY,a.dataset.langLink)}catch(e){}})});
$$('.lang button').forEach(function(b){b.addEventListener('click',function(){try{localStorage.setItem(KEY,b.dataset.lang)}catch(e){}apply(b.dataset.lang)})});
apply(pick());
function toast(m){var t=$('#toast');t.textContent=m;clearTimeout(toast._t);toast._t=setTimeout(function(){t.textContent=''},4000)}
$('#copyLink').addEventListener('click',function(){var u=(URL_+(lang==='es'?'es/':''));
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(function(){toast(T[lang].copied)},function(){toast(T[lang].copyfail+u)})}else toast(T[lang].copyfail+u)});
if(navigator.share){var n=$('#nativeShare');n.classList.remove('hide');n.addEventListener('click',function(){navigator.share({title:title[lang],text:T[lang].share,url:(URL_+(lang==='es'?'es/':''))}).catch(function(){})})}
$('#wl').addEventListener('submit',function(e){e.preventDefault();var em=$('#wlEmail').value.trim();if(!em)return;
 location.href='mailto:lfuller@quantumridgecapital.com?subject='+encodeURIComponent(T[lang].wlsub)+'&body='+encodeURIComponent(T[lang].wlbody+em);toast(T[lang].thanks)});
})();
/* Spanish screen-reader labels */
(function(){var q=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
q('[data-aria-es]').forEach(function(e){if(!e.hasAttribute('data-aria-en'))e.setAttribute('data-aria-en',e.getAttribute('aria-label')||'')});
function ariaLang(l){q('[data-aria-es]').forEach(function(e){e.setAttribute('aria-label',e.getAttribute(l==='es'?'data-aria-es':'data-aria-en'))})}
ariaLang(document.documentElement.lang);

})();
