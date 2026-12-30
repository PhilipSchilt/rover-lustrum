// Hoe een foto eruitziet, in 16 bij 16 vakjes grijs: h is of een vakje lichter is dan zijn buur, v zijn de vakjes zelf.
// Zo herkennen we dezelfde foto in een andere versie, zoals een WhatsApp-kopie. Dezelfde code draait op de server (functie vinger).
export function vinger(d, w, h) {
  const vak = (kol) => {
    const uit = [];
    for (let y = 0; y < 16; y++) for (let x = 0; x < kol; x++) {
      const x0 = Math.floor((x * w) / kol), x1 = Math.max(x0 + 1, Math.floor(((x + 1) * w) / kol)), y0 = Math.floor((y * h) / 16), y1 = Math.max(y0 + 1, Math.floor(((y + 1) * h) / 16)); let s = 0;
      for (let b = y0; b < y1; b++) for (let a = x0; a < x1; a++) { const i = (b * w + a) * 4; s += d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114; }
      uit.push(s / ((x1 - x0) * (y1 - y0)));
    }
    return uit;
  };
  const r = vak(17); let bits = "", h16 = "";
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) bits += r[y * 17 + x] > r[y * 17 + x + 1] ? 1 : 0;
  for (let i = 0; i < 256; i += 4) h16 += parseInt(bits.slice(i, i + 4), 2).toString(16);
  return { h: h16, v: vak(16).map((x) => Math.round(x).toString(16).padStart(2, "0")).join("") };
}
export async function vingerVan(blob) {
  const im = await createImageBitmap(blob), c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  c.width = im.width; c.height = im.height; x.drawImage(im, 0, 0); im.close(); return vinger(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
}
