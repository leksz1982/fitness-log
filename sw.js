const CACHE_NAME = 'fitness-log-v31-clean';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './seed-data.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(ASSETS.map(url => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  const isNav = event.request.mode === 'navigate' || event.request.destination === 'document';
  const isSeed = reqUrl.pathname.endsWith('/seed-data.json') || reqUrl.pathname.endsWith('seed-data.json');
  if (isNav || isSeed) {
    event.respondWith(
      fetch(event.request)
        .then(res => {
          const copy = res.clone();
          const cacheKey = isNav ? './index.html' : event.request;
          caches.open(CACHE_NAME).then(cache => cache.put(cacheKey, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(event.request).then(c => c || caches.match('./index.html')))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
