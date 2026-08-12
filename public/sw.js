/*
 * OpenITA service worker — offline-capable app shell + Web Push notifications.
 *
 * Strategy:
 *  - Install: precache the app shell (both locale roots + manifest + icons).
 *  - Navigations: network-first, falling back to the cached shell when offline.
 *  - Same-origin GET assets (hashed _next/static, icons, downloads):
 *    stale-while-revalidate so the cache self-heals on the next visit.
 *  - Push events (payload sent by src/app/actions.ts): show a notification and
 *    focus/navigate the app on click.
 *
 * Keep the precache list in sync with the actual locale roots and icons
 * (regenerate the icon set with `npm run icons`).
 */
const SHELL_CACHE = "openita-shell-v3";
const RUNTIME_CACHE = "openita-runtime-v1";

const PRECACHE_URLS = [
  "/th",
  "/en",
  "/manifest.webmanifest",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/icon-maskable-512x512.png",
  "/icons/apple-touch-icon.png",
  // Homepage first-fold artwork — part of the offline app shell.
  "/images/hero-1.svg",
  "/images/hero-2.svg",
  "/images/hero-3.svg",
  "/images/hero-4.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        // Precache each URL individually so one failed fetch (flaky network)
        // doesn't reject the whole install and block activation.
        Promise.all(
          PRECACHE_URLS.map((url) =>
            cache.add(url).catch(() => {
              /* skip this asset, keep going */
            }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations: network first; when offline, serve the cached shell for the
  // matching locale (falling back to the default locale).
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Only cache successful responses; a cached entry lets a later
          // offline visit to this exact page serve it (not just the shell).
          if (response.ok) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then(
              (cached) =>
                cached ||
                caches.match(url.pathname.startsWith("/en") ? "/en" : "/th") ||
                caches.match("/th"),
            ),
        ),
    );
    return;
  }

  // Same-origin assets: stale-while-revalidate.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});

/* -------------------------------------------------------------------------- */
/* Web Push notifications (payload shape sent by src/app/actions.ts)          */
/* -------------------------------------------------------------------------- */

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let data = {};
  try {
    data = event.data.json();
  } catch {
    // Non-JSON payload — show it as a plain-text body.
  }
  const title = data.title || "OpenITA";
  const options = {
    body: data.body || "",
    icon: data.icon || "/icons/icon-192x192.png",
    badge: data.badge || "/icons/icon-192x192.png",
    vibrate: [100, 50, 100],
    data: { url: data.url || self.location.origin },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || self.location.origin;
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        // Focus an existing tab on the same origin, else open a new one.
        const existing = windowClients.find((client) =>
          client.url.startsWith(self.location.origin),
        );
        if (existing) {
          return existing
            .focus()
            .then(() => existing.navigate(url))
            .catch(() => existing.focus());
        }
        return clients.openWindow(url);
      }),
  );
});
