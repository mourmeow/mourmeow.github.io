'use strict';
// Strictly scoped to relay.html; only encrypted shell and non-secret static app assets.
const CACHE='market-girls-relay-encrypted-v20';
const base=new URL('./relay.html',self.location.href).href;
const staticAssets=['relay.webmanifest','relay-icon-180.png','relay-icon-192.png','relay-icon-512.png'].map(x=>new URL(x,self.location.href).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const response=await fetch(base,{cache:'reload'});if(response.ok)await cache.put(base,response);
 await Promise.all(staticAssets.map(async url=>{try{const response=await fetch(url,{cache:'reload'});if(response.ok)await cache.put(url,response)}catch{}}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('market-girls-relay-encrypted-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 const path=url.origin+url.pathname;
 if(event.request.mode==='navigate'&&path===base){event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(event.request,{cache:'no-cache'});if(response.ok)await cache.put(base,response.clone());return response}catch{const cached=await cache.match(base);return cached||new Response('Нет соединения. Открой игру онлайн один раз.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})())}
 else if(staticAssets.includes(path)){event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const r=await fetch(event.request);if(r.ok)await cache.put(path,r.clone());return r}catch{return await cache.match(path)||Response.error()}})())}
});
