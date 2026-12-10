// Minimal offline cache for the app shell (map tiles stay online-only).
const CACHE = "cph-places-v2";
const SHELL = ["./", "index.html", "places.js", "places-bcn.js", "manifest.webmanifest"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    // Same-origin files revalidate on every load ("no-cache" sends the ETag and usually gets
    // a tiny 304), so a deploy shows up on the next open instead of up to 10 minutes later
    // when GitHub Pages' max-age runs out.
    fetch(e.request, new URL(e.request.url).origin === location.origin ? { cache: "no-cache" } : undefined)
      .then((res) => {
        if (new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
