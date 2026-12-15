// Keep the camera shell available after the first visit. Cache models on demand.
const C='heart-v2';
const skinAssets=new URL('models/skin-v1/',self.registration.scope).pathname;
const shell=['./','index.html','filter.js','enhancement.js','bg_dark.jpg','bg_grey.jpg',
  'frame_sh.png','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(cache=>cache.addAll(shell)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));

self.addEventListener('fetch',e=>{
  const request=e.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url),own=url.origin===location.origin;
  if(!own&&!/(^|\.)(jsdelivr\.net|googleapis\.com|gstatic\.com)$/.test(url.hostname))return;
  const fixed=!own||url.pathname.startsWith(skinAssets)||/\.(tflite|task|wasm|woff2|png|jpg)$/.test(url.pathname);

  e.respondWith(caches.open(C).then(async cache=>{
    const hit=await cache.match(request);
    if(hit&&fixed)return hit;

    const net=fetch(request).then(response=>{
      if(response.ok||response.type==='opaque')e.waitUntil(cache.put(request,response.clone()).catch(()=>{}));
      return response;
    });
    if(!hit)return net;

    // Revalidate app code online and use the cached copy if the network stalls.
    e.waitUntil(net.catch(()=>{}));
    let timer;
    try{
      return await Promise.race([net.catch(()=>hit),new Promise(resolve=>{timer=setTimeout(()=>resolve(hit),3000);})]);
    }finally{clearTimeout(timer);}
  }));
});
