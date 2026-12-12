
(function(){
var d=document,h=d.documentElement;
function setBH(){var b=d.querySelector('.draftbar');if(b)h.style.setProperty('--bh',b.offsetHeight+'px')}
function lang(l){h.lang=l;try{localStorage.setItem('draftlang',l)}catch(e){}
 d.querySelectorAll('[data-es]').forEach(function(e){if(!e.hasAttribute('data-en'))e.setAttribute('data-en',e.innerHTML);e.innerHTML=l==='es'?e.getAttribute('data-es'):e.getAttribute('data-en')});
 d.querySelectorAll('.lang button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lang===l)});
 d.querySelectorAll('[data-aria-es]').forEach(function(e){e.setAttribute('aria-label',l==='es'?e.dataset.ariaEs:(e.dataset.ariaEn||e.getAttribute('aria-label')))});
 setBH()}
var q=new URLSearchParams(location.search).get('lang');var s=null;try{s=localStorage.getItem('draftlang')}catch(e){}
d.querySelectorAll('.lang button').forEach(function(b){b.addEventListener('click',function(){lang(b.dataset.lang)})});
d.querySelectorAll('.tabs button').forEach(function(b){b.addEventListener('click',function(){var t=b.dataset.tab;d.querySelectorAll('.tabs button').forEach(function(x){x.setAttribute('aria-selected',x===b)});d.querySelectorAll('.panel').forEach(function(p){p.hidden=p.id!==t})})});
window.addEventListener('resize',setBH);
lang(q==='es'||q==='en'?q:(s==='es'?'es':'en'));
if(window.ResizeObserver){var b=d.querySelector('.draftbar');if(b)new ResizeObserver(setBH).observe(b)}
})();

if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
