const CACHE_VERSION = 'greeklearning-v2';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/icon-512.png',
  '/photos/close-grip-open-angle.jpg',
  '/photos/close-guard.jpg',
  '/photos/elbows-tight.jpg',
  '/photos/foot-on-hip.jpg',
  '/photos/hand-on-shoulder.jpg',
  '/photos/head-up.jpg',
  '/photos/hold-his-arm.jpg',
  '/photos/keep-distance-stand.jpg',
  '/photos/knee-on-belly.jpg',
  '/photos/knee-to-chest.jpg',
  '/photos/open-legs.jpg',
  '/photos/pass-guard.jpg',
  '/photos/pull-knee-turn-hip.jpg',
  '/photos/pull-leg-to-me.jpg',
  '/photos/pull-sleeve.jpg',
  '/photos/push-hip.jpg',
  '/photos/step-on-mat.jpg',
  '/photos/technical-standup.jpg',
  '/photos/turn-to-side.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await cache.addAll(APP_SHELL);

    // Vite fingerprints production JS/CSS filenames. Cache those too, so the
    // first installed release can launch offline without a warm-up reload.
    const response = await fetch('/index.html');
    if (response.ok) {
      const html = await response.text();
      const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)]
        .map(match => match[1])
        .filter(path => path.startsWith('/'));
      await Promise.all(assets.map(path => cache.add(path).catch(() => undefined)));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_VERSION).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then(cache => cache.put('/index.html', copy));
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match('/index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
