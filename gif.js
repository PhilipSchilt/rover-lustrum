// Maakt van een gif of een kort filmpje (WhatsApp bewaart gifs als filmpje) een klein, vierkant gifje voor een bolletje.
// Alles gebeurt in de browser: het origineel gaat nergens heen.
const MAX = 400e3, G = 200, rust = () => new Promise((r) => setTimeout(r));
const doek = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true })]; };

function uitpakken(min, data, n) {
  const uit = new Uint8Array(n), pre = new Uint16Array(4096), eind = new Uint8Array(4096), stap = new Uint8Array(4097), wis = 1 << min;
  let maat = min + 1, vrij = wis + 2, vorig = -1, eerst = 0, bits = 0, nb = 0, o = 0;
  for (let i = 0; i < wis; i++) eind[i] = i;
  for (let i = 0; i < data.length && o < n;) {
    while (nb < maat && i < data.length) { bits |= data[i++] << nb; nb += 8; }
    while (nb >= maat && o < n) {
      let c = bits & ((1 << maat) - 1); bits >>>= maat; nb -= maat;
      if (c === wis) { maat = min + 1; vrij = wis + 2; vorig = -1; continue; }
      if (c === wis + 1) return uit;
      const nu = c; let s = 0;
      if (vorig < 0) { uit[o++] = eerst = eind[c]; vorig = c; continue; }
      if (c > vrij) return uit;
      if (c === vrij) { stap[s++] = eerst; c = vorig; }
      while (c >= wis) { stap[s++] = eind[c]; c = pre[c]; }
      stap[s++] = eerst = eind[c];
      while (s && o < n) uit[o++] = stap[--s];
      if (vrij < 4096) { pre[vrij] = vorig; eind[vrij++] = eerst; if (vrij === 1 << maat && maat < 12) maat++; }
      vorig = nu;
    }
  }
  return uit;
}
// Verkleint een beeld tot een vierkant van G bij G, uit het midden, op wit
function klein(bron, w, h) {
  const [, x] = doek(G, G), z = Math.min(w, h); x.fillStyle = "#fff"; x.fillRect(0, 0, G, G); x.imageSmoothingQuality = "high";
  x.drawImage(bron, (w - z) / 2, (h - z) / 2, z, z, 0, 0, G, G); return x.getImageData(0, 0, G, G).data;
}
async function leesGif(b) {
  const w = b[6] | (b[7] << 8), h = b[8] | (b[9] << 8), kleuren = (n) => { const k = b.subarray(p, p + n * 3); p += n * 3; return k; };
  if (!w || !h || w * h > 4e6) throw Error("Dit gifje is te groot van formaat.");
  let p = 13, alg = b[10] & 128 ? kleuren(2 << (b[10] & 7)) : null, na = 0, duur = 10, door = -1; const beelden = [], [c, x] = doek(w, h);
  const blok = () => { const l = []; let n = 0, k; while (p < b.length && (k = b[p++])) { l.push(b.subarray(p, p + k)); n += k; p += k; } const r = new Uint8Array(n); let o = 0; for (const s of l) { r.set(s, o); o += s.length; } return r; };
  while (p < b.length && beelden.length < 400) {
    const t = b[p++];
    if (t === 0x21) { if (b[p++] === 0xf9) { const e = blok(); na = (e[0] >> 2) & 7; duur = e[1] | (e[2] << 8); door = e[0] & 1 ? e[3] : -1; } else blok(); continue; }
    if (t !== 0x2c) break;
    const l = b[p] | (b[p + 1] << 8), r = b[p + 2] | (b[p + 3] << 8), bw = b[p + 4] | (b[p + 5] << 8), bh = b[p + 6] | (b[p + 7] << 8), v = b[p + 8]; p += 9;
    const k = v & 128 ? kleuren(2 << (v & 7)) : alg, min = b[p++], ruw = blok(); if (!k || !bw || !bh || bw * bh > 4e6 || min < 1 || min > 8) break;
    const ix = uitpakken(min, ruw, bw * bh), oud = na === 3 ? x.getImageData(0, 0, w, h) : null, [dc, dx] = doek(bw, bh), im = dx.createImageData(bw, bh), d = im.data; let bron = 0;
    const rij = (y) => { for (let i = 0, o = y * bw * 4; i < bw; i++, o += 4) { const q = ix[bron++]; if (q === door) continue; d[o] = k[q * 3]; d[o + 1] = k[q * 3 + 1]; d[o + 2] = k[q * 3 + 2]; d[o + 3] = 255; } };
    if (v & 64) for (const [s, st] of [[0, 8], [4, 8], [2, 4], [1, 2]]) for (let y = s; y < bh; y += st) rij(y); else for (let y = 0; y < bh; y++) rij(y);
    dx.putImageData(im, 0, 0); x.drawImage(dc, l, r); beelden.push({ d: klein(c, w, h), t: duur < 2 ? 10 : duur });
    if (na === 2) x.clearRect(l, r, bw, bh); else if (oud) x.putImageData(oud, 0, 0);
    na = 0; door = -1; duur = 10; if (beelden.length % 8 === 0) await rust();
  }
  return beelden;
}
async function leesFilm(f) {
  const v = document.createElement("video"), u = URL.createObjectURL(f), op = (naam, doe) => new Promise((r, x) => { const k = setTimeout(() => x(Error("Dit filmpje lukt niet. Probeer een gif.")), 8000); v.addEventListener(naam, () => { clearTimeout(k); r(); }, { once: true }); v.addEventListener("error", () => { clearTimeout(k); x(Error("Dit filmpje lukt niet. Probeer een gif.")); }, { once: true }); doe(); });
  try {
    v.muted = true; v.playsInline = true; v.preload = "auto"; await op("loadeddata", () => { v.src = u; v.load(); });
    const lang = Number.isFinite(v.duration) ? Math.min(v.duration, 6) : 3, n = Math.max(1, Math.min(48, Math.round(lang * 10))), l = [];
    for (let i = 0; i < n; i++) { await op("seeked", () => { v.currentTime = (i * lang) / n + 0.001; }); l.push({ d: klein(v, v.videoWidth, v.videoHeight), t: Math.max(3, Math.round((lang * 100) / n)) }); }
    return l;
  } finally { v.removeAttribute("src"); URL.revokeObjectURL(u); }
}
// 127 kleuren die het best passen; nummer 127 is doorzichtig (zelfde als het vorige beeld, of buiten de cirkel)
function palet(l) {
  const aantal = new Uint32Array(32768); for (const { d } of l) for (let i = 0; i < d.length; i += 4) aantal[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)]++;
  const deel = (k, a) => (k >> (10 - a * 5)) & 31, maak = (k) => { let n = 0, as = 0, br = -1; for (const q of k) n += aantal[q]; for (let a = 0; a < 3; a++) { let lo = 31, hi = 0; for (const q of k) { const w = deel(q, a); if (w < lo) lo = w; if (w > hi) hi = w; } if (hi - lo > br) { br = hi - lo; as = a; } } return { k, n, as, br }; };
  const vak = [maak([...aantal.keys()].filter((k) => aantal[k]))];
  while (vak.length < 127) {
    let b = -1, s = 0; vak.forEach((v, i) => { const w = v.k.length > 1 ? v.br * Math.sqrt(v.n) : 0; if (w > s) { s = w; b = i; } }); if (b < 0) break;
    const v = vak[b]; v.k.sort((p, q) => deel(p, v.as) - deel(q, v.as)); let n = 0, i = 0; while (i < v.k.length - 1 && n + aantal[v.k[i]] <= v.n / 2) n += aantal[v.k[i++]]; i = Math.max(1, i);
    vak.splice(b, 1, maak(v.k.slice(0, i)), maak(v.k.slice(i)));
  }
  const rgb = new Uint8Array(384), welk = new Uint8Array(32768);
  vak.forEach((v, i) => { for (let a = 0; a < 3; a++) { let s = 0; for (const q of v.k) s += deel(q, a) * aantal[q]; rgb[i * 3 + a] = Math.round(((s / v.n) * 255) / 31); } for (const q of v.k) welk[q] = i; });
  return { rgb, welk };
}
function inpakken(ix) {
  const uit = []; let bits = 0, nb = 0, maat = 8, vrij = 130, tab = new Map(), c = ix[0]; const zet = (k) => { bits |= k << nb; nb += maat; while (nb >= 8) { uit.push(bits & 255); bits >>>= 8; nb -= 8; } };
  zet(128);
  for (let i = 1; i < ix.length; i++) {
    const k = (c << 8) | ix[i], t = tab.get(k); if (t !== undefined) { c = t; continue; }
    zet(c); c = ix[i];
    if (vrij < 4096) { if (vrij === 1 << maat) maat++; tab.set(k, vrij++); } else { zet(128); tab = new Map(); maat = 8; vrij = 130; }
  }
  zet(c); if (vrij === 1 << maat && maat < 12) maat++; zet(129); if (nb) uit.push(bits & 255); return uit;
}
function maakGif(l, z, n) {
  // minder beelden: gelijk verdeeld, elk beeld blijft dan langer staan
  const m = Math.min(n, l.length), kies = Array.from({ length: m }, (_, i) => { const a = Math.floor((i * l.length) / m), b = Math.floor(((i + 1) * l.length) / m); return { d: l[a].d, t: l.slice(a, b).reduce((s, q) => s + q.t, 0) }; });
  const beeld = kies.map(({ d, t }) => { if (z === G) return { d, t }; const [c, x] = doek(G, G); x.putImageData(new ImageData(new Uint8ClampedArray(d), G, G), 0, 0); const [, y] = doek(z, z); y.imageSmoothingQuality = "high"; y.drawImage(c, 0, 0, z, z); return { d: y.getImageData(0, 0, z, z).data, t }; });
  const { rgb, welk } = palet(beeld), w = (v) => [v & 255, v >> 8], uit = [Uint8Array.from([71, 73, 70, 56, 57, 97, ...w(z), ...w(z), 0xf6, 0, 0]), rgb, Uint8Array.from([0x21, 0xff, 11, ...[..."NETSCAPE2.0"].map((q) => q.charCodeAt()), 3, 1, 0, 0, 0])]; let vorig = null, straal = (z / 2 + 1) ** 2;
  for (const { d, t } of beeld) {
    const nu = new Uint8Array(z * z), ix = new Uint8Array(z * z);
    for (let i = 0, y = 0; y < z; y++) for (let x = 0; x < z; x++, i++) { if ((x + 0.5 - z / 2) ** 2 + (y + 0.5 - z / 2) ** 2 > straal) { ix[i] = 127; continue; } const o = i * 4; nu[i] = welk[((d[o] >> 3) << 10) | ((d[o + 1] >> 3) << 5) | (d[o + 2] >> 3)]; ix[i] = vorig && vorig[i] === nu[i] ? 127 : nu[i]; }
    vorig = nu; const p = inpakken(ix), r = [0x21, 0xf9, 4, 5, ...w(Math.min(t, 65535)), 127, 0, 0x2c, 0, 0, 0, 0, ...w(z), ...w(z), 0, 7]; for (let i = 0; i < p.length; i += 255) { const s = p.slice(i, i + 255); r.push(s.length, ...s); } r.push(0); uit.push(Uint8Array.from(r));
  }
  uit.push(Uint8Array.from([59])); return new Blob(uit, { type: "image/gif" });
}
const tekst = (b) => new Promise((r, x) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = x; f.readAsDataURL(b); });
/** @returns {Promise<{gif: string, beeld: string}>} het gifje en een stilstaand plaatje, allebei als data-url */
export async function gifje(f) {
  if (f.size > 40e6) throw Error("Dit bestand is te groot. Kies iets tot 40 MB.");
  const kop = String.fromCharCode(...new Uint8Array(await f.slice(0, 6).arrayBuffer())), l = /^GIF8[79]a/.test(kop) ? await leesGif(new Uint8Array(await f.arrayBuffer())) : f.type.startsWith("video/") ? await leesFilm(f) : [];
  if (!l.length) throw Error("Dit is geen gif. Kies een gif of een kort filmpje.");
  let b; for (const [z, n] of [[200, 48], [160, 40], [140, 32], [120, 24], [100, 16], [80, 12]]) { await rust(); b = maakGif(l, z, n); if (b.size <= MAX) break; }
  const [c, x] = doek(G, G); x.putImageData(new ImageData(new Uint8ClampedArray(l[0].d), G, G), 0, 0);
  return { gif: await tekst(b), beeld: c.toDataURL("image/jpeg", 0.8) };
}
