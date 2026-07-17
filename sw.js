// Air Sea Freight (Cambodia) Co., Ltd. — service worker
// App-shell caching: cache core pages/assets on install, serve
// stale-while-revalidate for the shell, network-first (falling back to
// cache) for navigations.

const CACHE_VERSION = "asf-cache-v6";

const APP_SHELL = [
  "/index.html",
  "/about.html",
  "/services.html",
  "/gallery.html",
  "/contact.html",
  "/css/style.css",
  "/js/script.js",
  "/manifest.json",
  "/icons/logo-192.png",
  "/icons/logo-512.png",
  "/icons/logo-512-maskable.png",
  "/icons/logo-apple-touch.png",
  "/icons/logo-favicon-32.png",
  "/icons/logo-favicon-16.png",
  "/images/hero-bg.webp",
  "/images/card-sea.webp",
  "/images/card-air.webp",
  "/images/card-truck.webp",
  "/images/card-warehouse.webp",
  "/images/card-landair.webp",
  "/images/why-choose-shape.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  // Navigations: network-first so content updates propagate, cache as fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/index.html")))
    );
    return;
  }

  // Static assets: stale-while-revalidate — serve from cache immediately,
  // but refetch in the background so the cache self-heals on the next visit.
  event.respondWith(
    caches.open(CACHE_VERSION).then((cache) =>
      cache.match(request).then((cached) => {
        const refresh = fetch(request).then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        });
        return cached || refresh;
      })
    )
  );
});
