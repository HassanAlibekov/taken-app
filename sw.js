// Eerst het netwerk (altijd de nieuwste versie), zonder internet de bewaarde kopie.
const CACHE="taken-v1";
const FILES=["./","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("taken-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const own=new URL(r.url).origin===location.origin,page=r.mode==="navigate";
 const key=page?new URL("./",self.registration.scope).href:r.url;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{
   const res=await(own?fetch(r.url,{cache:"no-cache"}):fetch(r));
   if(res.ok||res.type==="opaque")e.waitUntil(c.put(key,res.clone()));
   return res;
  }catch(err){const hit=await c.match(key);if(hit)return hit;throw err}
 })());
});
