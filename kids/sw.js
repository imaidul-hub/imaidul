const CACHE='words-v5',FILES=['./','index.html','talking-verbs.html','talking-nouns.html','talking-adjectives.html','alphabets.html'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(FILES.map(f=>c.add(new Request(f,{cache:'reload'}))))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
// অনলাইনে থাকলে নতুন ফাইল আনে, না থাকলে জমা রাখা কপি দেখায়
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!='GET')return;
  const o=new URL(r.url);
  if(/(^|\.)wiki(pedia|media)\.org$/.test(o.hostname)){
    e.respondWith(caches.open(CACHE).then(async c=>{
      const hit=await c.match(r);if(hit)return hit;
      const res=await fetch(r);if(res.ok)await c.put(r,res.clone());
      return res;
    }));
    return;
  }
  if(o.origin!=location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const res=await fetch(r.url,{cache:'no-cache'});
      if(res.ok)await c.put(r,res.clone());
      return res;
    }catch(err){
      return (await c.match(r,{ignoreSearch:true}))||Response.error();
    }
  })());
});
