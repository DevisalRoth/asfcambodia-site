// Air Sea Freight (Cambodia) Co., Ltd. — service worker
// App-shell caching: cache core pages/assets on install, serve cache-first
// for the shell, network-first (falling back to cache) for navigations.

const CACHE_VERSION = "asf-cache-v1";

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

  // Static assets: cache-first, populate cache on a miss.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});
