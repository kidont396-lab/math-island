/* keeps a copy of the game on the phone; uses the newest copy when online */
const CACHE = 'mai-fc6f1e7ea8', FILES = ["./", "index.html", "config.js", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('mai-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true });
    const fresh = fetch(req, { cache: 'no-cache' }).then((res) => { if (res.ok && saved) cache.put(req.mode === 'navigate' ? './' : req, res.clone()); return res.ok || !saved ? res : saved; });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return Promise.race([fresh, new Promise((done) => setTimeout(() => done(saved), 3000))]).catch(() => saved);
  })());
});
