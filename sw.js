/* Mana Illu shell service worker (2026-12-21). Only job: let the installed app open with a friendly page when there is no internet.
   It never stores family data: the page's data comes from Apps Script and is never cached here. Pages are always fetched fresh first. */
var C = 'mana-shell-2026-12-21a';
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(['offline.html', 'icon-192.png']); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('mana-shell-') === 0 && n !== C; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || r.mode !== 'navigate' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).catch(function () { return caches.match('offline.html', { ignoreSearch: true }); }));
});
