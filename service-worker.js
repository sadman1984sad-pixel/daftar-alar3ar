// v243: refresh borderless header styling and preserve the active weather and radio asset set.
const CACHE = "sharaf-platform-v245-1";
const CORE = [
  "./",
  "./index.html",
  "./sharaf-section-identities-v238.css?v=238",
  "./sharaf-header-refinement-v239.css?v=239",
  "./sharaf-header-borderless-v242.css?v=243",
  "./sharaf-header-clean-v244.css?v=244",
  "./sharaf-header-clean-v245.css?v=245",
  "./sharaf-weather-v240.css?v=240",
  "./sharaf-weather-v240.js?v=240",
  "./sharaf-television-v180.js?v=192",
  "./sharaf-television-v180.css?v=182",
  "./sharaf-television-global-v185.js?v=185",
  "./sharaf-television-global-v185.css?v=185",
  "./sharaf-television-satellite-v186.js?v=192",
  "./sharaf-television-satellite-v186.css?v=186",
  "./sharaf-tv-dramalive-v228.js?v=228",
  "./sharaf-radio-v234.js?v=234",
  "./sharaf-radio-v232.css?v=232",
  "./sharaf-radio-v233.css?v=233",
  "./sharaf-radio-v234.css?v=234",
  "./sharaf-radio-v235.css?v=235",
  "./sharaf-radio-v236.css?v=236",
  "./sharaf-radio-v237.css?v=237",
  "./sharaf-tv-dramalive-v210.css?v=219",
  "./sharaf-tv-player-v219.js?v=222",
  "./sharaf-tv-player-v219.css?v=219",
  "./sharaf-tv-player-v224.js?v=224",
  "./sharaf-tv-player-v220.css?v=224",
  "./manifest.webmanifest",
  "./icon-sharaf-192.png",
  "./icon-sharaf-512.png",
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
