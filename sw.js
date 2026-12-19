/* THE REAL RUN offline/runtime cache. Same-origin Unity files are cached after successful downloads. */
const CACHE='the-real-run-v4';
const IMAGE_CACHE='the-real-run-covers-v2';
const BASE='/therealoness-builds-3/';
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll([BASE,BASE+'index.html',BASE+'UnityLoader.js?v=20192fix4'])));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>![CACHE,IMAGE_CACHE].includes(k)).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);const same=url.origin===self.location.origin;
 const isImage=/\.(png|jpe?g|webp)(\?|$)/i.test(url.href);
 if(!same&&!isImage)return;
 const bucket=same?CACHE:IMAGE_CACHE;
 event.respondWith(caches.open(bucket).then(async cache=>{
  const cached=await cache.match(req);if(cached)return cached;
  try{const response=await fetch(req);if(response.ok||response.type==='opaque'){await cache.put(req,response.clone()).catch(()=>{});}return response;}
  catch(error){const fallback=await cache.match(req);if(fallback)return fallback;throw error;}
 }));
});
self.addEventListener('message',event=>{if(event.data&&event.data.type==='CACHE_COVERS'){event.waitUntil(caches.open(IMAGE_CACHE).then(async c=>{for(const url of event.data.urls||[]){try{const req=new Request(url,{mode:'no-cors'});if(!await c.match(req)){const r=await fetch(req);await c.put(req,r);}}catch(e){}}}));}});
