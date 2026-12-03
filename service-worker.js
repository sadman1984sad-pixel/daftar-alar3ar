const CACHE = "sharaf-platform-v115-home-layout";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-sharaf-192.png", "./icon-sharaf-512.png", "./sharaf-transparent.png", "./sharaf-approved-emblem.png", "./sharaf-founder-logo.png", "./sharaf-world-header.jpg", "./sham-cash-qr.jpg"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  if (event.request.mode === "navigate") {
    event.respondWith(fetch(new Request(event.request, { cache: "no-store" })).then(response => {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put("./index.html", copy));
      return response;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  if (["liraty.com", "aladhan.com", "api.gold-api.com", "api.rss2json.com", "news.google.com", "api.allorigins.win", "corsproxy.io", "site.api.espn.com", "lirascope.syria-cloud.sy", "pma.gov.sy", "api.open-meteo.com", "aidb.si", "query.wikidata.org", "api.tvmaze.com", "maps.googleapis.com", "maps.gstatic.com", "maps.google.com", "unpkg.com", "tile.openstreetmap.org", "photon.komoot.io", "routing.openstreetmap.de"].includes(new URL(event.request.url).hostname)) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match("./index.html"))));
});
