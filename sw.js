/* Service worker for GTAIM6, made by src/build.py from src/sw.js.
   Keeps the game, its pictures, fonts and icons on the device, so it opens from the home screen without a
   connection and starts at once. A new build changes VERSION, the browser installs this file again, and the
   game is told an update is ready. */
const VERSION = '0944143b9693';
const FILES = ["./", "index.html", "manifest.webmanifest", "assets/art.js?v=1cf79f826a", "assets/fonts/barlow-condensed-500.woff2", "assets/fonts/barlow-condensed-600.woff2", "assets/fonts/barlow-condensed-700.woff2", "assets/fonts/barlow-condensed-800.woff2", "assets/fonts/pixelify-sans-700.woff2", "assets/icons/icon-192.png", "assets/icons/icon-512.png"];
const CACHE = 'gtaim6-' + VERSION;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const old = (await caches.keys()).filter(k => k.startsWith('gtaim6-') && k !== CACHE);
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
    if (old.length) for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage({ type: 'updated', version: VERSION });
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  /* the page itself: the cached copy for this version, the network if it isn't cached */
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('index.html', { cacheName: CACHE }).then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { cacheName: CACHE }).then(r => r || fetch(req)));
});
