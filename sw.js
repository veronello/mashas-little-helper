const cache='mashas-little-helper-v5'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','index.html','app.js','puppy.svg','iris.svg','app.webmanifest','180.png?v=5','192.png?v=5','512.png?v=5','mask.png?v=5'])))
self.onactivate=e=>e.waitUntil(Promise.all([caches.delete('mashas-little-helper-v1'),caches.delete('mashas-little-helper-v2'),caches.delete('mashas-little-helper-v3'),caches.delete('mashas-little-helper-v4'),self.clients.claim()]))
self.onfetch=e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(cache).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
}
