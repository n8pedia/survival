// Survival phone edition: the saved copy always opens first. The page checks for a newer build and shows "Update available".
// Browsers re-check this file by themselves, and any change to it makes them fetch a whole new copy without asking. So keep it
// unchanged between builds. Changed once on 2026-12-26 on purpose, to move phones off copies too old to have the update check.
const CACHE = "survival-app";
const FILES = ["./", "./handbook.html", "./icon-180.png", "./icon-512.png"];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith("survival-") && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // Not ours to answer: other sites and the "newest copy" download (?fresh).
  if (e.request.method !== "GET" || url.origin !== location.origin || url.searchParams.has("fresh")) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.match(key, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
