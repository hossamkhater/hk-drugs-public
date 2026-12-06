/**
 * Offline-First App Shell Service Worker
 * HK Public Drug & Cosmetics Price Guide (Egypt)
 */

const CACHE_NAME = "hk-drugs-public-v1";
const APP_VERSION = "2.0.0";

const PRECACHE_REQUIRED = [
  "/",
  "/privacy/",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/hk-logo.png",
];

const PRECACHE_OPTIONAL = [
  "/icons/apple-touch-icon.png",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/fonts/cairo-arabic.woff2",
  "/fonts/cairo-latin.woff2",
  "/fonts/cairo-latin-ext.woff2",
];

/**
 * Offline Data Safety Guard:
 * - IndexedDB (Dexie: hk-drugs-public-db) is the ONLY persistent source of catalog data.
 * - /data/* (manifest.json and catalog-*.json) always bypasses SW cache so price updates propagate reliably.
 */
function shouldBypassCache(request, url) {
  if (request.method !== "GET") {
    return true;
  }

  if (url.origin !== self.location.origin) {
    return true;
  }

  // Always bypass cache for catalog manifest and JSON datasets
  if (url.pathname.startsWith("/data/")) {
    return true;
  }

  return false;
}

// 1. Install Event: Pre-cache App Shell, Privacy Page, Fonts, Manifest, and Icons
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(PRECACHE_REQUIRED);
      await Promise.allSettled(
        PRECACHE_OPTIONAL.map((asset) => cache.add(asset))
      );
    })
  );
});

// 2. Activate Event: Clean up stale caches belonging to this app and claim clients
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key.startsWith("hk-drugs-public-") && key !== CACHE_NAME) {
              return caches.delete(key);
            }
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

// 3. Fetch Event: Safe App Shell & Static Asset Caching
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (shouldBypassCache(request, url)) {
    return;
  }

  // Navigation requests (HTML pages) -> Network-First with Offline Cache Fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          const cachedExact = await caches.match(request, { ignoreSearch: true });
          if (cachedExact) return cachedExact;

          if (url.pathname === "/privacy" || url.pathname.startsWith("/privacy/")) {
            const cachedPrivacy = await caches.match("/privacy/", { ignoreSearch: true });
            if (cachedPrivacy) return cachedPrivacy;
          }

          const cachedRoot = await caches.match("/", { ignoreSearch: true });
          if (cachedRoot) return cachedRoot;

          return Response.error();
        })
    );
    return;
  }

  // Static Next.js chunks, fonts, icons, images, manifest -> Cache-First with Network Fallback
  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/fonts/") ||
    url.pathname === "/manifest.webmanifest" ||
    url.pathname === "/favicon.ico" ||
    request.destination === "style" ||
    request.destination === "script" ||
    request.destination === "font" ||
    request.destination === "image";

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return networkResponse;
        });
      })
    );
  }
});

// 4. Message Event: Version reporting and skipWaiting trigger
self.addEventListener("message", (event) => {
  if (!event.data) return;

  if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }

  if (event.data.type === "GET_VERSION") {
    if (event.ports && event.ports[0]) {
      event.ports[0].postMessage({ version: APP_VERSION });
    } else if (event.source) {
      event.source.postMessage({ type: "APP_VERSION", version: APP_VERSION });
    }
  }
});
