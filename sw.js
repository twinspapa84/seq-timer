const CACHE='seq-timer-v16';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
// 캐시 먼저(0초 응답) → 뒤에서 새 파일을 받아 캐시만 갱신 (stale-while-revalidate)
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const req=e.request;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    let hit=await c.match(req,{ignoreSearch:true});
    if(!hit&&req.mode==='navigate')hit=await c.match('./index.html');
    const up=fetch(req,{cache:'no-cache'}).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r}).catch(()=>null);
    if(hit){e.waitUntil(up);return hit}
    const r=await up;
    return r||(await c.match('./index.html'))||Response.error();
  })());
});
