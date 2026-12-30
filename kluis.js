// Sha-256 en AES-GCM. De browser doet het zelf op https; op http bestaat crypto.subtle niet en rekenen we het hier uit.
const sub = globalThis.crypto?.subtle, rr = (x, n) => (x >>> n) | (x << (32 - n));
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
export async function sha256(buf) {
  if (sub) return hex(new Uint8Array(await sub.digest("SHA-256", buf)));
  const K = [], H = [], frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
  for (let n = 2; K.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H.length < 8) H.push(frac(Math.sqrt(n))); K.push(frac(Math.cbrt(n))); } }
  const d = new Uint8Array(buf), vol = d.length - (d.length % 64), rest = new Uint8Array(d.length % 64 < 56 ? 64 : 128), w = new Int32Array(64);
  rest.set(d.subarray(vol)); rest[d.length % 64] = 128; const v = new DataView(rest.buffer); v.setUint32(rest.length - 8, Math.floor(d.length / 536870912)); v.setUint32(rest.length - 4, (d.length * 8) >>> 0);
  const blok = (b, o) => {
    for (let i = 0; i < 16; i++, o += 4) w[i] = (b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3];
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (rr(x, 7) ^ rr(x, 18) ^ (x >>> 3)) + w[i - 7] + (rr(y, 17) ^ rr(y, 19) ^ (y >>> 10)); }
    let [a, b1, c, e0, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) { const t = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, u = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b1) ^ (a & c) ^ (b1 & c))) | 0; h = g; g = f; f = e; e = (e0 + t) | 0; e0 = c; c = b1; b1 = a; a = (t + u) | 0; }
    [a, b1, c, e0, e, f, g, h].forEach((x, i) => (H[i] = (H[i] + x) | 0));
  };
  for (let o = 0; o < vol; o += 64) { blok(d, o); if (o && o % 4194304 === 0) await new Promise((r) => setTimeout(r)); }
  for (let o = 0; o < rest.length; o += 64) blok(rest, o);
  return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
// Zonder crypto.subtle controleren we het echtheidsstempel niet; wat eruit komt moet daarna wel geldige JSON zijn.
export async function ontsleutel(sleutel, iv, data) {
  if (sub) return sub.decrypt({ name: "AES-GCM", iv }, await sub.importKey("raw", sleutel, "AES-GCM", false, ["decrypt"]), data);
  const S = new Uint8Array(256), x2 = (a) => ((a << 1) ^ (a & 128 ? 27 : 0)) & 255; let p = 1, q = 1;
  do { p = p ^ x2(p); q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9; const r = q | (q << 8); S[p] = (q ^ (r >> 7) ^ (r >> 6) ^ (r >> 5) ^ (r >> 4) ^ 99) & 255; } while (p !== 1); S[0] = 99;
  const Nk = sleutel.length / 4, R = Nk + 6, W = [...sleutel]; let rc = 1;
  for (let i = Nk; i < 4 * (R + 1); i++) { let t = W.slice(4 * i - 4, 4 * i); if (i % Nk === 0) { t = [S[t[1]] ^ rc, S[t[2]], S[t[3]], S[t[0]]]; rc = x2(rc); } else if (Nk > 6 && i % Nk === 4) t = t.map((b) => S[b]); for (let j = 0; j < 4; j++) W.push(W[4 * (i - Nk) + j] ^ t[j]); }
  const d = new Uint8Array(data), n = d.length - 16, uit = new Uint8Array(n), c = new Uint8Array(16), t = new Uint8Array(16), s = new Uint8Array(16); c.set(new Uint8Array(iv)); const cv = new DataView(c.buffer);
  for (let o = 0, tel = 2; o < n; o += 16, tel++) {
    cv.setUint32(12, tel); for (let i = 0; i < 16; i++) s[i] = c[i] ^ W[i];
    for (let r = 1; r <= R; r++) {
      for (let i = 0; i < 16; i++) t[i] = S[s[(i + 4 * (i % 4)) % 16]];
      if (r < R) for (let i = 0; i < 16; i += 4) { const [a, b, e, f] = [t[i], t[i + 1], t[i + 2], t[i + 3]], z = a ^ b ^ e ^ f; t[i] = a ^ z ^ x2(a ^ b); t[i + 1] = b ^ z ^ x2(b ^ e); t[i + 2] = e ^ z ^ x2(e ^ f); t[i + 3] = f ^ z ^ x2(f ^ a); }
      for (let i = 0; i < 16; i++) s[i] = t[i] ^ W[16 * r + i];
    }
    for (let i = 0; i < 16 && o + i < n; i++) uit[o + i] = d[o + i] ^ s[i];
  }
  return uit.buffer;
}
export async function kopieer(tekst) {
  if (navigator.clipboard) return navigator.clipboard.writeText(tekst);
  const t = document.createElement("textarea"); t.value = tekst; t.style.cssText = "position:fixed;opacity:0"; (document.querySelector("dialog[open]") ?? document.body).append(t); t.select(); const ok = document.execCommand("copy"); t.remove(); if (!ok) throw new Error("kopiëren lukte niet");
}
