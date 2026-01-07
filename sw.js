// sw.js — MulaFuel Offline Cache v1
const CACHE_NAME = "mulafuel-cache-v1";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./recipes.js",
  "./manifest.webmanifest",

  // Icons
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",

  // Step GIFs
  "./assets/gifs/add_fruit.gif",
  "./assets/gifs/add_greens.gif",
  "./assets/gifs/add_liquid.gif",
  "./assets/gifs/add_nuts.gif",
  "./assets/gifs/add_oats.gif",
  "./assets/gifs/add_yogurt.gif",
  "./assets/gifs/blend.gif",
  "./assets/gifs/pour.gif",
  "./assets/gifs/prep_cut.gif",
  "./assets/gifs/rinse.gif"
];

// Install: cache everything
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null))
      )
    )
  );
  self.clients.claim();
});

// Fetch handling
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Only same-origin
  if (url.origin !== self.location.origin) return;

  // HTML navigation: network first, fallback cache
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./", copy));
          return res;
        })
        .catch(() => caches.match("./"))
    );
    return;
  }

  // Assets: cache first
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;

      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
