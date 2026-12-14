/* Offline support, caching and push notifications. */
const CACHE = "memento-v2";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/img/live-event.svg"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;

  // Only the public catalogue is cached from the API, never private data.
  const catalogue = url.pathname === "/api/items" || url.pathname === "/api/content";
  if (url.pathname.startsWith("/api/") && !catalogue) return;

  const save = (response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((c) => c.put(request.mode === "navigate" ? "/" : request, copy));
    }
    return response;
  };

  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/img/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/carousel/")) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then(save))); // cache first
  } else {
    event.respondWith(fetch(request).then(save).catch(() => caches.match(request.mode === "navigate" ? "/" : request))); // network first
  }
});

self.addEventListener("push", (event) => {
  const data = event.data?.json() || {};
  event.waitUntil(
    self.registration.showNotification(data.title || "Memento", { body: data.body, icon: "/icons/icon-192.png", data: data.link || "/" }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data));
});
