// Network first so updates arrive, cache as the offline fallback.
const CACHE = 'sickcalz-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const cached = () => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }));
  const fresh = fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  });
  // On a slow connection, show the saved copy after 2 seconds.
  const slow = new Promise(res => setTimeout(res, 2000)).then(cached).then(r => r || fresh);
  e.respondWith(Promise.race([fresh, slow]).catch(() => cached().then(r => r || Response.error())));
});
