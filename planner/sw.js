const RELEASE='daily-plate-ede032e26a07';
const BASE=new URL('./',self.location.href);
const PREFIX='daily-plate:'+BASE.pathname+':';
const CACHE=PREFIX+RELEASE;
const path=name=>new URL(name,BASE).href;
const BASIC=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','favicon.svg','food-plan.pdf','alternative-plan.pdf'];
const good=r=>r.ok&&!r.redirected&&r.type!=='opaque';
let preparing;
async function prepare(){
 const cache=await caches.open(CACHE);
 const index=await fetch(path('precache.json'),{cache:'no-store'});if(!index.ok)throw Error('No asset index');
 const assets=await index.json();
 await Promise.all([...BASIC,...assets].map(async name=>{const url=path(name);const response=await fetch(url,{cache:'reload'});if(!good(response))throw Error('Asset unavailable');await cache.put(url,response);}));
 await cache.put(path('offline-ready'),new Response('ready'));
}
self.addEventListener('install',event=>{event.waitUntil((preparing=prepare()).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if((key.startsWith(PREFIX)&&key!==CACHE)||(BASE.pathname==='/'&&/^daily-plate-[a-f0-9]{12}$/.test(key)))await caches.delete(key);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 if(req.mode==='navigate'&&(url.pathname===BASE.pathname||url.pathname===BASE.pathname+'index.html')){event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const r=await fetch(req);if(good(r))await cache.put(path('./'),r.clone());return r;}catch{return (await cache.match(path('./')))||new Response('Open Daily Plate online once to enable offline use.',{status:503});}})());return;}
 if(['script','style','font','image'].includes(req.destination)||BASIC.some(p=>path(p)===url.href)){event.respondWith((async()=>{const cache=await caches.open(CACHE);const saved=await cache.match(req);if(saved)return saved;const r=await fetch(req);if(good(r))await cache.put(req,r.clone());return r;})());}
});
self.addEventListener('message',event=>{if(event.data?.type==='CACHE_STATUS')event.waitUntil((async()=>{try{await preparing;}catch{}const c=await caches.open(CACHE);event.source?.postMessage({type:'CACHE_STATUS',ready:!!(await c.match(path('offline-ready')))});})());});
