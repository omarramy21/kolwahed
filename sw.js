/* قسمها — service worker
   بيفضّل التطبيق شغال أوفلاين (الوضع اليدوي واللصق) بعد أول فتح. */
var VERSION = 'qasmaha-v3';
var PREFIX = 'qasmaha-';
var CORE = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return c.addAll(CORE);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        /* نمسح كاشات تطبيقنا بس — ما نلمسش كاش أي تطبيق تاني على نفس الدومين */
        if (k.indexOf(PREFIX) === 0 && k !== VERSION) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  /* الوسيط بتاع الـAI — ما نتدخّلش فيه */
  if (url.hostname.indexOf('script.google') >= 0 || url.hostname.indexOf('googleusercontent') >= 0) return;
  if (url.origin !== self.location.origin) return;

  /* النسخة الجديدة v2 ليها الـservice worker بتاعها — مانلمسهاش */
  if (url.pathname.indexOf('/kolwahed/v2/') === 0) return;

  /* التنقل: نجرب النت الأول، ولو وقع نرجّع الصفحة المحفوظة */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('./index.html') || caches.match('./');
        });
      })
    );
    return;
  }

  /* باقي الملفات: من الكاش الأول وبعدين النت */
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) {
        fetch(req).then(function (res) {
          caches.open(VERSION).then(function (c) { c.put(req, res.clone()); });
        }).catch(function () {});
        return hit;
      }
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
