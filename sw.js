/* 2932 Navisuale — открывается сразу: сохранённая копия страницы мгновенно, свежая скачивается в фоне (новую версию приложение подхватит само, appCheck). Нет копии — сеть */
var C='nv-app-2';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(K){return Promise.all(K.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;var u=new URL(r.url);if(u.origin!==location.origin)return;var key=u.origin+u.pathname;
  e.respondWith(caches.open(C).then(function(c){var net=fetch(r).then(function(x){if(x&&x.ok)c.put(key,x.clone());return x});return c.match(key).then(function(m){if(m){net.catch(function(){});return m}return net})}))});
