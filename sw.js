// Minimal cache-first service worker so passclarity keeps working offline
// after the first visit -- appropriate for a tool people may prefer to use
// with no network activity at all while handling password-adjacent text.
const CACHE_NAME = "passclarity-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/app.mjs",
  "./js/analyzer.mjs",
  "./js/generator.mjs",
  "./js/commonPasswords.mjs",
  "./js/keyboardAdjacency.mjs",
  "./js/i18n.mjs",
  "./favicon.svg",
  "./manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
