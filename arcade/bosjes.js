// 8-bitspel: van de sociëteit naar de flat, onderweg zo veel mogelijk bosjes, zonder handhaving.
// start({ naam, titel, lijst, klaar, sluit }): naam en ranglijst komen van de app, hier staat geen clubgenoot in.
import { T, W, H, START, DEUR, plattegrond, dicht, achtergrond, gloed, tekeningen } from "./wereld.js";

const NACHT = 130, POEP = 1.25, MIN = 3, ZICHT = 5.2, HOEK = 0.62, RAND = 0.3;
const CSS = `
.a8{position:fixed;inset:0;z-index:99;background:#0b0d1a;color:#fff6dc;font:400 11px/1.6 "Press Start 2P",monospace;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
.a8 *{box-sizing:border-box}.a8 [hidden]{display:none!important}.a8.stil .a8-pad{display:none}.a8 button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.a8 button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.a8-hud{display:flex;gap:14px;align-items:center;padding:8px 10px;min-height:44px;white-space:nowrap}.a8-hud .g{flex:1}.a8-hud b{font-weight:400;color:#ffd75e}.a8-hud .r{color:#ff5b57;font:16px/1 sans-serif;letter-spacing:1px}.a8-hud button{min-width:40px;min-height:40px;padding:0 4px}
.a8-beeld{flex:1;position:relative;overflow:hidden;min-height:0}.a8 canvas{position:absolute;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated}
.a8-roep{position:absolute;left:0;right:0;top:14%;text-align:center;font-size:15px;text-shadow:2px 2px 0 #000;pointer-events:none;padding:0 12px}
.a8-pad{display:none;height:clamp(150px,25dvh,210px);background:#0b4a2b;border-top:4px solid #f3c95b;position:relative;touch-action:none}
.a8-pad.aan{display:block}.a8-kruis{position:absolute;left:max(18px,env(safe-area-inset-left));top:50%;width:132px;height:132px;margin-top:-66px}
.a8-kruis::before,.a8-kruis::after{content:"";position:absolute;background:#06291a;border-radius:6px}.a8-kruis::before{left:44px;top:0;width:44px;height:132px}.a8-kruis::after{top:44px;left:0;height:44px;width:132px}
.a8-kruis i{position:absolute;z-index:1;left:44px;top:44px;width:44px;height:44px;border-radius:50%;background:#f3c95b;box-shadow:inset 0 -4px 0 #b98f2c}
.a8 .a8-poep{position:absolute;right:max(22px,env(safe-area-inset-right));top:50%;margin-top:-52px;width:104px;height:104px;border-radius:50%;background:#d8433b;box-shadow:0 7px 0 #8c1f22;font-size:13px;text-shadow:1px 1px 0 #7a1a1c}.a8 .a8-poep.in{transform:translateY(6px);box-shadow:0 1px 0 #8c1f22}.a8 .a8-poep.kan{background:#ffd75e;color:#4a2f12;box-shadow:0 7px 0 #a67c1c;text-shadow:none}
.a8-menu{position:absolute;inset:0;background:#0b0d1ad9;overflow:auto;touch-action:pan-y;display:grid;padding:16px}.a8-menu>div{margin:auto;max-width:460px;width:100%;display:grid;gap:16px}.a8-menu h1{font:inherit;font-size:clamp(19px,6vw,30px);line-height:1.4;color:#ffd75e;margin:0;text-shadow:3px 3px 0 #8c1f22;letter-spacing:0}.a8-menu p{margin:0;font-size:11px;line-height:1.8;max-width:none}
.a8-menu .rij{display:flex;gap:12px;flex-wrap:wrap}.a8 .a8-knop{background:#d8433b;min-height:52px;padding:10px 18px;box-shadow:0 5px 0 #8c1f22;font-size:13px}.a8 .a8-knop:active{transform:translateY(4px);box-shadow:0 1px 0 #8c1f22}.a8 .a8-knop.o{background:#2736a0;box-shadow:0 5px 0 #161f66}
.a8-menu ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}.a8-menu li{display:flex;gap:10px}.a8-menu li span{flex:1;overflow:hidden;text-overflow:ellipsis}.a8-menu li.ik{color:#ffd75e}.a8-uitleg{display:grid;grid-template-columns:36px 1fr;gap:10px 12px;align-items:center}.a8-uitleg canvas{position:static;justify-self:center}
@media(orientation:landscape) and (max-height:520px){.a8-hud{min-height:36px;padding:2px 12px}.a8-pad.aan{position:absolute;inset:auto 0 0;height:160px;background:none;border:0;pointer-events:none}.a8-pad>*{pointer-events:auto;opacity:.82}}
`;

/* ---------- geluid: alleen blokgolven ---------- */
function geluid() {
  let ac = null, uit = false, klok = 0, stap = 0, spoor = null; try { uit = localStorage.getItem("rover.arcade-stil") === "1"; } catch { /* geblokkeerd */ }
  const toon = (f, t0, d, v = 0.05, soort = "square", f2) => { if (!ac || uit) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = soort; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); };
  const N = (n) => 110 * 2 ** (n / 12), BAS = [0, 0, 7, 0, 3, 3, 10, 3, 5, 5, 12, 5, 7, 7, 14, 10], LIED = [24, 0, 27, 0, 31, 29, 27, 0, 26, 0, 27, 24, 0, 0, 22, 0, 24, 0, 27, 0, 31, 34, 36, 0, 34, 31, 29, 27, 26, 0, 22, 0];
  return {
    wek() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch { /* geen geluid */ } },
    stil: () => uit, wissel() { uit = !uit; try { localStorage.setItem("rover.arcade-stil", uit ? "1" : "0"); } catch { /* geblokkeerd */ } },
    muziek(aan, snel) { const ms = snel ? 105 : 150; if (spoor && (!aan || ms !== klok)) { clearInterval(spoor); spoor = null; } klok = ms; if (aan && !spoor) spoor = setInterval(() => { const b = BAS[(stap >> 1) % 16], l = LIED[stap % 32]; if (stap % 2 === 0) toon(N(b), 0, 0.13, 0.035, "triangle"); if (l) toon(N(l + 12), 0, 0.1, 0.012); stap++; }, ms); },
    prr() { for (let i = 0; i < 7; i++) toon(95 - i * 7 + (i % 2) * 22, i * 0.05, 0.05, 0.06, "sawtooth"); }, plop() { toon(320, 0, 0.09, 0.06, "square", 90); toon(660, 0.1, 0.07); toon(990, 0.17, 0.12); },
    zie() { toon(880, 0, 0.08, 0.06); toon(1320, 0.09, 0.14, 0.06); }, boete() { [440, 370, 311, 220].forEach((f, i) => toon(f, i * 0.14, 0.14, 0.06)); }, pak() { toon(660, 0, 0.06); toon(880, 0.06, 0.06); toon(1175, 0.12, 0.1); },
    thuis() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => toon(f, i * 0.12, 0.13, 0.05)); }, dicht() { clearInterval(spoor); spoor = null; ac?.close(); ac = null; },
  };
}

/* ---------- zoeken en kijken ---------- */
const BUUR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function afstanden(m, x, y) { const d = new Int16Array(W * H).fill(-1), q = [(y | 0) * W + (x | 0)]; d[q[0]] = 0; for (let i = 0; i < q.length; i++) { const p = q[i], a = p % W, b = (p / W) | 0; for (const [u, v] of BUUR) { const n = (b + v) * W + a + u; if (d[n] < 0 && !dicht(m, a + u, b + v)) { d[n] = d[p] + 1; q.push(n); } } } return d; }
function pad(m, a, b) { const d = afstanden(m, b.x, b.y); let x = a.x | 0, y = a.y | 0; const r = []; if (d[y * W + x] < 0) return r; while (d[y * W + x] > 0) { const n = BUUR.find(([u, v]) => d[(y + v) * W + x + u] === d[y * W + x] - 1); x += n[0]; y += n[1]; r.push({ x: x + 0.5, y: y + 0.5 }); } return r; }
const muur = (m, x, y) => { const k = m[y | 0]?.[x | 0]; return !k || k === "x"; }; // over water kun je kijken
function straal(m, x, y, h, max) { const c = Math.cos(h) * 0.12, s = Math.sin(h) * 0.12; let r = 0; while (r < max) { if (muur(m, x + c, y + s)) break; x += c; y += s; r += 0.12; } return r; }
const ver = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), schoon = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`);

export function start({ naam = "Je clubgenoot", titel = "Haal de flat", lijst = async () => [], klaar = async () => {}, sluit = () => {} } = {}) {
  const P = plattegrond(), m = P.m, grond = achtergrond(P), K = tekeningen(), ramen = gloed(grond), G = geluid();
  const el = document.createElement("div"); el.className = "a8"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", titel);
  el.innerHTML = `<style>${CSS}</style><div class="a8-hud"><span>€<b data-p>0</b></span><span class="r" data-l></span><span class="g"></span><span data-n></span><b data-t></b><button data-s aria-label="Geluid aan of uit">♪</button><button data-x aria-label="Spel sluiten">X</button></div>
    <div class="a8-beeld"><canvas></canvas><div class="a8-roep" role="status"></div><div class="a8-menu" hidden></div></div>
    <div class="a8-pad"><div class="a8-kruis"><i></i></div><button class="a8-poep">POEP</button></div>`;
  if (!document.getElementById("a8-font")) { const l = document.createElement("link"); l.id = "a8-font"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap"; document.head.append(l); }
  const $ = (q) => el.querySelector(q), cv = $(".a8-beeld canvas"), g = cv.getContext("2d"), licht = document.createElement("canvas"), L = licht.getContext("2d"), beeld = $(".a8-beeld"), menu = $(".a8-menu"), roep = $(".a8-roep"), knop = $(".a8-poep"), stick = $(".a8-kruis");
  const vorigeFocus = document.activeElement, scrol = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"; document.body.append(el);
  $(".a8-hud span").firstChild.textContent = ""; // alleen het getal
  if (matchMedia("(any-pointer:coarse)").matches) $(".a8-pad").classList.add("aan");

  let vw = 192, vh = 200, S = null, bezig = false, weg = false, raf = 0, vorige = 0;
  const toets = {}, duim = { x: 0, y: 0 }; let druk = false;
  const maat = () => { const b = beeld.getBoundingClientRect(), d = window.devicePixelRatio || 1, breed = b.width > b.height * 1.15, s = Math.max(1, Math.floor(breed ? Math.min((b.height * d) / 208, (b.width * d) / 256) : (b.width * d) / 184)); vw = Math.ceil((b.width * d) / s); vh = Math.ceil((b.height * d) / s); for (const c of [cv, licht]) { c.width = vw; c.height = vh; } cv.style.width = (vw * s) / d + "px"; cv.style.height = (vh * s) / d + "px"; g.imageSmoothingEnabled = false; if (S) teken(); };

  /* ---------- een nacht klaarzetten ---------- */
  const bereik = afstanden(m, START.x, START.y), vrij = (x, y) => bereik[y * W + x] > 0;
  function nacht(n, over = {}) {
    const bos = [], plek = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (m[y][x] === "g" && vrij(x, y) && bereik[y * W + x] > 5) plek.push([x, y]);
    for (let i = plek.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [plek[i], plek[j]] = [plek[j], plek[i]]; }
    for (const [x, y] of plek) { if (bos.length >= 34) break; if (bos.every((b) => Math.hypot(b.x - x, b.y - y) > 3.6)) bos.push({ x: x + 0.5, y: y + 0.5, vies: false }); }
    const straat = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if ("cazb".includes(m[y][x]) && vrij(x, y)) straat.push({ x: x + 0.5, y: y + 0.5 });
    const ding = []; for (const soort of ["koffie", "kapsalon", "koffie", "kapsalon"]) { const l = straat.filter((p) => ver(p, START) > 9 && ding.every((d) => ver(d, p) > 10)); ding.push({ ...l[(Math.random() * l.length) | 0], soort }); }
    const agent = []; for (let i = 0; i < Math.min(5 + n, 12); i++) { const l = straat.filter((p) => ver(p, START) > 11 && agent.every((a) => ver(a, p) > 7)), p = l[(Math.random() * l.length) | 0] ?? straat[(Math.random() * straat.length) | 0]; agent.push({ x: p.x, y: p.y, h: 1.57, kijk: 1.57, st: "ronde", pad: [], wacht: Math.random(), loop: 0, blind: 0, straal: [] }); }
    S = { punten: 0, levens: 3, totaal: 0, ...over, n, bos, straat, ding, agent, tijd: NACHT, held: { x: START.x, y: START.y, d: 0, loop: 0, veilig: 2 }, poep: 0, inBos: null, reeks: 0, snel: 0, dubbel: 0, uit: 0, zweef: [], roepT: 0, tik: 0 };
    zeg(`Nacht ${n}`, 1.6);
  }
  const zeg = (t, d = 1.4) => { roep.textContent = t; S.roepT = d; };
  const zweef = (x, y, t, k = "#ffd75e") => S.zweef.push({ x, y, t, k, a: 1 });

  /* ---------- spelregels ---------- */
  const loop = (o, dx, dy) => { const vrij = (x, y) => ![[-RAND, -0.15], [RAND, -0.15], [-RAND, RAND], [RAND, RAND]].some(([a, b]) => dicht(m, x + a, y + b)); let bewoog = false; if (dx && vrij(o.x + dx, o.y)) { o.x += dx; bewoog = true; } if (dy && vrij(o.x, o.y + dy)) { o.y += dy; bewoog = true; }
    // schuif om een hoekje heen als je er net tegenaan loopt
    if (!bewoog && dx && !dy) for (const s of [-1, 1]) if (vrij(o.x + dx, o.y + s * 0.4)) { o.y += (s * Math.abs(dx)) / 1.5; break; } if (!bewoog && dy && !dx) for (const s of [-1, 1]) if (vrij(o.x + s * 0.4, o.y + dy)) { o.x += (s * Math.abs(dy)) / 1.5; break; } };
  const verstopt = () => S.inBos && !S.inBos.vies && !S.poep;
  function stap(dt) {
    const p = S.held; S.tik += dt; if (S.roepT > 0 && (S.roepT -= dt) <= 0) roep.textContent = ""; S.zweef = S.zweef.filter((z) => (z.a -= dt * 0.7) > 0);
    if (S.uit > 0) { if ((S.uit -= dt) <= 0) naBoete(); return; }
    S.tijd -= dt; if (S.tijd <= 0) return einde("De zon is op", "Te laat. De hele straat staat voor het raam te kijken.");
    if (S.tijd < 25 && !S.haast) { S.haast = true; zeg("Het wordt licht!", 2); G.muziek(true, true); }
    p.veilig = Math.max(0, p.veilig - dt); S.snel = Math.max(0, S.snel - dt);
    let dx = (toets.r ? 1 : 0) - (toets.l ? 1 : 0) + duim.x, dy = (toets.o ? 1 : 0) - (toets.b ? 1 : 0) + duim.y; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    if (l > 0.25) { const v = S.snel ? 5.9 : 4.3; loop(p, dx * v * dt, dy * v * dt); p.loop += dt * v * 2.2; p.d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 0 : 2; S.poep = 0; } else p.loop = 0;
    S.inBos = S.bos.find((b) => ver(b, p) < 0.72) ?? null;
    if (druk && S.inBos && !S.inBos.vies && !S.poep && l <= 0.25) { S.poep = 0.001; p.x = S.inBos.x; p.y = S.inBos.y; p.d = 0; G.prr(); } druk = false;
    if (S.poep) { const was = S.poep; S.poep += dt / POEP; if (was < 0.5 && S.poep >= 0.5) G.prr(); if (S.poep >= 1) raak(S.inBos); }
    for (const d of S.ding) if (!d.op && ver(d, p) < 0.8) { d.op = true; G.pak(); if (d.soort === "koffie") { S.snel = 8; zweef(p.x, p.y - 1, "SNEL"); } else { S.dubbel += 3; zweef(p.x, p.y - 1, "3x DUBBEL"); } }
    for (const a of S.agent) { ga(a, dt); if (S.uit > 0) return; }
    if (Math.abs(p.x - DEUR.x) < 1.2 && p.y < DEUR.y + 0.2) { if (S.reeks >= MIN) return thuis(); if (S.roepT <= 0) zeg(`Je moet nog. Eerst ${MIN - S.reeks} ${MIN - S.reeks === 1 ? "bosje" : "bosjes"}`, 1.8); }
  }
  function raak(b) {
    b.vies = true; b.t = S.tik; S.poep = 0; S.reeks++; S.totaal++; let w = 100 + (S.reeks - 1) * 10; if (S.dubbel) { w *= 2; S.dubbel--; } S.punten += w; zweef(b.x, b.y - 1.1, "+" + w); G.plop();
    if (S.bos.every((q) => q.vies)) { S.punten += 1500; zeg("Alle bosjes gehad! +1500", 2.5); }
    // de lucht trekt de dichtstbijzijnde handhaver aan
    const a = S.agent.filter((q) => q.st === "ronde" && ver(q, b) < 13).sort((u, v) => ver(u, b) - ver(v, b))[0]; if (a) { a.st = "ruikt"; a.pad = pad(m, a, b); a.wacht = 0.6; a.teken = "?"; a.tt = 1.4; }
  }
  function ziet(a) {
    const p = S.held; if (p.veilig || a.blind > 0) return false; const d = ver(a, p); if (d > ZICHT + (a.st === "jaagt" ? 2.5 : 0)) return false;
    if (verstopt() && !(a.st === "jaagt" && d < 2.2)) return false; // wie je het bosje in ziet duiken, trapt er niet in
    const h = Math.atan2(p.y - a.y, p.x - a.x); let v = Math.abs(h - a.kijk) % 6.283; if (v > 3.1416) v = 6.283 - v; if (v > HOEK && d > 1.1) return false; return straal(m, a.x, a.y, h, d) >= d - 0.35;
  }
  function ga(a, dt) {
    const p = S.held, vaart = { ronde: 1.9, ruikt: 2.6, zoekt: 2.3, jaagt: Math.min(3.75 + S.n * 0.12, 4.5) }[a.st]; a.blind = Math.max(0, a.blind - dt); if (a.tt > 0) a.tt -= dt;
    if (ziet(a)) { if (a.st !== "jaagt") { G.zie(); a.teken = "!"; a.tt = 0.9; a.wacht = 0.35; } a.st = "jaagt"; a.weet = { x: p.x, y: p.y }; a.nog = 1.6; a.her = Math.min(a.her ?? 0, 0.25); }
    if (a.st === "jaagt") { a.nog -= dt; if (a.nog > 0.9 && !verstopt()) a.weet = { x: p.x, y: p.y }; a.her = (a.her ?? 0) - dt; if (a.her <= 0) { a.her = 0.25; a.pad = pad(m, a, a.weet); } if (a.nog <= 0 && !a.pad.length) { a.st = "zoekt"; a.wacht = 1.8; a.teken = "?"; a.tt = 1.2; a.draai = 0; } }
    if (!p.veilig && !a.blind && ver(a, p) < 0.75 && !(verstopt() && a.st !== "jaagt")) return pak(a);
    if (a.wacht > 0) { a.wacht -= dt; a.loop = 0; if (a.st !== "jaagt") a.h += Math.sin(S.tik * 2.2) * dt * 1.6; }
    else if (a.pad.length) { const q = a.pad[0], d = ver(a, q), s = vaart * dt; if (d <= s) { a.x = q.x; a.y = q.y; a.pad.shift(); } else { a.x += ((q.x - a.x) / d) * s; a.y += ((q.y - a.y) / d) * s; a.h = Math.atan2(q.y - a.y, q.x - a.x); } a.loop += dt * vaart * 2.2; if (!a.pad.length && a.st === "ruikt") { a.st = "zoekt"; a.wacht = 1.6; a.teken = "Bah"; a.tt = 1.4; } }
    else if (a.st === "zoekt" || a.st === "ruikt") a.st = "ronde";
    else if (a.st === "ronde") { // meestal ergens in de buurt van de held, anders zomaar een rondje
      const dichtbij = Math.random() < 0.35 + S.n * 0.05, l = S.straat.filter((q) => { const d = ver(q, a); return d > 5 && d < 20 && (!dichtbij || ver(q, p) < 11); }), q = l[(Math.random() * l.length) | 0]; if (q) a.pad = pad(m, a, q); a.wacht = Math.random() * 1.1; }
    let v = a.h - a.kijk; while (v > 3.1416) v -= 6.283; while (v < -3.1416) v += 6.283; a.kijk += v * Math.min(1, dt * (a.st === "jaagt" ? 12 : 6));
  }
  function pak(a) { S.levens--; S.uit = 1.9; S.poep = 0; S.boete = { x: a.x, y: a.y }; G.boete(); zeg("BOETE! 150 euro", 1.9); navigator.vibrate?.(200); }
  function naBoete() { S.boete = null; if (S.levens <= 0) return einde("Mee naar het bureau", "Drie boetes op één avond. Dit wordt een lang gesprek."); S.held.veilig = 3; for (const a of S.agent) { a.blind = 3; a.st = "ronde"; a.pad = []; a.wacht = 0; if (ver(a, S.held) < 9) { const l = S.straat.filter((q) => ver(q, S.held) > 12); a.pad = pad(m, a, l[(Math.random() * l.length) | 0]); } } }

  /* ---------- schermen ---------- */
  const top = async () => { let l = []; try { l = (await lijst()) ?? []; } catch { return ""; } return l.length ? `<p>Ranglijst</p><ol>${l.slice(0, 5).map((r, i) => `<li class="${r.ik ? "ik" : ""}">${i + 1}. <span>${schoon(r.naam)}</span>${+r.punten}</li>`).join("")}</ol>` : ""; };
  const toon = (html, doe) => { bezig = false; G.muziek(false); roep.textContent = ""; menu.innerHTML = `<div>${html}</div>`; menu.hidden = false; el.classList.add("stil"); menu.scrollTop = 0; const b = menu.querySelector("[data-d]"); if (b) { b.onclick = () => { G.wek(); doe(); }; b.focus({ preventScroll: true }); } menu.querySelectorAll("[data-weg]").forEach((x) => (x.onclick = () => stop())); };
  const vul = async () => { const s = menu.querySelector("[data-top]"); if (s) { const t = await top(); if (s.isConnected) s.innerHTML = t; } };
  const speel = () => { menu.hidden = true; el.classList.remove("stil"); bezig = true; druk = false; for (const k in toets) toets[k] = false; vorige = 0; G.muziek(true, S.haast); document.activeElement?.blur?.(); };
  const bewaar = () => klaar({ punten: S.punten, bosjes: S.totaal, nacht: S.n });
  function titelscherm() {
    nacht(1); hud(); teken();
    toon(`<h1>${schoon(titel)}</h1><p>Haal ${schoon(naam)} voor zonsopgang van Virgiel naar de JVB. Poep onderweg in zo veel mogelijk bosjes.</p>
      <div class="a8-uitleg"><canvas data-i="bos"></canvas><p>Stilstaan in een schoon bosje maakt je onzichtbaar. Tijdens het poepen zien ze je wel.</p><canvas data-i="agent"></canvas><p>Blijf uit het licht van handhaving. Bij drie boetes is het klaar.</p><canvas data-i="huis"></canvas><p>Na ${MIN} bosjes mag je naar binnen. Het huisje wijst de weg.</p></div>
      <p>${$(".a8-pad").classList.contains("aan") ? "Lopen met het kruis, poepen met de knop." : "Lopen met de pijltjes, poepen met de spatiebalk."}</p><div class="rij"><button class="a8-knop" data-d>START</button></div><div data-top></div>`, () => speel());
    menu.querySelectorAll("canvas").forEach((c) => { const i = c.dataset.i, b = i === "agent" ? K.agent[0][0] : K[i], s = i === "bos" ? 1.5 : 2; c.width = b.width; c.height = b.height; c.style.width = b.width * s + "px"; c.getContext("2d").drawImage(b, 0, 0); }); vul();
  }
  function thuis() {
    const rest = Math.floor(S.tijd) * 3, erbij = 250 + rest; S.punten += erbij; G.thuis(); hud(); const o = { punten: S.punten, levens: S.levens, totaal: S.totaal }, n = S.n, r = S.reeks;
    toon(`<h1>Veilig thuis!</h1><p>${r} van de ${S.bos.length} bosjes in nacht ${n}. ${erbij} punten extra omdat het gelukt is.</p><p>Score: ${S.punten}</p><p data-op>Score wordt bewaard...</p><div class="rij"><button class="a8-knop" data-d>NACHT ${n + 1}</button><button class="a8-knop o" data-weg>STOPPEN</button></div><p>Morgen loopt er meer handhaving. Je punten en ${S.levens === 1 ? "je laatste leven" : `${S.levens} levens`} houd je.</p><div data-top></div>`, () => { nacht(n + 1, o); speel(); }); opslaan();
  }
  function einde(t, u) { hud(); toon(`<h1>${t}</h1><p>${u}</p><p>Score: ${S.punten}<br>Bosjes: ${S.totaal}</p><p data-op>Score wordt bewaard...</p><div class="rij"><button class="a8-knop" data-d>OPNIEUW</button><button class="a8-knop o" data-weg>STOPPEN</button></div><div data-top></div>`, () => { nacht(1); speel(); }); opslaan(); }
  async function opslaan() { const o = menu.querySelector("[data-op]"); try { const r = await bewaar(); if (o.isConnected) o.textContent = r?.record ? "Nieuw record!" : r?.beste > S.punten ? `Je record is ${r.beste}.` : ""; } catch { if (o.isConnected) o.textContent = "Bewaren lukte niet. Heb je verbinding?"; } vul(); }
  function pauze() { if (!bezig) return; toon(`<h1>Pauze</h1><div class="rij"><button class="a8-knop" data-d>VERDER</button><button class="a8-knop o" data-weg>STOPPEN</button></div>`, speel); }

  /* ---------- tekenen ---------- */
  const hudEl = { p: $("[data-p]"), l: $("[data-l]"), n: $("[data-n]"), t: $("[data-t]") }, zet = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  function hud() { const u = 180 + (1 - Math.max(0, S.tijd) / NACHT) * 180; zet(hudEl.p, String(S.punten)); zet(hudEl.l, "♥".repeat(Math.max(0, S.levens))); zet(hudEl.n, `${S.reeks}/${S.bos.length}`); zet(hudEl.t, `0${(u / 60) | 0}:${String((u % 60) | 0).padStart(2, "0")}`); knop.classList.toggle("kan", !!(S.inBos && !S.inBos.vies)); }
  function teken() {
    const p = S.held, cx = Math.round(Math.max(0, Math.min(W * T - vw, p.x * T - vw / 2))), cy = Math.round(Math.max(0, Math.min(H * T - vh, p.y * T - vh / 2))), X = (x) => Math.round(x * T - cx), Y = (y) => Math.round(y * T - cy);
    g.fillStyle = "#1f6034"; g.fillRect(0, 0, vw, vh); g.drawImage(grond, cx, cy, vw, vh, 0, 0, vw, vh);
    const z = [], zie = (x, y) => x > -40 && y > -40 && x < vw + 40 && y < vh + 56, zet = (d, f) => z.push([d, f]);
    for (const [x, y] of P.bomen) if (zie(X(x), Y(y))) zet(y + 0.95, () => g.drawImage(K.boom[(x + y) % 5 === 0 ? 1 : 0], X(x) - 8, Y(y) - 24));
    for (const [x, y] of P.lampen) if (zie(X(x), Y(y))) zet(y + 0.9, () => g.drawImage(K.lamp, X(x) + 3, Y(y) - 17));
    for (const d of S.ding) if (!d.op && zie(X(d.x), Y(d.y))) zet(d.y, () => g.drawImage(K[d.soort], X(d.x) - 5, Y(d.y) - 5 + Math.round(Math.sin(S.tik * 4))));
    for (const b of S.bos) if (zie(X(b.x), Y(b.y))) zet(b === S.inBos ? p.y + 0.31 : b.y + 0.3, () => { const s = b === S.inBos && S.poep ? Math.round(Math.sin(S.tik * 40)) : 0; g.drawImage(b.vies ? K.vies : K.bos, X(b.x) - 11 + s, Y(b.y) - 9); if (b.vies) { g.drawImage(K.drol, X(b.x) - 4, Y(b.y) + 2); g.fillStyle = "#c9d66a"; for (let i = 0; i < 3; i++) { const f = (S.tik * 0.8 + i / 3) % 1; g.fillRect(X(b.x) - 6 + i * 6 + Math.round(Math.sin(f * 9 + i)), Y(b.y) - 8 - Math.round(f * 9), 1, 3); } } });
    const poppetje = (o, set, d) => { const f = o.loop ? 1 + ((o.loop | 0) % 2) : 0; g.fillStyle = "#0006"; g.fillRect(X(o.x) - 4, Y(o.y) + 3, 8, 2); g.drawImage(set[d][f], X(o.x) - 6, Y(o.y) - 11); };
    for (const a of S.agent) if (zie(X(a.x), Y(a.y))) { const h = ((a.kijk % 6.283) + 6.283) % 6.283; zet(a.y + 0.3, () => poppetje(a, K.agent, h < 0.785 || h > 5.5 ? 1 : h < 2.356 ? 0 : h < 3.927 ? 3 : 2)); }
    zet(p.y + 0.3, () => { if (p.veilig && !S.uit && (S.tik * 10) % 2 < 1) return; poppetje(S.poep ? { ...p, y: p.y + 0.12, loop: 0 } : p, K.held, p.d); });
    z.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
    // nacht: een donkere laag met gaten van licht, in harde stappen
    const dag = Math.max(0, 1 - S.tijd / 30), mix = (a, b) => Math.round(a + (b - a) * dag); L.globalCompositeOperation = "source-over"; L.fillStyle = `rgb(${mix(92, 255)},${mix(98, 214)},${mix(172, 190)})`; L.fillRect(0, 0, vw, vh); L.globalCompositeOperation = "lighten";
    const rond = (x, y, r, k) => { L.fillStyle = k; for (let j = -r; j <= r; j += 2) { const b = Math.round(Math.sqrt(r * r - j * j) / 2) * 2; L.fillRect(x - b, y + j, b * 2, 2); } };
    for (const [x, y] of P.lampen) if (zie(X(x), Y(y))) { rond(X(x) + 8, Y(y) + 4, 40, "#a6a0a4"); rond(X(x) + 8, Y(y) + 2, 26, "#d8c89c"); rond(X(x) + 8, Y(y) - 11, 7, "#ffffff"); }
    rond(X(12.6), Y(8), 30, "#d8c89c"); rond(X(55), Y(12.2), 40, "#d8c89c"); rond(X(38), Y(20), 40, "#e8c0a0"); rond(X(p.x), Y(p.y) - 4, 20, "#b4b6d8");
    for (const b of S.bos) if (!b.vies && zie(X(b.x), Y(b.y))) rond(X(b.x), Y(b.y), 12, "#a8b0c0");
    L.drawImage(ramen, cx, cy, vw, vh, 0, 0, vw, vh);
    const kegels = S.agent.filter((a) => zie(X(a.x), Y(a.y)) || ver(a, p) < 14).map((a) => { const w = new Path2D(), R = ZICHT + (a.st === "jaagt" ? 1 : 0); w.moveTo(X(a.x), Y(a.y) - 3); for (let i = 0; i <= 14; i++) { const h = a.kijk - HOEK + (i / 14) * HOEK * 2, r = straal(m, a.x, a.y, h, R); w.lineTo(X(a.x + Math.cos(h) * r), Y(a.y + Math.sin(h) * r) - 3); } w.closePath(); return [w, a.st === "jaagt", a.blind]; });
    for (const [w, j, b] of kegels) { if (b) continue; L.fillStyle = j ? "#ffb0a0" : "#fff2b8"; L.fill(w); }
    g.globalCompositeOperation = "multiply"; g.drawImage(licht, 0, 0); g.globalCompositeOperation = "source-over"; for (const [w, j, b] of kegels) if (!b) { g.fillStyle = j ? "#ff4a3a55" : "#ffe06a3a"; g.fill(w); }
    // tekens en teksten boven het licht
    g.font = '8px "Press Start 2P",monospace'; g.textAlign = "center"; const tekst = (t, x, y, k) => { g.fillStyle = "#0b0d1a"; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillText(t, x + a, y + b); g.fillStyle = k; g.fillText(t, x, y); };
    for (const a of S.agent) if (a.tt > 0) tekst(a.teken, X(a.x), Y(a.y) - 14, a.teken === "!" ? "#ff5b57" : "#ffd75e");
    if (S.poep) { const x = X(p.x) - 11, y = Y(p.y) - 20; g.fillStyle = "#0b0d1a"; g.fillRect(x, y, 22, 5); g.fillStyle = "#ffd75e"; g.fillRect(x + 1, y + 1, Math.round(20 * Math.min(1, S.poep)), 3); }
    for (const q of S.zweef) tekst(q.t, Math.max(30, Math.min(vw - 30, X(q.x))), Y(q.y) - Math.round((1 - q.a) * 16), q.k);
    const hx = X(DEUR.x), hy = Y(DEUR.y) - 8; if (hx < 8 || hy < 8 || hx > vw - 8 || hy > vh - 8) { const mx = vw / 2, my = vh / 2, f = Math.min((vw / 2 - 14) / Math.abs(hx - mx || 1), (vh / 2 - 14) / Math.abs(hy - my || 1)), x = Math.round(mx + (hx - mx) * f), y = Math.round(my + (hy - my) * f); g.fillStyle = "#0b0d1acc"; g.fillRect(x - 8, y - 8, 16, 16); g.drawImage(K.huis, x - 4, y - 4); }
    if (S.uit > 0) { g.fillStyle = (S.tik * 6) % 2 < 1 ? "#2f5fff40" : "#ff3a3a30"; g.fillRect(0, 0, vw, vh); }
  }

  /* ---------- lus en bediening ---------- */
  function lus(t) { raf = requestAnimationFrame(lus); if (!bezig) return; let dt = vorige ? Math.min(0.1, (t - vorige) / 1000) : 0; vorige = t; while (dt > 0 && bezig) { stap(Math.min(dt, 0.025)); dt -= 0.025; } if (bezig) { hud(); teken(); } }
  const TOETS = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "b", ArrowDown: "o", KeyA: "l", KeyD: "r", KeyW: "b", KeyS: "o" };
  const neer = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; e.stopPropagation();
    if (e.code === "Escape") { e.preventDefault(); return bezig ? pauze() : stop(); }
    if (e.key === "Tab") { const f = [...el.querySelectorAll("button")].filter((b) => b.offsetParent), i = f.indexOf(document.activeElement); e.preventDefault(); return f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    if (!bezig) return; G.wek(); if (TOETS[e.code]) { toets[TOETS[e.code]] = true; e.preventDefault(); } if ((e.code === "Space" || e.code === "Enter") && !(document.activeElement?.closest?.(".a8-hud"))) { e.preventDefault(); if (!e.repeat) druk = true; }
  }, op = (e) => { if (TOETS[e.code]) toets[TOETS[e.code]] = false; };
  const bol = stick.querySelector("i"), beweeg = (e) => { const r = stick.getBoundingClientRect(); let x = (e.clientX - r.left - 66) / 44, y = (e.clientY - r.top - 66) / 44; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < 0.3) x = y = 0; else { const s = Math.hypot(x, y); x /= s; y /= s; if (Math.abs(x) < 0.3) x = 0; if (Math.abs(y) < 0.3) y = 0; } duim.x = x; duim.y = y; bol.style.transform = `translate(${x * 34}px,${y * 34}px)`; }, los = () => { duim.x = duim.y = 0; bol.style.transform = ""; };
  let vinger = null; $(".a8-pad").addEventListener("pointerdown", (e) => { G.wek(); if (e.target === knop || e.clientX > innerWidth * 0.62 || vinger !== null) return; vinger = e.pointerId; try { stick.setPointerCapture(vinger); } catch { /* vinger al weg */ } beweeg(e); e.preventDefault(); });
  stick.addEventListener("pointermove", (e) => e.pointerId === vinger && beweeg(e)); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) stick.addEventListener(k, (e) => { if (e.pointerId === vinger) { vinger = null; los(); } });
  knop.addEventListener("pointerdown", (e) => { G.wek(); druk = true; knop.classList.add("in"); e.preventDefault(); }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) knop.addEventListener(k, () => knop.classList.remove("in"));
  const geluidknop = $("[data-s]"), toonGeluid = () => { geluidknop.style.opacity = G.stil() ? 0.35 : 1; geluidknop.setAttribute("aria-pressed", String(!G.stil())); }; geluidknop.onclick = () => { G.wek(); G.wissel(); toonGeluid(); geluidknop.blur(); }; toonGeluid();
  $("[data-x]").onclick = () => (bezig ? pauze() : stop());
  const blur = () => { for (const k in toets) toets[k] = false; }, zicht = () => { if (document.hidden) pauze(); }, terug = () => stop(true), menuvast = (e) => e.preventDefault();
  addEventListener("keydown", neer, true); addEventListener("keyup", op, true); addEventListener("blur", blur); addEventListener("popstate", terug); document.addEventListener("visibilitychange", zicht); el.addEventListener("contextmenu", menuvast);
  const kijk = new ResizeObserver(maat); kijk.observe(beeld);
  history.pushState({ arcade: 1 }, ""); // de terugknop van de telefoon sluit het spel, niet de app
  function stop(viaTerug) { if (weg) return; weg = true; bezig = false; cancelAnimationFrame(raf); kijk.disconnect(); G.dicht(); removeEventListener("keydown", neer, true); removeEventListener("keyup", op, true); removeEventListener("blur", blur); removeEventListener("popstate", terug); document.removeEventListener("visibilitychange", zicht); el.remove(); document.documentElement.style.overflow = scrol; if (!viaTerug) history.back(); vorigeFocus?.focus?.({ preventScroll: true }); sluit(); }
  maat(); titelscherm(); raf = requestAnimationFrame(lus);
  return { stop, get stand() { return S; }, toets, poep: () => { druk = true; }, m, pad, stap, get bezig() { return bezig; } };
}
