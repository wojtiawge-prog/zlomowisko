/* ZŁOM-MET — service worker (offline) */
const CACHE = "zlommet-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => {})); });
self.addEventListener("activate", (e) => { e.waitUntil((async () => { const ks = await caches.keys(); await Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))); await self.clients.claim(); })()); });
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  e.respondWith((async () => {
    const cached = await caches.match(req); if (cached) return cached;
    try { const res = await fetch(req); if (res && (res.ok || res.type === "opaque")) { const c = await caches.open(CACHE); c.put(req, res.clone()); } return res; }
    catch (err) { if (req.mode === "navigate") { const f = await caches.match("./index.html"); if (f) return f; } throw err; }
  })());
});
