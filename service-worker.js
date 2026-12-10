// v294: expand Arabic and English country aliases for direct-distance map lookups.
const CACHE = "sharaf-platform-v344-1";
const CORE = [
  "./sharaf-global-reader-v320.css?v=320",
  "./sharaf-global-reader-v320.js?v=320",
  "./",
  "./index.html",
  "./sharaf-calendar-heritage-v341.js?v=341",
  "./sharaf-global-calendar-v342.js?v=342",
  "./sharaf-calendar-visual-v343.js?v=343",
  "./sharaf-calendar-unify-v344.js?v=344",
  "./sharaf-matches-tv-v325.css?v=325",
  "./sharaf-matches-scroll-v328.css?v=328",
  "./sharaf-reader-scroll-v326.css?v=326",
  "./sharaf-display-clean-v326.js?v=326",
  "./sharaf-reader-scroll-v319.css?v=319",
  "./sharaf-reader-scroll-v319.js?v=319",
  "./sharaf-voice-accessibility-v280.js?v=296",
  "./sharaf-unified-assistant-v300.js?v=300",
  "./sharaf-conversation-layer-v299.js?v=299",
  "./sharaf-knowledge-v301.js?v=301",
  "./sharaf-smart-assistant-v304.js?v=318",
  "./sharaf-research-engine-v307.js?v=312",
  "./sharaf-network-resilience-v315.js?v=315",
  "./sharaf-voice-accessibility-v304.js?v=311",
  "./sharaf-weather-v300.js?v=300",
  "./sharaf-logo-refinement-v280.css?v=280",
  "./sharaf-voice-position-v279.js?v=279",
  "./sharaf-section-loader-v250.js?v=336",
  "./sharaf-tv-dramalive-v233.js?v=336",
  "./sharaf-tv-adaptive-layout-v332.css?v=335",
  "./sharaf-tv-adaptive-layout-v332.js?v=335",
  "./sharaf-section-identities-v238.css?v=238",

  "./sharaf-header-refinement-v239.css?v=239",
  "./sharaf-header-borderless-v242.css?v=243",
  "./sharaf-header-clean-v244.css?v=244",
  "./sharaf-header-clean-v245.css?v=245",
  "./sharaf-weather-v249.css?v=249",
  "./sharaf-weather-v248.js?v=248",
  "./sharaf-exchange-rates-v253.js?v=253",
  "./sharaf-notifications-v256.js?v=256",
  "./sharaf-debts-v325.js?v=325",
  "./sharaf-debt-search-fix-v321.js?v=321",
  "./sharaf-display-clean-v322.js?v=322",
  "./sharaf-v286-borderless.css?v=286",
  "./sharaf-debts-v285.css?v=285",
  "./sharaf-radio-borderless-v288.css?v=288",
  "./sharaf-smart-services-v255.css?v=255",
  "./sharaf-smart-services-v255.js?v=255",



















  "./manifest.webmanifest",
  "./icon-sharaf-192.png",
  "./icon-sharaf-512.png",
  "./sharaf-approved-emblem.png",
  "./sharaf-founder-logo.png?v=280",
  "./sharaf-world-header.jpg",
  "./sham-cash-qr.jpg"
];

const LIVE_HOSTS = new Set([
  "liraty.com", "aladhan.com", "api.gold-api.com", "api.rss2json.com",
  "news.google.com", "api.allorigins.win", "corsproxy.io",
  "site.api.espn.com", "lirascope.syria-cloud.sy", "pma.gov.sy",
  "api.open-meteo.com", "aidb.si", "query.wikidata.org", "api.tvmaze.com",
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
