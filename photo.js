// Alles wat met de fotobestanden zelf te maken heeft: datum uitlezen, vingerafdruk en verkleinen.
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif", gif: "image/gif", tif: "image/tiff", tiff: "image/tiff", avif: "image/avif" };
export const mimeOf = (f) => (f.type === "image/jpg" ? "image/jpeg" : f.type) || TYPES[f.name.split(".").pop().toLowerCase()] || "";

// Opnamedatum uit EXIF als "JJJJ-MM-DD UU:MM:SS" of null, en de plek als { lat, lon } of null.
export function exif(buf) {
  const u = new Uint8Array(buf, 0, Math.min(buf.byteLength, 2 << 20)); let datum = null, plek = null;
  for (let i = 0; i < u.length - 14; i++) {
    if (u[i] !== 69 || u[i + 1] !== 120 || u[i + 2] !== 105 || u[i + 3] !== 102 || u[i + 4] || u[i + 5]) continue;
    const t = i + 6, le = u[t] === 73;
    if (!(le && u[t + 1] === 73) && !(u[t] === 77 && u[t + 1] === 77)) continue;
    try {
      const d = new DataView(buf, t), dir = (at) => {
        const m = {}, n = d.getUint16(at, le);
        for (let k = 0; k < n; k++) { const e = at + 2 + k * 12; m[d.getUint16(e, le)] = { n: d.getUint32(e + 4, le), v: d.getUint32(e + 8, le), at: e + 8 }; }
        return m;
      };
      const text = (x) => x && String.fromCharCode(...new Uint8Array(buf, t + x.v, 19));
      const zero = dir(d.getUint32(4, le)), ex = zero[0x8769] ? dir(zero[0x8769].v) : {};
      for (const s of [text(ex[0x9003]), text(ex[0x9004]), text(zero[0x0132])]) {
        const m = s && s.match(/^((?:19|20)\d\d):(0[1-9]|1[0-2]):(0[1-9]|[12]\d|3[01]) ([01]\d|2[0-3]):([0-5]\d):([0-5]\d)/);
        if (m) { datum = `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6]}`; break; }
      }
      try {
        const g = zero[0x8825] ? dir(zero[0x8825].v) : {}, graad = (x, ref) => {
          const [a, b, c] = [0, 8, 16].map((o) => { const n = d.getUint32(x.v + o + 4, le); return n ? d.getUint32(x.v + o, le) / n : 0; });
          return (a + b / 60 + c / 3600) * (/[SW]/.test(String.fromCharCode(d.getUint8(ref.at))) ? -1 : 1);
        };
        if (g[1] && g[2] && g[3] && g[4]) { const lat = graad(g[2], g[1]), lon = graad(g[4], g[3]); if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (lat || lon)) plek = { lat, lon }; }
      } catch { /* geen leesbare plek */ }
      if (datum || plek) return { datum, plek };
    } catch { /* kapotte EXIF: verder zoeken */ }
  }
  return { datum, plek };
}
const pad = (n) => String(n).padStart(2, "0");
export const localStamp = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
export { sha256 } from "./kluis.js";

// Hulpje voor HEIC, pas opgehaald als de browser het zelf niet kan.
let heic, hn = 0; const hwait = {};
function readHeic(buf) {
  if (!heic) {
    heic = new Worker(new URL("./heic.js", import.meta.url), { type: "module" });
    heic.onmessage = ({ data }) => { const [ok, no] = hwait[data.n]; delete hwait[data.n]; data.b ? ok(data.b) : no(new Error(data.err)); };
    heic.onerror = () => { for (const k in hwait) { hwait[k][1](new Error("heic")); delete hwait[k]; } heic = null; };
  }
  return new Promise((ok, no) => { hwait[++hn] = [ok, no]; heic.postMessage({ n: hn, buf }, [buf]); });
}

// Kopieën voor op het scherm. Het origineel blijft onaangeroerd.
export async function previews(file) {
  let img;
  try { img = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch {
    if (!/hei[cf]/.test(mimeOf(file))) return null;
    try { img = await readHeic(await file.arrayBuffer()); } catch { return null; }
  }
  const w = img.width, h = img.height, out = { w, h };
  for (const [key, max, q] of [["groot", 1500, 0.78], ["klein", 420, 0.75]]) {
    const s = Math.min(1, max / Math.max(w, h)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
    out[key] = await new Promise((r) => c.toBlob(r, "image/jpeg", q)); c.width = c.height = 0;
  }
  img.close();
  return out.groot && out.klein ? out : null;
}

export function put(url, body, type, onProgress) {
  return new Promise((ok, no) => {
    const x = new XMLHttpRequest(); x.open("PUT", url); x.setRequestHeader("Content-Type", type); x.setRequestHeader("Cache-Control", "max-age=604800"); x.timeout = 600000;
    x.upload.onprogress = (e) => onProgress?.(e.loaded);
    x.onload = () => (x.status < 300 ? ok() : no(new Error("Opslaan mislukte (" + x.status + ")."))); x.onerror = x.ontimeout = () => no(new Error("De verbinding viel weg.")); x.send(body);
  });
}
