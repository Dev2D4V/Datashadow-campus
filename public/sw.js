// Service worker: caches ONLY the public app shell and rules. Never caches /api, never sees the profile.
const CACHE = 'datashadow-shell-v2';
const SHELL = ['/', '/index.html', '/styles.css', '/policies.js', '/matcher.js', '/receipt.js', '/app.js'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('datashadow-shell-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', function (e) {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin ||
      url.search || !SHELL.includes(url.pathname)) return;
  e.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(e.request)) || fetch(e.request)));
});
