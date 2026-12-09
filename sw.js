// Makes the app work offline. Bump CACHE when you edit index.html.
// The page itself is fetched network-first (bypassing the browser's HTTP cache),
// so a new version shows up as soon as the phone is online. The cached copy is
// only used when there is no connection.
const CACHE = "igcse0580-v4";
const PAGE = "./index.html";

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c =>
    Promise.all(["./", PAGE].map(u =>
      fetch(new Request(u, { cache: "reload" })).then(r => c.put(u, r))))));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const isPage = req.mode === "navigate" || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (isPage) {
    // network first, never from the HTTP cache; fall back to the offline copy
    e.respondWith(
      fetch(req.url, { cache: "no-store" }).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(PAGE, copy)); }
        return res;
      }).catch(() => caches.match(PAGE).then(hit => hit || caches.match("./")))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(hit =>
      hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      })
    )
  );
});
