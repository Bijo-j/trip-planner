const CACHE='trip-planner-v2';
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.add('./')).catch(()=>{})); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
const OK=['www.gstatic.com','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('fetch',e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET') return;
  const same=url.origin===location.origin;
  if(!same && !OK.includes(url.hostname)) return;   // Firebase data/login calls go straight to network
  if(req.mode==='navigate'){                          // pages: network first, cached copy when offline
    e.respondWith(fetch(req).then(r=>{ const c=r.clone(); caches.open(CACHE).then(x=>x.put(req,c)); return r; }).catch(()=>caches.match(req).then(r=>r||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>{       // libraries & fonts: cached copy first, refresh in background
    const net=fetch(req).then(r=>{ if(r&&(r.ok||r.type==='opaque')){ const c=r.clone(); caches.open(CACHE).then(x=>x.put(req,c)); } return r; }).catch(()=>hit);
    return hit||net;
  }));
});
