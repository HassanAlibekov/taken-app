// Eerst het netwerk (altijd de nieuwste versie), zonder internet de bewaarde kopie.
const CACHE="taken-v4";
const FILES=["./","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","lib/jspdf.umd.min.js","lib/jspdf.plugin.autotable.min.js"];
// Van andere sites enkel het lettertype bewaren.
const LIBS=["https://fonts.googleapis.com/","https://fonts.gstatic.com/"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("taken-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const own=r.url.startsWith(self.registration.scope),page=r.mode==="navigate";
 if(!own&&!LIBS.some(l=>r.url.startsWith(l)))return;
 const key=page?self.registration.scope:r.url;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{
   const res=await(own?fetch(r.url,{cache:"no-cache"}):fetch(r));
   if(res.ok||res.type==="opaque")e.waitUntil(c.put(key,res.clone()));
   return res;
  }catch(err){const hit=await c.match(key);if(hit)return hit;throw err}
 })());
});
