const CACHE = 'medtrack-v4';
const ASSETS = [
  '/medtrack/',
  '/medtrack/index.html',
  '/medtrack/manifest.json',
  '/medtrack/icon-192.png',
  '/medtrack/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('medtrack-') && k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

// Network-first: always try network, fall back to cache if offline
self.addEventListener('fetch', e => {
  // Own files: always revalidate with the server (skip the browser's 10-minute HTTP cache)
  const sameOrigin = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(
    fetch(e.request, sameOrigin ? { cache: 'no-cache' } : undefined)
      .then(res => {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
