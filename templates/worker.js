const cacheName='sonare-public-2.7.1';
const assets=['/offline/','/manifest.webmanifest',{% for asset in assets %}'{{ asset|escapejs }}',{% endfor %}];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(assets.map(path=>new Request(path,{credentials:'omit',cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('sonare-public-')&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&['/','/entrar/','/offline/'].includes(url.pathname)){
  e.respondWith(fetch(req).catch(()=>caches.open(cacheName).then(c=>c.match('/offline/'))));return
 }
 if(assets.includes(url.pathname))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(url.pathname))||fetch(req)))
});
