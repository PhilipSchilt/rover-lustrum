// De speelkast: stijl, geluid en bediening die alle 8-bitspellen delen.
export const CSS = `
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
.a8-menu ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}.a8-menu li{display:flex;gap:10px}.a8-menu li span{flex:1;overflow:hidden;text-overflow:ellipsis}.a8-menu li.ik{color:#ffd75e}.a8-uitleg{display:grid;grid-template-columns:36px 1fr;gap:10px 12px;align-items:center}.a8-keus{display:flex;flex-wrap:wrap;gap:8px}.a8 .a8-keus button{background:#1c2140;min-height:44px;padding:8px 11px;border:2px solid #39406e;font-size:11px}.a8 .a8-keus button[aria-pressed=true]{background:#ffd75e;color:#2b2230;border-color:#fff6dc}
.a8-rol{display:grid;grid-template-columns:1fr 1fr;gap:12px}.a8 .a8-rol button{background:#d8433b;box-shadow:0 5px 0 #8c1f22;padding:14px 8px;min-height:124px;display:grid;gap:10px;justify-items:center;align-content:center;font-size:12px}.a8 .a8-rol button+button{background:#2736a0;box-shadow:0 5px 0 #161f66}.a8-rol canvas{position:static!important}
.a8-uitleg canvas{position:static;justify-self:center}
@media(orientation:landscape) and (max-height:520px){.a8-hud{min-height:36px;padding:2px 12px}.a8-pad.aan{position:absolute;inset:auto 0 0;height:160px;background:none;border:0;pointer-events:none}.a8-pad>*{pointer-events:auto;opacity:.82}}
`;

/* ---------- geluid: alleen blokgolven ---------- */
export function geluid(wijs) {
  let ac = null, uit = false, klok = 0, stap = 0, spoor = null; try { uit = localStorage.getItem("rover.arcade-stil") === "1"; } catch { /* geblokkeerd */ }
  const toon = (f, t0, d, v = 0.05, soort = "square", f2) => { if (!ac || uit) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = soort; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); };
  const [BAS, LIED, TEL] = wijs ?? [[0, 0, 7, 0, 3, 3, 10, 3, 5, 5, 12, 5, 7, 7, 14, 10], [24, 0, 27, 0, 31, 29, 27, 0, 26, 0, 27, 24, 0, 0, 22, 0, 24, 0, 27, 0, 31, 34, 36, 0, 34, 31, 29, 27, 26, 0, 22, 0], 150];
  const N = (n) => 110 * 2 ** (n / 12);
  const ruis = (d, v = 0.2, hoog = 900) => { if (!ac || uit) return; const n = (ac.sampleRate * d) | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); let w = 0; for (let i = 0; i < n; i++) { if (i % Math.max(1, (ac.sampleRate / hoog / 6) | 0) === 0) w = Math.random() * 2 - 1; a[i] = w * (1 - i / n) ** 2; } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(ac.destination); s.start(); };
  return {
    toon, ruis,
    wek() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch { /* geen geluid */ } },
    stil: () => uit, wissel() { uit = !uit; try { localStorage.setItem("rover.arcade-stil", uit ? "1" : "0"); } catch { /* geblokkeerd */ } },
    muziek(aan, snel) { const ms = snel ? TEL * 0.7 : TEL; if (spoor && (!aan || ms !== klok)) { clearInterval(spoor); spoor = null; } klok = ms; if (aan && !spoor) spoor = setInterval(() => { const b = BAS[(stap >> 1) % BAS.length], l = LIED[stap % LIED.length]; if (stap % 2 === 0) toon(N(b), 0, 0.13, 0.035, "triangle"); if (l) toon(N(l + 12), 0, 0.1, 0.012); stap++; }, ms); },
    prr() { for (let i = 0; i < 7; i++) toon(95 - i * 7 + (i % 2) * 22, i * 0.05, 0.05, 0.06, "sawtooth"); }, plop() { toon(320, 0, 0.09, 0.06, "square", 90); toon(660, 0.1, 0.07); toon(990, 0.17, 0.12); },
    zie() { toon(880, 0, 0.08, 0.06); toon(1320, 0.09, 0.14, 0.06); }, boete() { [440, 370, 311, 220].forEach((f, i) => toon(f, i * 0.14, 0.14, 0.06)); }, pak() { toon(660, 0, 0.06); toon(880, 0.06, 0.06); toon(1175, 0.12, 0.1); },
    thuis() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => toon(f, i * 0.12, 0.13, 0.05)); }, dicht() { clearInterval(spoor); spoor = null; ac?.close(); ac = null; },
  };
}


export const schoon = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`);

// kast({ titel, hud, knop, wijs, breed, hoog, stap, teken, actie, prik, sluit }): scherm, lus, menu's, toetsen en aanraken.
// stap(dt) rekent, teken(g, vw, vh) tekent, actie() is de knop of spatiebalk, prik(x, y, soort) is een muis of vinger op het beeld.
export function kast(o) {
  const G = geluid(o.wijs), el = document.createElement("div"); el.className = "a8 stil"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", o.titel);
  el.innerHTML = `<style>${CSS}</style><div class="a8-hud">${o.hud}<button data-s aria-label="Geluid aan of uit">♪</button><button data-x aria-label="Spel sluiten">X</button></div>
    <div class="a8-beeld"><canvas></canvas><div class="a8-roep" role="status"></div><div class="a8-menu" hidden></div></div><div class="a8-pad"><div class="a8-kruis"><i></i></div><button class="a8-poep">${o.knop}</button></div>`;
  if (!document.getElementById("a8-font")) { const l = document.createElement("link"); l.id = "a8-font"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap"; document.head.append(l); }
  const $ = (q) => el.querySelector(q), beeld = $(".a8-beeld"), cv = $(".a8-beeld canvas"), g = cv.getContext("2d"), menu = $(".a8-menu"), roep = $(".a8-roep"), knop = $(".a8-poep"), stick = $(".a8-kruis"), pad = $(".a8-pad"), bol = stick.querySelector("i");
  const focus = document.activeElement, scrol = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"; document.body.append(el);
  const raak = matchMedia("(any-pointer:coarse)").matches, toets = {}, duim = { x: 0, y: 0 }; let vw = 184, vh = 200, schaal = 1, bezig = false, weg = false, raf = 0, vorige = 0, roepT = 0;
  const maat = () => { const b = beeld.getBoundingClientRect(), d = window.devicePixelRatio || 1, wijd = b.width > b.height * 1.15, s = Math.max(1, Math.floor(wijd ? Math.min((b.height * d) / 208, (b.width * d) / 256) : (b.width * d) / 184)); vw = Math.ceil((b.width * d) / s); vh = Math.ceil((b.height * d) / s); schaal = s / d; cv.width = vw; cv.height = vh; cv.style.width = vw * schaal + "px"; cv.style.height = vh * schaal + "px"; g.imageSmoothingEnabled = false; K.vw = vw; K.vh = vh; o.teken(g, vw, vh); };
  const los = () => { duim.x = duim.y = 0; bol.style.transform = ""; }, leeg = () => { for (const k in toets) toets[k] = false; los(); };
  const K = {
    el, $, G, g, toets, duim, raak, vw, vh, menu, get bezig() { return bezig; },
    richting() { let x = (toets.r ? 1 : 0) - (toets.l ? 1 : 0) + duim.x, y = (toets.o ? 1 : 0) - (toets.b ? 1 : 0) + duim.y; const l = Math.hypot(x, y); return l < 0.25 ? [0, 0] : l > 1 ? [x / l, y / l] : [x, y]; },
    zeg(t, d = 1.4) { roep.textContent = t; roepT = d; }, pad(aan) { pad.classList.toggle("aan", aan && raak); },
    toon(html, doe) { bezig = false; G.muziek(false); roep.textContent = ""; roepT = 0; menu.innerHTML = `<div>${html}</div>`; menu.hidden = false; el.classList.add("stil"); menu.scrollTop = 0; const b = menu.querySelector("[data-d]"); if (b) { b.onclick = () => { G.wek(); doe(); }; b.focus({ preventScroll: true }); } menu.querySelectorAll("[data-weg]").forEach((x) => (x.onclick = () => K.stop())); },
    speel() { menu.hidden = true; el.classList.remove("stil"); bezig = true; vorige = 0; leeg(); G.wek(); G.muziek(true); document.activeElement?.blur?.(); },
    pauze() { if (bezig) K.toon(`<h1>Pauze</h1><div class="rij"><button class="a8-knop" data-d>VERDER</button><button class="a8-knop o" data-weg>STOPPEN</button></div>`, K.speel); },
    stop(viaTerug) { if (weg) return; weg = true; bezig = false; cancelAnimationFrame(raf); kijk.disconnect(); G.dicht(); removeEventListener("keydown", neer, true); removeEventListener("keyup", op, true); removeEventListener("blur", leeg); removeEventListener("popstate", terug); document.removeEventListener("visibilitychange", zicht); el.remove(); document.documentElement.style.overflow = scrol; if (viaTerug !== true) history.back(); focus?.focus?.({ preventScroll: true }); Promise.resolve(o.bijStop?.()).catch(() => {}).finally(() => o.sluit?.()); },
  };
  function lus(t) { raf = requestAnimationFrame(lus); if (!bezig) return; let dt = vorige ? Math.min(0.1, (t - vorige) / 1000) : 0; vorige = t; if (roepT > 0 && (roepT -= dt) <= 0) roep.textContent = ""; while (dt > 0 && bezig) { o.stap(Math.min(dt, 0.025)); dt -= 0.025; } if (!weg) o.teken(g, vw, vh); }
  const TOETS = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "b", ArrowDown: "o", KeyA: "l", KeyD: "r", KeyW: "b", KeyS: "o" };
  const neer = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; e.stopPropagation();
    if (e.code === "Escape") { e.preventDefault(); return bezig ? K.pauze() : K.stop(); }
    if (e.key === "Tab") { const f = [...el.querySelectorAll("button")].filter((b) => b.offsetParent), i = f.indexOf(document.activeElement); e.preventDefault(); return f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    if (!bezig) return; G.wek(); if (TOETS[e.code]) { toets[TOETS[e.code]] = true; e.preventDefault(); } if ((e.code === "Space" || e.code === "Enter") && !document.activeElement?.closest?.(".a8-hud")) { e.preventDefault(); if (!e.repeat) o.actie(); }
  }, op = (e) => { if (TOETS[e.code]) toets[TOETS[e.code]] = false; }, zicht = () => { if (document.hidden) K.pauze(); }, terug = () => K.stop(true);
  const beweeg = (e) => { const r = stick.getBoundingClientRect(); let x = (e.clientX - r.left - 66) / 44, y = (e.clientY - r.top - 66) / 44; const l = Math.hypot(x, y); if (l < 0.3) x = y = 0; else { x /= l; y /= l; if (Math.abs(x) < 0.3) x = 0; if (Math.abs(y) < 0.3) y = 0; } duim.x = x; duim.y = y; bol.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
  let vinger = null; pad.addEventListener("pointerdown", (e) => { G.wek(); if (e.target === knop || e.clientX > innerWidth * 0.62 || vinger !== null) return; vinger = e.pointerId; try { stick.setPointerCapture(vinger); } catch { /* vinger al weg */ } beweeg(e); e.preventDefault(); });
  stick.addEventListener("pointermove", (e) => e.pointerId === vinger && beweeg(e)); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) stick.addEventListener(k, (e) => { if (e.pointerId === vinger) { vinger = null; los(); } });
  knop.addEventListener("pointerdown", (e) => { G.wek(); if (bezig) o.actie(); knop.classList.add("in"); e.preventDefault(); }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) knop.addEventListener(k, () => knop.classList.remove("in"));
  const prik = (soort) => (e) => { if (!bezig || !o.prik) return; const r = cv.getBoundingClientRect(); if (soort === "neer") { G.wek(); e.preventDefault(); } o.prik((e.clientX - r.left) / schaal, (e.clientY - r.top) / schaal, soort); }; cv.addEventListener("pointerdown", prik("neer")); cv.addEventListener("pointermove", prik("beweeg"));
  const s = $("[data-s]"), toonGeluid = () => { s.style.opacity = G.stil() ? 0.35 : 1; s.setAttribute("aria-pressed", String(!G.stil())); }; s.onclick = () => { G.wek(); G.wissel(); toonGeluid(); s.blur(); }; toonGeluid(); $("[data-x]").onclick = () => (bezig ? K.pauze() : K.stop());
  addEventListener("keydown", neer, true); addEventListener("keyup", op, true); addEventListener("blur", leeg); addEventListener("popstate", terug); document.addEventListener("visibilitychange", zicht); el.addEventListener("contextmenu", (e) => e.preventDefault());
  const kijk = new ResizeObserver(maat); K.start = () => { maat(); kijk.observe(beeld); history.pushState({ arcade: 1 }, ""); raf = requestAnimationFrame(lus); }; // de terugknop van de telefoon sluit alleen het spel
  return K;
}
