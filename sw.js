const C = "flow-v1";
const A = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(A)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.hostname === "api.anthropic.com") return;
  const ok = u.origin === location.origin || /(^|\.)(gstatic|googleapis)\.com$/.test(u.hostname);
  if (!ok) return;
  e.respondWith(caches.open(C).then(c => c.match(r, { ignoreSearch: u.origin === location.origin }).then(hit => {
    const net = fetch(r).then(res => { if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }).catch(() => hit || caches.match("index.html"));
    return hit || net;
  })));
});
