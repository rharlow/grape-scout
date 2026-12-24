const key='grape-scout-v2'
const home=new URL('./',self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.add(new Request(home,{cache:'reload'}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('grape-scout-')&&name!==key)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.mode!=='navigate'||req.method!=='GET'||![home,home+'index.html'].includes(req.url.split(/[?#]/)[0]))return
 const fresh=(async()=>{
  const response=await fetch(req)
  if(!response.ok)throw Error('Page unavailable')
  const cache=await caches.open(key)
  await cache.put(home,response.clone())
  return response
 })()
 event.waitUntil(fresh.catch(()=>{}))
 event.respondWith((async()=>{
  const fallback=await (await caches.open(key)).match(home)
  if(!fallback)return fresh
  return Promise.race([fresh.catch(()=>fallback),new Promise(resolve=>setTimeout(()=>resolve(fallback),1800))])
 })())
})
