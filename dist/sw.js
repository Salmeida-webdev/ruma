const CACHE='ruma-shell-v13';
const CORE=['./','./index.html','./app.js?v=13','./style.css?v=13','./modules.js?v=2','./qrcode.js','./ruma-logo.png','./media/loja.webp','./icon.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest','./manifest-vendedor.webmanifest','./manifest-estoque.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ruma-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match(new URL('./index.html',self.location.href).href)));return}
 if(!/\.(js|css|png|webp|svg|ttf|webmanifest)$/.test(u.pathname))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){let copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)));
});
