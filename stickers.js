// Stickerregen op Merch. De plaatjes staan versleuteld in stickers.bin; de sleutel komt pas na het inloggen.
import { ontsleutel } from "./kluis.js";
let sprites, bezig;
const laad = async (sleutel) => {
  const [buf, k] = await Promise.all([fetch("stickers.bin?v=1").then((r) => { if (!r.ok) throw new Error("geen stickers"); return r.arrayBuffer(); }), sleutel()]);
  const l = JSON.parse(new TextDecoder().decode(await ontsleutel(Uint8Array.from(atob(k), (c) => c.charCodeAt()), buf.slice(0, 12), buf.slice(12))));
  return Promise.all(l.map(async (src) => {
    const i = new Image(); i.src = src; await i.decode();
    const c = document.createElement("canvas"), p = 14; c.width = i.width + 2 * p; c.height = i.height + 2 * p;
    const x = c.getContext("2d"); x.shadowColor = "#0005"; x.shadowBlur = 9; x.shadowOffsetY = 4; x.drawImage(i, p, p); return c;
  }));
};
// Dezelfde stickers groot, los van elkaar, voor Oude merch: { logo, jeep, zebra }
let los;
export const losse = (sleutel) => (los ??= (async () => {
  const [buf, k] = await Promise.all([fetch("stickers-groot.bin?v=1").then((r) => { if (!r.ok) throw new Error("geen stickers"); return r.arrayBuffer(); }), sleutel()]);
  return JSON.parse(new TextDecoder().decode(await ontsleutel(Uint8Array.from(atob(k), (c) => c.charCodeAt()), buf.slice(0, 12), buf.slice(12))));
})().catch((e) => { los = null; throw e; }));
export const wis = () => { los = null; sprites = null; };
export const stop = () => { bezig?.(); bezig = null; };
export async function regen(sleutel, nog) {
  try { sprites = await (sprites ??= laad(sleutel)); } catch (e) { sprites = null; return console.warn(e.message); }
  if (!nog()) return; stop();
  const W = innerWidth, H = innerHeight, r = Math.min(2, devicePixelRatio || 1), rustig = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const c = document.createElement("canvas"); c.id = "regen"; c.setAttribute("aria-hidden", "true"); c.width = W * r; c.height = H * r; document.body.append(c);
  const x = c.getContext("2d"), n = rustig ? 24 : Math.round(Math.min(170, 60 + W / 11)), basis = Math.min(150, 84 + W / 24), R = Math.random;
  // Overal evenveel: elke sticker krijgt een eigen strook van het scherm en een eigen beurt.
  const l = Array.from({ length: n }, (_, i) => { const m = basis * (0.62 + R() * 0.7); return { s: sprites[i % sprites.length], m, x: (((i * 0.618) % 1) + (R() - 0.5) * 0.08) * W, t0: (i / n) * 2600 + R() * 250, v: (0.3 + R() * 0.22) * Math.max(1, H / 850), a: (R() - 0.5) * 1.6, w: (R() - 0.5) * 0.0028, z: 12 + R() * 26, f: R() * 6.28, y: R() * H }; }).sort((a, b) => a.m - b.m);
  let af, start, vorig = 0, traag = 0; bezig = () => { cancelAnimationFrame(af); c.remove(); };
  // haalt het toestel het niet, dan vallen er minder
  const teken = (nu) => {
    start ??= nu; const t = nu - start; if (vorig && nu - vorig > 45 && ++traag === 6) { traag = 0; for (let i = l.length; i--;) if (l[i].t0 > t && i % 2) l.splice(i, 1); } vorig = nu; let over = false; x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H);
    for (const p of l) {
      const d = t - p.t0; if (!rustig && d < 0) { over = true; continue; }
      const y = rustig ? p.y : -p.m + d * p.v + d * d * 0.00006; if (!rustig && y > H + p.m) continue; over = true;
      const k = p.m / Math.max(p.s.width, p.s.height), a = p.a + (rustig ? 0 : d * p.w), px = p.x + (rustig ? 0 : Math.sin(d / 620 + p.f) * p.z);
      x.setTransform(r * k * Math.cos(a), r * k * Math.sin(a), -r * k * Math.sin(a), r * k * Math.cos(a), px * r, y * r); x.globalAlpha = rustig ? Math.max(0, Math.min(1, t / 400, (2600 - t) / 600)) : 1; x.drawImage(p.s, -p.s.width / 2, -p.s.height / 2);
    }
    if (over && !(rustig && t > 2600)) af = requestAnimationFrame(teken); else stop();
  };
  af = requestAnimationFrame(teken);
}
