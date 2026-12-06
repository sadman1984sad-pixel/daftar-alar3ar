const CACHE = "sharaf-platform-v172";
const CORE = [
  "./",
  "./index.html",
  "./cinema-live-tv-v169.js?v=172",
  "./cinema-satellite-guide-v173.js?v=173",
  "./cinema-satellite-guide-v173.css?v=173",
  "./cinema-open-archive-v171.js?v=171",
  "./cinema-rebuild-v162.js?v=164",
  "./cinema-rebuild-v162.css?v=164",
  "./cinema-open-archive-v171.css?v=171",
  "./cinema-live-tv-v169.css?v=169",
  "./cinema-global-catalog-v170.js?v=170",
  "./cinema-global-catalog-v167.css?v=167",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-sharaf-192.png",
  "./icon-sharaf-512.png",
  "./sharaf-transparent.png",
  "./sharaf-approved-emblem.png",
  "./sharaf-founder-logo.png",
  "./sharaf-world-header.jpg",
  "./sham-cash-qr.jpg"
];

const LIVE_HOSTS = new Set([
  "liraty.com", "aladhan.com", "api.gold-api.com", "api.rss2json.com",
  "news.google.com", "api.allorigins.win", "corsproxy.io",
  "site.api.espn.com", "lirascope.syria-cloud.sy", "pma.gov.sy",
  "api.open-meteo.com", "aidb.si", "query.wikidata.org", "api.tvmaze.com",
  "maps.googleapis.com", "maps.gstatic.com", "maps.google.com", "unpkg.com",
  "tile.openstreetmap.org", "photon.komoot.io", "routing.openstreetmap.de", "archive.org"
]);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key.startsWith("sharaf-platform-") && key !== CACHE)
        .map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (LIVE_HOSTS.has(url.hostname)) return;

  if (request.mode === "navigate") {
    // Network-first navigation: prevent stale cached HTML from masking releases.
    event.respondWith(
      fetch(new Request(request, { cache: "no-store" })).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then(cache => cache.put("./index.html", copy)));
        }
        return response;
      }).catch(() => caches.match("./index.html"))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
        }
        return response;
      });
    })
  );
});
