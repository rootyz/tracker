const VERSION='weekday-agenda-v1';
const BASE=new URL('./',self.location.href);
const PREFIX='daily-plate-complete:'+BASE.pathname+':';
const CACHE=PREFIX+VERSION;
const FILES=["app.css", "app.js", "config.js", "content.js", "core.js", "food-logic.js", "food.js", "icon.svg", "index.html", "integration.js", "manifest.webmanifest", "planner-logic/alternative-plan.json", "planner-logic/plan.json", "planner-logic/pricing.mjs", "planner-logic/tracker.mjs", "planner/alternative-plan.pdf", "planner/assets/index-DUkX4-Xs.css", "planner/assets/index-c3q7q0wF.js", "planner/favicon.svg", "planner/food-plan.pdf", "planner/icon-180.png", "planner/icon-192.png", "planner/icon-512.png", "planner/index.html", "planner/manifest.webmanifest", "planner/precache.json", "planner/sw.js", "research.pdf", "style.css", "training.html", "training-data.js", "dashboard.js", "weekly-schedule.js"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(file=>new URL(file,BASE).href));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 let name=url.pathname.slice(BASE.pathname.length);
 if(name===''||name==='planner/')name+='index.html';
 if(!FILES.includes(name))return; // Never cache API requests or unrelated resources.
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),key=new URL(name,BASE).href;
  const saved=await cache.match(key);
  return saved||fetch(event.request);
 })());
});
