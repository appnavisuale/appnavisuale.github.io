/* 2885 Navisuale — приложение на телефоне: сначала сеть, медленная сеть или нет связи — сохранённая копия */
var C='nv-app-1';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(K){return Promise.all(K.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;var u=new URL(r.url);if(u.origin!==location.origin)return;var key=u.origin+u.pathname;
  e.respondWith(caches.open(C).then(function(c){var net=fetch(r).then(function(x){if(x&&x.ok)c.put(key,x.clone());return x});return new Promise(function(ok,no){var done=0,t=setTimeout(function(){c.match(key).then(function(m){if(m&&!done){done=1;ok(m)}})},2500);net.then(function(x){clearTimeout(t);if(!done){done=1;ok(x)}},function(){clearTimeout(t);c.match(key).then(function(m){if(!done){done=1;m?ok(m):no(new Error('offline'))}})})})}))});
