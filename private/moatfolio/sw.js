/* Private app shell. Offline cache holds only what the network returned: the ENCRYPTED index.html and public static assets.
   Decrypted content exists only in memory after unlock and is never fetched, so it is never cached. */
const CACHE='private-moatfolio-v2';
const FILES=["./","index.html","manifest.json","apple-touch-icon.png","assets/site.js","assets/site.css","assets/img/icon-192.png","assets/img/icon-512.png","assets/img/favicon.svg","assets/img/qrc-logo.png","assets/img/flowfund-logo.svg","assets/fonts/Outfit.ttf","assets/fonts/Orbitron.ttf","assets/fonts/Michroma.ttf","assets/fonts/Cormorant.ttf"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(FILES.map(f=>c.add(f)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request; if(r.method!=='GET')return;
 const u=new URL(r.url); if(u.origin!==location.origin)return;
 const store=res=>{if(res&&res.ok&&res.type==='basic'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res};
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(store).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(store)));
});
