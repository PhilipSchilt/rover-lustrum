// De wereld van het bosjesspel: plattegrond en alle pixeltekeningen. Alles is hier getekend, er zijn geen plaatjes nodig.
export const T = 16, W = 64, H = 40;
export const START = { x: 12.6, y: 8.6 }, DEUR = { x: 55, y: 12.4 };
export const doek = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; };
export const vak = (g, k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
// vast toeval, zodat de stad er elke keer hetzelfde uitziet
export const ruis = (x, y, n = 0) => { let v = (x * 374761393 + y * 668265263 + n * 69069) | 0; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };

/* ---------- plattegrond: g gras, c klinkers, a asfalt, z zebrapad, w water, b brug, x dicht ---------- */
export function plattegrond() {
  const m = Array.from({ length: H }, () => Array(W).fill("g")), r = (x, y, w, h, k) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m[j][i] = k; };
  const huizen = [], bomen = [], lampen = [], autos = [];
  // links: de gracht met de sociëteit
  r(1, 8, 25, 3, "c"); r(1, 11, 25, 3, "w"); r(1, 14, 25, 2, "c"); r(5, 11, 2, 3, "b"); r(18, 11, 2, 3, "b");
  r(1, 16, 25, 6, "c");
  // park linksonder
  r(1, 29, 25, 2, "c"); r(12, 22, 2, 17, "c"); r(4, 33, 5, 3, "w"); r(5, 32, 3, 5, "w"); r(17, 25, 5, 2, "w"); r(18, 24, 3, 4, "w");
  // rechts: straten naar de flat
  r(30, 9, 19, 2, "c"); r(30, 20, 33, 2, "c"); r(30, 29, 33, 2, "c"); r(44, 9, 2, 30, "c"); r(46, 12, 17, 2, "c"); r(54, 13, 3, 8, "c"); r(30, 1, 1, 38, "c");
  r(48, 23, 10, 5, "a"); r(52, 22, 2, 1, "a"); r(48, 12, 4, 4, "w"); r(47, 13, 1, 2, "w");
  r(26, 1, 4, 38, "a"); for (const y of [9, 20, 29]) r(26, y, 4, 2, "z");
  // gebouwen
  r(2, 1, 12, 7, "x"); r(49, 3, 12, 9, "x");
  for (const [x, w] of [[2, 7], [11, 7], [20, 5]]) { r(x, 16, w, 4, "x"); huizen.push([x, 16, w, 4]); }
  for (const [x, y, w] of [[15, 4, 10], [32, 5, 6], [39, 5, 5], [32, 25, 6], [39, 25, 4], [49, 33, 11], [32, 33, 9]]) { r(x, y, w, 4, "x"); huizen.push([x, y, w, 4]); }
  r(30, 37, 33, 2, "c"); r(36, 16, 5, 4, "x"); // snackbar
  // auto's op straat en op de parkeerplaats
  for (const [x, y, k] of [[2, 10, 0], [8, 10, 1], [21, 10, 2], [15, 10, 3], [49, 23, 1], [52, 26, 0], [55, 23, 2], [55, 26, 3]]) { r(x, y, 2, 1, "x"); autos.push([x, y, k]); }
  // rand
  for (let i = 0; i < W; i++) for (const y of [0, H - 1]) m[y][i] = "x"; for (let j = 0; j < H; j++) for (const x of [0, W - 1]) m[j][x] = "x";
  for (let i = 0; i < W; i++) { if (i % 2 === 0) bomen.push([i, H - 1]); if (i % 2 === 0 && !(i > 1 && i < 14)) bomen.push([i, 0]); }
  for (let j = 2; j < H - 1; j += 2) bomen.push([0, j], [W - 1, j]);
  for (const [x, y] of [[4, 14], [11, 14], [16, 14], [23, 14], [3, 24], [8, 26], [15, 23], [23, 23], [10, 32], [2, 31], [15, 33], [20, 32], [23, 36], [16, 37], [9, 37], [23, 28], [32, 12], [35, 14], [42, 13], [38, 12], [47, 17], [51, 18], [59, 16], [61, 19], [58, 18], [46, 23], [60, 25], [61, 32], [47, 32], [42, 32], [36, 32], [47, 36], [31, 23], [41, 23], [61, 6], [47, 6]])
    if (m[y][x] === "g" || m[y][x] === "c") { m[y][x] = "x"; bomen.push([x, y]); }
  for (const [x, y] of [[1, 9], [10, 9], [17, 9], [24, 9], [8, 15], [20, 15], [3, 21], [10, 21], [17, 21], [24, 21], [11, 28], [14, 31], [11, 36], [4, 28], [21, 31], [31, 11], [38, 11], [43, 19], [46, 11], [53, 14], [57, 14], [31, 19], [50, 22], [58, 22], [43, 28], [31, 28], [46, 31], [60, 28], [53, 31], [43, 37]])
    if (m[y][x] === "g" || m[y][x] === "c") { m[y][x] = "x"; lampen.push([x, y]); }
  return { m, huizen, bomen, lampen, autos };
}
export const dicht = (m, x, y) => { const k = m[y | 0]?.[x | 0]; return !k || k === "x" || k === "w"; };

/* ---------- gebouwen ---------- */
export const raam = (g, x, y, w, h, licht, kozijn = "#e8e4d8") => { vak(g, kozijn, x, y, w, h); vak(g, licht ? "#ffd75e" : "#27355c", x + 1, y + 1, w - 2, h - 2); if (w > 7) vak(g, kozijn, x + (w >> 1), y + 1, 1, h - 2); if (h > 11) vak(g, kozijn, x + 1, y + (h >> 1), w - 2, 1); };
export const steen = (g, k, d, x, y, w, h) => { vak(g, k, x, y, w, h); for (let j = 0; j < h; j += 3) for (let i = (j % 2) * 3; i < w - 1; i += 6) if (ruis(x + i, y + j) > 0.35) vak(g, d, x + i, y + j, 2, 1); };
const dak = (g, k, d, x, y, w, h) => { vak(g, k, x, y, w, h); for (let j = 1; j < h; j += 3) vak(g, d, x, y + j, w, 1); };

function societeit() { // naar de houten gevel van de sociëteit, kleuren van de foto
  const [c, g] = doek(192, 112), S = "#8a5a4a", D = "#74473a", R = "#a8452f", Q = "#8c3524";
  // linkerblok
  dak(g, R, Q, 4, 28, 73, 12); vak(g, S, 2, 24, 3, 17); vak(g, S, 76, 23, 3, 18); steen(g, S, D, 2, 40, 77, 68); vak(g, "#5e382e", 2, 40, 77, 1);
  for (const [i, x] of [7, 24, 41, 58].entries()) { raam(g, x, 43, 11, 11, i === 1); raam(g, x, 59, 11, 17, i > 1); raam(g, x, 81, 11, 11, i !== 2); vak(g, "#2b2230", x + 1, 100, 8, 4); }
  // toren
  steen(g, S, D, 87, 8, 9, 33); vak(g, "#5e382e", 86, 7, 11, 1); vak(g, "#dfe8f2", 88, 9, 2, 4); vak(g, "#dfe8f2", 91, 9, 2, 4); vak(g, "#dfe8f2", 94, 9, 1, 4);
  for (let i = 0; i < 6; i++) vak(g, i % 2 ? "#4b5570" : "#5d6988", 91.5 - i, 1 + i, 1 + i * 2, 1); vak(g, "#d9b64a", 91, 0, 1, 2);
  // middenstuk met het hoge boograam
  dak(g, R, Q, 79, 40, 53, 17); steen(g, S, D, 79, 57, 23, 51); vak(g, "#e8e4d8", 88, 60, 5, 5); vak(g, "#27355c", 89, 61, 3, 3);
  vak(g, "#e8e4d8", 88, 69, 7, 24); vak(g, "#e8e4d8", 87, 71, 9, 22); vak(g, "#ffd75e", 88, 72, 7, 20); vak(g, "#ffd75e", 89, 70, 5, 2); vak(g, "#e8e4d8", 91, 70, 1, 22); for (const y of [77, 82, 87]) vak(g, "#e8e4d8", 88, y, 7, 1);
  // rechterstuk, wit gestuukt
  dak(g, R, Q, 132, 39, 35, 13); vak(g, "#d8d3c4", 146, 51, 21, 40); dak(g, R, Q, 166, 48, 20, 16); vak(g, "#cdc8b8", 166, 64, 20, 20); raam(g, 149, 58, 7, 11, 1, "#7a7466"); raam(g, 158, 58, 7, 11, 0, "#7a7466"); raam(g, 170, 70, 7, 11, 0, "#7a7466"); raam(g, 178, 70, 7, 11, 1, "#7a7466");
  // puntgevel
  for (let y = 0; y < 21; y++) { const b = Math.round(1 + y * 0.9); steen(g, S, D, 124 - b, 32 + y, b * 2, 1); vak(g, "#5e382e", 123 - b, 32 + y, 1, 1); vak(g, "#5e382e", 124 + b, 32 + y, 1, 1); }
  vak(g, S, 121, 25, 5, 8); vak(g, "#5e382e", 121, 25, 5, 1); steen(g, S, D, 101, 52, 46, 56); raam(g, 119, 42, 9, 9, 1); raam(g, 111, 57, 9, 10, 0); raam(g, 127, 57, 9, 10, 1);
  for (const x of [104, 118, 132]) raam(g, x, 73, 12, 20, 1);
  // muur met de poort
  steen(g, "#6d4438", "#5a372d", 147, 83, 45, 25); vak(g, "#463028", 147, 82, 45, 2); vak(g, "#b9b2a4", 160, 84, 18, 24); vak(g, "#8f897c", 163, 87, 12, 21); vak(g, "#8f897c", 164, 86, 10, 1); vak(g, "#2b1a18", 165, 90, 8, 18); vak(g, "#2b1a18", 166, 88, 6, 2); vak(g, "#ffd75e", 166, 95, 6, 13); vak(g, "#fff2b0", 168, 98, 2, 10);
  vak(g, "#3f2a24", 2, 107, 160, 3); vak(g, "#3f2a24", 178, 107, 14, 3); vak(g, "#6b6468", 0, 110, 192, 2);
  return c;
}
// Zet een plat getekende vleugel schuin, kolom voor kolom
const schuin = (g, src, x, w, t0, t1, b0, b1) => { for (let i = 0; i < w; i++) { const f = i / (w - 1), t = Math.round(t0 + (t1 - t0) * f), b = Math.round(b0 + (b1 - b0) * f); g.drawImage(src, Math.floor(f * (src.width - 1)), 0, 1, src.height, x + i, t, 1, b - t); } };
function flat() { // de studentenflat: twee vleugels in een V, rood trappenhuis, blauwe poten in het kroos
  const [c, g] = doek(192, 144), vleugel = (w, n, z) => {
    const [d, k] = doek(w, 104); vak(k, "#e9e8e2", 0, 0, w, 104); vak(k, "#b9b8b0", 0, 0, w, 3);
    for (let v = 0; v < 4; v++) { const y = 4 + v * 25; vak(k, "#4c5a56", 0, y, w, 15); vak(k, "#cfcec6", 0, y + 24, w, 1);
      for (let i = 0; i < n; i++) { const x = Math.round((i * w) / n) + 2, b = Math.round(w / n) - 4; vak(k, "#7f9d74", x - 2, y, 2, 15); for (let q = 0; q < 3; q++) { const o = ruis(v * 7 + i, q, z); vak(k, o > 0.72 ? "#ffd75e" : o > 0.6 ? "#e89a4a" : o > 0.3 ? "#2c3b62" : "#5d7391", x + (q * b) / 3 + 1, y + 2, b / 3 - 1, 11); } } }
    return d; };
  // onderbouw en poten
  vak(g, "#3f4a2c", 0, 112, 84, 32); vak(g, "#6f8f3a", 0, 118, 84, 26); for (let i = 0; i < 60; i++) vak(g, ruis(i, 3) > 0.5 ? "#88a848" : "#5c7a30", ruis(i, 1) * 82, 118 + ruis(i, 2) * 25, 2, 1);
  steen(g, "#75614f", "#5f4e40", 84, 108, 80, 32); vak(g, "#6b6468", 84, 140, 108, 4);
  schuin(g, vleugel(76, 3, 1), 4, 76, 2, 24, 116, 108); schuin(g, vleugel(62, 3, 5), 102, 62, 24, 7, 108, 114);
  // trappenhuis
  vak(g, "#4a5568", 80, 26, 22, 84); for (let v = 0; v < 4; v++) { vak(g, "#b8263a", 80, 40 + v * 20, 22, 6); vak(g, v === 2 ? "#e8606a" : "#93a8bd", 81, 30 + v * 20, 20, 9); } for (const x of [80, 85, 90, 95, 101]) vak(g, "#d5dbe2", x, 26, 1, 84); vak(g, "#b8263a", 80, 104, 22, 5);
  // stenen kopgevel, luifel en blauwe balk
  for (let i = 0; i < 24; i++) steen(g, "#8a6d4c", "#735a3e", 164 + i, 7 + Math.round(i * 0.6), 1, 107 - Math.round(i * 0.6)); 
  vak(g, "#2736a0", 4, 114, 76, 4); vak(g, "#1d2878", 4, 118, 76, 1); for (const x of [8, 30, 52, 74]) { vak(g, "#2736a0", x, 118, 5, 24); vak(g, "#1d2878", x + 4, 118, 1, 24); }
  vak(g, "#2736a0", 84, 110, 108, 5); vak(g, "#3b4cc8", 84, 110, 108, 1); for (const x of [84, 122, 150, 186]) { vak(g, "#2736a0", x, 115, 5, 26); }
  // voordeur met licht
  vak(g, "#2736a0", 89, 117, 24, 25); vak(g, "#fff2b0", 91, 119, 9, 23); vak(g, "#fff2b0", 102, 119, 9, 23); vak(g, "#ffd75e", 91, 134, 9, 8); vak(g, "#ffd75e", 102, 134, 9, 8); vak(g, "#2736a0", 98, 128, 1, 4); vak(g, "#2736a0", 103, 128, 1, 4);
  raam(g, 128, 119, 18, 11, 1); raam(g, 156, 119, 24, 11, 0);
  return c;
}
function huizenrij(w, n) { // Delftse huisjes, elk een andere kleur
  const [c, g] = doek(w * T, 4 * T), K = [["#9a4f3c", "#7f3f30"], ["#c9b48a", "#b39d74"], ["#6f7f96", "#5d6c82"], ["#b0613e", "#955033"], ["#d9d2c0", "#c2bba8"], ["#7d4a52", "#683c43"]]; let x = 0, i = 0;
  while (x < w * T) { let b = 32 + (ruis(i, n) > 0.55 ? 8 : 0); if (w * T - x - b < 28) b = w * T - x; const [k, d] = K[(ruis(i, n, 4) * 6) | 0], s = ruis(i, n, 2);
    dak(g, "#5b3a4a", "#4b2f3d", x, 6, b, 20);
    if (s > 0.6) { for (let y = 0; y < 5; y++) { const q = (4 - y) * 3 + 1; vak(g, k, x + q, 2 + y * 4, b - q * 2, 4); vak(g, "#e8e4d8", x + q, 2 + y * 4, 2, 1); vak(g, "#e8e4d8", x + b - q - 2, 2 + y * 4, 2, 1); } } // trapgevel
    else if (s > 0.3) for (let y = 0; y < 20; y++) { const q = ((19 - y) * (b / 2 - 3)) / 20; vak(g, k, x + q, 2 + y, b - q * 2, 1); } // puntgevel
    steen(g, k, d, x, 22, b, 42); vak(g, d, x + b - 1, 22, 1, 42); const m = b >> 1;
    raam(g, x + m - 4, 12, 8, 8, ruis(i, n, 5) > 0.7); raam(g, x + 4, 26, 9, 12, ruis(i, n, 6) > 0.6); raam(g, x + b - 14, 26, 9, 12, ruis(i, n, 7) > 0.6); raam(g, x + b - 16, 44, 12, 12, ruis(i, n, 8) > 0.5);
    vak(g, "#e8e4d8", x + 4, 43, 10, 21); vak(g, ["#1f5a44", "#8a2433", "#22386e"][(ruis(i, n, 9) * 3) | 0], x + 5, 46, 8, 18); vak(g, "#ffd75e", x + 5, 44, 8, 1); vak(g, "#e8c65a", x + 11, 55, 1, 2); vak(g, "#4a4450", x, 62, b, 2);
    x += b; i++; }
  return c;
}
function snackbar() {
  const [c, g] = doek(80, 64); vak(g, "#3b3550", 0, 8, 80, 26); vak(g, "#4a4468", 0, 8, 80, 2); steen(g, "#c9b48a", "#b39d74", 0, 30, 80, 34); vak(g, "#d92b3a", 0, 24, 80, 10); vak(g, "#fff2b0", 3, 26, 74, 6);
  // het woord SNACK in blokletters
  const L = { S: "111100111001111", N: "101111111111101", A: "111101111101101", C: "111100100100111", K: "101101110101101" }; [..."SNACK"].forEach((l, q) => [...L[l]].forEach((v, i) => +v && vak(g, "#d92b3a", 15 + q * 11 + (i % 3) * 2, 27 + ((i / 3) | 0), 2, 1)));
  for (let i = 0; i < 10; i++) vak(g, i % 2 ? "#fff" : "#d92b3a", i * 8, 34, 8, 4); vak(g, "#ffe89a", 6, 41, 44, 15); vak(g, "#6b4a3a", 6, 52, 44, 4); vak(g, "#8a5a4a", 14, 45, 5, 7); vak(g, "#c9803a", 15, 44, 3, 9); vak(g, "#fff2b0", 58, 42, 14, 22); vak(g, "#5b3a2a", 57, 41, 1, 23); vak(g, "#5b3a2a", 72, 41, 1, 23); vak(g, "#4a4450", 0, 62, 57, 2);
  return c;
}
export function auto(k) {
  const [c, g] = doek(32, 18), K = ["#b8263a", "#8d97a6", "#2f5fae", "#4f6b3a"][k], D = ["#8c1a2b", "#6f7886", "#22488a", "#3b522b"][k];
  if (k === 3) { vak(g, K, 3, 2, 21, 12); vak(g, "#e9e8e2", 3, 1, 21, 2); vak(g, K, 23, 7, 7, 7); vak(g, "#9fc3dc", 5, 4, 5, 4); vak(g, "#9fc3dc", 12, 4, 5, 4); vak(g, "#9fc3dc", 19, 4, 4, 4); vak(g, "#22222c", 0, 5, 3, 7); } // terreinwagen
  else { vak(g, K, 7, 2, 16, 6); vak(g, K, 2, 7, 28, 7); vak(g, "#9fc3dc", 9, 3, 6, 4); vak(g, "#9fc3dc", 16, 3, 6, 4); }
  vak(g, D, 2, 12, 28, 2); vak(g, "#ffe89a", 29, 9, 2, 2); vak(g, "#e2553d", 2, 9, 1, 2); for (const x of [6, 22]) { vak(g, "#1a1a22", x, 11, 6, 6); vak(g, "#9a9aa6", x + 2, 13, 2, 2); }
  return c;
}

/* ---------- de grond ---------- */
export function achtergrond(P) {
  const [c, g] = doek(W * T, H * T), { m } = P, is = (x, y, k) => m[y]?.[x] === k;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x * T, Y = y * T; let k = m[y][x];
    // onder een lamp, boom of auto ligt gewoon straat of gras
    if (k === "x") { const b = [m[y][x - 1], m[y][x + 1], m[y + 1]?.[x], m[y - 1]?.[x]]; k = b.filter((v) => v === "c").length > 1 ? "c" : b.includes("a") ? "a" : "g"; }
    if (k === "g") { vak(g, "#4f9a4a", X, Y, T, T); for (let i = 0; i < 5; i++) { const a = ruis(x, y, i) * 14, b = ruis(y, x, i + 9) * 14; vak(g, i % 2 ? "#61b057" : "#43863f", X + a, Y + b, 2, 1); } if (ruis(x, y, 30) > 0.93) { vak(g, "#f4e8a0", X + 6, Y + 7, 2, 2); vak(g, "#fff", X + 11, Y + 3, 1, 1); } }
    else if (k === "c" || k === "b") { const [a, b] = k === "b" ? ["#a5795a", "#8a6248"] : ["#b08a82", "#9c776f"]; vak(g, a, X, Y, T, T); for (let j = 0; j < 4; j++) { vak(g, b, X, Y + j * 4 + 3, T, 1); for (let i = 0; i < 2; i++) vak(g, b, X + i * 8 + (j % 2) * 4, Y + j * 4, 1, 4); } if (k === "b") { if (!is(x - 1, y, "b")) vak(g, "#e8e4d8", X, Y, 2, T); if (!is(x + 1, y, "b")) vak(g, "#e8e4d8", X + 14, Y, 2, T); } }
    else if (k === "a" || k === "z") { vak(g, "#5a5a6c", X, Y, T, T); for (let i = 0; i < 4; i++) vak(g, i % 2 ? "#65657a" : "#50505f", X + ruis(x, y, i) * 15, Y + ruis(y, x, i) * 15, 1, 1); if (k === "z") { vak(g, "#f4f2ea", X + 1, Y, 6, T); vak(g, "#f4f2ea", X + 9, Y, 6, T); } else if (x === 27 && y % 2) vak(g, "#f4f2ea", X + 15, Y + 2, 2, 10); else if (x > 40 && x % 3 === 0) vak(g, "#d8d6ce", X, Y, 1, T); }
    else if (k === "w") { vak(g, "#6f8f3a", X, Y, T, T); for (let i = 0; i < 9; i++) vak(g, i % 3 ? "#88a848" : "#5c7a30", X + ruis(x, y, i) * 14, Y + ruis(y, x, i + 5) * 15, 2, 1); if (ruis(x, y, 40) > 0.6) { vak(g, "#2f5f78", X + 3, Y + 6, 9, 4); vak(g, "#4a86a0", X + 4, Y + 7, 5, 1); } if (!is(x, y - 1, "w") && m[y - 1]?.[x] !== "b") { vak(g, "#8c8478", X, Y, T, 4); vak(g, "#5f594f", X, Y + 4, T, 2); } }
    if (k !== "w" && is(x, y - 1, "w")) vak(g, "#8c8478", X, Y, T, 2);
    if (k === "g" && is(x, y - 1, "c")) vak(g, "#8c8478", X, Y, T, 1);
  }
  g.drawImage(societeit(), 2 * T, T); g.drawImage(flat(), 49 * T, 3 * T);
  P.huizen.forEach(([x, y, w], i) => g.drawImage(huizenrij(w, i), x * T, y * T)); g.drawImage(snackbar(), 36 * T, 16 * T);
  P.autos.forEach(([x, y, k]) => g.drawImage(auto(k), x * T, y * T - 2));
  return c;
}

// Verlichte ramen en deuren blijven 's nachts fel: een masker met alleen die pixels
export function gloed(bron) {
  const [c, g] = doek(bron.width, bron.height), d = bron.getContext("2d").getImageData(0, 0, c.width, c.height), a = d.data, K = new Set([0xffd75e, 0xe89a4a, 0xfff2b0, 0xffe89a]);
  for (let i = 0; i < a.length; i += 4) { const aan = K.has((a[i] << 16) | (a[i + 1] << 8) | a[i + 2]); a[i] = a[i + 1] = a[i + 2] = 255; a[i + 3] = aan ? 255 : 0; }
  g.putImageData(d, 0, 0); return c;
}

/* ---------- poppetjes ---------- */
const HAAR = "#6b4327";
const KL = { h: HAAR, s: "#f2bf94", k: "#22202c", j: "#d8433b", d: "#a82f2e", w: "#fff6dc", b: "#2f4a86", o: "#e09a70" };
const KH = { h: "#1b2550", s: "#e8b48c", k: "#14141c", j: "#26346e", d: "#1b2550", w: "#e8f04a", b: "#1a2040", o: "#d09868" };
const VOOR = ["...hhhhhh...", "..hhhhhhhh..", "..hhhhhhhh..", "..hssssssh..", "..sskssks...", "..ssssssss..", "...ssoos....", "..jjjwwjjj..", ".jjjjwwjjjj.", ".djjjjjjjjd.", ".swwwwwwwws.", "..jjjjjjjj.."];
const ACHTER = ["...hhhhhh...", "..hhhhhhhh..", "..hhhhhhhh..", "..hhhhhhhh..", "..hhhhhhhh..", "..shhhhhhs..", "...ssssss...", "..jjjjjjjj..", ".jjjjjjjjjj.", ".djjjjjjjjd.", ".swwwwwwwws.", "..jjjjjjjj.."];
const ZIJ = ["...hhhhhh...", "..hhhhhhhh..", "..hhhhhhhh..", "..hhhsssss..", "..hhssskss..", "..hsssssss..", "...ssssso...", "...jjjjjj...", "..jjjjjjjj..", "..jjddjjjj..", "..wwsswwww..", "...jjjjjj..."];
const PET = { 1: "..hhhhhhhh..", 2: "..wkwkwkwk..", 3: "..hhhhhhhh.." }; // politiepetje met blokband
const BEEN = [["...bb..bb...", "...bb..bb...", "...kk..kk..."], ["...bb..bb...", "...bb..kk...", "...kk......."], ["...bb..bb...", "...kk..bb...", ".......kk..."]];
export function pop(rij, been, kl, om) { const [c, g] = doek(12, 15); [...rij, ...been].forEach((s, y) => [...s].forEach((v, x) => kl[v] && vak(g, kl[v], om ? 11 - x : x, y, 1, 1))); return c; }
export const poppen = (kl) => stel({ ...KL, ...kl });
const stel = (kl, pet) => { const R = [VOOR, ZIJ, ACHTER, ZIJ].map((r, i) => (pet ? r.map((s, y) => (y === 2 ? (i === 2 ? PET[1] : PET[2]) : s)) : r)); return R.map((r, i) => BEEN.map((b) => pop(r, b, kl, i === 3))); }; // onder, rechts, boven, links

export const uit = (rijen, kl) => { const [c, g] = doek(rijen[0].length, rijen.length); rijen.forEach((s, y) => [...s].forEach((v, x) => kl[v] && vak(g, kl[v], x, y, 1, 1))); return c; };
export function tekeningen() {
  const bos = (vies) => { const [c, g] = doek(22, 18), [a, b, d] = vies ? ["#8a7a34", "#a3914a", "#665a26"] : ["#1f7a3c", "#3aa656", "#155a2c"]; for (const [x, y, w, h] of [[4, 2, 14, 15], [1, 6, 20, 10], [2, 4, 18, 13]]) vak(g, a, x, y, w, h); vak(g, d, 3, 15, 16, 2); for (let i = 0; i < 26; i++) vak(g, i % 3 ? b : d, 3 + ruis(i, 1) * 15, 4 + ruis(i, 2) * 11, 2, 1); if (!vies) for (const [x, y] of [[6, 7], [14, 5], [11, 12], [17, 10]]) vak(g, "#ff7aa8", x, y, 2, 2); return c; };
  const boom = (n) => { const [c, g] = doek(32, 40), a = n ? "#c98f2c" : "#2c7f45", b = n ? "#e8b848" : "#45a25a", d = n ? "#a3701e" : "#1f6034"; vak(g, "#5b3a2a", 14, 26, 5, 13); vak(g, "#744c38", 14, 26, 2, 13); for (const [x, y, w, h] of [[8, 0, 16, 28], [3, 4, 26, 21], [0, 9, 32, 12]]) vak(g, a, x, y, w, h); for (let i = 0; i < 60; i++) { const x = ruis(i, 5, n) * 26 + 2, y = ruis(i, 6, n) * 20 + 4; vak(g, x + y < 24 ? b : i % 2 ? d : b, x, y, 3, 2); } vak(g, d, 6, 24, 20, 3); return c; };
  const [lamp, l] = doek(10, 32); vak(l, "#2a2a38", 4, 8, 2, 24); vak(l, "#2a2a38", 2, 30, 6, 2); vak(l, "#2a2a38", 2, 1, 6, 2); vak(l, "#fff2b0", 2, 3, 6, 5); vak(l, "#2a2a38", 3, 8, 4, 1);
  return {
    held: stel(KL), agent: stel(KH, true), bos: bos(0), vies: bos(1), boom: [boom(0), boom(1)], lamp,
    drol: uit(["....b....", "...bb....", "...bbbb..", "..bbbbb..", ".lbbbbbb.", ".bbbbbbb.", "bllbbbbbb", "bbbbbbbbb"], { b: "#6b3f1f", l: "#9a6236" }),
    koffie: uit(["..w..w...", "...w..w..", ".........", "wwwwwww..", "wbbbbbwww", "wwwwwww.w", "wwwwwwwww", "wwwwwww..", ".wwwww..."], { w: "#fff6dc", b: "#5b3a2a" }),
    kapsalon: uit(["...gggg....", "..gyyrgyg..", ".yyoyyoyyy.", "aaaaaaaaaaa", ".aAaaAaaAa.", ".aaAaaAaaa.", "..aaaaaaa.."], { g: "#5cc05a", y: "#ffd75e", o: "#b5652b", r: "#d8433b", a: "#d5dbe2", A: "#a7b0ba" }),
    huis: uit(["....r....", "...rrr...", "..rrrrr..", ".rrrrrrr.", "rrrrrrrrr", ".wwwwwww.", ".wwbbbww.", ".wwbbbww.", ".wwbbbww."], { r: "#d8433b", w: "#fff6dc", b: "#2736a0" }),
  };
}
