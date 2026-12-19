/* كل واحد بحسابه — service worker النسخة الجديدة (v2)
   النت الأول دايمًا، والكاش للطوارئ وقت الأوفلاين بس.
   ممنوع يمسح كاش أي تطبيق تاني على نفس الدومين. */
var VERSION = 'kolwahed-v2-1';
var PREFIX = 'kolwahed-';
var CORE = ['./', './index.html', './app.v2.css', './app.v2.js', './manifest.v2.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf(PREFIX) === 0 && k !== VERSION) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/kolwahed/v2/') !== 0) return;

  e.respondWith(
    fetch(req, { cache: 'reload' }).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return undefined;
      });
    })
  );
});
