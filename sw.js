// Bewaart de vaste onderdelen van de site op het apparaat, zodat openen snel gaat en ook met slecht bereik werkt, en toont meldingen.
// Foto's, namen en antwoorden van de database komen hier nooit in. De pagina zelf vragen we altijd eerst aan het internet.
const DOOS = "rover-site-1", VAST = /\/(fonts\/.+\.woff2|thema\/.+\.svg|(icon|badge)-[\w-]+\.png)$/, hier = self.registration.scope;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
const bewaar = async (sleutel, r) => { try { await (await caches.open(DOOS)).put(sleutel, r); } catch { /* geen ruimte */ } };
// van elk bestand blijft alleen de nieuwste versie staan
const opruimen = async (u) => { const c = await caches.open(DOOS); for (const q of await c.keys()) { const x = new URL(q.url); if (x.pathname === u.pathname && x.search !== u.search) await c.delete(q); } };
async function vast(req, u, e) {
  const er = await (await caches.open(DOOS)).match(req.url), haal = async () => { const r = await fetch(req.url, { cache: "no-cache" }); if (r.ok && r.type === "basic") { await bewaar(req.url, r.clone()); opruimen(u).catch(() => {}); } return r; };
  if (!er) return haal();
  e.waitUntil(new Promise((k) => setTimeout(k, 3000)).then(haal).catch(() => {})); return er; // achteraf even kijken of het klopt
}
async function pagina(req) {
  const net = fetch(req.url, { cache: "no-cache" }).then((r) => { if (r.ok && r.type === "basic" && !r.redirected) bewaar(hier, r.clone()); return r; }), oud = async () => (await caches.open(DOOS)).match(hier);
  const eerst = await Promise.race([net.catch(() => null), new Promise((k) => setTimeout(k, 2500))]);
  return (eerst?.ok && eerst) || (await oud()) || net;
}
self.addEventListener("fetch", (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin) return;
  if (q.mode === "navigate") { if (u.pathname === new URL(hier).pathname) e.respondWith(pagina(q)); return; }
  if (q.cache === "no-store" || q.cache === "reload" || q.headers.has("range")) return;
  if (u.pathname.includes("/arcade/")) return;
  if (VAST.test(u.pathname) || /^\?v=[\w.-]+$/.test(u.search)) e.respondWith(vast(q, u, e));
});
self.addEventListener("push", (e) => {
  let b = {}; try { b = e.data.json(); } catch { /* leeg bericht */ }
  e.waitUntil(self.registration.showNotification(b.titel || "Rover", { body: b.tekst || "Er is iets nieuws.", icon: "icon-192.png?v=3", badge: "badge-96.png", tag: b.soort, lang: "nl", data: { url: b.url || "./" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const u = new URL(e.notification.data?.url || "./", self.registration.scope); if (u.origin !== location.origin) return;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (l) => { const c = l[0]; if (!c) return self.clients.openWindow(u.href); await c.focus().catch(() => {}); c.postMessage({ naar: u.hash }); }));
});
