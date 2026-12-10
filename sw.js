// Offline cache for Open Mic Arcade.
// Serves from cache first (works in airplane mode), refreshes the cache in the background when online.
// Bump CACHE whenever a file is added, renamed or changed, so phones pick up the update.
const CACHE = 'oma-v1';
const FILES = [
  './', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png',
  './shared/arcade.css', './shared/pixel.js',
  './games/rush/index.html', './games/train/index.html', './games/holdout/index.html', './games/breakout/index.html',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(e.request, { ignoreSearch: true }).then(hit => {
        const net = fetch(e.request)
          .then(res => { if (res.ok) cache.put(e.request, res.clone()); return res; })
          .catch(() => hit || cache.match('./index.html'));
        return hit || net;
      })
    )
  );
});
