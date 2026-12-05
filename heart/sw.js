// offline cache: app files are served from cache at once and refreshed in the background; models, fonts and CDN files are kept as they are
const C='heart-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),own=u.origin===location.origin;
 if(!own&&!/(^|\.)(jsdelivr\.net|googleapis\.com|gstatic\.com)$/.test(u.hostname))return;
 const fixed=!own||/\.(tflite|task|wasm|woff2|png|jpg)$/.test(u.pathname);
 e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r);
  if(hit&&fixed)return hit;
  // the page and its script: newest first, the cached copy only if the network is slow or gone
  if(own&&!fixed){try{const x=await Promise.race([fetch(r),new Promise((_,j)=>setTimeout(j,3000))]);if(x&&x.ok)c.put(r,x.clone()).catch(()=>{});return x;}catch(_){if(hit)return hit;}}
  const net=fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque'))c.put(r,x.clone()).catch(()=>{});return x;});
  if(hit){e.waitUntil(net.catch(()=>{}));return hit;}
  return net;}));});
