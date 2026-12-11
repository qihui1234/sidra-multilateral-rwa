// MIZAN PWA Service Worker - 简单的 cache-first 离线壳
const CACHE_NAME = 'mizan-v2';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/config.js',
  '/i18n.js',
  '/app.js',
  '/styles.css',
  '/manifest.json',
  '/assets/logo-MIZAN.png',
  '/assets/logo-MIZAN-透明.png',
  '/assets/brand-mizan.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // 只缓存 GET 请求
  if (request.method !== 'GET') return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request).then((networkResponse) => {
        // 仅缓存同源、成功的响应
        if (networkResponse.ok && new URL(request.url).origin === location.origin) {
          caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse.clone()));
        }
        return networkResponse;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
