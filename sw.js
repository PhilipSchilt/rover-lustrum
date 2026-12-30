// Alleen voor meldingen. Bewaart geen pagina's, zodat je altijd de nieuwste versie krijgt.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let b = {}; try { b = e.data.json(); } catch { /* leeg bericht */ }
  e.waitUntil(self.registration.showNotification(b.titel || "Rover", { body: b.tekst || "Er is iets nieuws.", icon: "icon-192.png?v=3", badge: "badge-96.png", tag: b.soort, lang: "nl", data: { url: b.url || "./" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const u = new URL(e.notification.data?.url || "./", self.registration.scope); if (u.origin !== location.origin) return;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (l) => { const c = l[0]; if (!c) return self.clients.openWindow(u.href); await c.focus().catch(() => {}); c.postMessage({ naar: u.hash }); }));
});
