// Survival phone edition: keeps the app's own page and icons for offline use (build 202612130152).
// The encrypted library files (*.bin) are saved by the page itself, so they pass straight through here.
const SHELL = "survival-shell-202612130152";
const FILES = ["./", "./icon-180.png", "./icon-512.png"];

self.addEventListener("install", e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith("survival-shell-") && k !== SHELL).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith(".bin")) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  // Network first, so updates arrive; after 4 seconds with no answer, or with no signal, the saved copy.
  const net = fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(SHELL).then(c => c.put(key, copy)); }
    return r;
  });
  const slow = new Promise(res => setTimeout(res, 4000)).then(() => caches.match(key, { ignoreSearch: true }));
  e.respondWith(Promise.race([net.catch(() => caches.match(key, { ignoreSearch: true })), slow.then(r => r || net)])
    .then(r => r || net));
});
