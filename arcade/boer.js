// 8-bitspel: de Franse boer. Twee rollen: schieten vanuit het dakraam, of met zijn drieën wegrennen over de oprijlaan.
// Tekenfilm: de boer schiet met grof zout, wie geraakt wordt maakt een sprong en blijft met sterretjes liggen.
// Namen van clubgenoten komen van de app en staan hier niet in.
import { kast, schoon } from "./kast.js?v=3";
import { doek, vak, ruis, raam, steen, uit, auto, poppen, tekeningen } from "./wereld.js?v=2";

const EIND = 88, OOG = 6, KREET = ["AU!", "MERDE!", "MIJN KONT!", "MAMAN!", "OEI OEI!", "NON!", "AIAIAI!"], TRUI = [{ j: "#e8503f", d: "#b53428" }, { j: "#4fae5a", d: "#37803f" }, { j: "#3f7fe0", d: "#2b5cab" }], HAAR = { bruin: "#6b3f22", blond: "#ffe070", oranje: "#ff7a14", zwart: "#2b2230" };
const WALS = [[0, 7, 12, 0, 7, 12, 5, 12, 17, 5, 12, 17, 7, 14, 17, 7, 14, 17, 0, 7, 12, 0, 7, 12], [24, 0, 0, 0, 28, 0, 31, 0, 0, 0, 28, 0, 29, 0, 0, 0, 33, 0, 31, 0, 29, 0, 28, 0, 26, 0, 0, 0, 29, 0, 35, 0, 0, 0, 31, 0, 36, 0, 35, 0, 31, 0, 28, 0, 0, 0, 0, 0], 125];
const kies = (l) => l[(Math.random() * l.length) | 0], klem = (v, a, b) => Math.max(a, Math.min(b, v)), tussen = (a, b) => a + Math.random() * (b - a);

/* ---------- tekeningen ---------- */
const BOER = uit(["...kkkkkk...", "..kkkkkkkk..", "..kkkkkkkkk.", "..hssssssh..", "..sskssks...", "..ssroosss..", "..shhhhhhs..", "...rrrrrr...", ".wwwwwwwwww.", ".bbbbbbbbbb.", ".wwwwwwwwww.", "..bbbbbbbb.."], { k: "#22202c", h: "#7a6a5a", s: "#f0b088", r: "#d8433b", o: "#e07a60", w: "#f6f1e2", b: "#2b4a9a" });
function gereedschap() {
  const S = tekeningen(), maak = (w, h, f) => { const [c, g] = doek(w, h); f(g); return c; };
  S.baal = maak(26, 22, (g) => { vak(g, "#d9a93c", 2, 1, 22, 20); vak(g, "#d9a93c", 0, 4, 26, 14); for (let i = 0; i < 40; i++) vak(g, i % 2 ? "#f0c95e" : "#b5842a", 2 + ruis(i, 1) * 20, 3 + ruis(i, 2) * 16, 3, 1); vak(g, "#8c6420", 7, 1, 1, 20); vak(g, "#8c6420", 18, 1, 1, 20); vak(g, "#a3701e", 2, 20, 22, 1); });
  S.populier = maak(14, 56, (g) => { vak(g, "#5b3a2a", 6, 50, 2, 6); for (const [x, y, w, h] of [[6, 0, 2, 52], [5, 4, 4, 48], [4, 11, 6, 40], [3, 20, 8, 30], [2, 30, 10, 18]]) vak(g, "#2c6440", x, y, w, h); for (let i = 0; i < 60; i++) { const x = 3 + ruis(i, 3) * 7, y = 14 + ruis(i, 4) * 34; vak(g, x < 6 ? "#447f50" : "#1f4c32", x, y, 2, 3); } }); // cipres
  S.koe = maak(28, 18, (g) => { vak(g, "#f6f1e2", 5, 3, 18, 9); vak(g, "#2b2230", 8, 3, 5, 5); vak(g, "#2b2230", 16, 6, 5, 4); vak(g, "#f6f1e2", 21, 1, 6, 6); vak(g, "#2b2230", 22, 0, 2, 3); vak(g, "#f0a0a0", 25, 4, 3, 3); vak(g, "#22202c", 24, 2, 1, 1); for (const x of [6, 9, 18, 21]) vak(g, "#d8d3c4", x, 12, 2, 6); vak(g, "#f0a0a0", 14, 12, 4, 2); vak(g, "#2b2230", 4, 4, 1, 7); });
  S.wijn = uit(["..k..", "..k..", ".rrr.", ".rrr.", ".www.", ".wrw.", ".www.", ".rrr."], { k: "#c9803a", r: "#7a1f3c", w: "#fff6dc" });
  S.brood = uit([".......bb.", ".....bblb.", "....blbb..", "..bblb....", ".blbb.....", ".bb......."], { b: "#c9803a", l: "#f0c070" });
  S.ster = uit(["..y..", "yyyyy", ".yyy.", ".y.y."], { y: "#ffd75e" }); S.jeep = auto(3);
  // boerderij: natuursteen, blauwe luiken, wijnrank en in het midden het dakraam
  S.boerderij = maak(176, 128, (g) => {
    for (let y = 0; y < 52; y++) { const q = Math.round((52 - y) * 0.42); vak(g, y % 4 === 3 ? "#a85a38" : "#c87048", q, 8 + y, 176 - q * 2, 1); } for (let i = 0; i < 120; i++) vak(g, "#b5633e", 20 + ruis(i, 7) * 134, 9 + ruis(i, 8) * 50, 3, 1);
    vak(g, "#8c7a66", 22, 0, 13, 22); vak(g, "#6b5c4c", 20, 0, 17, 3); steen(g, "#d9c6a0", "#bda880", 6, 60, 164, 64); for (let i = 0; i < 46; i++) vak(g, i % 2 ? "#c9b48a" : "#e8d8b8", 8 + ruis(i, 11) * 152, 63 + ruis(i, 12) * 54, 6, 3); vak(g, "#8c4a30", 2, 58, 172, 3);
    for (const x of [18, 46, 118, 146]) { raam(g, x, 70, 13, 17, x === 46); vak(g, "#3f6fae", x - 5, 69, 5, 19); vak(g, "#3f6fae", x + 13, 69, 5, 19); vak(g, "#335c93", x - 3, 71, 1, 15); vak(g, "#335c93", x + 15, 71, 1, 15); vak(g, "#d8433b", x, 87, 13, 2); vak(g, "#3f7d3a", x, 89, 13, 2); }
    vak(g, "#8c7a66", 74, 88, 28, 36); vak(g, "#3f6fae", 77, 91, 22, 33); vak(g, "#335c93", 87, 91, 2, 33); vak(g, "#ffd75e", 91, 107, 2, 2); vak(g, "#3f7d3a", 104, 62, 4, 60); for (let i = 0; i < 40; i++) vak(g, i % 3 ? "#5fa04c" : "#7a3f8c", 98 + ruis(i, 20) * 15, 60 + ruis(i, 21) * 52, 3, 3);
    // dakraam
    for (let y = 0; y < 14; y++) vak(g, y % 3 ? "#c87048" : "#a85a38", 88 - y - 4, 10 + y, y * 2 + 8, 1); vak(g, "#e8d8b8", 73, 24, 30, 28); vak(g, "#2b2230", 77, 26, 22, 24); vak(g, "#6b4a3a", 75, 50, 26, 3); vak(g, "#4a4450", 6, 122, 164, 3); });
  return S;
}

// naam: het vaste drietal uit de database als "naam:haarkleur", met een * achter de naam van wie bij de eerste duik in een greppel een enkel breekt.
// Daarna, gescheiden door |, de zinnen van de beginscène als "naam:tekst"
export function start({ naam: vastDrie = "", titel = "De boer", ik = "", lijst = async () => [], klaar = async () => {}, sluit = () => {} } = {}) {
  const drie = (vastDrie.split("|")[0] || "Jean:zwart,Pierre:blond,Gérard:bruin").split(",").map((t) => { const [n, k] = t.split(":"); return { naam: n.replace(/[*+!]/g, "").trim(), pech: n.includes("*"), helpt: n.includes("+"), vlug: n.includes("!"), haar: HAAR[k?.trim()] ?? HAAR.bruin }; }), eerst = Math.max(0, drie.findIndex((d) => d.naam === ik));
  const S = gereedschap(), pech = drie.filter((d) => d.pech).map((d) => d.naam), groep = drie.map((d, i) => ({ ...d, pop: poppen({ ...TRUI[i], h: d.haar }) })); const zinnen = vastDrie.split("|").slice(1).map((t) => [t.slice(0, t.indexOf(":")).trim(), t.slice(t.indexOf(":") + 1).trim()]); let F = null, M = null, rol = ""; // F is de beginscène, M de lopende ronde
  const K = kast({ titel, wijs: WALS, knop: "DUIK", hud: `<b data-p>0</b><span class="r" data-l></span><span class="g"></span><span data-n></span><span data-m></span>`, stap: (dt) => (F ? stapFilm(dt) : rol === "boer" ? stapBoer(dt) : stapRen(dt)), teken: (g, w, h) => (F ? tekenFilm(g, w, h) : M ? (rol === "boer" ? tekenBoer(g, w, h) : tekenRen(g, w, h)) : decor(g, w, h)), actie: () => (F ? tikFilm() : rol === "boer" ? schiet() : duik()), prik: (x, y, s) => { if (F) return s === "neer" && tikFilm(); if (rol !== "boer" || !M) return; M.mik = [x, y]; if (s === "neer") schiet(); }, sluit, bijStop: () => (M && !M.af && M.punten > 0 ? klaar({ punten: M.punten, nacht: M.n }, LIJST[rol]) : null) }); // ook wie halverwege stopt, houdt de score
  const { G, $ } = K, zet = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; };
  const knal = () => { G.ruis(0.45, 0.3, 700); G.toon(140, 0, 0.25, 0.12, "sawtooth", 40); }, au = () => { G.toon(500, 0.02, 0.12, 0.07, "square", 900); G.toon(900, 0.15, 0.3, 0.06, "square", 200); };
  const letters = (g, t, x, y, k = "#ffd75e") => { g.font = '8px "Press Start 2P",monospace'; g.textAlign = "center"; g.fillStyle = "#1a1626"; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillText(t, x + a, y + b); g.fillStyle = k; g.fillText(t, x, y); };
  const gehad = new Set(); // bij wie de vaste pech dit spel al is geweest
  const enkel = (r, x, y) => { const vaste = pech.includes(r.naam) && !gehad.has(r.naam); gehad.add(r.naam); if (r.hink || !(vaste || Math.random() < 0.15)) return; r.hink = 1; G.toon(1400, 0, 0.03, 0.1); G.toon(200, 0.04, 0.12, 0.08, "sawtooth", 90); zweef(x, y, "KRAK!", "#ff8a80");
    const h = r.pech && M.ren.find((q) => q.helpt && q !== r && ["ren", "schuil"].includes(q.st)); if (h) M.paar = { p: r, h, samen: false, t: 0 }; K.zeg(`${r.naam} breekt een enkel!${h && rol === "ren" && h === M.ren[M.jij] ? " Ga helpen!" : ""}`, 1.8); };
  // na de gebroken enkel: h haalt p op en samen strompelen ze verder, als één groot doelwit. De vlugge rent gewoon door.
  const samen = (r) => M.paar?.samen && (M.paar.p === r ? M.paar.h : M.paar.h === r ? M.paar.p : null), vlug = drie.find((d) => d.vlug);
  function gehaald() { const { p, h } = M.paar; M.paar.samen = true; const v = M.ren.find((q) => q.vlug && q !== h && q !== p && (q.st === "ren" || q.st === "schuil" || q.st === "gered" || q.st === "weg")); K.zeg(`${h.naam} helpt ${p.naam}.${v ? ` ${v.naam} rent gewoon door!` : ""}`, 2); G.toon(520, 0, 0.08, 0.06); G.toon(780, 0.08, 0.12, 0.06); }
  let naamplek = []; const naam = (g, t, x, y, k) => { const b = t.length * 4 + 2; for (let i = 0; i < 3 && naamplek.some((q) => Math.abs(q[0] - x) < b + q[2] && Math.abs(q[1] - y) < 9); i++) y -= 9; naamplek.push([x, y, b]); letters(g, t, x, y, k); };
  const zweef = (x, y, t, k) => M.zweef.push({ x, y, t, k, a: 1 }), dooft = (dt) => { M.zweef = M.zweef.filter((z) => (z.a -= dt * 0.8) > 0); M.stof = M.stof.filter((s) => (s.a -= dt * 2.2) > 0); };

  // nacht: een donkere laag met gaten van licht, in harde stappen. lichten: [x, y, straal, kleur]
  const [donker, D] = doek(8, 8); function nacht(g, vw, vh, lucht, lichten, extra) {
    if (donker.width !== vw || donker.height !== vh) { donker.width = vw; donker.height = vh; } D.globalCompositeOperation = "source-over"; vak(D, lucht, 0, 0, vw, vh); D.globalCompositeOperation = "lighten";
    for (const [x, y, r, k] of lichten) { D.fillStyle = k; for (let j = -r; j <= r; j += 2) { const b = Math.round(Math.sqrt(r * r - j * j) / 2) * 2; D.fillRect(Math.round(x) - b, Math.round(y) + j, b * 2, 2); } } extra?.();
    g.globalCompositeOperation = "multiply"; g.drawImage(donker, 0, 0); g.globalCompositeOperation = "source-over";
  }
  const lamp = (x, y, r) => [[x, y, r, "#8f8a96"], [x, y, Math.round(r * 0.72), "#fff0c0"]], NACHT = "#3f4884";
  const hemel = (g, vw, hor) => { for (let i = 0; i < 46; i++) { const x = ruis(i, 41) * vw, y = 8 + ruis(i, 42) * hor * 0.72; if (Math.abs(x - vw / 2 - 55) > 12 || Math.abs(y - hor * 0.3 - 7) > 14) vak(g, i % 5 ? "#c8d0f0" : "#fff", x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2); } };

  /* ========== beginscène: voor de deur, tekstbalkje, en dan rennen ========== */
  function film(r) { if (!zinnen.length) return begin(r); F = { t: 0, r, i: -1, zt: 0, weg: 0 }; K.pad(false); for (const q of ["[data-p]", "[data-l]", "[data-n]", "[data-m]"]) zet(q, ""); K.speel(); }
  const naFilm = () => { const { r } = F; F = null; begin(r); };
  function tikFilm() { // een tik maakt de zin af of gaat naar de volgende, zodat een losse tik het gesprekje niet wegklikt
    if (F.i < 0) { F.i = 0; F.zt = 0; F.t = Math.max(F.t, 1.3); return; } if (F.i >= zinnen.length) return naFilm();
    const vol = zinnen[F.i][1].length * 0.045; if (F.zt < vol) { F.zt = vol; return; } F.i++; F.zt = 0; if (F.i === zinnen.length) { knal(); F.flits = 0.2; }
  }
  function stapFilm(dt) {
    F.t += dt; F.zt += dt; if (F.i < 0) { if (F.t > 1.3) { F.i = 0; F.zt = 0; } return; }
    if (F.i < zinnen.length) { const n = zinnen[F.i][1].length; if (F.zt < n * 0.045 && ((F.zt / 0.09) | 0) !== (((F.zt - dt) / 0.09) | 0)) G.toon(F.i % 2 ? 330 : 440, 0, 0.03, 0.03); if (F.zt > n * 0.045 + 1.5) { F.i++; F.zt = 0; if (F.i === zinnen.length) { knal(); F.flits = 0.2; } } return; }
    F.flits = Math.max(0, F.flits - dt); F.weg += dt; if (F.weg > 1.5) naFilm();
  }
  function tekenFilm(g, vw, vh) {
    const cx = Math.round(vw / 2), y0 = Math.round(Math.min(vh * 0.5, vh - 88)), spreekt = zinnen[F.i]?.[0], praat = spreekt && F.zt < zinnen[F.i][1].length * 0.045;
    vak(g, "#6fae4c", 0, 0, vw, vh); for (let i = 0; i < 160; i++) vak(g, i % 2 ? "#5d9a40" : "#84c05c", ruis(i, 51) * vw, ruis(i, 52) * vh, 2, 1); vak(g, "#dcc8a0", cx - 78, y0, 156, vh); vak(g, "#cdb588", cx - 42, y0, 14, vh); vak(g, "#cdb588", cx + 28, y0, 14, vh);
    for (const x of [-104, 104]) for (let y = y0 - 40; y < vh + 50; y += 58) g.drawImage(S.populier, cx + x - 7, y);
    g.drawImage(S.boerderij, cx - 88, y0 - 122); const wakker = F.t > 0.7;
    if (wakker) { g.drawImage(BOER, cx - 6, y0 - 91 + Math.round(Math.max(0, 0.95 - F.t) * 40)); vak(g, "#6b4a3a", cx - 13, y0 - 72, 26, 4); g.save(); g.translate(cx, y0 - 78); g.rotate(1.35); vak(g, "#3a3a48", 0, -1, 20, 3); if (F.flits > 0.05) vak(g, "#fff2b0", 20, -5, 9, 11); g.restore(); }
    const rent = F.weg > 0, namen = []; groep.forEach((q, i) => { const hop = praat && q.naam === spreekt ? Math.abs(Math.round(Math.sin(F.zt * 14) * 3)) : 0, x = cx + (i - 1) * 40, y = Math.round(y0 + 44 + (i === 1 ? -6 : 4) + F.weg * F.weg * 95 + F.weg * 30 - hop); vak(g, "#0004", x - 9, y + hop - 1, 18, 3); g.drawImage(q.pop[rent ? 0 : [1, 0, 3][i]][rent ? 1 + (((F.t * 12) | 0) % 2) : 0], x - 12, y - 30, 24, 30); namen.push([q.naam, x, y - 34]); });
    nacht(g, vw, vh, F.flits > 0.05 ? "#9a92a8" : "#4a5290", [[cx, y0 + 26, 62, "#8f93bc"], [cx - 35, y0 - 46, 12, "#ffe090"], ...(wakker ? [[cx, y0 - 84, 20, "#fff0c0"], ...lamp(cx, y0 + 30, 82)] : []), ...namen.map(([, x, y]) => [x, y + 14, 12, "#ffffff"])]);
    for (const [t, x, y] of namen) letters(g, t, x, y, t === spreekt ? "#ffd75e" : "#fff6dc"); if (wakker && F.t < 1.5) letters(g, "!", cx + 14, y0 - 88, "#ff5b57");
    if (spreekt) { // tekstbalkje
      const b = Math.min(vw - 12, 264), x = Math.round((vw - b) / 2), k = Math.floor((b - 18) / 8), rij = [""]; for (const w of zinnen[F.i][1].split(" ")) { const l = `${rij[rij.length - 1]} ${w}`.trim(); if (l.length > k) rij.push(w); else rij[rij.length - 1] = l; }
      const h = 26 + rij.length * 12, y = vh - h - 6; vak(g, "#fff6dc", x, y, b, h); vak(g, "#0b0d1a", x + 2, y + 2, b - 4, h - 4); g.textAlign = "left"; g.font = '8px "Press Start 2P",monospace'; g.fillStyle = "#ffd75e"; g.fillText(spreekt, x + 9, y + 16);
      let n = Math.floor(F.zt / 0.045); g.fillStyle = "#fff6dc"; rij.forEach((t, i) => { g.fillText(t.slice(0, Math.max(0, n)), x + 9, y + 30 + i * 12); n -= t.length + 1; });
    }
  }

  /* ========== rol 1: de boer in het dakraam ========== */
  // x en z in meters over de laan; de laan loopt van het raam af naar de horizon
  const lens = () => ({ cx: K.vw / 2, hor: Math.round(K.vh * 0.27), f: K.vh * 0.84 }), plek = (x, z, h = 0) => { const { cx, hor, f } = lens(); return [cx + (x * f) / z, hor + ((OOG - h) * f) / z, f / z]; };
  const OPEN = 1.9, TUSSEN = 0.8; // eerst het luik open en aanleggen, en na elk schot opnieuw richten
  function rondeBoer(n, over = {}) {
    const baal = []; for (let z = 18; z < 80; z += tussen(9, 13)) baal.push({ x: tussen(-2.6, 2.6), z, r: 2 });
    const sloot = []; for (let z = 20; z < 76; z += tussen(11, 17)) sloot.push({ x: Math.random() < 0.5 ? -4.6 : 4.6, z, r: 1, diep: 1 });
    M = { sloot, open: OPEN, wacht: OPEN, paar: null, punten: 0, levens: 3, raak: 0, reeks: 0, mik: [K.vw / 2, K.vh * 0.5], ...over, n, baal, schot: [], zweef: [], stof: [], tik: 0, kogels: 2, laad: 0, flits: 0, klaar: 0, koe: n > 1 ? { x: -9, z: tussen(20, 45), v: tussen(0.9, 1.6), wacht: tussen(2, 6) } : null,
      ren: groep.map((g, i) => ({ ...g, x: (i - 1) * 1.8, z: g.vlug ? 22 : 14 + i * 1.6, wx: tussen(-3, 3), v: 4.7 + n * 0.6 + tussen(-0.4, 0.5), st: "ren", t: tussen(0.4, 1), loop: i, op: g.vlug ? 0 : -(vlug ? 1 : 0) - i * 0.35 })) };
    K.zeg(`Ronde ${n}: ${vlug ? `${vlug.naam} is er al vandoor!` : "ze zijn ervandoor!"}`, 1.8);
  }
  function schiet() { if (!M || M.klaar || M.laad > 0 || !M.kogels) return; if (M.wacht > 0) return G.toon(150, 0, 0.03, 0.04); const [x, y] = M.mik, { hor, f } = lens(), z = y > hor + 4 ? klem((OOG * f) / (y - hor), 6, 140) : 140; M.kogels--; M.flits = 0.22; M.wacht = TUSSEN; knal(); M.schot.push({ x, y, t: z / 170 }); if (!M.kogels) { M.laad = 1.6; G.toon(300, 0.6, 0.05, 0.05); G.toon(420, 0.9, 0.05, 0.05); } }
  function inslag({ x, y }) {
    const lijf = (o, w, h) => { const [a, b, s] = plek(o.x, o.z); return x > a - Math.max(5.5, (w * s) / 2) && x < a + Math.max(5.5, (w * s) / 2) && y < b + 5 && y > b - Math.max(11, h * s) - 1; };
    const doel = [...M.ren.filter((r) => ["ren", "schuil"].includes(r.st) && !r.diep).map((r) => [r.z, "r", r, 1.1, r.st === "schuil" ? 1.2 : 1.9]), ...M.baal.filter((b) => b.r).map((b) => [b.z, "b", b, 1.9, 1.5]), ...(M.koe && !M.koe.weg ? [[M.koe.z, "k", M.koe, 2.5, 1.6]] : [])].sort((a, b) => a[0] - b[0]).find(([, , o, w, h]) => lijf(o, w, h));
    M.stof.push({ x, y, a: 1, k: doel?.[1] === "b" ? "#f0c95e" : "#e8dcc0" });
    if (!doel) { M.reeks = 0; const r = M.ren.find((q) => q.st === "ren" && Math.abs(plek(q.x, q.z)[0] - x) < 26); if (r && Math.random() < 0.5) { const [a, b, s] = plek(r.x, r.z, 2.2); zweef(a, b - 4, kies(["MIS!", "HAHA!", "LALALA"]), "#fff6dc"); } return; }
    const [z, s, o] = doel; if (s === "b") { o.r--; M.reeks = 0; return; }
    if (s === "k") { o.weg = 1; o.v = 7; M.reeks = 0; M.punten = Math.max(0, M.punten - 200); const [a, b] = plek(o.x, o.z, 2); zweef(klem(a, 40, K.vw - 40), b, "BOEOEOE -200", "#ff8a80"); G.toon(180, 0, 0.6, 0.1, "sawtooth", 120); return; }
    M.reeks++; M.raak++; const w = Math.round(100 + z * 3) + (M.reeks - 1) * 25; M.punten += w; o.st = "val"; o.t = 0; au(); const [a, b] = plek(o.x, o.z, 2.4), mee = samen(o); if (mee && mee.st === "ren") { mee.st = "val"; mee.t = 0; M.raak++; M.punten += w; zweef(klem(a, 40, K.vw - 40), b + 18, "DUBBEL!", "#ffd75e"); } zweef(klem(a, 44, K.vw - 44), b - 6, kies(KREET), "#fff"); zweef(klem(a, 30, K.vw - 30), b + 6, "+" + w);
  }
  function stapBoer(dt) {
    M.tik += dt; dooft(dt); M.flits = Math.max(0, M.flits - dt); const [dx, dy] = K.richting(); M.mik = [klem(M.mik[0] + dx * dt * 125, 0, K.vw), klem(M.mik[1] + dy * dt * 105, 0, K.vh)];
    M.open = Math.max(0, M.open - dt); if (M.wacht > 0 && (M.wacht -= dt) <= 0 && M.kogels) G.toon(700, 0, 0.03, 0.05); if (M.laad > 0 && (M.laad -= dt) <= 0) { M.kogels = 2; G.toon(700, 0, 0.03, 0.05); } for (const s of M.schot) if ((s.t -= dt) <= 0) inslag(s); M.schot = M.schot.filter((s) => s.t > 0);
    const k = M.koe; if (k && (k.wacht -= dt) < 0) k.x += k.v * dt;
    for (const r of M.ren) { r.t += r.st === "val" ? dt : -dt; if (r.op < 0) { r.op += dt; continue; }
      if (M.paar && samenBoer(r, dt)) continue;
      if (r.st === "ren") { r.z += r.v * dt; r.loop += dt * 11; const d = r.wx - r.x; r.x += klem(d, -1, 1) * Math.min(Math.abs(d), (3.3 + M.n * 0.25) * dt);
        if (r.dek) { const b = r.dek; if (!b.r) r.dek = null; else { r.wx = b.x; if (r.z >= b.z + (b.diep ? 0 : 0.7)) { r.z = b.z + (b.diep ? 0 : 0.7); r.x = b.x; r.st = "schuil"; r.t = tussen(0.7, 1.7); r.dek = null; r.diep = b.diep; if (b.diep) { const [a, c] = plek(r.x, r.z, 2); enkel(r, a, c); if (r.hink === 1) { r.v *= 0.62; r.hink = 2; } } } } }
        else if (r.t <= 0) { r.t = tussen(0.35, 0.95); r.wx = tussen(-3.1, 3.1); if (!M.paar && Math.random() < Math.min(0.75, 0.42 + M.n * 0.05)) { const b = (Math.random() < 0.4 ? M.sloot : M.baal).find((q) => q.r && q.z > r.z + 2 && q.z < r.z + 13 && !M.ren.some((s) => s.dek === q || (s.st === "schuil" && Math.abs(s.z - q.z) < 1.5))); if (b) r.dek = b; } }
        if (r.z >= EIND) { r.st = "weg"; M.levens--; M.reeks = 0; K.zeg(`${r.naam} is ontsnapt!`, 1.3); G.toon(330, 0, 0.12, 0.07); G.toon(330, 0.18, 0.25, 0.07); if (M.levens <= 0) return eind("boer", "Ontsnapt!", "Ze zitten in de auto. Je hoort ze nog lachen op de N7."); } }
      else if (r.st === "schuil" && (r.t <= 0 || (!r.diep && !M.baal.some((b) => b.r && Math.abs(b.z - r.z) < 1)))) { r.st = "ren"; r.diep = 0; r.t = 0.8; r.wx = r.x + (r.x > 0 ? -1.8 : 1.8); } }
    if (!M.klaar && M.ren.every((r) => r.st === "val" || r.st === "weg")) { M.klaar = 1.9; if (M.ren.every((r) => r.st === "val")) { M.punten += 300; K.zeg("Alle drie! +300", 1.8); G.thuis(); } }
    if (M.klaar && (M.klaar -= dt) <= 0) { const { punten, levens, raak, reeks, mik } = M; rondeBoer(M.n + 1, { punten, levens, raak, reeks, mik }); }
    balk("♥".repeat(Math.max(0, M.levens)), `R${M.n}`, M.laad > 0 ? "LADEN" : M.open > 0 ? "LEGT AAN" : "▮".repeat(M.kogels));
  }
  function samenBoer(r, dt) { // true: deze renner is al verplaatst
    const { p, h, samen: s } = M.paar, op = (q) => q.st === "ren" || q.st === "schuil"; if (r === p) { if (!s && op(h) && op(p)) { p.t = Math.max(p.t, 0.4); return p.st === "schuil"; } if (!s) M.paar = null; else r.t = Math.max(r.t, 0.05); return false; }
    if (r !== h || !op(h)) return false; if (!s) { if (!op(p)) { M.paar = null; h.terug = 0; return false; } h.st = "ren"; h.diep = 0; h.dek = null; const d = p.z - h.z, e = p.x + 1 - h.x; h.terug = d < 0; h.z += klem(d, -h.v * 1.3 * dt, h.v * 1.3 * dt); h.x += klem(e, -4 * dt, 4 * dt); h.loop += dt * 12; if (Math.abs(d) < 0.3 && Math.abs(e) < 0.3) { h.terug = 0; p.st = "ren"; p.diep = 0; p.dek = null; p.t = 0.8; p.wx = p.x > 0 ? 1.5 : -1.5; p.v *= 1.2; gehaald(); } return true; }
    h.st = "ren"; h.x = p.x + 0.95; h.z = p.z; h.loop = p.loop + 1; return h.z < EIND;
  }
  const balk = (l, n, m) => { zet("[data-p]", String(M.punten)); zet("[data-l]", l); zet("[data-n]", n); zet("[data-m]", m); };
  function landschap(g, vw, vh) {
    const { cx, hor, f } = lens(), LUCHT = ["#6fb7e8", "#86c4ec", "#a3d2ee", "#c4e0ea", "#f0e4c4"]; LUCHT.forEach((k, i) => vak(g, k, 0, (hor / 5) * i, vw, hor / 5 + 2)); vak(g, "#f4f0dc", cx + 48, hor * 0.3, 14, 14); vak(g, "#f4f0dc", cx + 50, hor * 0.3 - 2, 10, 18); vak(g, "#d4d0c0", cx + 51, hor * 0.3 + 3, 3, 3); vak(g, "#d4d0c0", cx + 56, hor * 0.3 + 8, 4, 3);
    for (let i = 0; i < 4; i++) { const x = ((ruis(i, 3) * vw + (M?.tik ?? 0) * 2) % (vw + 50)) - 40, y = 8 + ruis(i, 5) * hor * 0.5; vak(g, "#fff", x, y + 4, 34, 5); vak(g, "#fff", x + 7, y, 18, 6); }
    for (let x = 0; x < vw; x += 2) { const a = x - cx; vak(g, "#8fb0a8", x, hor - 9 - Math.sin(a / 37) * 5 - Math.sin(a / 13) * 1.5, 2, 20); vak(g, "#7aa06a", x, hor - 3 - Math.sin(a / 23 + 2) * 3, 2, 9); }
    for (let i = 0; i < 9; i++) { vak(g, i < 3 ? "#eef0ea" : "#8fa3b8", cx + 40 - i * 5, hor - 21 + i * 2, 6 + i * 10, 2); } vak(g, "#7aa06a", cx - 6, hor - 4, 100, 4);
    for (const [q, b, t] of [[-74, 8, 13], [-66, 16, 9], [-52, 7, 18], [-45, 12, 10], [-34, 7, 14]]) { vak(g, "#dcc79c", cx + q, hor - t, b, t); for (let k = 0; k < b; k += 2) vak(g, "#dcc79c", cx + q + k, hor - t - 1, 1, 1); vak(g, "#a8916a", cx + q + (b >> 1), hor - t + 4, 1, 3); vak(g, "#bfa97e", cx + q + b - 1, hor - t, 1, t); }
    for (let y = hor; y < vh; y++) { const z = (OOG * f) / (y - hor + 0.5), s = f / z, a = (z / 3) & 1, half = 3.8 * s; vak(g, a ? "#8d70c4" : "#8264b8", 0, y, vw, 1); if (s > 1.2) for (let q = 7.6; q * s < cx + 4; q += 2.2) for (const e of [-1, 1]) vak(g, "#7f9a5a", cx + e * q * s - (e < 0 ? 0.6 * s : 0), y, Math.max(1, 0.6 * s), 1); vak(g, a ? "#6fae4c" : "#64a244", cx - 6.5 * s, y, 13 * s, 1); vak(g, a ? "#dcc8a0" : "#d2bc92", cx - half, y, half * 2, 1); if (s > 3) { vak(g, "#c2aa80", cx - 1.7 * s, y, 0.6 * s, 1); vak(g, "#c2aa80", cx + 1.1 * s, y, 0.6 * s, 1); } }
    vak(g, "#8a8a98", 0, plek(0, 95)[1] - 1, vw, 2);
  }
  const prent = (g, im, x, y, s, m) => { const h = m * s, w = (h * im.width) / im.height; g.drawImage(im, Math.round(x - w / 2), Math.round(y - h), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  function gevallen(g, im, x, y, w, h, t) { // eerst een sprong, dan plat met sterretjes
    const op = t < 0.6 ? Math.sin((t / 0.6) * Math.PI) * h * 0.9 : 0, hoek = t < 0.6 ? (t / 0.6) * Math.PI * 2.5 : Math.PI / 2; g.save(); g.translate(Math.round(x), Math.round(y - (t < 0.6 ? h / 2 + op : w / 2))); g.rotate(Math.round(hoek / 0.3927) * 0.3927); g.drawImage(im, Math.round(-w / 2), Math.round(-h / 2), Math.round(w), Math.round(h)); g.restore();
    if (t > 0.6) for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1, s = Math.max(1, h / 24); g.drawImage(S.ster, Math.round(x + h / 2.5 + Math.cos(a) * h * 0.3 - 2), Math.round(y - w - Math.sin(a) * h * 0.1 - 3), 5 * s, 4 * s); }
  }
  function tekenBoer(g, vw, vh) {
    landschap(g, vw, vh); { const { hor } = lens(); for (const q of M.sloot) for (let y = Math.round(plek(0, q.z + 1.6)[1]), e = Math.max(y + 2, plek(0, q.z - 1.4)[1]); y < e; y++) { const s = (y - hor) / OOG; vak(g, "#4a3a26", vw / 2 + (q.x - 0.9) * s, y, Math.max(2, 1.8 * s), 1); vak(g, "#3f6a72", vw / 2 + (q.x - 0.5) * s, y, Math.max(1, s), 1); } }
    const L = []; for (let z = 14; z < 100; z += 8) for (const x of [-5.6, 5.6]) L.push([z, () => { const [a, b, s] = plek(x, z); prent(g, S.populier, a, b, s, 7.5); }]);
    { const [a, b, s] = plek(1.5, 91); L.push([91, () => prent(g, S.jeep, a, b, s, 2.6)]); }
    for (const q of M.baal) L.push([q.z, () => { const [a, b, s] = plek(q.x, q.z); prent(g, S.baal, a, b, s, q.r === 2 ? 1.5 : q.r ? 1.1 : 0.35); }]);
    if (M.koe && Math.abs(M.koe.x) < 40) L.push([M.koe.z, () => { const [a, b, s] = plek(M.koe.x, M.koe.z); prent(g, S.koe, a, b, s, 1.6); }]);
    for (const r of M.ren) if (r.st !== "weg") L.push([r.z, () => { const [a, b, s] = plek(r.x, r.z), im = r.pop[r.terug ? 0 : 2][r.st === "ren" && r.op >= 0 ? 1 + ((r.loop | 0) % 2) : 0], h = 1.9 * s; if (r.st === "val") return gevallen(g, im, a, b, (h * 12) / 15, h, r.t); if (r.diep) { const w = Math.max(3, Math.round(h * 0.8)), k = Math.max(2, Math.round(h * 0.33)); g.drawImage(im, 0, 0, 12, 5, Math.round(a - w / 2), Math.round(b - k), w, k); return; } vak(g, "#0003", a - h * 0.3, b - 1, h * 0.6, Math.max(1, h * 0.08)); prent(g, im, a, b - (r.hink ? Math.abs(Math.sin(r.loop / 2)) * h * 0.12 : 0), s, r.st === "schuil" ? 1.35 : 1.9); if (r.z < 34 || Math.hypot(a - M.mik[0], b - h / 2 - M.mik[1]) < vh * 0.14) { M.namen.push([r.naam, a, b - h - 4, "#fff6dc"]); if (r.st === "ren") M.kop.push([a, b - h * 0.8, Math.max(3, Math.round(h * 0.3)), "#ffffff"]); } }]);
    M.namen = []; M.kop = []; L.sort((a, b) => b[0] - a[0]).forEach(([, f]) => f()); naamplek = []; 
    for (const s of M.stof) for (let i = 0; i < 9; i++) vak(g, s.k, s.x + Math.cos(i * 2.4) * (1 - s.a) * 12, s.y + Math.sin(i * 2.4) * (1 - s.a) * 8 - (1 - s.a) * 4, 2, 2);
    // raamkozijn, geraniums en het geweer
    vak(g, "#6b4a3a", 0, 0, 7, vh); vak(g, "#6b4a3a", vw - 7, 0, 7, vh); vak(g, "#6b4a3a", 0, 0, vw, 6); vak(g, "#8a6248", 5, 6, 2, vh); vak(g, "#8a6248", vw - 7, 6, 2, vh); vak(g, "#8a6248", 7, 5, vw - 14, 2); vak(g, "#6b4a3a", 0, vh - 10, vw, 10); vak(g, "#a5795a", 0, vh - 12, vw, 3);
    for (const q of [14, vw - 50]) { vak(g, "#b5633e", q, vh - 16, 36, 9); for (let i = 0; i < 16; i++) vak(g, i % 3 ? "#3f7d3a" : "#e8503f", q + ruis(i, 31) * 33, vh - 27 + ruis(i, 32) * 11, 4, 4); }
    const [mx, my] = M.mik, bx = vw / 2 + (mx - vw / 2) * 0.25, by = vh + 6 + (M.flits > 0 ? 6 : 0) + (M.laad > 0 ? 14 : 0) + Math.round(Math.min(1, M.open / 0.9) * 46), h = Math.atan2(my - by, mx - bx), len = 58; g.save(); g.translate(Math.round(bx), Math.round(by)); g.rotate(h); vak(g, "#6b3f1f", -20, -6, 34, 12); vak(g, "#8a5530", -20, -6, 34, 3); vak(g, "#3a3a48", 10, -5, len - 10, 4); vak(g, "#2a2a36", 10, 0, len - 10, 4); vak(g, "#6a6a7c", 10, -5, len - 10, 1); if (M.flits > 0.12) { vak(g, "#fff2b0", len, -8, 12, 15); vak(g, "#ffc83d", len + 10, -5, 9, 9); } g.restore();
    const { hor } = lens(), flits = M.flits > 0.12, auto = plek(1.5, 91); nacht(g, vw, vh, flits ? "#9a92a8" : NACHT, [...M.kop, ...lamp(mx, my, Math.round(vh * 0.13)), [vw / 2 + 55, hor * 0.3 + 7, 12, "#ffffff"], [auto[0] + 6, auto[1] - 4, 7, "#fff0c0"], ...(flits ? [[bx + Math.cos(h) * len, by + Math.sin(h) * len, 26, "#ffffff"]] : [])]); hemel(g, vw, hor);
    M.namen.sort((a, b) => b[2] - a[2]).forEach((q) => naam(g, ...q));
    const dicht = M.laad > 0 || M.wacht > 0, kr = dicht ? "#8a8a98" : "#ff3a3a", X = Math.round(mx), Y = Math.round(my); if (dicht) { const q = M.laad > 0 ? 1 - M.laad / 1.6 : 1 - M.wacht / (M.open > 0 ? OPEN : TUSSEN); vak(g, "#1a1626", X - 10, Y + 13, 21, 5); vak(g, "#ffd75e", X - 9, Y + 14, Math.round(19 * klem(q, 0, 1)), 3); } for (const [k, d] of [["#1a1626", 1], [kr, 0]]) { vak(g, k, X - 9 - d, Y - d, 6 + d * 2, 1 + d * 2); vak(g, k, X + 4 - d, Y - d, 6 + d * 2, 1 + d * 2); vak(g, k, X - d, Y - 9 - d, 1 + d * 2, 6 + d * 2); vak(g, k, X - d, Y + 4 - d, 1 + d * 2, 6 + d * 2); }
    for (const z of M.zweef) letters(g, z.t, klem(Math.round(z.x), 30, vw - 30), Math.round(z.y - (1 - z.a) * 14), z.k);
    const luik = klem((M.open - 0.9) / 0.8, 0, 1); if (luik > 0) for (const e of [0, 1]) { const b = Math.round((vw / 2) * luik), x = e ? vw - b : 0; vak(g, "#2c4a7c", x, 0, b, vh); for (let y = 6; y < vh; y += 9) vak(g, "#1f3660", x + 4, y, Math.max(0, b - 8), 3); vak(g, "#15264a", e ? x : b - 3, 0, 3, vh); }
  }

  /* ========== rol 2: wegrennen ========== */
  // x en y in meters van boven gezien; y loopt van de boerderij (0) naar de weg (lang)
  const P = 16;
  function rondeRen(n, over = {}) {
    const lang = 62 + n * 8, ding = [], vrij = (x, y, d) => ding.every((q) => Math.hypot(q.x - x, q.y - y) > d);
    for (let y = 9; y < lang - 5; y += tussen(3.4, 5)) { const x = tussen(-3.4, 3.4); ding.push({ s: "baal", x, y, r: 2 }); if (Math.random() < 0.3) ding.push({ s: "baal", x: x > 0 ? x - tussen(3.2, 4.5) : x + tussen(3.2, 4.5), y: y + tussen(-1, 1), r: 2 }); }
    for (let y = 12; y < lang - 5; y += tussen(9, 14)) { const x = [-4, 4].sort(() => Math.random() - 0.5).find((q) => vrij(q, y, 2.5)); if (x) ding.push({ s: "greppel", x, y }); }
    for (let y = 7; y < lang - 4; y += tussen(6, 9)) for (let i = 0; i < 8; i++) { const x = tussen(-3.6, 3.6); if (vrij(x, y, 1.5) && !ding.some((q) => q.s === "greppel" && Math.abs(q.x - x) < 1.7 && Math.abs(q.y - y) < 2.3)) { ding.push({ s: kies(["wijn", "wijn", "brood", "modder"]), x, y }); break; } }
    M = { punten: 0, plat: [], gered: 0, ...over, n, lang, ding, zweef: [], stof: [], tik: 0, paar: null, koe: { x: -9, y: tussen(25, lang - 12), v: 1.3 }, boer: { st: "wacht", t: 1.8, x: 0, y: 4, kogels: 2 }, spoor: null, klaar: 0, ver: 0 };
    M.ren = groep.map((g, i) => ({ ...g, x: [0, -1.8, 1.8][i], y: g.vlug ? 7 : 1.6 + (i ? 0.6 : 0), sloot: 0, wx: [0, -2, 2][i], st: M.plat.includes(i) ? "uit" : "ren", loop: i, d: 0, duik: 0, rust: 0, snel: 0, vx: 0, vy: 0, i })); M.jij = M.ren[eerst].st === "ren" ? eerst : M.ren.findIndex((r) => r.st === "ren"); const v = M.ren.find((q) => q.vlug && q.st === "ren" && q.i !== M.jij); K.zeg(`Ronde ${n}: rennen, ${M.ren[M.jij].naam}!${v ? ` ${v.naam} is al weg!` : ""}`, 1.9);
  }
  const vast = (x, y, r = 0.34) => Math.abs(x) > 4.7 || y < 0.6 || M.ding.some((d) => d.s === "baal" && d.r > 0 && Math.abs(d.x - x) < 0.72 + r * 0.6 && Math.abs(d.y - y) < 0.42 + r * 0.6) || (Math.abs(M.koe.x - x) < 1.1 && Math.abs(M.koe.y - y) < 0.55);
  function verplaats(r, dx, dy, dt) { const mod = M.ding.some((d) => d.s === "modder" && Math.hypot(d.x - r.x, (d.y - r.y) * 1.5) < 0.95), v = (r.duik > 0 ? 10 : r.snel > 0 ? 6.2 : 4.5) * (r.duik > 0 ? 1 : samen(r) ? 0.82 : r.hink ? 0.68 : 1) * (mod && r.duik <= 0 ? 0.5 : 1); r.vx = dx * v; r.vy = dy * v; const a = vast(r.x, r.y); if (dx && (a || !vast(r.x + r.vx * dt, r.y))) r.x = klem(r.x + r.vx * dt, -4.7, 4.7); if (dy && (a || !vast(r.x, r.y + r.vy * dt))) r.y = Math.max(0.6, r.y + r.vy * dt); else if (dy && !dx) { const o = M.ding.find((d) => d.s === "baal" && d.r > 0 && Math.abs(d.x - r.x) < 1 && Math.abs(d.y - r.y) < 1.2), kant = o ? (r.x >= o.x ? 1 : -1) * (Math.abs(o.x) > 3.4 ? -Math.sign(o.x) * (r.x >= o.x ? 1 : -1) : 1) : 0, x = klem(r.x + kant * v * 0.7 * dt, -4.7, 4.7); if (kant && !vast(x, r.y)) r.x = x; }
    if (dx || dy) { r.loop += dt * v * 2.1; r.stil = false; r.d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 0 : 2; } else r.stil = true; }
  const greppel = (r) => M.ding.find((d) => d.s === "greppel" && Math.abs(d.x - r.x) < 2.4 && Math.abs(d.y - r.y) < 2.3);
  // in de greppel duiken: even onzichtbaar voor de boer, maar je kunt je enkel breken
  function inGreppel(r, dt) { if (r.naar && r.duik > 0) { const q = Math.min(1, dt * 12); r.x += (r.naar.x - r.x) * q; r.y += (r.naar.y - r.y) * q; r.loop += dt * 20; if (r.duik <= dt) { r.x = r.naar.x; r.y = r.naar.y; r.naar = null; r.sloot = 2.6; r.duik = 0; enkel(r, r.x, r.y - 1.2); } return true; } r.naar = null; if (r.sloot > 0) { r.sloot -= dt; r.stil = true; r.vx = r.vy = 0; if (r.sloot < 2.1 && r === M.ren[M.jij] && K.richting().some(Boolean)) r.sloot = 0; if (r.sloot <= 0) r.rust = Math.max(r.rust, 0.8); return r.sloot > 0; } return false; }
  function duik() { const r = M?.ren[M.jij]; if (!r || r.st !== "ren" || r.rust > 0 || r.sloot > 0) return; r.naar = greppel(r); r.duik = 0.32; r.rust = 1.5; let [x, y] = K.richting(); if (!x && !y) y = 1; r.dr = [x, y]; G.toon(300, 0, 0.15, 0.06, "square", 700); }
  const dekking = (r) => M.ding.find((d) => d.s === "baal" && d.r > 0 && Math.abs(d.x - r.x) < 0.95 && r.y - d.y > 0 && r.y - d.y < 1.7);
  function stapRen(dt) {
    M.tik += dt; dooft(dt); if (M.spoor && (M.spoor.a -= dt * 5) <= 0) M.spoor = null; const b = M.boer, leeft = M.ren.filter((r) => r.st === "ren"), jij = M.ren[M.jij], k = M.koe; k.x += k.v * dt; if (k.x > 10) k.x = -14;
    for (const r of M.ren) { if (!r.naar) r.duik = Math.max(0, r.duik - dt); else r.duik = Math.max(0.0001, r.duik - dt); r.rust = Math.max(0, r.rust - dt); r.snel = Math.max(0, r.snel - dt); if (r.st === "val") { r.t += dt; continue; } if (r.st !== "ren") continue;
      if (M.paar && samenRen(r, jij, dt)) continue;
      if (inGreppel(r, dt)) { /* ligt of springt */ } else if (r === jij) { const [x, y] = r.duik > 0 ? r.dr : K.richting(); verplaats(r, x, y, dt); if (r.y > M.ver) { M.punten += Math.floor(r.y) * 2 - Math.floor(M.ver) * 2; M.ver = r.y; } }
      else { // de andere twee redden zichzelf, een beetje
        const voor = r.y - (jij.st === "ren" ? jij.y : r.y); r.t2 = (r.t2 ?? 0) - dt; if (r.t2 <= 0) { r.t2 = tussen(0.7, 1.6); r.wx = klem(r.x + tussen(-2, 2), -3.8, 3.8); }
        const o = M.ding.find((d) => d.s === "baal" && d.r > 0 && d.y > r.y && d.y - r.y < 2 && Math.abs(d.x - r.x) < 1.15) ?? (Math.abs(k.y - r.y - 1) < 1.2 && Math.abs(k.x - r.x) < 1.8 ? k : null); if (o) r.wx = klem(o.x + (r.x >= o.x ? 1.6 : -1.6), -4.5, 4.5) === r.x ? -r.x : klem(o.x + ((r.x >= o.x && o.x < 3) || o.x < -3 ? 1.7 : -1.7), -4.5, 4.5);
        if (b.st === "vast" && Math.hypot(b.x - r.x, b.y - r.y - 0.5) < 2.2 && !r.slim) { r.slim = 1; const sl = greppel(r); if (sl && Math.random() < (r.pech && !gehad.has(r.naam) ? 0.95 : 0.6)) { r.naar = sl; r.duik = 0.32; continue; } if (Math.random() < 0.5) { r.wx = klem(r.x + (r.x > b.x ? 2.6 : -2.6), -4.5, 4.5); r.duik = 0.25; } } if (b.st !== "vast") r.slim = 0;
        const d = r.wx - r.x; let vy = r.vlug ? 1 : voor > 4 ? 0.55 : voor < -4 ? 1.15 : 0.93; verplaats(r, Math.abs(d) < 0.12 ? 0 : Math.sign(d) * 0.75, vy, dt); }
      for (const d of M.ding) if ((d.s === "wijn" || d.s === "brood") && !d.op && Math.hypot(d.x - r.x, d.y - r.y) < 0.85) { d.op = 1; G.pak(); if (d.s === "brood") r.snel = 4; if (r === jij || d.s === "wijn") { if (d.s === "wijn") M.punten += 100; zweef(r.x, r.y - 1.2, d.s === "wijn" ? "+100" : "STOKBROOD!"); } }
      if (r.y >= M.lang + 1.2) { r.st = "gered"; M.gered++; M.punten += 300; zweef(r.x, r.y - 1, "+300"); G.plop(); } }
    // wisselen als de clubgenoot die jij bestuurt geraakt of in de auto is
    if (M.ren[M.jij].st !== "ren") { const v = M.ren.filter((r) => r.st === "ren").sort((a, c) => a.y - c.y)[0]; if (v && (M.wissel = (M.wissel ?? 0.7) - dt) <= 0) { M.jij = v.i; M.wissel = 0.7; M.ver = Math.max(M.ver, v.y); K.zeg(`Jij bent nu ${v.naam}`, 1.4); } } else M.wissel = 0.7;
    schutter(b, dt, leeft); const nu = M.ren.filter((r) => r.st === "ren").length;
    if (!nu && !M.klaar) { const thuis = M.ren.filter((r) => r.st === "gered").length; M.klaar = thuis ? 1.6 : 1.9; if (thuis === 3) { M.punten += 300; K.zeg("Alle drie weg! +300", 1.6); } if (thuis) G.thuis(); }
    if (M.klaar && (M.klaar -= dt) <= 0) { const plat = M.ren.filter((r) => r.st === "val" || r.st === "uit").map((r) => r.i); if (plat.length === 3) return eind("ren", "Allemaal plat!", "De boer steekt een Gauloise op. Jullie liggen met zijn drieën op je buik."); const op = plat.shift(), { punten, gered, n } = M; rondeRen(n + 1, { punten, gered, plat }); if (op !== undefined) K.zeg(`Ronde ${n + 1}: ${groep[op].naam} doet weer mee`, 2); }
    const r = M.ren[M.jij]; balk("♥".repeat(M.ren.filter((q) => q.st === "ren" || q.st === "gered").length), `${Math.max(0, Math.ceil(M.lang - r.y))}m`, b.st === "laadt" ? "LAADT" : "▮".repeat(b.kogels)); $(".a8-poep").classList.toggle("kan", r.rust <= 0);
  }
  function samenRen(r, jij, dt) { // true: deze renner is al verplaatst
    const q = M.paar, { p, h } = q; if (r !== p && r !== h) return false;
    if (!q.samen) {
      if (p.st !== "ren" || h.st !== "ren") { M.paar = null; return false; }
      if (r === p) { q.t += dt; if (q.t > 9) { M.paar = null; K.zeg(`${p.naam} hinkt alleen verder`, 1.5); return false; } if (p !== jij && p.sloot > 0) p.sloot = Math.max(p.sloot, 0.4); return false; }
      const dx = p.x - h.x, dy = p.y - h.y, d = Math.hypot(dx, dy); if (d < (h === jij ? 1.7 : 1.15) && p.duik <= 0) { p.sloot = 0; h.sloot = 0; h.naar = null; gehaald(); if (h === jij) { M.punten += 200; zweef(h.x, h.y - 1.8, "+200 MAAT!", "#ffd75e"); } return true; }
      if (h === jij || h.duik > 0) return false; h.sloot = 0; const v = 5.6; h.vx = (dx / d) * v; h.vy = (dy / d) * v; h.x += h.vx * dt; h.y += h.vy * dt; h.loop += dt * v * 2.1; h.stil = false; h.d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 0 : 2; return true;
    }
    const l = h === jij ? h : p, w = l === h ? p : h; if (r === l) { return false; } if (l.st === "gered") { w.st = "gered"; M.gered++; M.punten += 300; M.paar = null; return true; } if (l.st !== "ren") { M.paar = null; return false; }
    q.kant = l.x > 3.9 ? -1 : l.x < -3.9 ? 1 : (q.kant ?? 1); const x = l.x + q.kant * (l.sloot > 0 ? 0.35 : 0.72); w.x += klem(x - w.x, -9 * dt, 9 * dt); for (const k of ["y", "vx", "vy", "d", "stil", "duik", "sloot", "rust"]) w[k] = l[k]; w.dr = l.dr; w.naar = null; w.loop = l.loop + 1; return true;
  }
  function schutter(b, dt, leeft) {
    b.t -= dt; if (!leeft.length) { b.st = "wacht"; b.t = 1; return; } const mt = Math.max(0.45, 1.05 - M.n * 0.1);
    if (b.st === "laadt" && b.t <= 0) { b.kogels = 2; b.st = "wacht"; b.t = 0.2; } else if (b.st === "wacht" && b.t <= 0) { const j = M.ren[M.jij]; b.doel = j.st === "ren" && Math.random() < 0.6 ? j : kies(leeft); b.st = "mikt"; b.t = mt; }
    else if (b.st === "mikt") { const d = b.doel; if (d.st !== "ren") { b.st = "wacht"; b.t = 0.2; return; } const q = Math.min(1, dt * (5.5 + M.n * 0.5)); b.x += (d.x + d.vx * 0.36 - b.x) * q; b.y += (d.y + d.vy * 0.36 - b.y) * q; if (b.t <= 0) { b.st = "vast"; b.t = Math.max(0.28, 0.44 - M.n * 0.025); G.toon(1200, 0, 0.05, 0.05); } }
    else if (b.st === "vast" && b.t <= 0) { b.kogels--; knal(); M.spoor = { x: b.x, y: b.y, a: 1 }; const f = leeft.filter((r) => Math.hypot(r.x - b.x, r.y - b.y) < 1.05 && r.duik <= 0 && r.sloot <= 0); let s = "#e8dcc0"; const om = new Set(); for (const r of f) { if (om.has(r) || r.st !== "ren") continue; const mee = samen(r), d = dekking(r) ?? (mee && dekking(mee)); if (mee) om.add(mee); if (d) { d.r--; s = "#f0c95e"; zweef(r.x, r.y - 1.2, "POEH!", "#fff6dc"); continue; } r.st = "val"; r.t = 0; if (mee) { mee.st = "val"; mee.t = 0; } au(); zweef(r.x, r.y - 1.4, kies(KREET), "#fff"); if (r.i === M.jij) navigator.vibrate?.(150); }
      if (!f.length) { const d = M.ding.find((q) => q.s === "baal" && q.r > 0 && Math.hypot(q.x - b.x, q.y - b.y) < 0.8); if (d) { d.r--; s = "#f0c95e"; } } M.stof.push({ x: b.x, y: b.y, a: 1, k: s }); if (b.kogels) { b.st = "wacht"; b.t = 0.25; } else { b.st = "laadt"; b.t = Math.max(0.8, 1.5 - M.n * 0.1); } }
  }
  function tekenRen(g, vw, vh) {
    const j = M.ren[M.jij], camY = Math.round(klem(((M.kam = (M.kam ?? j.y) + (j.y - (M.kam ?? j.y)) * 0.15)) * P - vh * 0.42, -9 * P, (M.lang + 6) * P - vh)), X = (x) => Math.round(vw / 2 + x * P), Y = (y) => Math.round(y * P - camY);
    for (let y = Math.floor(camY / P); y * P < camY + vh; y++) { const v = Y(y), weg = y >= M.lang + 1 && y < M.lang + 4; vak(g, "#7f9a5a", 0, v, vw, P); for (let x = Math.floor(-vw / 32) - 1; x < vw / 32 + 1; x++) if (Math.abs(x + 0.5) > 7) { vak(g, "#6f529f", X(x) + 1, v + 6, 13, 9); vak(g, "#8d70c4", X(x) + 1, v + 3, 13, 9); for (let i = 0; i < 4; i++) vak(g, i % 2 ? "#b79ae6" : "#7457a8", X(x) + 2 + ruis(x, y, i) * 10, v + 1 + ruis(y, x, i) * 8, 1, 4); }
      vak(g, "#6fae4c", X(-7), v, 14 * P, P); for (let i = 0; i < 5; i++) vak(g, i % 2 ? "#5d9a40" : "#84c05c", X(-7) + ruis(i, y) * 14 * P, v + ruis(y, i) * 13, 2, 1); if (y >= 0) { vak(g, "#dcc8a0", X(-4.9), v, 9.8 * P, P); vak(g, "#cdb588", X(-2.6), v, 14, P); vak(g, "#cdb588", X(1.7), v, 14, P); for (let i = 0; i < 5; i++) vak(g, i % 2 ? "#c2aa80" : "#ece0c0", X(-4.7) + ruis(y, i, 5) * 9 * P, v + ruis(i, y, 6) * 14, 2, 1); }
      if (weg) { vak(g, "#6a6a7c", 0, v, vw, P); if (y === Math.floor(M.lang) + 2) for (let x = 0; x < vw; x += 24) vak(g, "#f4f2ea", x, v + 6, 12, 2); } }
    for (const d of M.ding) if (d.s === "greppel") { const x = X(d.x), y = Y(d.y); vak(g, "#5a7a34", x - 16, y - 27, 32, 54); vak(g, "#4a3a26", x - 13, y - 24, 26, 48); vak(g, "#35291b", x - 13, y - 24, 26, 5); vak(g, "#3f6a72", x - 8, y - 15, 16, 34); vak(g, "#6a9aa0", x - 5, y - 6, 7, 1); vak(g, "#6a9aa0", x - 1, y + 8, 6, 1); }
    for (const d of M.ding) if (d.s === "modder") { const x = X(d.x), y = Y(d.y); vak(g, "#7a5a3c", x - 12, y - 5, 24, 10); vak(g, "#7a5a3c", x - 9, y - 7, 18, 14); vak(g, "#94714e", x - 7, y - 3, 8, 2); }
    g.drawImage(S.boerderij, X(0) - 88, Y(0) - 122); { const y = Y(0) - 122 + 27, bh = M.boer; g.drawImage(BOER, X(0) - 6, y + 4 + (bh.st === "laadt" ? 6 : 0), 12, bh.st === "laadt" ? 12 : 12); if (bh.st !== "laadt") { g.save(); g.translate(X(0), y + 17); g.rotate(Math.atan2(Y(bh.y) - y - 17, X(bh.x) - X(0))); vak(g, "#3a3a48", 0, -1, 20, 3); if (M.spoor?.a > 0.6) vak(g, "#fff2b0", 20, -4, 8, 9); g.restore(); } vak(g, "#6b4a3a", X(0) - 13, y + 23, 26, 3); }
    const L = []; for (let y = 2; y < M.lang; y += 5) for (const x of [-6, 6]) L.push([y, () => g.drawImage(S.populier, X(x) - 7, Y(y) - 54)]);
    L.push([M.lang + 2.9, () => g.drawImage(S.jeep, X(-1) + (M.klaar && !M.ren.some((r) => r.st === "ren") ? Math.round((1.6 - Math.min(1.6, M.klaar)) * 120) : 0), Y(M.lang + 2.9) - 26, 48, 27)]); L.push([M.koe.y + 0.3, () => g.drawImage(S.koe, X(M.koe.x) - 14, Y(M.koe.y) - 12)]);
    for (const d of M.ding) if (d.s === "baal") L.push([d.y + 0.35, () => (d.r > 0 ? g.drawImage(S.baal, X(d.x) - 13, Y(d.y) - 14 + (d.r === 1 ? 6 : 0), 26, d.r === 1 ? 16 : 22) : g.drawImage(S.baal, 0, 14, 26, 8, X(d.x) - 13, Y(d.y), 26, 6))]); else if (d.s !== "modder" && d.s !== "greppel" && !d.op) L.push([d.y, () => g.drawImage(S[d.s], X(d.x) - 4, Y(d.y) - 6 + Math.round(Math.sin(M.tik * 4)))]);
    for (const r of M.ren) if (r.st === "ren" || r.st === "val") L.push([r.y + 0.3, () => { const x = X(r.x), y = Y(r.y) + 4, im = r.pop[r.d][r.stil ? 0 : 1 + ((r.loop | 0) % 2)]; if (r.st === "val") return gevallen(g, r.pop[0][0], x, y, 12, 15, r.t); if (r.sloot > 0) { g.drawImage(r.pop[0][0], 0, 0, 12, 6, x - 6, y - 7, 12, 6); vak(g, "#35291b", x - 8, y - 1, 16, 2); M.namen.push([r.naam, klem(x, 26, vw - 26), y - 12, r === j ? "#ffd75e" : "#fff6dc"]); return; } vak(g, "#0003", x - 5, y - 1, 10, 2); if (r.duik > 0) { g.save(); g.translate(x, y - 6); g.rotate(1.57 * Math.round(r.duik * 14)); g.drawImage(im, -6, -7); g.restore(); } else { g.drawImage(im, x - 6, y - 15 - (r.hink && !r.stil ? Math.round(Math.abs(Math.sin(r.loop)) * 3) : 0)); if (r.hink) vak(g, "#fff", x + 1, y - 3, 3, 2); } M.namen[r === j ? "unshift" : "push"]([r.naam, klem(x, 26, vw - 26), y - 19, r === j ? "#ffd75e" : "#fff6dc"]); }]);
    M.namen = []; L.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f()); naamplek = []; 
    if (M.spoor) { g.strokeStyle = "#fff2b0"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), Y(0) - 78); g.lineTo(X(M.spoor.x), Y(M.spoor.y)); g.stroke(); } for (const s of M.stof) for (let i = 0; i < 10; i++) vak(g, s.k, X(s.x) + Math.cos(i * 2.4) * (1 - s.a) * 15, Y(s.y) + Math.sin(i * 2.4) * (1 - s.a) * 11 - (1 - s.a) * 5, 3, 3);
    { const q = M.boer, zoekt = q.st === "mikt" || q.st === "vast", fl = M.spoor?.a > 0.5; nacht(g, vw, vh, fl ? "#8f8aa8" : "#4a5290", [[X(j.x), Y(j.y) - 6, 26, "#a4a8cc"], ...M.ren.filter((r) => r.st === "ren").flatMap((r) => [[X(r.x), Y(r.y) - 6, 15, "#9498c0"], ...(r.sloot > 0 ? [] : [[X(r.x), Y(r.y) - 7, 7, "#ffffff"]])]), ...(zoekt ? lamp(X(q.x), Y(q.y), 30) : []), [X(0), Y(0) - 84, 20, "#fff0c0"], [X(-2.2), Y(0) - 46, 12, "#ffe090"], [X(-1) + 62, Y(M.lang + 2.9) - 10, 24, "#fff0c0"], [X(-1) + 48, Y(M.lang + 2.9) - 10, 9, "#ffffff"]]); }
    M.namen.forEach((q) => naam(g, ...q));
    const b = M.boer; if (b.st === "mikt" || b.st === "vast") { const v = b.st === "vast", k = v ? ((M.tik * 14) & 1 ? "#ffffff" : "#ff2a2a") : "#ff5b57", x = X(b.x), y = Y(b.y), R = v ? 13 : 13 + Math.round(b.t * 8); for (const [w, d] of [["#1a1626", 1], [k, 0]]) { for (const s of [-1, 1]) { vak(g, w, x + s * R - (s > 0 ? 6 : 0) - d, y - d, 7 + d * 2, 1 + d * 2); vak(g, w, x - d, y + s * R - (s > 0 ? 6 : 0) - d, 1 + d * 2, 7 + d * 2); } for (let i = 0; i < 16; i++) vak(g, w, x + Math.round(Math.cos(i * 0.3927) * R * 0.75) - d, y + Math.round(Math.sin(i * 0.3927) * R * 0.75) - d, 2 + d, 2 + d); } }
    if (Y(0) - 78 < 0) { vak(g, "#1a1626cc", vw / 2 - 10, 2, 20, 20); g.drawImage(BOER, vw / 2 - 6, 6); } for (const z of M.zweef) letters(g, z.t, klem(X(z.x), 34, vw - 34), Y(z.y) - Math.round((1 - z.a) * 14), z.k);
  }

  /* ========== schermen ========== */
  const LIJST = { boer: undefined, ren: "ren" }; // tweede ranglijst voor het wegrennen
  const decor = (g, w, h) => { landschap(g, w, h); nacht(g, w, h, NACHT, [[w / 2 + 55, lens().hor * 0.3 + 7, 12, "#ffffff"]]); hemel(g, w, lens().hor); };
  const top = async (r) => { let l = []; try { l = (await lijst(LIJST[r])) ?? []; } catch { return ""; } return l.length ? `<p>${r === "boer" ? "Beste boeren" : "Beste renners"}</p><ol>${l.slice(0, 5).map((x, i) => `<li class="${x.ik ? "ik" : ""}">${i + 1}. <span>${schoon(x.naam)}</span>${+x.punten}</li>`).join("")}</ol>` : ""; };
  const vul = async (...rollen) => { const e = K.menu.querySelector("[data-top]"); if (!e) return; const t = (await Promise.all(rollen.map(top))).join(""); if (e.isConnected) e.innerHTML = t; };
  function begin(r) { rol = r; gehad.clear(); K.pad(r === "ren"); r === "boer" ? rondeBoer(1) : rondeRen(1); K.speel(); }
  function titelscherm() {
    M = null; const namen = drie.map((d) => schoon(d.naam));
    K.toon(`<h1>${schoon(titel)}</h1><p>Naar een waargebeurd verhaal uit Avignon, 2024. ${namen[0]}, ${namen[1]} en ${namen[2]} rennen midden in de nacht van een Frans erf. De boer hangt met grof zout uit het dakraam. Wie ben jij?</p>
      <div data-drie style="display:flex;justify-content:space-around;margin:0 0 16px">${namen.map((n) => `<span style="display:grid;justify-items:center;gap:8px"><canvas style="position:static;width:60px;image-rendering:pixelated"></canvas>${n}</span>`).join("")}</div>
      <div class="a8-rol"><button data-rol="boer"><canvas></canvas>DE BOER</button><button data-rol="ren"><canvas></canvas>CLUBGENOOT</button></div>
      <p><b style="color:#ffd75e;font-weight:400">Boer:</b> ${K.raak ? "tik op een renner om te schieten" : "mik met de muis en klik"}. Bij drie ontsnapte renners is het klaar. Na elk schot moet je opnieuw aanleggen. Laat de koe leven.</p>
      <p><b style="color:#ffd75e;font-weight:400">Clubgenoot:</b> ren naar de auto. Knippert het vizier, dan schiet hij. Zorg dat er een hooibaal tussen jou en de boer staat, of duik ${K.raak ? "met de knop" : "met de spatiebalk"}. In een greppel ben je even veilig, maar denk om je enkels.</p><div data-top></div>`);
    K.menu.querySelectorAll("[data-drie] canvas").forEach((c, i) => { c.width = 12; c.height = 12; c.getContext("2d").drawImage(groep[i].pop[0][0], 0, 0); });
    K.menu.querySelectorAll("[data-rol]").forEach((b) => { const c = b.querySelector("canvas"), im = b.dataset.rol === "boer" ? BOER : groep[eerst].pop[1][1]; c.width = im.width; c.height = im.height; c.style.cssText = `width:${im.width * 4}px;image-rendering:pixelated`; c.getContext("2d").drawImage(im, 0, 0); b.onclick = () => { G.wek(); film(b.dataset.rol); }; });
    K.menu.querySelector("[data-rol]").focus({ preventScroll: true }); vul("boer", "ren");
  }
  function eind(r, t, u) {
    const { punten, n } = M; M.af = 1; K.toon(`<h1>${t}</h1><p>${u}</p><p>Score: ${punten}<br>${r === "boer" ? `Raak: ${M.raak}` : `In de auto: ${M.gered}`}<br>Ronde: ${n}</p><p data-op>Score wordt bewaard...</p><div class="rij"><button class="a8-knop" data-d>OPNIEUW</button><button class="a8-knop o" data-terug>ANDERE ROL</button><button class="a8-knop o" data-weg>STOPPEN</button></div><div data-top></div>`, () => begin(r)); K.menu.querySelector("[data-terug]").onclick = titelscherm; G.boete();
    const o = K.menu.querySelector("[data-op]"); klaar({ punten, nacht: n }, LIJST[r]).then((x) => { o.textContent = x?.record ? "Nieuw record!" : x?.beste > punten ? `Je record is ${x.beste}.` : ""; }).catch(() => { o.textContent = "Bewaren lukte niet. Heb je verbinding?"; }).finally(() => vul(r));
  }
  K.start(); titelscherm();
  return { K, begin, get stand() { return M; }, schiet, duik, plek, stap: (dt) => (rol === "boer" ? stapBoer(dt) : stapRen(dt)), S };
}
