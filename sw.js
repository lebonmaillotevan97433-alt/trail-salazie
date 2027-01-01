const key='salazie-guide-20270101-v3'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./terrain.css','./terrain.js','./guide.css','./plus.css','./guide-plus.js','./hauts.webp','./icone192.png','./sentier-11.html','./sentier-2.html','./v7.webp','./vp60.webp','./fiches.css','./en.html','./village.jpg','./piton.jpg'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('salazie-guide-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
const r=e.request,u=new URL(r.url)
if(r.method!=='GET'||!r.url.startsWith(self.registration.scope)||!/(\/$|\.(html|webp|jpg|css|js|png)$)/.test(u.pathname))return
e.respondWith((async()=>{let cache=await caches.open(key)
try{let res=await fetch(r);if(res.ok)await cache.put(u.pathname,res.clone());return res}
catch{return await cache.match(u.pathname)||(/\/index.html$/.test(u.pathname)&&await cache.match('./'))||new Response('Page non disponible hors connexion. Reviens à la page d’accueil déjà enregistrée.',{headers:{'Content-Type':'text/plain; charset=utf-8'},status:503})}})())})
