/* Cache simples: abre rápido nas próximas visitas e funciona sem internet. */
const V = "touti-v1";
const BASE = ["./", "index.html", "catalogo.js", "manifest.webmanifest", "img/logo-red.png", "img/bg/hero.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  const html = r.mode === "navigate" || /\.(html|js)$/.test(new URL(r.url).pathname);
  if (html) { // páginas e dados: rede primeiro (sempre a versão nova), cache se estiver offline
    e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(V).then(k => k.put(r, c)); return x; }).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
  } else { // imagens: cache primeiro
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => { const c = x.clone(); caches.open(V).then(k => k.put(r, c)); return x; })));
  }
});
