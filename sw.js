const prefix='trajet-pro-shell-', cacheName=prefix+'7.0.0'
const root=self.registration.scope, home=new URL('index.html',root).href
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(f=>new URL(f,root).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(u=>new Request(u,{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())})
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||!url.href.startsWith(root))return
 url.search='';url.hash=''
 const key=url.href===root?home:url.href
 if(!files.includes(key))return
 e.respondWith((async()=>{
 const c=await caches.open(cacheName)
 if(key===home){
 try{
 const res=await fetch(req,{cache:'no-cache',signal:AbortSignal.timeout(4500)})
 if(res.ok&&res.headers.get('content-type')?.includes('text/html')){
 await c.put(home,res.clone()).catch(()=>{});return res
 }
 }catch{}
 }
 return (await c.match(key))||fetch(req)
 })())
})
