const assets=['/','/app.js','/core.js','/style.css','/seal.svg','/crr.webp','/manifest.webmanifest','/public']
self.onfetch=e=>{let u=new URL(e.request.url);if(u.origin!==location.origin||!assets.includes(u.pathname)||e.request.method!=='GET')return
e.respondWith((async()=>{const cache=await caches.open('crr-v1');try{let r=await fetch(e.request);if(r.ok)await cache.put(e.request,r.clone());return r}catch{return await cache.match(e.request)||Response.error()}})())}

