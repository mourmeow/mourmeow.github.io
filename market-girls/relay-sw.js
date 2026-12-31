'use strict';
// The quiz and the rest of the site are never handled by this worker.
const BUILD=26, CACHE='market-girls-relay-encrypted-v26';
const base=new URL('./relay.html',self.location.href).href;
const staticAssets=['relay.webmanifest','relay-icon-180.png','relay-icon-192.png','relay-icon-512.png'].map(x=>new URL(x,self.location.href).href);
const releaseURL=(v=BUILD)=>base+'?v='+Math.max(BUILD,v||0);
async function revision(response){
 if(!response||!response.ok)return 0;
 const html=await response.clone().text();
 return Number(html.slice(0,2000).match(/data-relay-build="(\d+)"/)?.[1]||0);
}
async function refresh(cache,v=BUILD){
 const response=await fetch(releaseURL(v),{cache:'reload'});
 const rev=await revision(response);
 if(rev<BUILD)throw Error('Release not ready');
 const previous=await cache.match(base);
 if(rev>=await revision(previous))await cache.put(base,response.clone());
 return response;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await refresh(cache);
 await Promise.all(staticAssets.map(async url=>{try{const r=await fetch(url,{cache:'reload'});if(r.ok)await cache.put(url,r)}catch{}}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys())if(key.startsWith('market-girls-relay-encrypted-')&&key!==CACHE)await caches.delete(key);
})()));
self.addEventListener('message',event=>{
 if(event.data?.type!=='OFFLINE_STATUS'||!event.ports?.[0])return;
 event.waitUntil((async()=>{
  try{const c=await caches.open(CACHE),version=await revision(await c.match(base));event.ports[0].postMessage({ready:version>=BUILD,version})}
  catch{event.ports[0].postMessage({ready:false,version:0})}
 })());
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 const path=url.origin+url.pathname;
 if(event.request.mode==='navigate'&&path===base){
  const wanted=Math.max(BUILD,Number(url.searchParams.get('v'))||0);
  const c=caches.open(CACHE);
  const update=c.then(cache=>refresh(cache,wanted)).catch(()=>null);
  event.waitUntil(update.then(()=>{}));
  event.respondWith((async()=>{
   const cache=await c,previous=await cache.match(base);
   if(previous&&await revision(previous)>=wanted)return previous;
   const response=await update;
   return response||previous||new Response('Нет сохранённой игры. Открой её с интернетом один раз.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  })());
 }else if(staticAssets.includes(path)){
  const c=caches.open(CACHE);
  const update=c.then(async cache=>{try{const r=await fetch(event.request);if(r.ok)await cache.put(path,r.clone());return r}catch{return null}});
  event.waitUntil(update.then(()=>{}));
  event.respondWith((async()=>{const cache=await c;return await cache.match(path)||await update||Response.error()})());
 }
});
