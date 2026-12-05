/* Offline cache for the 10m Air Pistol Mixed Team Final Simulator.
   Change VERSION whenever you upload a new index.html so phones pick up the update. */
const VERSION = "apmt-final-v26";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-180.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("apmt-final-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Pages: network first (so updates arrive), cache when offline. Other files: cache first. */
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return r; })
      .catch(() => caches.match("./index.html").then(r => r || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { const copy = n.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return n; })));
});
