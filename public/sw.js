const CACHE_NAME = 'greek-reps-v2';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/icon-512.png'
];
const DRILL_PHOTOS = [
  'close-grip-open-angle', 'close-guard', 'elbows-tight', 'foot-on-hip',
  'hand-on-shoulder', 'head-up', 'hold-his-arm', 'keep-distance-stand',
  'knee-on-belly', 'knee-to-chest', 'open-legs', 'pass-guard',
  'pull-knee-turn-hip', 'pull-leg-to-me', 'pull-sleeve', 'push-hip',
  'step-on-mat', 'technical-standup', 'turn-to-side',
  'take-lapel', 'pull-belt', 'hold-ankle', 'sole-on-hip', 'push-knee',
  'hold-wrist', 'break-grip', 'body-close', 'hips-high', 'chest-pressure',
  'hold-neck', 'sweep-to-mat', 'loses-balance', 'keep-base', 'leg-inside',
  'foot-press-hip', 'back-to-mat', 'elbow-space', 'attack-from-guard',
  'escape-to-side', 'pass-leg-angle', 'shoulder-down', 'pull-arm-little',
  'standup-keep-grip', 'pressure-keep-angle'
].map((id) => `/photos/${id}.jpg`);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const page = await fetch('/');
    await cache.put('/index.html', page.clone());
    const html = await page.text();
    const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)]
      .map((match) => match[1])
      .filter((path) => path.startsWith('/'));
    await cache.addAll([...APP_SHELL, ...assets, ...DRILL_PHOTOS]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
