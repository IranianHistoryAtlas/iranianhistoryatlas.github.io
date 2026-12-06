/* Version is replaced at build time. Cache names are scoped to this atlas. */
const CACHE='iranian-history-atlas-'+ '/*VERSION*/';
const ROOT=new URL('./',self.registration.scope);
const assets=['./','./index.html','./manifest.webmanifest','./icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png','./NOTICE.txt','./LICENSE.txt','./CREDITS.md'].map(p=>new URL(p,ROOT).href);
const allowed=new Set(assets);
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('iranian-history-atlas-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 if(request.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL('index.html',ROOT).pathname)){
  event.respondWith(fetch(request).catch(async()=>await caches.match(new URL('index.html',ROOT).href,{cacheName:CACHE})||Response.error()));return;
 }
 if(allowed.has(url.href)){
  event.respondWith(caches.match(request,{cacheName:CACHE}).then(cached=>cached||fetch(request)));
 }
});
