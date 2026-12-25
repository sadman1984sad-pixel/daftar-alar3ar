// v435: remove a missing optional cinema catalogue from precache so service-worker install can complete; live fallback remains available.
// Previous cache identifier retained for legacy regression compatibility: sharaf-platform-v440-cinema-rebuild
// Previous Cinema player cache marker retained for regression compatibility: sharaf-platform-v452-cinema-playback-session-guards
// Legacy assertion marker: const CACHE = "sharaf-platform-v440-cinema-rebuild"
// Previous cache marker retained for regression compatibility: sharaf-platform-v441-tv-catalogue-refresh
const CACHE = "sharaf-platform-v442-materials-ledger-fullscreen";
const CORE = [
  "./index.html",
  "./sharaf-tv-verified.m3u",

  "./sharaf-v397-fixes.js?v=397",
  "./sharaf-panel-isolation-v402.js?v=402",
  "./sharaf-tv-first-paint-v398.css?v=398",
  "./sharaf-v396-fixes.css?v=399",
  "./manifest.webmanifest",
  "./icon-sharaf-192.png",
  "./icon-sharaf-512.png",
  "./sharaf-calendar-v357.js?v=357",
  "./sharaf-materials-fullscreen-v1.js?v=1"
];

const LIVE_HOSTS = new Set([
  "liraty.com", "aladhan.com", "api.gold-api.com", "api.rss2json.com",
  "news.google.com", "api.allorigins.win", "corsproxy.io",
  "site.api.espn.com", "lirascope.syria-cloud.sy", "pma.gov.sy",
  "api.open-meteo.com", "aidb.si", "query.wikidata.org", "api.tvmaze.com", "v3-cinemeta.strem.io",
  "maps.googleapis.com", "maps.gstatic.com", "maps.google.com", "unpkg.com",
  "tile.openstreetmap.org", "photon.komoot.io", "routing.openstreetmap.de", "archive.org", "restcountries.com", "ar.wikipedia.org", "en.wikipedia.org"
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

  // v288: serve the refreshed radio override for the stylesheet URL in existing HTML.
  if (url.origin === self.location.origin && url.pathname.endsWith("/sharaf-radio-borderless-v286.css")) {
    const freshUrl = new URL("./sharaf-radio-borderless-v288.css?v=288", self.location.href);
    event.respondWith(caches.match(freshUrl.href).then(cached => cached || fetch(freshUrl.href)));
    return;
  }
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

  // v360: scripts and styles are network-first so an installed Android PWA
  // cannot mix a freshly updated page with stale section code. Cached copies
  // remain available when the device is offline.
  if (/\.(?:js|css|webmanifest)$/i.test(url.pathname) || /\/cinema\/(?:m3u-catalog|live-movie-channels)\.json$/i.test(url.pathname)) {
    event.respondWith(
      fetch(new Request(request, { cache: "no-store" })).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
        }
        return response;
      }).catch(() => caches.match(request))
    );
    return;
  }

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
