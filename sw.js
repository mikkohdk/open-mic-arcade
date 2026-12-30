// Offline cache for Open Mic Arcade.
// Network first: when online, every page load fetches fresh files (bypassing the browser's HTTP cache) and
// stores them; when offline or the network is slow (3 s), the cached copy is served, so airplane mode works.
// Bump CACHE (and VERSION in index.html) whenever a file is added, renamed or changed.
const CACHE = 'oma-v25';
const FILES = [
  './', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png',
  './shared/arcade.css', './shared/pixel.js', './shared/qrcode.js', './shared/home.js',
  './games/rush/index.html', './games/train/index.html', './games/holdout/index.html',
  './games/breakout/index.html', './games/pinball/index.html', './games/flyers/index.html',
  './games/haitari/index.html', './games/sushi/index.html', './games/exit/index.html',
  './games/bank/index.html', './games/bank/net.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(FILES.map(f => fetch(new Request(f, { cache: 'reload' })).then(r => {
        if (!r.ok) throw new Error(f + ' ' + r.status);
        return c.put(f, r);
      }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // fetch by URL: a navigation Request can't be re-sent with new options
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    net.catch(() => {});
    const slow = new Promise(r => setTimeout(r, 3000));
    try {
      const res = await Promise.race([net, slow]);
      if (res) return res;
    } catch (err) { /* offline: fall through to the cache */ }
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { return await net; }
    catch (err) { return (await cache.match('./index.html')) || Response.error(); }
  })());
});
