const C='gunluk-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(C).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}).catch(function(){}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(
    fetch(e.request).then(function(r){
      var cl=r.clone();caches.open(C).then(function(c){c.put(e.request,cl)}).catch(function(){});
      return r;
    }).catch(function(){
      return caches.match(e.request).then(function(m){return m||caches.match('./index.html')});
    })
  );
});
