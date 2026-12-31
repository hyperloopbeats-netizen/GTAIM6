/* Service worker for GTAIM6, made by src/build.py from src/sw.js.
   Keeps the game, its pictures, fonts and icons on the device, so it opens from the home screen without a
   connection and starts at once. A new build changes VERSION, the browser installs this file again, and the
   game is told an update is ready. */
const VERSION = '/*@VERSION@*/';
const FILES = /*@FILES@*/;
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
