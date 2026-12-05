const CACHE_NAME = "coinbase-bi-v2";
const FILES_TO_CACHE = [
  "/",
  "/index.html",
  "/admin.html",
  "/manifest.json",
  "/icon-192.png"
];

// INSTALL
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

// ACTIVATE - gusiba cache ya kera
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => k !== CACHE_NAME ? caches.delete(k) : null))
    )
  );
  self.clients.claim();
});

// FETCH - NTUGAKORE cache kuri Supabase na CoinGecko
self.addEventListener("fetch", (e) => {
  const url = e.request.url;

  // Izi nti tuzikora cache, kuko ni live data
  if (
    url.includes("supabase.co") ||
    url.includes("coingecko.com") ||
    url.includes("jsdelivr.net") ||
    url.includes("chrome-extension")
  ) {
    return;
  }

  // Ibindi: cache first
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        // Cache gusa niba ari page/image/css/js yawe
        if (e.request.method === "GET" && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
        }
        return res;
      }).catch(() => {
        if (e.request.mode === "navigate") {
          return caches.match("/index.html");
        }
      });
    })
  );
});