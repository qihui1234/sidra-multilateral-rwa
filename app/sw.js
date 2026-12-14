// MIZAN PWA Service Worker - 简单的 cache-first 离线壳
const CACHE_NAME = 'mizan-v3';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/vendor/ethers.umd.min.js',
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
  // API 一律网络优先：链上状态与订单不能被旧缓存盖掉；离线才回退缓存
  const url = new URL(request.url);
  if (url.origin === location.origin && url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).then((resp) => {
        if (resp.ok) caches.open(CACHE_NAME).then((c) => c.put(request, resp.clone()));
        return resp;
      }).catch(() => caches.match(request))
    );
    return;
  }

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
