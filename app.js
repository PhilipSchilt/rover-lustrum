import { mimeOf, exif, localStamp, sha256, previews, put } from "./photo.js"; import { vingerVan } from "./vinger.js";
import { kopieer, ontsleutel } from "./kluis.js"; import { gifje } from "./gif.js";
import { readDrop, readInput, readHandle, isPhoto, keyOf, Rij } from "./bestanden.js";
import { importScript, importManifest } from "./importeer.js";
import { regen, stop as droog, losse, wis } from "./stickers.js";

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`);
const raw = (s) => ({ raw: s });
const val = (v) => (v == null || v === false ? "" : Array.isArray(v) ? v.map(val).join("") : v.raw !== undefined && typeof v === "object" ? v.raw : esc(v));
const h = (s, ...v) => raw(s.reduce((a, x, i) => a + val(v[i - 1]) + x));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("rover." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("rover." + k, JSON.stringify(v)); } catch { /* vol of geblokkeerd */ } } };

let token = store.get("token", ""), S = null, view = "vandaag", D = {}, code = "";
let F = { album: "", person: "", uploader: "", year: "", book: "", sort: "taken", q: "" }, P = { total: 0, photos: [] }, picked = null, cur = -1;
// Weekend en Vakantie zijn hetzelfde scherm met elk een eigen gokronde en paklijst. Merch heeft ideeën en oude merch.
const sub = { weekend: store.get("sub-weekend", "locatie"), vakantie: store.get("sub-vakantie", "voorspel"), merch: "" };
if (sub.vakantie === "locatie") sub.vakantie = "voorspel";
const geheim = store.get("geheim", {}); // codes van eigen voorspellingen: alleen dit toestel weet welke van jou zijn
const Q = { items: [], running: 0, album: "" };
const wide = () => matchMedia("(min-width:1000px) and (pointer:fine)").matches; // computer: uploadpagina en sorteerpaneel

let tt; const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 3800); };
const mapnaam = (n) => n.replace(/^Clubvakanties (?=20\d\d$)/, "Clubvakantie ").replace(/^Clubweekenden (?=20\d\d$)/, "Clubweekend ");
const magplaats = (id) => { const a = S.albums.find((x) => x.id === id); return !!a && /^(Clubvakanties|Clubweekenden) 20\d\d$|^Wintersport \d+$/.test(a.map) && (a.map.startsWith("Clubweek") || red()); };
// Vragen die tegelijk komen gaan samen in één keer op en neer. Als gewone tekst, dan hoeft de browser niet eerst toestemming te vragen.
let rij = null;
const zend = async (o) => (await fetch(window.LUSTRUM_API, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ ...o, token }) })).json();
const samen = async (l) => { try { const r = l.length > 1 ? await zend({ batch: l.map(({ action, p }) => ({ action, p })) }) : await zend(l[0].q); l.forEach((x, i) => x.ok(l.length > 1 ? r.batch?.[i] ?? r : r)); } catch (e) { l.forEach((x) => x.no(e)); } };
const stuur = (action, p) => (/^(photo_(?!s$)|join|drive_)/.test(action) ? zend({ action, p }) : new Promise((ok, no) => {
  if (!rij) { rij = []; queueMicrotask(() => { const l = rij; rij = null; for (let i = 0; i < l.length; i += 12) samen(l.slice(i, i + 12)); }); }
  rij.push({ action, p, q: { action, p }, ok, no });
}));
async function api(action, p = {}) {
  let r;
  try { r = await stuur(action, p); }
  catch { throw Object.assign(new Error("Geen verbinding. Probeer het zo nog eens."), { net: true }); }
  if (r.auth === false) { token = ""; store.set("token", ""); store.set("start", null); eerder.clear(); $("#viewer").close(); $("#sheet").close(); login(); }
  if (r.error) throw new Error(r.error.replace("Deze poll", "Dit lijstje"));
  // a.map is de naam van de map in Drive; op het scherm staat de plaats voorop, met wat het was en het jaar erbij
  if (action === "home") for (const a of r.albums) { a.map = a.name; a.soort = mapnaam(a.name); a.name = a.plaats ? `${a.plaats}, ${a.soort[0].toLowerCase()}${a.soort.slice(1)}` : a.soort; }
  return r;
}

// Fotolinks zijn een week geldig. We hergebruiken ze, zodat de telefoon foto's niet steeds opnieuw ophaalt.
let links = store.get("links", {}), nieuwlink = false;
const rustig = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 300));
const fresh = (p) => { if (!p) return p; const c = links[p.id]; if (c && Date.now() - c.t < 5 * 864e5) { p.s = c.s; p.g = c.g; } else if (p.s && p.g) { links[p.id] = { s: p.s, g: p.g, t: Date.now() }; nieuwlink = true; } return p; };
const keep = () => nieuwlink && rustig(bewaarlinks), bewaarlinks = () => { if (!nieuwlink || !token) return; nieuwlink = false; const e = Object.entries(links); if (e.length > 2500) links = Object.fromEntries(e.sort((a, b) => b[1].t - a[1].t).slice(0, 2000)); store.set("links", links); };

const who = (id) => S.members.find((m) => m.id === id)?.name || "Iemand";
const red = () => S.me.role !== "lid", adm = () => S.me.role === "beheer";
const dt = (s, o = { day: "numeric", month: "long", year: "numeric" }) => { if (!s) return ""; const [a, b, c] = s.slice(0, 10).split("-"); return new Date(+a, b - 1, +c).toLocaleDateString("nl-NL", o); };
const days = (s) => { const [a, b, c] = s.split("-"), [x, y, z] = S.today.split("-"); return Math.round((Date.UTC(a, b - 1, c) - Date.UTC(x, y - 1, z)) / 864e5); };
const mb = (n) => (n > 1e9 ? (n / 1e9).toFixed(1).replace(".", ",") + " GB" : Math.max(1, Math.round(n / 1e6)) + " MB");
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const opts = (l, v) => l.map(([k, t]) => h`<option value="${k}" ${raw(String(k) === String(v ?? "") ? "selected" : "")}>${t}</option>`);
const pr = (b) => raw(`aria-pressed="${!!b}"`);
// 300 pixels per inch is de norm voor drukwerk
const print = (p) => { if (!p.w) return ""; const a = Math.round(p.w / 118), b = Math.round(p.h / 118), m = Math.max(p.w, p.h); return m >= 3000 ? `Scherp genoeg voor een hele pagina (${a} × ${b} cm)` : m >= 1700 ? `Scherp tot ${a} × ${b} cm` : `Klein bestand, scherp tot ${a} × ${b} cm. Vraag om het origineel.`; };
const img = (p, big, alt) => (p.s ? h`<img src="${big ? p.g : p.s}" alt="${alt ?? (p.caption || "Foto van " + who(p.uploader))}" loading="lazy" decoding="async">` : h`<span class="noimg">Geen voorbeeld: ${p.filename}</span>`);

/* ---------- inloggen ---------- */
async function login(step = {}) {
  S = null;
  const m = location.hash.match(/^#code=(.+)/); if (m) { try { code = decodeURIComponent(m[1]).trim(); } catch { code = m[1]; } store.set("code", code); history.replaceState(null, "", location.pathname); }
  code ||= store.get("code", "");
  if (code && !step.members && !step.err) { try { step.members = (await api("names", { code })).members; } catch (e) { step.err = e.message; } }
  const M = step.members, who = step.pick;
  paint("vandaag");
  $("#app").innerHTML = h`<div class="login"><h1>Rover<br>lustrum</h1><form id="login">
    ${!M ? h`<p>Zonder code kom je er niet in.</p><label>Clubcode<input id="code" value="${code}" autocapitalize="off" autocomplete="off" required></label><button class="b">Verder</button>`
    : !who ? h`<p>Wie ben je?</p><div class="chips wrap">${M.map((x) => h`<button type="button" class="chip" data-a="iam" data-id="${x.id}">${x.name}</button>`)}</div>`
    : h`${who.id ? h`<p>${who.name}. ${who.pin ? "Je pincode?" : "Verzin een pincode, anders stemt een ander straks namens jou."}</p>` : h`<label>Je naam<input id="nm" maxlength="40" autocomplete="nickname" required></label>`}
      <label>Pincode${!who.pin && " (4 tot 8 cijfers, zelf kiezen)"}<input id="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="${who.pin ? "current-password" : "new-password"}" required></label>
      <button class="b">Kom binnen</button><button type="button" class="t" data-a="back">Andere naam</button>`}
    ${step.err && h`<p role="alert"><b>${step.err}</b></p>`}</form></div>`.raw;
  $("#login").onsubmit = async (e) => {
    e.preventDefault(); const btn = $("#login .b"); btn.disabled = true;
    try {
      if (!M) { code = $("#code").value.trim(); step = { members: (await api("names", { code })).members }; store.set("code", code); return login(step); }
      token = (await api("join", { code, pin: $("#pin").value, ...(who.id ? { id: who.id } : { name: $("#nm").value }) })).token; store.set("token", token); start();
    } catch (x) { login({ ...step, err: x.message }); }
  };
  login.step = step; $("#login input")?.focus();
}

/* ---------- schermen ---------- */
const INK = { vandaag: "#ffffff", fotos: "#ffffff", gok: "#ffffff", polls: "#ff8a4c", merch: "#a9ecc7", weekend: "#a8dcff", vakantie: "#35c8c4", spel: "#0b4a2b", upload: "#ffffff", kies: "#ff9f9a", indelen: "#ffffff", bak: "#ffffff", films: "#ffffff", dubbel: "#ff9f9a", overzicht: "#17306b", club: "#17306b", wie: "#17306b", bol: "#17306b", tijdlijn: "#c9b2ec", vragen: "#17306b" };
const paint = (v) => { document.body.dataset.v = v; $("meta[name=theme-color]").content = INK[v]; };
const TABS = [["vandaag", "Vandaag"], ["fotos", "Foto's"], ["polls", "Lijstjes"], ["merch", "Merch"], ["weekend", "Weekend"], ["vakantie", "Vakantie"], ["spel", "Spel"], ["club", "Club"], ["upload", "Uploaden"]];

const tas = (v) => (sub[v] === "paklijst" ? api("pack", { list: v }) : api(v === "weekend" ? "guesses" : "kies_vak_alles"));
// #wie-<id> is het profiel van een clubgenoot, #bol-<id> een bolletje, #club iedereen bij elkaar
let doel = "", vorig = "", bolbeeld = store.get("bollen", {});
async function bollen() { const { bollen: l } = await api("kies_bol_home", { heb: Object.fromEntries(Object.entries(bolbeeld).map(([k, x]) => [k, x.v])) }); bolbeeld = Object.fromEntries(l.filter((b) => b.v).map((b) => [b.id, b.d ? { v: b.v, d: b.d } : bolbeeld[b.id]])); store.set("bollen", bolbeeld); l.forEach((b) => b.g && gifbij(b)); return l.map((b) => ({ ...b, d: bolbeeld[b.id]?.d })); }
// Gifjes halen we apart op en bewaren we op het apparaat; tot ze er zijn staat er een stil plaatje
const gifs = new Map(), GK = "rover-gif";
async function gifbij(b) {
  const k = b.id + b.g; if (gifs.has(k)) return; gifs.set(k, "");
  try {
    const kast = await globalThis.caches?.open(GK).catch(() => null), u = `/gifje/${b.id}/${b.g}`; let r = await kast?.match(u);
    if (!r) { const { d } = await api("kies_bol_gif", { id: b.id }); if (!d) return; r = new Response(Uint8Array.from(atob(d.slice(22)), (c) => c.charCodeAt()), { headers: { "Content-Type": "image/gif" } }); await kast?.put(u, r.clone()).catch(() => {}); }
    if (!token) return; gifs.set(k, URL.createObjectURL(await r.blob())); $$(`img[data-g="${k}"]`).forEach((i) => { i.src = gifs.get(k); });
  } catch { gifs.delete(k); }
}
const STICK = {};
const gifweg = () => { gifs.forEach((u) => u && URL.revokeObjectURL(u)); gifs.clear(); globalThis.caches?.delete(GK).catch(() => {}); };
const loaders = {
  tijdlijn: async () => { const [r, b, f] = await Promise.all([api("kies_tijd_home"), bollen(), api("kies_film_home").catch(() => ({ films: [] }))]); r.photos.forEach(fresh); return { films: f.films, momenten: r.momenten, los: r.los, foto: Object.fromEntries(r.photos.map((p) => [p.id, p])), bollen: b }; },
  vragen: () => api("kies_vraag_home").then(async (r) => (r.stand && sub.vragen === "stand" ? { ...r, cijfers: (await api("kies_vraag_stand")).stand } : r)).catch((e) => ({ nee: e.message, vragen: [] })),
  club: async () => { const [b, v] = await Promise.all([bollen(), api("kies_vraag_tel").catch(() => null)]); return { bollen: b, vr: v }; }, bol: async () => ({ bollen: await bollen() }),
  overzicht: () => api("kies_overzicht").catch((e) => ({ nee: e.message, leden: [] })),
  dubbel: async () => { const r = await api("kies_dubbel_home"); r.photos.forEach(fresh); r.paren = r.paren.map((x) => ({ photos: x.map((id) => r.photos.find((p) => p.id === id)) })); return r; },
  wie: async () => { const id = doel || S?.me.id || (await api("home")).me.id, [b, f] = await Promise.all([bollen(), api("photos", { person: id, sort: "taken", limit: 12 })]); return { id, bollen: b, fotos: f.photos.map(fresh), n: f.total }; },
  films: async () => ({ films: filmorde((await api("kies_film_home")).films) }),
  bak: async () => { const r = await api("kies_bak_home"); r.photos.forEach(fresh); B.i = 0; r.n += r.films?.length ?? 0; r.photos = [...r.photos, ...(r.films ?? []).map((x) => ({ ...x, film: true, tip: null }))].sort((a, b) => BAKRIJ.indexOf(a.bak) - BAKRIJ.indexOf(b.bak)); return r; },
  gok: async () => { const r = await api("kies_gok_home"); GOK = {}; r.photos.forEach((p) => { fresh(p); p.albums = []; GOK[p.id] = { album: p.gok, reden: p.reden }; }); GO.weg = new Set(); return r; },
  vandaag: async () => { const [kies, vak, dub, bak] = await Promise.all([...[["kies_home"], ["kies_vak_alles"], ["kies_dubbel_home", { tel: true }], ["kies_bak_tel"]].map((a) => api(...a).catch(() => null)), gokTel()]); return { kies, vak, dub: dub?.n ?? 0, bak: bak ?? {} }; }, kies: async () => { const r = await api("kies_home"); await kiesLaden(true); return r; }, fotos: async () => { const [w, f, b] = await Promise.all([api("kies_wie_tel", { album: F.album }).catch(() => ({ n: 0 })), api("kies_film_home").catch(() => ({ films: [] })), api("kies_bak_tel").catch(() => ({ n: 0 })), loadPhotos(), gokTel()]); return { naamloos: w.n, bak: b, films: filmorde(f.films), proef: f.proef }; }, indelen: async () => { await wieLaden(true); return {}; }, polls: async () => { const [a, b, c, e] = await Promise.all(["polls", "kies_lijst_home", "kies_rang_home", "kies_oud_home"].map((x) => api(x))); return { ...a, ...b, ...c, ...e }; }, merch: async () => {
    const [r, home, w] = await Promise.all([api("merch"), S?.albums.some((a) => a.name.toLowerCase() === "merch") ? S : api("home"), api("kies_merch_data")]), plaat = w.los?.length ? await losse(async () => (await api("kies_stickers")).sleutel).catch(() => null) : null, al = home.albums.find((a) => a.name.toLowerCase() === "merch");
    const o = al ? await api("photos", { album: al.id, sort: "taken", limit: 200 }) : { total: 0, photos: [] };
    r.merch.forEach((m) => fresh(m.photo)); const van = (p) => p.wanneer || p.taken?.slice(0, 10) || ""; o.photos.forEach((p) => { fresh(p); p.wanneer = w.data[p.id] ?? ""; });
    // stukken die samen op één foto staan laten we los zien, in plaats van die foto
    if (plaat) { const los = w.los.filter((x) => plaat[x.beeld] && o.photos.some((p) => p.id === x.van)), weg = new Set(los.map((x) => x.van)); o.photos = [...o.photos.filter((p) => !weg.has(p.id)), ...los]; o.total += los.length - weg.size; Object.assign(STICK, plaat); } o.photos.sort((a, b) => van(b).localeCompare(van(a)));
    return { ...r, oud: o.photos, oudN: o.total, oudId: al?.id };
  },
  spel: async () => { const [a, b] = await Promise.all([api("spel_home"), api("kies_arcade_home").catch(() => ({ spellen: [] }))]); return { ...a, arcade: b.spellen }; },
  upload: async () => ({ left: await Rij.left(S?.me.id ?? (await api("home")).me.id) }),
  weekend: () => tas("weekend"), vakantie: () => tas("vakantie"),
};
let run = 0;
// De auto's op de zebraprint, in drie standen. Versleuteld in autos.bin, de sleutel komt na het inloggen.
let autos = false;
async function rijden() {
  if (autos || !token) return; autos = true; const met = token;
  try {
    const k = store.get("autos", "") || (await api("kies_stickers")).autos; if (!k) return; const buf = await (await fetch("autos.bin?v=1")).arrayBuffer();
    const l = JSON.parse(new TextDecoder().decode(await ontsleutel(Uint8Array.from(atob(k), (c) => c.charCodeAt()), buf.slice(0, 12), buf.slice(12))));
    for (const [n, src] of Object.entries(l)) {
      const i = new Image(); i.src = src; await i.decode();
      for (const [j, a] of [0, -9, 8].entries()) {
        const c = document.createElement("canvas"), h = (a * Math.PI) / 180, w = i.width, g = i.height; c.width = Math.ceil(w * Math.cos(h) + g * Math.abs(Math.sin(h))); c.height = Math.ceil(g * Math.cos(h) + w * Math.abs(Math.sin(h)));
        const x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.rotate(h); x.drawImage(i, -w / 2, -g / 2); const u = URL.createObjectURL(await new Promise((ok) => c.toBlob(ok, "image/webp", 0.9)));
        if (token !== met) return URL.revokeObjectURL(u); document.documentElement.style.setProperty(`--${n}${j}`, `url(${u})`);
      }
    }
    store.set("autos", k);
  } catch (e) { autos = false; store.set("autos", ""); console.warn(e.message); }
}
const garage = () => { autos = false; store.set("autos", ""); for (const n of "md") for (const j of [0, 1, 2]) document.documentElement.style.removeProperty(`--${n}${j}`); };
const regent = () => regen(async () => (await api("kies_stickers")).sleutel, () => view === "merch");
// Staat er een nieuwere versie online dan die in dit tabblad, dan laadt de pagina zichzelf opnieuw (hooguit één keer per versie).
async function ververs() {
  try { if (!VERSIE || $("#up").innerHTML) return false; await haalNieuw(); return vernieuw(); } catch { return false; }
}
// Een scherm dat je al eens zag staat er meteen; intussen halen we het nieuwste op en tekenen we alleen opnieuw als er iets veranderd is.
let thuis = ""; const eerder = new Map(), nietEerder = ["kies", "upload", "overzicht", "indelen", "gok", "bak", "vragen"];
async function go(v = view) {
  if (["vandaag", "fotos", "films", "gok", "bak"].includes(v)) rijden();
  const n = ++run, plaats = v + doel, ander = plaats !== vorig, moved = v !== view; view = v; vorig = plaats; if (moved) v === "merch" ? regent() : droog();
  const boven = () => { if (ander) { scrollTo(0, 0); if (v === "club" && doel) $("#rest")?.scrollIntoView(); } };
  const was = ander && S && !nietEerder.includes(v) && (v !== "fotos" || P.photos.length) ? eerder.get(plaats) : null;
  const pl = pool.length ? null : api("kies_pool").catch(() => null);
  if (was) { D = was.d; draw(); boven(); } else if (moved && S) $$("nav.bar a").forEach((a) => a.classList.contains("n-" + v) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  try {
    const [s, d] = await Promise.all([api("home"), loaders[v](), profielen().catch(() => {})]); if (n !== run) return;
    [...s.day, ...s.winners].forEach(fresh); keep();
    const sj = JSON.stringify(s), j = JSON.stringify([d, v === "fotos" && P, profv, ["vandaag", "fotos"].includes(v) && GOK]), zelfde = was?.j === j && sj === thuis; eerder.set(plaats, { d: zelfde ? D : d, j });
    if (!zelfde) { S = s; thuis = sj; D = d; } // is er niets veranderd, dan blijft staan wat er staat
    const vul = fill(pl).catch(() => {}); if (!pool.length) await vul; if (v === "vandaag") vul.then(() => rustig(bewaarstart)); if (n !== run || zelfde) return; draw(); if (!was) boven();
  }
  catch (e) { if (!token) return; if (S) toast(e.message); else $("#app").innerHTML = h`<div class="wait"><p>${e.message}</p><button class="b" data-a="reload">Opnieuw</button></div>`.raw; }
}
// Vandaag bewaren we op dit toestel, dan staat het er de volgende keer meteen. Daarna komt het nieuwste erbij. Uitloggen wist het.
function bewaarstart() { const e = eerder.get("vandaag"); if (!token || !S || !e || !thuis) return; const l = Array.from({ length: Math.min(40, pool.length) }, (_, i) => pool[(at + used + extra + i) % pool.length]); store.set("start", { t: Date.now(), s: thuis, j: e.j, pool: l, gok: GOK }); }
function snelstart() {
  const x = store.get("start", null); if (!x?.s || !x.pool || Date.now() - x.t > 4 * 864e5) return;
  try { S = JSON.parse(x.s); thuis = x.s; GOK = x.gok ?? {}; pool = x.pool; startpool = pool.length > 0; at = 0; eerder.set("vandaag", { d: JSON.parse(x.j)[0], j: x.j }); } catch { S = null; thuis = ""; pool = []; startpool = false; }
}
function draw() {
  paint(view); deal(); const a = document.activeElement, key = a?.dataset?.a && `[data-a="${a.dataset.a}"]` + (a.dataset.id ? `[data-id="${a.dataset.id}"]` : "");
  // Wat iemand aan het typen is, blijft staan als het scherm ververst.
  const typed = $$("main form input, main form textarea, main form select").filter((x) => x.id && (x.tagName === "SELECT" ? !x.options[x.selectedIndex]?.defaultSelected : x.value !== x.defaultValue)).map((x) => [x.id, x.value]);
  $("#app").innerHTML = h`<main>${screens[view]()}</main><nav class="bar" aria-label="Onderdelen">${TABS.map(([k, t]) => h`<a href="#${k}" class="n-${k}" ${raw(k === view || (k === "fotos" && ["kies", "indelen", "gok", "bak", "films", "dubbel"].includes(view)) || (k === "club" && ["wie", "bol", "overzicht", "tijdlijn", "vragen"].includes(view)) ? 'aria-current="page"' : "")}>${t}${k === "polls" && S.openPolls > 0 && h`<i aria-label="${S.openPolls} open">${S.openPolls}</i>`}</a>`)}</nav>${picked && view === "fotos" && selbar()}`.raw;
  tik(); if (G && view === "spel") lens();
  for (const [id, v] of typed) { const x = document.getElementById(id); if (x) x.value = v; }
  if (key || a?.id) (key ? $(key) : document.getElementById(a.id))?.focus({ preventScroll: true });
}
// Clubfoto's door de hele app. Elk bezoek aan een scherm gaat verder waar het vorige ophield, dus steeds andere,
// en nooit twee keer dezelfde op één scherm. Terwijl je kijkt wisselt er rustig telkens eentje (zie wissel).
let pool = [], poolKey = "", at = Math.floor(Math.random() * 1e6), used = 0, extra = 0, plek = "", startpool = false; const ruil = new Map();
async function fill(al) {
  const k = `${S.total}/${S.today}/${kiesN}`; if (k === poolKey) return;
  const r = (await al) ?? await api("kies_pool"), eerst = new Map(startpool ? pool.map((p, i) => [p.id, i]) : []); pool = r.photos.map(fresh).filter((p) => p.s); poolKey = k; startpool = false;
  const n = (p) => [...(p.id + S.today)].reduce((a, c) => (a * 31 + c.charCodeAt()) >>> 0, 7);
  pool.sort((a, b) => (eerst.get(a.id) ?? 1e9) - (eerst.get(b.id) ?? 1e9) || n(a) - n(b)); keep();
}
const deal = () => { const k = [view, doel, sub[view]].join(); S.pool = pool; if (k !== plek) { at += used + extra; extra = 0; ruil.clear(); plek = k; } used = 0; };
const next = () => { if (used >= pool.length) return null; const p = pool[(at + used++) % pool.length]; return ruil.get(p) ?? p; };
const bij = (p) => `${p.caption || who(p.uploader)}${p.taken ? `, ${p.taken.slice(0, 4)}` : ""}`;
let laatst = "";
async function wissel() {
  if (document.hidden || !S || !pool.length || $("dialog[open]") || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const alle = $$('main [data-src="pool"]'), l = alle.filter((b) => { const q = b.getBoundingClientRect(); return q.width && q.bottom > 60 && q.top < innerHeight - 60 && q.right > 0 && q.left < innerWidth && !b.matches(":hover,:focus-visible,:active") && b.dataset.id !== laatst; });
  const b = l[Math.floor(Math.random() * l.length)], er = new Set(alle.map((x) => x.dataset.id)); let n;
  for (let i = 0; b && i < pool.length && !n; i++) { const p = pool[(at + used + extra++) % pool.length]; if (!er.has(p.id)) n = p; }
  if (!n) return;
  const groot = b.closest(".full"), oud = b.querySelector("img"), nw = new Image(); nw.src = groot ? n.g : n.s; nw.alt = n.caption || "Foto van " + who(n.uploader);
  try { await nw.decode(); } catch { return; }
  if (!b.isConnected || !oud?.isConnected) return;
  const id = b.dataset.id, eerst = [...ruil].find(([, p]) => p.id === id)?.[0] ?? pool.find((p) => p.id === id); if (eerst) ruil.set(eerst, n);
  if (b.closest(".strip")) { b.style.width = b.offsetWidth + "px"; b.style.boxSizing = "border-box"; for (const x of [oud, nw]) { x.style.width = "100%"; x.style.minWidth = "0"; x.style.maxWidth = "none"; } }
  b.classList.add("wis"); nw.className = "erin"; b.append(nw); b.dataset.id = laatst = n.id; const f = groot?.querySelector("figcaption"); if (f) f.textContent = bij(n);
  setTimeout(() => { if (oud.isConnected) oud.replaceWith(nw); nw.className = ""; b.classList.remove("wis"); }, 950);
}
setInterval(wissel, 3500);
const shot = (p, cls, big) => h`<button class="${cls}" data-a="open" data-id="${p.id}" data-src="pool">${img(p, big)}</button>`;
const full = () => { const p = next(); return p && h`<figure class="full">${shot(p, "", true)}<figcaption>${bij(p)}</figcaption></figure>`; };
const thumb = () => { const p = next(); return p && h`<img class="thumb" src="${p.s}" alt="" loading="lazy">`; };
const strip = (n = 8) => { const l = Array.from({ length: n }, next).filter(Boolean); return h`<div class="strip">${l.map((p) => shot(p, ""))}${l.length < n && h`<button class="plus" data-a="upload"><b>+</b>Jouw foto hier</button>`}</div>`; };
// Een gezicht bij een naam: het liefst een foto waar iemand alleen op staat.
// Heeft iemand een profielfoto gekozen, dan gaat die voor.
let prof = store.get("profiel", {});
let profv = "";
async function profielen() { const r = await api("kies_profiel_home", { heb: Object.fromEntries(Object.entries(prof).map(([k, x]) => [k, x.v])) }); prof = Object.fromEntries(Object.entries(r.profiel).map(([k, x]) => [k, x.d ? x : prof[k]])); const v = Object.values(prof).map((x) => x?.v).join(); if (v !== profv) store.set("profiel", prof); profv = v; }
const kop = (id, cls = "") => (prof[id]?.d ? h`<img class="face ${cls}" src="${prof[id].d}" alt="">` : h`<i class="face ${cls}" aria-hidden="true">${who(id)[0]}</i>`);
const face = (id) => { if (prof[id]?.d) return kop(id); const l = pool.filter((p) => p.people.includes(id)).sort((a, b) => a.people.length - b.people.length); return l[0] && h`<img class="face" src="${l[0].s}" alt="">`; };
const wall = (t, sub, extra) => h`<header class="wall"><div class="in stack"><div><div class="top"><span class="mut">${sub}</span>${extra?.btn}</div><h1><span>${t}</span></h1><i class="art"></i></div>${extra?.under}</div><div class="scene" aria-hidden="true"><i></i></div>${extra?.strip}</header>`;
const tijdknop = () => h`<a class="tl" href="#tijdlijn"><i aria-hidden="true"></i><span><b>Tijdlijn</b><span>Alles sinds september 2021</span></span></a>`;
const opsom = (l) => l.map((x, i) => h`${i ? (i === l.length - 1 ? " en " : ", ") : ""}${x}`);
const framed = (p, id) => h`<div><button class="frame" data-a="open" data-id="${p.id}" data-src="${id}">${raw(img(p, true).raw.replace('loading="lazy"', 'fetchpriority="high"'))}</button><div class="plate"><div>${p.people.length ? h`<b class="${p.people.length > 3 ? "veel" : ""}">${opsom(p.people.map((x) => h`<a href="#wie-${x}">${who(x)}</a>`))}</b>` : h`<button class="t" data-a="open" data-id="${p.id}" data-src="${id}">Wie staat erop?</button>`}<small>Geüpload door ${who(p.uploader)}</small></div><button class="like" data-a="like" data-id="${p.id}" ${pr(p.liked)}>${p.liked ? "♥" : "♡"} ${p.likes}</button></div></div>`;

/* ---------- de site als app op het beginscherm ---------- */
const UA = navigator.userAgent, ANDROID = /Android/.test(UA), IPHONE = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
const alsApp = () => ["standalone", "fullscreen", "minimal-ui"].some((x) => matchMedia(`(display-mode: ${x})`).matches) || navigator.standalone === true;
const appKan = () => !alsApp() && (ANDROID || IPHONE || !!window.appvraag);
const appTip = () => appKan() && (ANDROID || IPHONE) && !store.get("appweg", 0);
const appVenster = () => {
  const c = store.get("code", "") || S?.code || "", in_ = /; wv\)|FBAN|FBAV|Instagram|WhatsApp/.test(UA);
  sheet({ title: "Zet op je beginscherm", body: h`<div class="stack appuitleg"><div class="row"><img src="icon-192.png" alt="" width="72" height="72"><p class="grow">Rover komt als app tussen je andere apps te staan en vult je hele scherm.</p></div>
    ${window.appvraag ? h`<button class="b" data-a="appja">Zet op beginscherm</button>` : in_ ? h`<p>Je hebt de site geopend vanuit een andere app. Open <b>${location.host}</b> eerst in ${IPHONE ? "Safari" : "Chrome"} en tik daar opnieuw op deze knop.</p>` : IPHONE ? h`<p>Op een iPhone moet je dit zelf even doen. Het is zo gebeurd:</p><ol class="stappen">
      <li>Tik op <b>Deel</b>, het vierkantje met een pijl omhoog. Zie je dat niet, tik dan eerst op de drie puntjes naast het adres.</li><li>Kies <b>Zet op beginscherm</b>. Soms moet je daarvoor een stukje naar beneden scrollen.</li><li>Tik op <b>Voeg toe</b>.</li></ol><p>Open Rover daarna via het nieuwe icoon. Misschien moet je daar één keer opnieuw inloggen, met je eigen pincode.${c && h` De clubcode is <b class="clubcode">${c}</b>.`}</p>`
    : h`<p class="mut" role="status">Je browser maakt de knop klaar. Dat duurt hooguit een halve minuut, hij verschijnt hier vanzelf.</p><p>Niet wachten, of komt er niets? Dan kan het ook zo:</p><ol class="stappen"><li>Tik op het menu van je browser, meestal de drie puntjes rechtsboven.</li><li>Kies <b>Toevoegen aan startscherm</b> of <b>App installeren</b>.</li><li>Tik op <b>Installeren</b>.</li></ol><p class="mut">Staat Rover al tussen je apps? Dan ben je klaar.</p>`}
    ${appTip() && h`<button class="t mut" data-a="appweg">Laat deze tip niet meer zien op Vandaag</button>`}</div>` });
};
async function appVraag() {
  const v = window.appvraag; window.appvraag = null; v.prompt(); const { outcome } = await v.userChoice;
  if ($("#sheet").open) $("#sheet").close(); if (outcome === "accepted") { store.set("appweg", 1); toast("Rover komt zo tussen je apps te staan."); if (view === "vandaag") draw(); }
}
addEventListener("appkan", () => { const s = $("#sheet"); if (s.open && $(".appuitleg", s)) appVenster(); });
addEventListener("appinstalled", () => { window.appvraag = null; store.set("appweg", 1); if (S && view === "vandaag" && !$("#sheet").open) draw(); });
// Een open pagina merkt zelf dat er een nieuwe versie is. Bij openen en terugkomen laadt hij die meteen, anders bij de volgende stap in het menu. Nooit midden in een spel, upload of formulier.
const VERSIE = +new URL(import.meta.url).searchParams.get("v"); let nieuwer = 0, gekeken = 0;
const bezet = () => Q.items.some((x) => ["wacht", "bezig"].includes(x.st)) || (G && G.i < G.qs.length) || picked || sortNext || K.out.length || !!W.wait;
const middenin = () => bezet() || !!document.querySelector("dialog[open], .a8") || ["kies", "indelen", "gok", "bak", "upload"].includes(view) || [...document.querySelectorAll("input:not([type=file]):not([type=hidden]), textarea")].some((i) => i === document.activeElement || (i.type === "checkbox" || i.type === "radio" ? i.checked !== i.defaultChecked : i.value !== i.defaultValue));
// Vraagt met een eigen adres, anders geeft de server soms nog tien minuten de vorige pagina
async function haalNieuw() {
  const t = await (await fetch(`./?nu=${Date.now()}`, { cache: "no-store", signal: AbortSignal.timeout(8000) })).text(), n = +(t.match(/app\.js\?v=(\d+)/)?.[1] ?? 0);
  // klaarleggen in de bewaarder: ook met traag internet opent dan de nieuwe versie
  if (n > VERSIE) { nieuwer = n; if (navigator.serviceWorker?.controller) await caches.open("rover-site-1").then((c) => c.put(new URL("./", location.href).href, new Response(t, { headers: { "content-type": "text/html; charset=utf-8" } }))).catch(() => {}); }
  return n;
}
async function kijkNieuw(meteen, keer = 0) {
  if (document.hidden || !VERSIE || (!keer && Date.now() - gekeken < 15e3)) return; gekeken = Date.now();
  try { await haalNieuw(); } catch { if (meteen && keer < 3) setTimeout(() => kijkNieuw(true, keer + 1), 2000 * (keer + 1)); return; } // net uit de achtergrond is er vaak nog even geen internet
  if (!(meteen && !middenin() && vernieuw())) nieuwbalk();
}
const nieuwbalk = () => { const b = $("#nieuw"), aan = nieuwer > VERSIE && !$("#up").innerHTML; if (aan === b.hidden) { b.hidden = !aan; b.innerHTML = aan ? h`<span>Er is een nieuwe versie</span><button class="b" data-a="nieuwste">Laden</button>`.raw : ""; } };
function vernieuw(zelf) {
  if (!(nieuwer > VERSIE) || (!zelf && bezet())) return false;
  const [n, t] = (sessionStorage.getItem("nieuw") ?? "").split(":"); if (!zelf && +n === nieuwer && Date.now() - t < 12e4) return false; // lukte het net niet, dan over twee minuten weer
  sessionStorage.setItem("nieuw", `${nieuwer}:${Date.now()}`); if (zelf) sessionStorage.setItem("nieuwzelf", "1");
  location.replace(`./?nieuw=${nieuwer}${location.hash}`); return true;
}
if (new URLSearchParams(location.search).has("nieuw")) history.replaceState(null, "", location.pathname + location.hash);
if (sessionStorage.getItem("nieuwzelf")) { sessionStorage.removeItem("nieuwzelf"); setTimeout(() => toast("Je hebt nu de nieuwste versie."), 1200); }
addEventListener("visibilitychange", () => kijkNieuw(true)); addEventListener("pageshow", (e) => e.persisted && kijkNieuw(true)); addEventListener("online", () => kijkNieuw(true)); setTimeout(() => kijkNieuw(true), 1500); setInterval(() => kijkNieuw(false), 12e4);

/* ---------- meldingen op je telefoon ---------- */
const meldKan = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const meldAan = () => meldKan() && Notification.permission === "granted" && !!store.get("meld", 0);
// Op een iPhone kan het alleen vanuit de app op je beginscherm
const meldEerstApp = () => IPHONE && !alsApp();
const meldTip = () => !appTip() && (ANDROID || IPHONE) && meldKan() && !meldEerstApp() && !meldAan() && Notification.permission !== "denied" && !store.get("meldweg", 0);
async function meldZet(nieuw) {
  const { pub } = await api("kies_meld_home"); if (!pub) throw new Error("Meldingen zijn nog niet klaar. Probeer het straks nog eens.");
  await navigator.serviceWorker.register("sw.js"); const reg = await navigator.serviceWorker.ready, o = { userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(pub.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt()) };
  let sub; try { sub = await reg.pushManager.subscribe(o); } catch (e) { const oud = await reg.pushManager.getSubscription(); if (!oud) throw new Error("Dit lukt niet in deze browser. Probeer het in " + (IPHONE ? "de app op je beginscherm." : "Chrome.")); await oud.unsubscribe(); sub = await reg.pushManager.subscribe(o); }
  const { endpoint, keys } = sub.toJSON(); await api("kies_meld_aan", { endpoint, ...keys, nieuw }); store.set("meld", 1); store.set("melddag", S.today);
}
const meldAf = async () => { store.set("meld", 0); try { const sub = await (await navigator.serviceWorker?.getRegistration())?.pushManager.getSubscription(); if (sub) { await api("kies_meld_uit", { endpoint: sub.endpoint }); await sub.unsubscribe(); } } catch { /* dan loopt hij vanzelf af */ } };
// het adres van een telefoon kan veranderen: één keer per dag bijwerken
const meldBij = () => { if (meldAan() && store.get("melddag", "") !== S.today) meldZet(false).catch(() => {}); };
navigator.serviceWorker?.addEventListener("message", (e) => { if (/^#\w/.test(e.data?.naar ?? "") && !document.querySelector(".a8")) location.hash = e.data.naar; });
const meldBlok = (w = "als de paklijst open is") => (meldEerstApp() ? h`<p>Wil je een melding ${w}? Zet Rover dan eerst op je beginscherm. Open hem daar en zet de meldingen aan.</p><button class="b o" data-a="app">Zet op je beginscherm</button>`
  : !meldKan() ? h`<p class="mut">Meldingen werken niet in deze browser.</p>` : meldAan() ? h`<p>Meldingen staan aan op dit apparaat. Je krijgt bericht ${w}.</p><button class="t" data-a="meldaf">Meldingen uitzetten</button>`
  : Notification.permission === "denied" ? h`<p>Meldingen zijn geblokkeerd voor deze site. Je zet ze weer aan in de instellingen van je ${alsApp() ? "telefoon, bij de app Rover" : "browser, bij de rechten van deze site"}.</p>`
  : h`<p>Je krijgt bericht op je telefoon ${w}.</p><button class="b" data-a="meldaan">Zet meldingen aan</button>`);
// Een paklijst gaat een week van tevoren open. Tot die tijd geeft de database hem ook niet vrij.
const reisdag = (v) => (v === "weekend" ? S.weekend : S.holiday), tasOpen = (v) => { const d = reisdag(v), n = d ? days(d) : -1; return n >= 0 && n <= 7; };

// Grote getallen naast elkaar: het langste getal bepaalt hoe groot ze allemaal kunnen zijn
const nums = (...l) => h`<div class="nums" style="--n:${Math.max(3, ...l.map(([x]) => String(x).length))}">${l.map(([x, t]) => h`<div><b>${x}</b>${t}</div>`)}</div>`;

const screens = {
  vandaag() {
    const w = S.winners[0], tops = Array.from({ length: 12 }, thumb), vv = D.vak?.polls.filter((q) => q.open && !q.voted).length ?? 0, old = Array.from({ length: 6 }, next).filter(Boolean), order = [...S.day].sort((a, b) => b.likes - a.likes);
    const ev = [["weekend", "lustrumweekend"], ["holiday", "vakantie"]].filter(([k]) => S[k] && days(S[k]) >= 0).map(([k, t]) => (days(S[k]) ? `Nog ${plural(days(S[k]), "dag", "dagen")} tot ${k === "weekend" ? "het" : "de"} ${t}` : `Vandaag begint ${k === "weekend" ? "het" : "de"} ${t}`)).join(". ");
    return h`${wall(h`Foto van<br>vandaag`, ev || dt(S.today, { weekday: "long", day: "numeric", month: "long" }), {
      btn: h`<a class="t ik" href="#wie-${S.me.id}">${kop(S.me.id)}${S.me.name}</a>`,
      under: order.length ? h`<div class="hang">${order.map((p) => framed(p, "day"))}</div>${adm() && h`<button class="b" data-a="dagander" data-id="${order[0].id}">Andere foto kiezen</button>`}`
        : h`<div class="none"><b>Nog even<br>geduld.</b><span>Elke dag komt hier vanzelf een nieuwe.</span></div>`,
    })}<div class="in"><section class="todos">${tijdknop()}
      ${["weekend", "vakantie"].filter(tasOpen).map((v) => h`<a class="todo" href="#${v}-paklijst">${tops.shift()}<span><b>De paklijst staat klaar</b><span class="mut">${days(reisdag(v)) ? `Nog ${plural(days(reisdag(v)), "dag", "dagen")} tot ${v === "weekend" ? "het weekend" : "de vakantie"}` : "Vandaag gaan we"}</span></span></a>`)}
      ${meldTip() && h`<button class="todo" data-a="meldvraag"><img class="thumb appicoon" src="icon-192.png" alt=""><span><b>Zet meldingen aan</b><span class="mut">Dan hoor je het als de paklijst open is</span></span></button>`}
      ${appTip() && h`<button class="todo" data-a="app"><img class="thumb appicoon" src="icon-192.png" alt=""><span><b>Zet op je beginscherm</b><span class="mut">Dan opent Rover als een gewone app</span></span></button>`}
      ${adm() && !S.drive && h`<button class="todo" data-a="drive"><span><b>Koppel je Google Drive</b><span class="mut">Tot die tijd kan niemand foto's uploaden</span></span></button>`}
      <button class="todo" data-a="upload">${tops.shift()}<span><b>Gooi je foto's erin</b><span class="mut">Voor het boek, uit je fotorol en niet uit WhatsApp</span></span></button>
      ${gokN() > 0 && h`<button class="todo" data-a="gok">${tops.shift()}<span><b>Bij welk evenement?</b><span class="mut">Van ${plural(gokN(), "foto", "foto's")} hebben we een vermoeden. Klopt het?</span></span></button>`}
      ${S.unsorted > 0 && h`<button class="todo" data-a="sort">${tops.shift()}<span><b>${plural(S.unsorted, "foto", "foto's")} zonder album</b><span class="mut">Even helpen sorteren?</span></span></button>`}
      ${bakwat(D.bak) && h`<a class="todo" href="#bak">${tops.shift()}<span><b>Waar hoort dit bij?</b><span class="mut">${bakwat(D.bak)} nog in te delen</span></span></a>`}
      ${red() && D.kies?.todo > 0 && h`<a class="todo" href="#kies">${tops.shift()}<span><b>${plural(D.kies.todo, "foto", "foto's")} kiezen</b><span class="mut">Welke gaan in het boek?</span></span></a>`}
      ${D.dub > 0 && h`<a class="todo" href="#dubbel">${tops.shift()}<span><b>${plural(D.dub, "dubbele foto", "dubbele foto's")}?</b><span class="mut">Kijk of het echt dezelfde is</span></span></a>`}
      ${S.openPolls > 0 && h`<a class="todo" href="#polls">${tops.shift()}<span><b>${plural(S.openPolls, "lijstje", "lijstjes")} te gaan</b><span class="mut">Je moet nog stemmen</span></span></a>`}
      ${!S.guessed && !S.locDone && h`<button class="todo" data-a="tab" data-w="weekend" data-id="locatie">${tops.shift()}<span><b>Waar is het weekend?</b><span class="mut">Jouw gok ontbreekt nog</span></span></button>`}
      ${vv > 0 && h`<button class="todo" data-a="tab" data-w="vakantie" data-id="vragen">${tops.shift()}<span><b>${plural(vv, "vakantievraag", "vakantievragen")}</b><span class="mut">Je moet nog stemmen</span></span></button>`}
      ${D.vak && !Object.keys(geheim).length && h`<button class="todo" data-a="tab" data-w="vakantie" data-id="voorspel">${tops.shift()}<span><b>Voorspel de vakantie</b><span class="mut">Wat gaat er mis in Nicaragua? Niemand ziet van wie het komt</span></span></button>`}</section>
      ${old.length > 5 && h`<section class="stack"><div class="row sp"><h2>Weet je nog?</h2><a class="t" href="#tijdlijn">Naar de tijdlijn</a></div><div class="grid mix">${old.map((p) => shot(p, "tile"))}</div></section>`}
      <section class="stack"><div class="row sp"><h2>De club</h2><a class="t" href="#club">Iedereen en alle bolletjes</a></div>${koppen()}</section>
      <section class="stack"><h2>Het boek tot nu toe</h2>${nums([S.total, "foto's"], [S.total - S.unsorted - (D.bak.n ?? 0), "gesorteerd"], [S.chosen, "gekozen"])}
      ${S.total > 0 && h`<p class="mut">Grootste leveranciers: ${S.members.filter((m) => m.photos).sort((a, b) => b.photos - a.photos).slice(0, 3).map((m) => `${m.name} (${m.photos})`).join(", ")}</p>`}</section>
      ${w && h`<section class="stack"><h2>Eerder gewonnen</h2><div class="grid">${S.winners.map((p) => h`<button class="tile" data-a="open" data-id="${p.id}" data-src="winners">${img(p)}<em><span>${dt(p.day, { day: "numeric", month: "short" })}</span></em></button>`)}</div></section>`}<section class="nieuwknop"><button class="b o" data-a="nieuwste">Kijk of er een nieuwe versie is</button></section></div>`;
  },
  fotos() {
    const kaal = !picked && !F.person && !F.uploader && !F.year && !F.book && !F.q, alles = kaal ? (D.films ?? []).filter((x) => !F.album || x.album === F.album) : [], films = alles.filter(filmaf);
    const n = Object.entries(F).filter(([k, v]) => v && k !== "sort").length;
    const on = (k) => raw(F[k] && k !== "sort" ? 'class="on"' : "");
    return h`${wall("Foto's", `${S.total} stuks${S.unsorted ? `, ${S.unsorted} zonder album` : ""}`, { btn: h`<span class="row naast">${red() && h`<a class="t" href="#kies">Kiezen</a>`}<button class="b" data-a="upload">Uploaden</button></span>`,
      under: h`<div class="chips albums">${[["", "Alles", S.total], ["geen", "Zonder album", S.unsorted], ...S.albums.map((a) => [a.id, a.name, a.n])].map(([k, t, c]) => h`<button class="chip" data-a="album" data-id="${k || "alles"}" ${pr(F.album === k)}>${t}<sup>${c}</sup></button>`)}</div>` })}
    <div class="in">${!picked && gokN() > 0 && h`<section class="todos wieknop"><button class="todo" data-a="gok"><span><b>Bij welk evenement?</b><span class="mut">Van ${plural(gokN(), "foto", "foto's")} zonder album hebben we een vermoeden</span></span></button></section>`}${bakwat(D.bak) && !picked && h`<section class="todos wieknop"><a class="todo" href="#bak"><span><b>Waar hoort dit bij?</b><span class="mut">${bakwat(D.bak)} nog bij een weekend, vakantie of ander album te zetten</span></span></a></section>`}${D.naamloos > 0 && !picked && h`<section class="todos wieknop"><button class="todo" data-a="indelen"><span><b>Wie staat hierop?</b><span class="mut">Help mee: bij ${plural(D.naamloos, "foto", "foto's")}${F.album ? " hier" : ""} staan nog geen namen</span></span></button></section>`}${(alles.length > 0 || kaal && red()) && h`<section class="stack films"><div class="row sp"><h2>Filmpjes</h2>${red() && h`<button class="t" data-a="filmbij">YouTube toevoegen</button>`}</div>${D.proef && adm() && h`<p>De losse filmpjes uit je Drive ziet nu alleen jij.</p><button class="b" data-a="filmopen">Zet ze aan voor iedereen</button>`}${films.length > 0 && filmrij(films)}${alles.length > films.length && h`<div><a class="b o" href="#films">Alle ${plural(D.films.length, "video", "video's")} bekijken</a></div>`}</section>`}<section class="stack" style="padding-top:14px">
      <div class="filters"><select id="f-person" aria-label="Wie staat erop" ${on("person")}>${opts([["", "Wie staat erop"], ...S.members.map((m) => [m.id, "Met " + m.name])], F.person)}</select>
        <select id="f-year" aria-label="Jaar" ${on("year")}>${opts([["", "Jaar"], ...S.years.map((y) => [y, y])], F.year)}</select>
        <select id="f-uploader" aria-label="Geüpload door" ${on("uploader")}>${opts([["", "Van wie"], ...S.members.map((m) => [m.id, "Van " + m.name])], F.uploader)}</select>
        <select id="f-book" aria-label="Keuze voor het boek" ${on("book")}>${opts([["", "Boek"], ["nieuw", "Nog te kiezen"], ["ja", "In het boek"], ["misschien", "Misschien"], ["nee", "Niet in het boek"]], F.book)}</select>
        <select id="f-sort" aria-label="Volgorde">${opts([["taken", "Nieuwste eerst"], ["oud", "Oudste eerst"], ["nieuw", "Laatst geüpload"], ["likes", "Meeste stemmen"]], F.sort)}</select>
        <input id="f-q" type="search" placeholder="Zoeken" aria-label="Zoek in bijschriften" value="${F.q}"></div>
      <div class="row sp"><span>${plural(P.total, "foto", "foto's")}${n > 0 && h` <button class="t" data-a="clear">Filters wissen</button>`}</span><span class="row">${magplaats(F.album) && h`<button class="t" data-a="plaats" data-id="${F.album}">${S.albums.find((a) => a.id === F.album).plaats ? "Plaats aanpassen" : "Waar was dit?"}</button>`}${P.total > 0 && h`<button class="t" data-a="select">${picked ? "Klaar" : "Selecteren"}</button>`}</span></div>
      ${P.photos.length ? h`<div class="grid ${picked ? "" : "mix"}">${P.photos.map((p) => h`<button class="tile" data-a="tile" data-id="${p.id}" ${picked && pr(picked.has(p.id))}>${img(p)}<em>${p.book === "ja" && h`<span class="bk">Boek</span>`}${p.likes > 0 && h`<span>♥ ${p.likes}</span>`}${p.w && Math.max(p.w, p.h) < 1700 && h`<span>klein</span>`}</em></button>`)}</div>`
        : h`<div class="stack" style="padding:24px 0;justify-items:start"><h2>${S.total ? "Geen foto's met deze filters" : "Nog leeg"}</h2><p>${S.total ? "Wis een filter om meer te zien." : "Zet je foto's erop vanuit je fotorol. Via WhatsApp worden ze te klein om te drukken."}</p></div>`}
      ${P.photos.length < P.total && h`<button class="b o" data-a="more">Meer laden</button>`}</section></div>`;
  },
  polls() {
    const idee = (sub.polls ??= D.rang.length + D.polls.length ? "stem" : "idee") === "idee", seg = h`<div class="seg">${[["stem", "Stemmen"], ["idee", "Ideeën"], ...(D.oudN ? [["oud", "Oude lijstjes"]] : [])].map(([k, t]) => h`<button data-a="tab" data-w="polls" data-id="${k}" ${pr(sub.polls === k)}>${t}</button>`)}</div>`;
    if (sub.polls === "oud") { const te = D.oudN - D.oud.length; return h`${wall("Lijstjes", `${plural(D.oudN, "lijstje", "lijstjes")} uit de chat`, { under: seg, strip: strip() })}<div class="in">
      ${te > 0 && h`<article class="poll"><h2>Nog ${te} te raden</h2><p>Een oud lijstje komt hier te staan zodra je het in het spel hebt gehad. Zo verklappen we niets.</p><a class="b" href="#spel">Naar het spel</a></article>`}
      ${D.oud.map((q) => h`<article class="poll"><h2>${q.titel}</h2>${q.notitie && h`<p class="mut">${q.notitie}</p>`}<ol class="rl kort">${q.rij.map((n, i) => h`<li><b>${i + 1}</b><span>${n}</span></li>`)}</ol>${boekstem(q.id, q.mijn)}<p class="mut">${q.ja} voor, ${q.nee} tegen</p>${red() && h`<div class="row"><button class="t" data-a="oudweg" data-id="${q.id}">Weghalen</button></div>`}</article>`)}${full()}</div>`; }
    if (idee) return h`${wall("Lijstjes", D.ideeen.length ? `${plural(D.ideeen.length, "idee", "ideeën")} voor het boek` : "Wat moet er in het boek?", { under: seg, strip: strip() })}<div class="in">
      <article class="poll"><form id="lijst"><h2>Jouw idee</h2><label>Welk lijstje?<input id="li-t" maxlength="100" placeholder="Meeste verwondingen" required></label><label>Toelichting (mag leeg)<textarea id="li-b" rows="2" maxlength="300"></textarea></label><button class="b">Indienen</button></form></article>
      ${D.ideeen.length > 0 && h`<article class="poll"><h2>Stem op de leukste</h2>${D.ideeen.map((q) => h`<div class="lij"><div class="row sp"><div class="grow"><b>${q.title}</b>${q.body && h`<p class="mut">${q.body}</p>`}</div><button class="vote" data-a="lijststem" data-id="${q.id}" ${pr(q.mine)} aria-label="Stem op ${q.title}">${q.mine ? "♥" : "♡"} ${q.n}</button></div>
        <div class="row">${q.boek && h`<span class="tag">Komt in het boek</span>`}<button class="t" data-a="newpoll" data-q="${q.title}">Maak er een ranglijst van</button>${red() && h`<button class="t" data-a="lijstboek" data-id="${q.id}">${q.boek ? "Toch niet in het boek" : "In het boek"}</button>`}${(red() || q.mijn) && h`<button class="t mut" data-a="lijstweg" data-id="${q.id}">Weg</button>`}</div></div>`)}</article>`}${full()}</div>`;
    return h`${wall("Lijstjes", S.openPolls ? `Je moet er nog ${S.openPolls}` : "Je bent bij", { btn: h`<button class="b" data-a="newpoll">Nieuw lijstje</button>`, under: seg, strip: strip() })}<div class="in">${D.rang.map((q) => h`${rang(q)}${full()}`)}${D.polls.map((q) => h`${poll(q)}${full()}`)}${!(D.rang.length + D.polls.length) && h`<section class="stack"><h2>Nog geen lijstjes</h2><p>Wie komt er het vaakst te laat? Zet iedereen op volgorde, van 1 tot 17.</p></section>${full()}`}</div>`;
  },
  merch() {
    const st = { idee: "Idee", shortlist: "Op de shortlist", maken: "Gaan we maken", nee: "Wordt het niet" };
    sub.merch ||= !D.merch.length && D.oudN ? "oud" : "ideeen"; // zonder ideeën eerst laten zien wat er al is
    const oud = sub.merch === "oud", seg = h`<div class="seg">${[["ideeen", "Ideeën"], ["oud", "Oude merch"]].map(([k, t]) => h`<button data-a="tab" data-w="merch" data-id="${k}" ${pr(sub.merch === k)}>${t}</button>`)}</div><button class="b groot" data-a="newmerch"><i aria-hidden="true">+</i>Stuur je merch-idee in</button>`;
    if (oud) { S.oud = D.oud.filter((p) => !p.beeld); return h`${wall("Merch", D.oudN ? `${plural(D.oudN, "stuk", "stuks")} van wat we al hadden` : "Alles wat we al hadden", { btn: h`<button class="b" data-a="merchfoto">Foto's erbij</button>`, under: seg })}<div class="in">
      ${D.oud.length ? h`<div class="rail">${D.oud.map((p) => h`<div><button class="kijk ${p.beeld ? "los" : ""}" data-a="${p.beeld ? "sticker" : "open"}" data-id="${p.id}" data-src="oud">${p.beeld ? h`<img src="${STICK[p.beeld]}" alt="${p.caption}">` : img(p, true)}${p.caption && h`<span>${p.caption}</span>`}</button><p class="van">${merchdt(p) || "Datum onbekend"}${(red() || p.uploader === S.me.id) && h` <button class="t" data-a="merchdatum" data-id="${p.id}">Aanpassen</button>`}</p></div>`)}${Array.from({ length: (4 - (D.oud.length % 4)) % 4 }, () => raw('<i aria-hidden="true"></i>'))}</div>${D.oudN > D.oud.length && D.oud.length > 0 && h`<button class="b o" data-a="merchalles">Alle ${D.oudN} bekijken</button>`}`
        : h`<section class="stack"><div class="rail leeg" aria-hidden="true"><i></i><i></i><i></i></div><h2>De kast is nog leeg</h2><p>Oude truien, petten, glazen: leg ze even op de grond, maak een foto en zet hem erbij.</p><button class="b" data-a="merchfoto">Zet er foto's in</button></section>`}</div>`; }
    return h`${wall("Merch", "Stem op wat je echt zou dragen", { under: seg, strip: strip() })}<div class="in"><div class="rack">${D.merch.map((m, i) => h`${i > 0 && full()}<article class="idea">${m.photo?.g ? h`<img src="${m.photo.g}" alt="${m.title}" loading="lazy">` : h`<div class="blank" aria-hidden="true">${m.title}</div>`}
      <div class="row sp" style="flex-wrap:nowrap"><div class="grow"><h2>${m.title}</h2><p class="mut">${who(m.author)}${m.status !== "idee" && `, ${st[m.status].toLowerCase()}`}</p></div><button class="vote" data-a="merchvote" data-id="${m.id}" ${pr(m.mine)} aria-label="Stem op ${m.title}">${m.mine ? "♥" : "♡"} ${m.n}</button></div>${m.body && h`<p>${m.body}</p>`}
      ${(red() || m.author === S.me.id) && h`<div class="row">${red() && h`<select data-merch="${m.id}" id="ms-${m.id}" aria-label="Status van ${m.title}" style="width:auto">${opts(Object.entries(st), m.status)}</select>`}<button class="t mut" data-a="merchdel" data-id="${m.id}">Verwijderen</button></div>`}</article>`)}</div>
      ${!D.merch.length && h`<section class="stack"><h2>Nog geen ideeën</h2><p>Trui, sokken, bierglas, vlag. Een schets op een bierviltje is genoeg.</p></section>`}${D.merch.length < 3 && full()}</div>`;
  },
  weekend: () => reis("weekend"), vakantie: () => reis("vakantie"),
};

// Ranglijst: iedereen zet alle clubgenoten op volgorde. De clubranglijst zie je pas als je zelf hebt ingeleverd.
function rang(q) {
  const N = S.members.length, half = !q.ik && kladje(q).length > (q.eerste ? 1 : 0);
  return h`<article class="poll"><div class="row sp"><h2 class="grow">${q.vraag}</h2>${!q.open && h`<span class="tag">Gesloten</span>`}</div>
    <p class="mut">${q.mee ? `${q.mee} van de ${N} deden mee` : "Nog niemand heeft hem ingevuld"}${q.open && q.closes && `, open tot en met ${dt(localStamp(new Date(q.closes) - 1), { day: "numeric", month: "long" })}`}</p>
    ${q.stand ? h`<ol class="rl">${q.stand.map((x, i) => h`<li class="${x.id === S.me.id ? "me" : ""}"><b>${i + 1}</b>${face(x.id)}<span>${who(x.id)}</span>${q.mee > 1 && h`<small>gem. ${String(x.gem).replace(".", ",")}</small>`}</li>`)}</ol>` : q.open && h`<p>Zet alle ${N} op volgorde. Daarna zie je de ranglijst van de hele club.</p>`}
    ${q.open && h`<button class="b ${q.ik ? "o" : ""}" data-a="rang" data-id="${q.id}">${q.ik ? "Mijn volgorde aanpassen" : half ? "Verder met jouw volgorde" : `Maak jouw top ${N}`}</button>`}
    ${(red() || q.mijn) && h`<div class="row">${q.open && h`<button class="t" data-a="rangsluit" data-id="${q.id}">Sluiten</button>`}<button class="t" data-a="rangweg" data-id="${q.id}">Weghalen</button></div>`}</article>`;
}
const kladje = (q) => { const l = store.get("rang-" + q.id, null) ?? q.ik ?? (q.eerste ? [q.eerste] : []); return l.filter((id) => S.members.some((m) => m.id === id)); };
function rangschik(q, s) {
  const N = S.members.length, box = $("#rang", s); let l = kladje(q);
  const bewaar = () => store.set("rang-" + q.id, l), plaats = (id, naar) => { l = l.filter((x) => x !== id); l.splice(Math.max(0, Math.min(l.length, naar)), 0, id); };
  const teken = (focus) => {
    const over = S.members.filter((m) => !l.includes(m.id));
    box.innerHTML = h`${over.length > 0 && h`<div class="tik"><p><b>Wie komt op ${l.length + 1}?</b></p><div class="namen">${over.map((m) => h`<button class="opt" data-zet="${m.id}">${m.name}</button>`)}</div></div>`}
      ${l.length > 0 && h`<ol class="rl sorteer">${l.map((id, i) => h`<li data-lid="${id}"><b>${i + 1}</b>${kop(id)}<span>${who(id)}</span><button class="greep" data-greep="${id}" aria-label="${who(id)}, plek ${i + 1}. Sleep, of gebruik pijltje omhoog en omlaag">⇅</button><button class="t" data-uit="${id}" aria-label="${who(id)} eraf">✕</button></li>`)}</ol>`}
      <div class="lever"><button class="b" id="rang-ok" ${raw(over.length ? "disabled" : "")}>${over.length ? `Nog ${over.length} te gaan` : "Inleveren"}</button></div>`.raw;
    if (focus) $(`[data-greep="${focus}"]`, box)?.focus();
  };
  box.onclick = async (e) => {
    const z = e.target.closest("[data-zet]"), u = e.target.closest("[data-uit]"), ok = e.target.closest("#rang-ok");
    if (z) { l.push(z.dataset.zet); if (l.length === N - 1) l.push(S.members.find((m) => !l.includes(m.id)).id); bewaar(); teken(); }
    else if (u) { l = l.filter((x) => x !== u.dataset.uit); bewaar(); teken(); }
    else if (ok) { ok.disabled = true; try { await api("kies_rang_zet", { id: q.id, volgorde: l }); store.set("rang-" + q.id, null); s.close(); toast("Ingeleverd."); go(); } catch (x) { ok.disabled = false; toast(x.message); } }
  };
  box.onkeydown = (e) => { const g = e.target.closest("[data-greep]"), d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!g || !d) return; e.preventDefault(); const id = g.dataset.greep; plaats(id, l.indexOf(id) + d); bewaar(); teken(id); };
  box.onpointerdown = (e) => {
    const g = e.target.closest("[data-greep]"); if (!g || e.button) return; e.preventDefault();
    const id = g.dataset.greep, li = g.closest("li"), ol = li.parentNode; li.classList.add("sleep"); let y = e.clientY, af;
    const zet = () => {
      const rij = [...ol.children].filter((x) => x !== li), voor = rij.find((x) => { const r = x.getBoundingClientRect(); return y < r.top + r.height / 2; });
      if ((voor ?? null) !== li.nextElementSibling) { ol.insertBefore(li, voor ?? null); [...ol.children].forEach((x, i) => { x.firstElementChild.textContent = i + 1; }); }
    };
    const rol = () => { const r = s.getBoundingClientRect(), d = y < r.top + 70 ? -9 : y > r.bottom - 110 ? 9 : 0; if (d) { s.scrollTop += d; zet(); } af = requestAnimationFrame(rol); }; af = requestAnimationFrame(rol);
    const mv = (x) => { y = x.clientY; zet(); }, op = () => { cancelAnimationFrame(af); removeEventListener("pointermove", mv); removeEventListener("pointerup", op); removeEventListener("pointercancel", op); l = [...ol.children].map((x) => x.dataset.lid); bewaar(); teken(id); };
    addEventListener("pointermove", mv); addEventListener("pointerup", op); addEventListener("pointercancel", op);
  };
  teken();
}

function poll(q, vak) {
  const max = Math.max(1, q.voters), show = q.voted || !q.open;
  return h`<article class="poll"><div class="row sp"><h2 class="grow">${q.question}</h2>${!q.open && h`<span class="tag">Gesloten</span>`}</div>
    <p class="mut">${plural(q.voters, "stemmer", "stemmers")}${q.multi && ", meer antwoorden mogelijk"}${q.anon && ", namen blijven verborgen"}${q.open && q.closes && `, open tot en met ${dt(localStamp(new Date(q.closes) - 1), { day: "numeric", month: "long" })}`}</p>
    <div class="opts ${q.options.length > 8 ? "veel" : ""}">${q.options.map((o) => h`<button class="opt" data-a="vote" data-id="${o.id}" data-poll="${q.id}" ${pr(o.mine)} ${raw(q.open ? "" : "disabled")}>${show && h`<s style="width:${(o.n / max) * 100}%"></s>`}${face(S.members.find((m) => m.name.toLowerCase() === o.label.trim().toLowerCase())?.id)}<span>${o.label}${show && o.who?.length > 0 && h`<small>${o.who.map(who).join(", ")}</small>`}</span>${show && h`<b>${o.n}</b>`}</button>`)}</div>
    ${(red() || (!vak && q.mijn)) && h`<div class="row">${vak && h`<button class="t" data-a="vakpoll" data-id="${q.id}">Bewerken</button>`}${q.open && h`<button class="t" data-a="pollclose" data-id="${q.id}">Sluiten</button>`}<button class="t" data-a="polldel" data-id="${q.id}">Verwijderen</button></div>`}</article>`;
}
// Aftellen tot 0:00 uur op de dag zelf. De datum staat bij de instellingen; de commissie mag hem hier ook zetten.
function klok(v) {
  const d = v === "weekend" ? S.weekend : S.holiday, n = d ? days(d) : null, zet = red() && h`<button class="t" data-a="datum" data-id="${v}">${d ? "Aanpassen" : "Datum instellen"}</button>`;
  if (n === null || n < 0) return h`<div class="klok leeg"><b>${n === null ? "Datum volgt" : "Dit was hem"}</b>${zet}</div>`;
  if (n === 0) return h`<div class="klok leeg"><b>Vandaag gaan we!</b>${zet}</div>`;
  return h`<div class="klok" data-tot="${d}" role="timer" aria-label="Nog ${plural(n, "dag", "dagen")}">${["dagen", "uur", "min", "sec"].map((t) => h`<span aria-hidden="true"><b>00</b>${t}</span>`)}${zet}</div>`;
}
let tikte = 0; const tik = () => $$(".klok[data-tot]").forEach((k) => { const [j, m, d] = k.dataset.tot.split("-").map(Number), s = Math.floor((new Date(j, m - 1, d) - Date.now()) / 1000); if (s <= 0) { if (Date.now() - tikte > 6e4 && !middenin()) { tikte = Date.now(); go(); } return; } [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((x, i) => { const b = $$("b", k)[i], t = String(x).padStart(i ? 2 : 1, "0"); if (b.textContent !== t) b.textContent = t; }); });
setInterval(tik, 1000);
function reis(v) {
  const seg = h`<div class="seg">${(v === "weekend" ? [["locatie", "Locatie"], ["paklijst", "Paklijst"]] : [["voorspel", "Voorspellen"], ["vragen", "Stemmen"], ["paklijst", "Paklijst"]]).map(([k, t]) => h`<button data-a="tab" data-w="${v}" data-id="${k}" ${pr(sub[v] === k)}>${t}</button>`)}</div>`, onder = h`${klok(v)}${seg}`;
  if (sub[v] === "voorspel") return h`${wall("Nicaragua", "Clubvakantie", { under: onder, strip: strip() })}<div class="in">
    <section><form id="voorspel"><h2>Wat gaat er gebeuren?</h2><label>Jouw voorspelling<textarea id="v-t" rows="2" maxlength="200" required placeholder="Iemand mist de vlucht"></textarea></label><p class="mut">Anoniem. De app bewaart niet wie het schreef, dus ook de commissie kan het niet zien.</p><button class="b">Voorspellen</button></form></section>
    ${D.voorspellingen.length ? h`<section><h2>Voorspellingen</h2>${D.voorspellingen.map((q) => h`<div class="lij"><div class="row sp"><b class="grow">${q.tekst}</b><button class="vote" data-a="vaklike" data-id="${q.id}" ${pr(q.mine)} aria-label="Hartje voor: ${q.tekst}">${q.mine ? "♥" : "♡"} ${q.n}</button></div>${(red() || geheim[q.id]) && h`<div class="row"><button class="t mut" data-a="vakweg" data-id="${q.id}">Weg</button></div>`}</div>`)}</section>` : h`<section class="stack"><h2>Nog geen voorspellingen</h2><p>Begin jij? Niemand weet dat jij het was.</p></section>`}${full()}</div>`;
  if (sub[v] === "vragen") { const te = D.polls.filter((q) => q.open && !q.voted).length; return h`${wall("Nicaragua", te ? `Je moet er nog ${te}` : "Clubvakantie", { btn: red() && h`<button class="b" data-a="vakpoll">Nieuwe vraag</button>`, under: onder, strip: strip() })}<div class="in">${D.polls.map((q, i) => h`${poll(q, true)}${i % 2 === 0 && full()}`)}${!D.polls.length && h`<section class="stack"><h2>Nog geen vragen</h2><p>${red() ? "Zet er een neer met de knop hierboven." : "De commissie zet ze hier neer."}</p></section>${full()}`}</div>`; }
  if (sub[v] === "locatie") {
    const open = !D.locked && !D.answer;
    return h`${wall(D.answer ? `${D.answer}!` : "Waarheen?", D.answer ? "We gaan naar" : open ? `${D.n} van de ${S.members.length} hebben gegokt` : "Gokken is dicht, nog even wachten", { under: onder, strip: strip() })}<div class="in">
      ${open && h`<section><form id="guess"><h2>${D.mine ? "Jouw gok" : "Doe je gok"}</h2><label>Plaats<input id="g-place" maxlength="80" required value="${D.mine?.place}"></label><label>Waarom daar? (mag leeg)<textarea id="g-why" rows="2" maxlength="300">${D.mine?.why}</textarea></label><button class="b">${D.mine ? "Gok aanpassen" : "Gok insturen"}</button></form></section>`}${full()}
      <section><h2>Alle gokken</h2>${D.all ? D.all.map((g) => h`<div class="guess"><div class="row">${face(g.by)}<b class="grow">${g.place}</b>${g.correct && h`<span class="tag">Goed gegokt</span>`}</div><p class="mut">${who(g.by)}${g.why && `: ${g.why}`}</p>${adm() && D.answer && h`<button class="t" data-a="correct" data-id="${g.by}">${g.correct ? "Toch niet goed" : "Goed rekenen"}</button>`}</div>`) : h`<p style="padding-top:8px">Eerst zelf gokken, dan pas spieken.</p>`}</section>
      ${adm() && h`<section><form id="answer"><h2>Voor de beheerder</h2><p class="mut">Zodra je de locatie opslaat, ziet iedereen het antwoord.</p><label>De echte locatie<input id="a-place" maxlength="80" value="${D.answer}"></label><div class="row"><button class="b">Onthullen</button>${!D.answer && h`<button type="button" class="b o" data-a="lock">${D.locked ? "Gokken weer openen" : "Gokken sluiten"}</button>`}</div></form></section>`}</div>`;
  }
  if (D.dicht) return h`${wall("Inpakken", "De paklijst is nog dicht", { under: onder, strip: strip() })}<div class="in"><section class="stack tasdicht"><h2>${D.open ? "De paklijst gaat open over" : "De paklijst is nog dicht"}</h2>
    ${D.open ? h`<div class="klok" data-tot="${D.open}" role="timer" aria-label="Nog ${plural(days(D.open), "dag", "dagen")}">${["dagen", "uur", "min", "sec"].map((t) => h`<span aria-hidden="true"><b>00</b>${t}</span>`)}</div><p>Op ${dt(D.open, { weekday: "long", day: "numeric", month: "long" })}, een week voor ${v === "weekend" ? "het weekend" : "de vakantie"}.</p>` : h`<p>Hij gaat een week van tevoren open. De datum volgt nog.</p>`}</section><section class="stack"><h2>Meldingen</h2>${meldBlok()}</section>${full()}</div>`;
  const cats = [...new Set(D.items.map((i) => i.category))], own = D.items.filter((i) => !i.shared), done = own.filter((i) => i.done).length;
  return h`${wall("Inpakken", `${done} van ${own.length} zit in je tas`, { under: onder, strip: strip() })}<div class="in">
    ${cats.map((c, i) => h`${i % 2 === 1 && full()}<section><h2>${c}</h2>${D.items.filter((i) => i.category === c).map((i) => h`<div class="item">${i.shared
      ? h`<label><span class="grow">${i.name}<small>${i.claimed ? `${who(i.claimed)} neemt dit mee` : "Eén voor de hele groep"}</small></span></label>${(!i.claimed || i.claimed === S.me.id) && h`<button class="t" data-a="claim" data-id="${i.id}">${i.claimed ? "Toch niet" : "Neem ik mee"}</button>`}`
      : h`<label><input type="checkbox" data-check="${i.id}" id="c-${i.id}" ${raw(i.done ? "checked" : "")}><span class="${i.done ? "done" : ""}">${i.name}${i.private && h`<small>Alleen voor jou</small>`}</span></label>`}
      ${(i.by === S.me.id || red()) && h`<button class="t mut" data-a="packdel" data-id="${i.id}" aria-label="${i.name} weghalen">Weg</button>`}</div>`)}</section>`)}
    <section><form id="packadd"><h2>Iets toevoegen</h2><label>Wat moet er mee?<input id="p-name" maxlength="100" required></label><label>Kopje<input id="p-cat" list="cats" maxlength="40" placeholder="Overig"><datalist id="cats">${cats.map((c) => h`<option value="${c}">`)}</datalist></label>
    <label>Voor wie<select id="p-for">${opts([["all", "Iedereen neemt het zelf mee"], ["shared", "Eén neemt het mee voor de groep"], ["private", "Alleen op mijn lijst"]], "all")}</select></label><button class="b">Toevoegen</button></form></section></div>`;
}

/* ---------- kiezen voor boek en app ---------- */
// Eén tik per foto. Opslaan gebeurt op de achtergrond, in groepjes; wat nog niet weg is, overleeft een herstart.
const K = { l: [], i: 0, album: "", skip: new Set(), out: store.get("kies", []).map(({ id, book }) => ({ id, book })), busy: null, end: false }, KEUS = { nee: "Niet in het boek", misschien: "Misschien", ja: "In het boek" };
let kiesN = 0, kt; // verandert als er gekozen is, dan worden de foto's in de app opnieuw geladen
async function kiesOpslaan() {
  clearTimeout(kt); if (K.busy) { await K.busy; if (!K.out.length) return; }
  if (!K.out.length || !token) return;
  const l = K.out.slice(0, 200);
  K.busy = api("kies_set", { items: l }).then(() => { K.out = K.out.filter((x) => !l.includes(x)); store.set("kies", K.out); kiesN++; if (K.out.length) kt = setTimeout(kiesOpslaan, 300); K.fout = false; }, () => { K.fout = true; kt = setTimeout(kiesOpslaan, 5000); }).finally(() => { K.busy = null; });
  return K.busy;
}
async function kiesLaden(opnieuw) {
  if (opnieuw) { await K.wait; await kiesOpslaan(); K.l = []; K.i = 0; K.end = false; }
  if (K.end || K.wait || K.l.length - K.i > 12) return K.wait;
  K.wait = (async () => { const al = K.album, r = await api("kies_queue", { album: al, not: [...K.l.slice(-60).map((p) => p.id), ...K.out.map((x) => x.id), ...K.skip] }); if (al !== K.album) return; const have = new Set(K.l.map((p) => p.id)), n = r.photos.filter((p) => !have.has(p.id)).map(fresh); K.end = !n.length; const leeg = K.i >= K.l.length; K.l.push(...n); if (leeg && !opnieuw && view === "kies") draw(); kiesVooruit(); })().catch((e) => { if (opnieuw) throw e; toast(e.message); }).finally(() => { K.wait = null; });
  return K.wait;
}
const kiesVooruit = () => K.l.slice(K.i + 1, K.i + 5).forEach((p) => { if (p.g) new Image().src = p.g; });
function kiesZet(k) {
  const p = K.l[K.i]; if (!p || !KEUS[k]) return; const nieuw = p.book === "nieuw"; p.book = k;
  K.out = [...K.out.filter((x) => x.id !== p.id), { id: p.id, book: k }]; store.set("kies", K.out); clearTimeout(kt); kt = setTimeout(kiesOpslaan, 700);
  if (nieuw) { D.todo--; for (const k of p.albums?.length ? p.albums : ["geen"]) if (D.albums[k]) D.albums[k]--; } K.i++; kiesLaden(); kiesVooruit(); draw();
}
screens.kies = () => {
  if (!red()) return h`${wall("Kiezen", "Alleen voor de redactie")}<div class="in"><section><p>De commissie kiest welke foto's in het boek en op de schermen komen. Met een hartje laat je zien wat jij de beste vindt.</p></section></div>`;
  const p = K.l[K.i], keus = p?.book;
  const sel = h`<select id="k-album" aria-label="Album">${opts([["", `Alle foto's (${D.todo})`], ...(D.albums.geen ? [["geen", `Zonder album (${D.albums.geen})`]] : []), ...S.albums.filter((a) => D.albums[a.id] || K.album === a.id).map((a) => [a.id, `${a.name} (${D.albums[a.id] ?? 0})`])], K.album)}</select>`;
  if (!p) return h`${wall(D.total ? "Alles gekozen" : "Nog geen foto's", D.total ? `${D.book} voor het boek` : "Upload eerst wat", { under: h`<div class="kop">${sel}</div>` })}<div class="in"><section class="stack">
    ${K.skip.size > 0 ? h`<p>Je hebt er ${K.skip.size} overgeslagen.</p><button class="b" data-a="kiesagain">Alsnog bekijken</button>` : D.total > 0 && h`<p>${K.album ? "Dit album is klaar." : "Elke foto heeft een keuze."} Van gedachten veranderd? Dat kan altijd bij Foto's.</p>`}<div class="row">${K.i > 0 && h`<button class="t" data-a="kiesback">Vorige foto</button>`}<a class="t" href="#fotos">Naar alle foto's</a></div></section></div>`;
  return h`<div class="kies"><header><div class="kop">${sel}</div><button class="t" data-a="kiesback" ${raw(K.i ? "" : "disabled")}>Vorige</button><button class="t" data-a="kiesskip">Overslaan</button></header>
    <button class="foto" data-a="kiesgroot" aria-label="Foto groot bekijken">${img(p, true)}</button>
    <p class="uitleg"><span>${dt(p.taken) || "Datum onbekend"}, van ${who(p.uploader)}${p.likes > 0 && `, ♥ ${p.likes}`}</span><span>${K.fout ? "Nog niet opgeslagen, we proberen het opnieuw" : p.book === "ja" ? "Staat al in het boek" : p.book === "misschien" ? "Misschien voor het boek" : p.w && Math.max(p.w, p.h) < 1700 ? "Klein bestand" : ""}</span></p>
    <div class="keus">${[["nee", KEUS.nee, "N"], ["misschien", KEUS.misschien, "M"], ["ja", KEUS.ja, "J"]].map(([k, t, l]) => h`<button data-a="kies" data-id="${k}" class="k-${k}" ${pr(keus === k)}>${t}<kbd>${l}</kbd></button>`)}</div></div>`;
};
addEventListener("keydown", (e) => {
  if (view !== "kies" || !S || $("#viewer").open || $("#sheet").open || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const f = { n: () => kiesZet("nee"), m: () => kiesZet("misschien"), j: () => kiesZet("ja"), enter: () => kiesZet("ja"), arrowleft: () => A.kiesback(), arrowright: () => A.kiesskip() }[e.key.toLowerCase()]; if (f && red()) { e.preventDefault(); f(); }
});
/* ---------- bij welk evenement: een voorstel uit de datum en de plek in de foto, iemand zegt ja of nee ---------- */
let GOK = {}; const GO = { weg: new Set() };
const gokTel = () => api("kies_gok_tel").then((r) => { GOK = r.gok; }).catch(() => {}), alnaam = (id) => S.albums.find((a) => a.id === id)?.name ?? "";
const gokNieuw = () => Q.items.filter((x) => x.st === "klaar" && GOK[x.id] && alnaam(GOK[x.id].album)).map((x) => GOK[x.id]), gokN = () => Object.values(GOK).filter((g) => alnaam(g.album)).length;
const albumlijst = (l) => [...new Set(l.map((g) => alnaam(g.album)))].join(" en ");
const gokGroep = (id) => D.photos.filter((p) => p.gok === id), waarom = (l) => (l.every((p) => p.reden === "beide") ? "De datum en de plek kloppen" : l.every((p) => p.reden === "plek") ? "De plek klopt" : l.some((p) => p.reden !== "datum") ? "De datum of de plek klopt" : "De datum klopt");
const gokKlaar = (ids) => { ids.forEach((x) => { delete GOK[x]; GO.weg.delete(x); }); if (view === "gok") { D.photos = D.photos.filter((p) => !ids.includes(p.id)); D.photos.length || D.n <= 200 ? draw() : go(); } };
screens.gok = () => {
  const gr = [...new Set(D.photos.map((p) => p.gok))].filter(alnaam);
  return h`${wall("Bij welk evenement?", gr.length ? `Een voorstel voor ${plural(D.photos.length, "foto", "foto's")}` : "Geen voorstellen meer", { btn: undo.length > 0 && h`<button class="t" data-a="undo">Ongedaan maken</button>` })}<div class="in">${gr.length ? h`<p style="padding-top:14px">Dit denken we op basis van de datum en de plek in de foto. Tik een foto weg die er niet bij hoort.</p>` : h`<section class="stack"><p>${S.unsorted > 0 ? "Van de andere foto's zonder album weten we te weinig om te gokken. Die kun je zelf indelen." : "Alle foto's staan in een album."}</p><div class="row">${S.unsorted > 0 && h`<button class="b" data-a="sort">Foto's zonder album</button>`}<a class="t" href="#fotos">Naar alle foto's</a></div></section>`}
  ${gr.map((id) => { const l = gokGroep(id), n = l.filter((p) => !GO.weg.has(p.id)).length, d = l.map((p) => p.taken?.slice(0, 10)).filter(Boolean).sort(); return h`<section class="stack gokgroep" data-g="${id}"><div><h2>${alnaam(id)}</h2><p class="mut">${waarom(l)}${d.length > 0 && `. ${d[0] === d.at(-1) ? dt(d[0]) : `${dt(d[0])} tot en met ${dt(d.at(-1))}`}`}</p></div>
    <div class="grid">${l.map((p) => h`<button class="tile" data-a="goktik" data-id="${p.id}" ${pr(!GO.weg.has(p.id))}>${img(p)}</button>`)}</div>
    <div class="row"><button class="b" data-a="gokja" data-id="${id}" ${raw(n ? "" : "disabled")}>${n === 1 ? "Ja, deze foto hoort erbij" : `Ja, deze ${n} horen erbij`}</button><button class="b o" data-a="gokander" data-id="${id}" ${raw(n ? "" : "disabled")}>Ander album</button><button class="t" data-a="goknee" data-id="${id}">Klopt niet</button><button class="t" data-a="gokgroot" data-id="${id}">Groot bekijken</button></div></section>`; })}</div>`;
};
async function gokZet(id, naar) {
  const l = gokGroep(id), ja = l.filter((p) => !GO.weg.has(p.id)).map((p) => p.id), nee = l.filter((p) => GO.weg.has(p.id)).map((p) => p.id); if (!ja.length) return;
  await api("kies_album", { ids: ja, bij: naar }); if (nee.length) await api("kies_gok_nee", { ids: nee, album: id });
  undo.push([{ kies: { ids: ja, af: naar } }, ...(nee.length ? [{ gok: { ids: nee, album: id, aan: false } }] : [])]); if (undo.length > 30) undo.shift();
  S.unsorted -= ja.length; toast(`${plural(ja.length, "foto staat", "foto's staan")} in ${alnaam(naar)}`); gokKlaar([...ja, ...nee]);
}
/* ---------- wie staat hierop: iedereen deelt foto's in, één voor één ---------- */
const W = { l: [], i: 0, n: 0, album: "", sel: null, wait: null, end: false, gedaan: 0, over: new Set() };
async function wieLaden(opnieuw) {
  if (opnieuw) { await W.wait; W.album = F.album; W.l = []; W.i = 0; W.end = false; W.sel = null; W.over = new Set(); }
  if (W.wait || W.end || W.l.length - W.i > 8) return W.wait;
  W.wait = (async () => { const r = await api("kies_wie_rij", { album: W.album, not: [...W.l.slice(-60).map((p) => p.id), ...W.over] }), have = new Set(W.l.map((p) => p.id)), n = r.photos.filter((p) => !have.has(p.id)).map(fresh); W.end = !n.length; if (opnieuw) W.n = r.n; const leeg = W.i >= W.l.length; W.l.push(...n); if (leeg && !opnieuw && view === "indelen") draw(); wieVooruit(); })().catch((e) => { if (opnieuw) throw e; toast(e.message); }).finally(() => { W.wait = null; });
  return W.wait;
}
const wieVooruit = () => W.l.slice(W.i + 1, W.i + 4).forEach((p) => { if (p.g) new Image().src = p.g; });
const wieNu = () => { const p = W.l[W.i]; if (p && !W.sel) W.sel = new Set(p.people); return p; };
// Meteen door naar de volgende; het opslaan gebeurt op de achtergrond en meldt zich als het niet lukt
function wieDoor(klaar) {
  const p = wieNu(); if (!p) return; const nu = [...W.sel], bij = nu.filter((x) => !p.people.includes(x)), af = p.people.filter((x) => !W.sel.has(x)), was = p.klaar, oud = p.people; if (klaar === "namen" && !nu.length) return;
  if (klaar) {
    p.people = klaar === "niemand" ? [] : nu; const weg = klaar === "niemand" ? oud : af; p.klaar = klaar; if (!was) { W.n--; W.gedaan++; }
    (async () => { if (bij.length && klaar === "namen" || weg.length) await api("photo_edit", { ids: [p.id], ...(klaar === "namen" && bij.length && { addPeople: bij }), ...(weg.length && { removePeople: weg }) }); if ((klaar === "niemand") !== (was === "niemand")) await api("kies_wie_niemand", { id: p.id, aan: klaar === "niemand" }); })().catch((e) => { p.people = oud; p.klaar = was; if (!was) { W.n++; W.gedaan--; } toast(`Niet opgeslagen: ${e.message}`); });
  } else W.over.add(p.id);
  W.i++; W.sel = null; wieLaden(); wieVooruit(); draw();
}
// Clubweekenden en Clubvakanties zonder jaar zijn een tijdelijke bak: één tik en de foto staat bij het echte weekend of de echte vakantie
const B = { i: 0 }, BAK = ["Clubweekenden", "Clubvakanties", "Nog in te delen", "Wintersport"], BAKRIJ = [BAK[2], BAK[3], BAK[0], BAK[1]];
const bakwat = (r) => [r.n > 0 && plural(r.n, "foto", "foto's"), r.f > 0 && plural(r.f, "filmpje", "filmpjes")].filter(Boolean).join(" en ");
screens.bak = () => {
  const p = D.photos[B.i], terug = undo.length > 0 && h`<button class="t" data-a="undo">Terug</button>`;
  if (!p) return h`${wall(D.n ? "Even klaar" : "Alles staat goed", D.n ? `Nog ${D.n} waarvan we het niet weten` : "Elk weekend en elke vakantie", { btn: terug })}<div class="in"><section class="stack"><p>${D.n ? "Je hebt ze overgeslagen. Een ander weet het misschien wel." : "Alles staat bij zijn eigen weekend of vakantie."}</p><div class="row">${D.n > 0 && h`<button class="b" data-a="bakweer">Alsnog bekijken</button>`}<a class="t" href="#fotos">Naar alle foto's</a></div></section></div>`;
  const l = [...D.keuzes].sort((a, b) => (b.id === p.tip) - (a.id === p.tip) || (b.bak === p.bak) - (a.bak === p.bak) || (b.bak !== "") - (a.bak !== "") || a.sub.localeCompare(b.sub));
  return h`<div class="kies wieis bakis"><header><b class="kop">${p.bak === BAK[0] ? "Welk weekend is dit?" : p.bak === BAK[1] ? "Welke vakantie is dit?" : p.bak === BAK[3] ? "Welke wintersport is dit?" : "Waar is dit?"}<small>Nog ${D.n}</small></b>${terug}<button class="t" data-a="bakover">Overslaan</button></header>
    ${p.film ? h`<div class="foto bakfilm"><iframe src="https://drive.google.com/file/d/${p.id}/preview" title="Filmpje om in te delen" allow="autoplay; fullscreen" allowfullscreen></iframe></div>` : h`<button class="foto" data-a="bakgroot" aria-label="Foto groot bekijken">${img(p, true)}</button>`}
    <div class="namen">${l.map((k) => h`<button class="opt" data-a="bakzet" data-id="${k.id}" ${pr(k.id === p.tip)}><span>${k.naam}<small>${k.sub}</small></span></button>`)}</div>
    <p class="tipje">${p.tip ? "De gekleurde is ons vermoeden." : "Weet je het niet zeker? Sla hem over."} <button class="t" data-a="bakander">Ander album</button></p></div>`;
};
async function bakZet(naar) {
  const p = D.photos[B.i], uit = S.albums.find((a) => a.name === p.bak)?.id;
  if (p.film) await api("kies_film_plek", { id: p.id, album: naar }); else { await api("kies_album", { ids: [p.id], bij: naar }); await api("kies_album", { ids: [p.id], af: uit }); }
  undo.push([p.film ? { film: { id: p.id, album: null } } : { kies: { ids: [p.id], af: naar, bij: uit } }]); if (undo.length > 30) undo.shift(); D.photos.splice(B.i, 1); D.n--; toast(`Staat nu in ${alnaam(naar)}`); draw();
}
screens.indelen = () => {
  const p = wieNu(), al = S.albums.find((a) => a.id === W.album);
  if (!p) return h`${wall(W.gedaan ? "Lekker bezig" : "Alles heeft een naam", W.gedaan ? `Jij deed er net ${W.gedaan}` : al?.name ?? "Foto's")}<div class="in"><section class="stack"><p>${W.over.size ? `Je hebt er ${W.over.size} overgeslagen. Een ander weet misschien wie het zijn.` : "Er zijn hier geen foto's meer zonder namen."}</p><div class="row">${W.over.size > 0 && h`<button class="b" data-a="wieweer">Alsnog bekijken</button>`}${W.i > 0 && h`<button class="t" data-a="wieterug">Vorige foto</button>`}<a class="t" href="#fotos">Naar alle foto's</a></div></section></div>`;
  return h`<div class="kies wieis"><header><b class="kop">Wie staat hierop?<small>${W.gedaan ? `${W.gedaan} gedaan, nog ${W.n}` : `Nog ${W.n}`}${al ? `, ${al.name}` : ""}</small></b><button class="t" data-a="wieterug" ${raw(W.i ? "" : "disabled")}>Vorige</button><button class="t" data-a="wieover">Overslaan</button></header>
    <button class="foto" data-a="wiegroot" aria-label="Foto groot bekijken">${img(p, true)}</button>
    <div class="namen">${S.members.map((m) => h`<button class="opt" data-a="wiezet" data-id="${m.id}" ${pr(W.sel.has(m.id))}><span>${m.name}</span></button>`)}</div>
    <div class="keus tweekeus"><button data-a="wieniemand" class="k-nee">Niemand van de club</button><button data-a="wieklaar" class="k-ja" ${raw(W.sel.size ? "" : "disabled")}>Volgende</button></div></div>`;
};
addEventListener("keydown", (e) => {
  if (view !== "indelen" || !S || $("#viewer").open || $("#sheet").open || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const f = { enter: () => wieDoor("namen"), arrowleft: () => A.wieterug(), arrowright: () => A.wieover() }[e.key.toLowerCase()]; if (f) { e.preventDefault(); f(); }
});
addEventListener("visibilitychange", () => { if (document.hidden) kiesOpslaan(); }); addEventListener("online", () => kiesOpslaan());

/* ---------- clubgenoten en bolletjes ---------- */
const koppen = (l = S.members) => h`<div class="koppen">${l.map((m) => h`<a href="#wie-${m.id}">${kop(m.id)}<span>${m.name}</span></a>`)}</div>`;
const bnaam = (b) => (b.plaats ? `${b.plaats}, ${b.naam}` : b.naam);
const jaar = (b) => b.naam.match(/20(\d\d)/)?.[1] ?? b.naam.match(/\d+$/)?.[0] ?? b.naam[0];
const bolrond = (b, cls = "") => (b.d ? h`<img class="bol ${cls}" src="${(b.g && gifs.get(b.id + b.g)) || b.d}" ${b.g && h`data-g="${b.id + b.g}"`} alt="">` : h`<i class="bol ${cls}" aria-hidden="true" style="background:${b.kleur2 ? `linear-gradient(135deg,${b.kleur1} 50%,${b.kleur2} 50%)` : b.kleur1}">${b.soort === "reis" && h`<b>${jaar(b)}</b>`}</i>`);
const bolrij = (b, onder) => h`<a class="bolrij" href="#bol-${b.id}">${bolrond(b)}<span><b>${b.plaats || b.naam}</b>${(b.plaats || onder) && h`<small>${[b.plaats && b.naam, onder].filter(Boolean).join(", ")}</small>`}</span></a>`;
const soorten = (l, onder) => h`${[["reis", "Meegeweest"], ["bol", "Bolletjes"]].map(([k, t]) => { const x = l.filter((b) => b.soort === k); return x.length > 0 && h`<section class="stack"><h2>${t}</h2><div class="bollijst">${x.map((b) => bolrij(b, onder(b)))}</div></section>`; })}`;
screens.overzicht = () => {
  if (D.nee) return h`${wall("Niet voor jou", D.nee)}<div class="in"><section><a class="b" href="#club">Naar de club</a></section></div>`;
  const nu = new Date(), dag = (n) => { const x = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() - n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
  const wanneer = (t) => { const [d, u] = t.split(" "); return d === dag(0) ? `vandaag om ${u}` : d === dag(1) ? `gisteren om ${u}` : dt(d, { day: "numeric", month: "long" }); };
  const er = D.leden.filter((x) => x.keer), niet = D.leden.filter((x) => !x.keer), som = (k) => D.leden.reduce((a, x) => a + x[k], 0);
  const doet = (x) => [x.spel && `${plural(x.spel, "spelletje", "spelletjes")} gespeeld`, x.lijst && `${plural(x.lijst, "lijstje", "lijstjes")} ingevuld`, x.hart && `${plural(x.hart, "hartje", "hartjes")} gegeven`, x.bol && `${plural(x.bol, "bolletje", "bolletjes")} gemaakt`, x.merch && plural(x.merch, "merch-idee", "merch-ideeën"), x.gok && "weekend gegokt", x.erop && `staat op ${plural(x.erop, "foto", "foto's")}`].filter(Boolean).join(", ");
  return h`${wall(h`${er.length} van ${D.leden.length}`, h`<a class="t" href="#club">Terug</a>`, { under: h`<p class="uitl">zijn al op de site geweest. Alleen jij ziet deze pagina.</p>` })}<div class="in">
    <section>${nums([som("foto"), "foto's geüpload via de site"], [D.drive, "foto's uit Drive"], [som("spel"), "spelletjes gespeeld"])}</section>
    ${er.length > 0 && h`<section class="stack"><h2>Al geweest</h2><div class="wieer">${er.map((x) => h`<a href="#wie-${x.id}">${kop(x.id)}<span><b>${who(x.id)}</b><small>${x.keer > 1 ? `Laatst ${wanneer(x.laatst)}, ${x.keer} bezoeken. Eerste keer ${wanneer(x.eerst)}.` : `Eén bezoek, ${wanneer(x.laatst)}.`}</small>${doet(x) && h`<small>${doet(x)}</small>`}</span><em><b>${x.foto}</b>${x.foto === 1 ? "foto" : "foto's"}${x.foto > 0 && h`<small>${mb(x.mb)}</small>`}</em></a>`)}</div></section>`}
    ${niet.length > 0 && h`<section class="stack"><h2>Nog niet geweest</h2><p>${niet.map((x) => who(x.id)).join(", ")}</p><div class="row"><button class="b" data-a="settings">Uitnodigingslink pakken</button></div></section>`}</div>`;
};
screens.dubbel = () => {
  S.pdub = D.paren.flatMap((x) => x.photos);
  const alb = (p) => p.albums.map((id) => S.albums.find((a) => a.id === id)?.name).filter(Boolean).join(" en ") || "Zonder album";
  return h`${wall("Dezelfde?", D.n ? `Nog ${plural(D.n, "paar", "paren")} te bekijken` : "Alles is bekeken")}<div class="in">${D.paren.map(({ photos: [a, b] }) => h`<section class="stack paar"><div class="twee">${[a, b].map((p) => h`<figure><button data-a="open" data-id="${p.id}" data-src="pdub">${img(p)}</button><figcaption><b>${p.w && p.h ? `${p.w} × ${p.h}` : "Maat onbekend"}</b><span>${mb(p.size)}, ${dt(p.taken) || "zonder datum"}</span><span>${alb(p)}</span></figcaption></figure>`)}</div>
    <div class="row"><button class="b" data-a="zelfde" data-x="${a.id}" data-y="${b.id}">Zelfde foto</button><button class="b o" data-a="anders" data-x="${a.id}" data-y="${b.id}">Verschillend</button></div></section>`)}
    <section class="stack">${D.n ? h`<p>Bij "Zelfde foto" houden we de scherpste. Albums, namen, stemmen en de keuze voor het boek blijven bewaard, en het andere bestand wordt niet gewist.</p>` : h`<p>Er zijn geen foto's meer die op elkaar lijken.</p>`}<a class="b o" href="#fotos">Naar de foto's</a></section></div>`;
};
// Bovenkant van een profiel: naam, profielfoto en alle bolletjes op een rij
const profielkop = (m, l, sub, ik = m.id === S.me.id) => wall(m.name, sub, { btn: ik && h`<button class="t" data-a="settings">Instellingen</button>`, under: h`<div class="pfoto">${ik || adm() ? h`<button data-a="profiel" data-id="${m.id}" aria-label="Profielfoto kiezen">${kop(m.id)}<em>${prof[m.id]?.d ? "Wijzigen" : "Foto kiezen"}</em></button>` : kop(m.id)}</div>${l.length > 0 && h`<div class="bolwolk">${l.map((b) => h`<a href="#bol-${b.id}" title="${bnaam(b)}" aria-label="${bnaam(b)}">${bolrond(b)}</a>`)}</div>`}` });
screens.club = () => h`${profielkop(S.members.find((m) => m.id === S.me.id), D.bollen.filter((b) => b.leden.some((x) => x.id === S.me.id)), "Dit ben jij")}<div class="in"><section><div class="row"><a class="b" href="#wie-${S.me.id}">Mijn hele profiel</a><button class="b o" data-a="bolgeef" data-id="${S.me.id}">Bolletje toevoegen</button>${adm() && h`<a class="b o" href="#overzicht">Wie is er al geweest?</a>`}</div></section>
  <section class="todos">${tijdknop()}${D.vr && (red() || D.vr.open) && h`<a class="todo" href="#vragen">${thumb()}<span><b>Vragenlijst</b><span class="mut">${D.vr.open ? `${D.vr.gedaan} van ${D.vr.n} ingevuld` : "In de maak, alleen voor de commissie"}</span></span></a>`}</section>
  <section class="stack" id="rest"><h2>De rest van de club</h2>${koppen(S.members.filter((m) => m.id !== S.me.id))}</section>
  <section><button class="b" data-a="bolmaak">Nieuw bolletje</button></section>
  ${soorten(D.bollen, (b) => (b.leden.length ? plural(b.leden.length, "clubgenoot", "clubgenoten") : "Nog niemand") + (!b.plaats && magplaats(b.album) ? ", waar was dit?" : ""))}${!D.bollen.some((b) => b.soort === "bol") && h`<section class="stack"><h2>Nog geen bolletjes</h2><p>Een bolletje is een onderscheiding voor iets dat je in de club hebt gedaan. Geef het een naam, een plaatje en de leden die het hebben.</p><button class="b" data-a="bolmaak">Maak het eerste bolletje</button></section>`}</div>`;
screens.wie = () => {
  S.pwie = D.fotos;
  const m = S.members.find((x) => x.id === D.id); if (!m) return h`${wall("Niemand", "Deze clubgenoot staat er niet")}<div class="in"><section><a class="b" href="#club">Naar de club</a></section></div>`;
  const ik = m.id === S.me.id, l = D.bollen.map((b) => ({ ...b, hij: b.leden.find((x) => x.id === m.id) })).filter((b) => b.hij);
  return h`${profielkop(m, l, h`<a class="t" href="#club-rest">De hele club</a>`)}<div class="in">
    ${soorten(l, (b) => b.hij.functie || (b.soort === "bol" ? b.uitleg : ""))}${!l.length && h`<section><p>${ik ? "Jij hebt" : `${m.name} heeft`} nog geen bolletjes.</p></section>`}${h`<section><div class="row"><button class="b" data-a="bolgeef" data-id="${m.id}">Bolletje toevoegen</button>${ik && adm() && h`<a class="b o" href="#overzicht">Wie is er al geweest?</a>`}</div></section>`}
    ${D.fotos.length > 0 && h`<section class="stack"><div class="row sp"><h2>${ik ? "Foto's met jou" : `Foto's met ${m.name}`}</h2>${D.n > D.fotos.length && h`<button class="t" data-a="fotosvan" data-id="${m.id}">Alle ${D.n}</button>`}</div><div class="grid">${D.fotos.map((p) => h`<button class="tile" data-a="open" data-id="${p.id}" data-src="pwie">${img(p)}</button>`)}</div></section>`}</div>`;
};
screens.bol = () => {
  const b = D.bollen.find((x) => x.id === doel); if (!b) return h`${wall("Weg", "Dit bolletje bestaat niet meer")}<div class="in"><section><a class="b" href="#club">Naar de club</a></section></div>`;
  return h`${wall(b.plaats || b.naam, h`<a class="t" href="#club-rest">De hele club</a>`, { btn: b.mag && h`<button class="t" data-a="bolmaak" data-id="${b.id}">Bewerken</button>`, under: h`<div class="pfoto">${bolrond(b)}</div>${b.plaats && h`<p class="uitl"><b>${b.naam}</b></p>`}${b.uitleg && h`<p class="uitl">${b.uitleg}</p>`}` })}<div class="in"><section class="stack"><h2>${b.soort === "reis" ? "Wie waren erbij" : "Wie hebben het"}</h2>
    ${b.leden.length ? h`<div class="bollijst">${b.leden.map((x) => h`<a class="bolrij" href="#wie-${x.id}">${kop(x.id)}<span><b>${who(x.id)}</b>${x.functie && h`<small>${x.functie}</small>`}</span></a>`)}</div>` : h`<p>Nog niemand.</p>`}
    <div class="row">${b.album && magplaats(b.album) && h`<button class="b" data-a="plaats" data-id="${b.album}">${b.plaats ? "Plaats aanpassen" : "Waar was dit?"}</button>`}${b.album && h`<button class="b o" data-a="bolalbum" data-id="${b.album}">Bekijk de foto's</button>`}${b.mag && h`<button class="t mut" data-a="bolweg" data-id="${b.id}">Weghalen</button>`}</div></section></div>`;
};
/* ---------- filmpjes: uit Drive of van YouTube, in de speler van Google ---------- */
screens.films = () => { const m = new Map(); const af = D.films.filter(filmaf); for (const x of D.films) if (!filmaf(x)) m.set(x.naam, [...(m.get(x.naam) ?? []), x]); return h`${wall("Alle video's", `${plural(D.films.length, "video", "video's")}`)}<div class="in">${af.length > 0 && h`<section class="stack"><h2>Onze films</h2>${filmrij(af, "filmrij filmveld", true)}</section>`}${[...m].map(([n, l]) => h`<section class="stack"><h2>${n}</h2>${filmrij(l, "filmrij filmveld")}</section>`)}<section><a class="t" href="#fotos">Naar de foto's</a></section></div>`; };
const filmaf = (x) => x.yt || !!x.titel, filmorde = (l) => [...l].sort((a, b) => !a.yt - !b.yt), filmnaam = (x) => { const a = S.albums.find((y) => y.id === x.album); return x.titel || (!x.yt ? "" : a?.plaats ? [a.plaats, x.naam.match(/20\d\d$/)?.[0]].filter(Boolean).join(" ") : x.naam); }; // YouTube eerst
const filmrij = (l, soort = "", af = view === "fotos") => h`<div class="${soort || "filmrij"}">${l.map((x) => h`<button data-a="film" data-id="${x.id}" data-al="${view === "fotos" ? F.album : af ? "" : x.album}" data-af="${af ? 1 : ""}" aria-label="${filmnaam(x) || "Filmpje"} uit ${x.naam} afspelen"><img src="${x.yt ? `https://i.ytimg.com/vi/${x.id}/hqdefault.jpg` : `https://lh3.googleusercontent.com/d/${x.id}=s480-rj-l78`}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">${filmnaam(x) && h`<b>${filmnaam(x)}</b>`}</button>`)}</div>`;
/* ---------- tijdlijn: van de oprichting tot het lustrum ---------- */
const tijdwoord = (e) => { const m = { day: "numeric", month: "long" }, k = { ...m, year: "numeric" }; return !e.van || !e.prec ? (e.soort === "reis" ? "Datum onbekend" : "") : e.prec === "jaar" ? e.van.slice(0, 4) : e.prec === "maand" ? dt(e.van, { month: "long", year: "numeric" }) : e.tot && e.tot !== e.van ? (e.tot.slice(0, 7) === e.van.slice(0, 7) ? `${+e.van.slice(8)} t/m ${dt(e.tot, k)}` : `${dt(e.van, m)} t/m ${dt(e.tot, k)}`) : dt(e.van, k); };
const isbegin = (e) => e.van === "2021-09-04" && e.soort === "moment";
const tijdnaam = (e) => e.plaats || e.naam;
const komtnog = () => [["weekend", "Lustrumweekend", S.weekend], ["vakantie", "Lustrumvakantie naar Nicaragua", S.holiday]].filter(([, , d]) => d && days(d) >= 0).map(([k, naam, van]) => ({ id: k, soort: "straks", naam, van, prec: "dag", tekst: "", fotos: [] }));
// Een collegejaar begint op 1 september; j is het jaar waarin het begint
const colj = (d) => +d.slice(0, 4) - (d.slice(5, 7) < "09" ? 1 : 0), coljaar = (j) => `${j}-${j + 1}`;
const tijdjaren = () => {
  const l = [...D.momenten, ...komtnog()].sort((a, b) => (a.van || "9").localeCompare(b.van || "9")), jr = (e) => (e.van ? colj(e.van) : 0), alle = new Set([2021, ...l.map(jr), ...Object.keys(D.los).map(Number)]);
  return [...alle].sort((a, b) => (a || 9999) - (b || 9999)).map((j) => ({ j, l: l.filter((e) => jr(e) === j), los: (D.los[j] ?? []).map((id) => D.foto[id]).filter(Boolean) }));
};
const tijdfoto = (l) => l.length > 0 && h`<div class="tijdf n${Math.min(6, l.length)}">${l.map((p, i) => h`<button class="tile" data-a="open" data-id="${p.id}" data-src="ptijd">${img(p, l.length < 3 || i === 0)}</button>`)}</div>`;
const tijdstuk = (e) => {
  const b = e.album && D.bollen.find((x) => x.album === e.album && x.soort === "reis"), l = e.fotos.map((id) => D.foto[id]).filter(Boolean), w = tijdwoord(e), fl = e.album ? (D.films ?? []).filter((x) => x.album === e.album) : [], n = e.soort === "straks" ? days(e.van) : 0;
  return h`<li class="tijds ${e.soort} ${isbegin(e) ? "begin" : ""}" id="t-${e.id}"><h3>${tijdnaam(e)}</h3><p class="wan">${[e.plaats && e.naam, w].filter(Boolean).join(", ")}</p>
    ${e.soort === "straks" && h`<p class="nog"><b>${n || "Vandaag"}</b>${n ? (n === 1 ? "nachtje slapen" : "nachtjes slapen") : ""}</p>`}
    ${e.tekst && h`<p class="verh">${e.tekst}</p>`}${tijdfoto(l)}${fl.length > 0 && filmrij(fl.slice(0, 12))}
    ${b?.leden.length > 0 && h`<a class="erbij" href="#bol-${b.id}"><span class="kopjes" aria-hidden="true">${b.leden.slice(0, 8).map((x) => kop(x.id))}</span>${b.leden.length === S.members.length ? "Iedereen was erbij" : `${b.leden.length} man erbij`}</a>`}
    <div class="row">${e.soort === "straks" ? h`<a class="t" href="#${e.id}">Naar ${e.id === "weekend" ? "het weekend" : "de vakantie"}</a>` : h`${e.n > l.length && h`<button class="t" data-a="bolalbum" data-id="${e.album}">Alle ${e.n} foto's</button>`}${e.mag && h`<button class="t mut" data-a="${e.album ? "tijdreis" : "tijdzet"}" data-id="${e.id}">${!e.album ? "Aanpassen" : e.datum && !e.van?.length ? "Wanneer was dit?" : e.datum && e.prec === "jaar" ? "Wanneer was dit?" : e.tekst ? "Aanpassen" : "Verhaal toevoegen"}</button>`}`}</div></li>`;
};
screens.tijdlijn = () => {
  const jaren = tijdjaren(); S.ptijd = jaren.flatMap((x) => [...x.l.flatMap((e) => e.fotos.map((id) => D.foto[id]).filter(Boolean)), ...x.los]);
  return h`${wall("Tijdlijn", h`<a class="t" href="#club">Naar de club</a>`, { btn: h`<button class="t" data-a="tijdzet">Moment toevoegen</button>`, under: h`<div class="chips albums tijdj">${jaren.filter((x) => x.j).map((x) => h`<button class="chip" data-a="tijdnaar" data-id="${x.j}">${coljaar(x.j)}</button>`)}</div>` })}
  <div class="in"><div class="tijd"><div class="baan" aria-hidden="true"><i></i></div>${jaren.map((x) => h`<section id="j-${x.j}"><h2 class="tijdjr">${x.j ? h`${coljaar(x.j)}<small>${x.j - 2020}e jaar</small>` : "Wanneer was dit?"}</h2><ol>
    ${x.j === 2021 && !x.l.some(isbegin) && h`<li class="tijds begin"><h3>Rover begint</h3><p class="wan">De club wordt opgericht</p></li>`}
    ${x.l.map(tijdstuk)}${x.los.length > 0 && h`<li class="tijds los"><h3>${x.l.some((e) => e.soort !== "straks") ? "Ook dit jaar" : "Foto's uit dit jaar"}</h3>${tijdfoto(x.los)}</li>`}</ol></section>`)}
    <section><button class="b" data-a="tijdzet">Moment toevoegen</button></section></div></div>`;
};
const tijdkies = (van, prec) => { const nu = +S.today.slice(0, 4), [j, m, d] = van && prec ? van.split("-") : [], mm = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")); return h`<div class="drie"><label>Jaar<select id="tm-j">${opts([["", "Leeg"], ...Array.from({ length: nu - 2019 }, (_, i) => [String(2021 + i), String(2021 + i)])], j ?? "")}</select></label><label>Maand<select id="tm-m">${opts([["", "Leeg"], ...mm.map((x) => [x, dt(`2026-${x}-01`, { month: "long" })])], prec && prec !== "jaar" ? m : "")}</select></label><label>Dag<select id="tm-d">${opts([["", "Leeg"], ...Array.from({ length: 31 }, (_, i) => [String(i + 1).padStart(2, "0"), String(i + 1)])], prec === "dag" ? d : "")}</select></label></div>`; };
const tijdlees = (s) => { const [j, m, d] = ["j", "m", "d"].map((k) => $("#tm-" + k, s)?.value ?? ""); return [j, j && m, j && m && d].filter(Boolean).join("-"); };
// c blijft bestaan als je tussendoor een foto uitzoekt
function tijdblad(c) {
  const reis = !!c.album, s = sheet({ title: reis ? tijdnaam(c) : c.id ? "Moment aanpassen" : "Nieuw moment", body: h`<form id="tm">${!reis && h`<label>Wat gebeurde er?<input id="tm-n" maxlength="80" required value="${c.naam}" placeholder="Eerste clubavond"></label>`}
    ${!reis || c.datum ? h`${reis && h`<p>Wanneer was de eerste dag?${c.van && !c.zelf && c.prec !== "jaar" ? " Nu leiden we het af uit de foto's." : ""}</p>`}${tijdkies(reis && !c.zelf ? "" : c.van, c.prec)}` : ""}
    <label>Verhaal (mag leeg)<textarea id="tm-t" rows="4" maxlength="800">${c.tekst}</textarea></label>
    ${!reis && h`<div class="row">${c.beeld && h`<img class="tmf" src="${c.beeld}" alt="Gekozen foto">`}<button type="button" class="b o" id="tm-f">${c.photo ? "Andere foto" : "Foto erbij"}</button></div>`}
    <div class="row"><button class="b">Opslaan</button>${c.id && !reis && h`<button type="button" class="t mut" id="tm-w">Weghalen</button>`}</div></form>` }), lees = () => { c.naam = $("#tm-n", s)?.value ?? c.naam; c.tekst = $("#tm-t", s).value; const w = tijdlees(s); if (!reis) { c.prec = ["", "jaar", "maand", "dag"][w ? w.split("-").length : 0]; c.van = w; } return w; };
  $("#tm-f", s)?.addEventListener("click", () => { lees(); kiesfoto({ title: "Kies een foto", heel: true, klaar: (p) => { c.photo = p.id; c.beeld = p.s; tijdblad(c); } }); });
  $("#tm-w", s)?.addEventListener("click", async () => { if (!(await sure("Moment weghalen?", `${c.naam} verdwijnt van de tijdlijn. De foto blijft gewoon staan.`, "Weghalen"))) return; try { await api("kies_tijd_weg", { id: c.id }); toast("Weggehaald."); go(); } catch (x) { toast(x.message); } });
  $("#tm", s).onsubmit = async (e) => { e.preventDefault(); const wanneer = lees(), k = $("#tm .b:not([type])", s); k.disabled = true; try { await api(reis ? "kies_tijd_reis" : "kies_tijd_zet", { ...(reis ? { album: c.album } : { id: c.id, naam: c.naam, photo: c.photo }), tekst: c.tekst, wanneer }); s.close(); toast("Opgeslagen."); go(); } catch (x) { toast(x.message); k.disabled = false; } };
}

/* ---------- vragenlijst voor het boek ---------- */
const VS = { lid: "Kies een clubgenoot", reis: "Kies een weekend of vakantie", getal: "Een getal", een: "Eén uit een rijtje", keuze: "Meer uit een rijtje", kort: "Kort antwoord", lang: "Lang antwoord" }, VR = { weekend: "Clubweekenden", vakantie: "Clubvakanties", alles: "Alle reizen" };
const vraagveld = (v) => { const k = `v-${v.id}`; return v.soort === "keuze" ? h`<fieldset><legend>${v.tekst}</legend>${v.opties.map((o) => h`<label class="ck"><input type="checkbox" data-vraag="${v.id}" value="${o}" ${v.mijn.split("\n").includes(o) && raw("checked")}>${o}</label>`)}</fieldset>`
  : h`<label>${v.tekst}${v.soort === "lang" ? h`<textarea id="${k}" data-vraag="${v.id}" rows="3" maxlength="4000">${v.mijn}</textarea>` : v.soort === "lid" ? h`<select id="${k}" data-vraag="${v.id}">${opts([["", "Kies iemand"], ...S.members.map((m) => [m.id, m.name])], v.mijn)}</select>` : v.soort === "reis" ? h`<select id="${k}" data-vraag="${v.id}">${opts([["", "Kies er een"], ...D.reizen.filter((r) => v.opties[0] === "alles" || r.soort === v.opties[0]).map((r) => [r.id, bnaam(r)])], v.mijn)}</select>` : v.soort === "een" ? h`<select id="${k}" data-vraag="${v.id}">${opts([["", "Kies er een"], ...v.opties.map((o) => [o, o])], v.mijn)}</select>` : v.soort === "getal" ? h`<input id="${k}" data-vraag="${v.id}" inputmode="decimal" maxlength="9" value="${v.mijn}" placeholder="0">` : h`<input id="${k}" data-vraag="${v.id}" maxlength="400" value="${v.mijn}">`}</label>`; };
const kopjes = (l) => l.reduce((a, v) => { a.at(-1)?.kop === v.kop ? a.at(-1).l.push(v) : a.push({ kop: v.kop, l: [v] }); return a; }, []);
screens.vragen = () => {
  if (D.nee) return h`${wall("Nog even", D.nee)}<div class="in"><section><a class="b" href="#club">Naar de club</a></section></div>`;
  const t = red() ? (sub.vragen ??= D.open ? "invul" : "maak") : "invul", n = D.vragen.length, af = D.vragen.filter((v) => v.mijn).length;
  return h`${wall("Vragenlijst", red() && !D.open ? "Alleen de commissie ziet dit nog" : `${af} van ${n} ingevuld`, { btn: h`<a class="t" href="#club">Naar de club</a>`, under: red() && h`<div class="seg">${[["maak", "Vragen"], ["invul", "Invullen"], ["lees", "Antwoorden"], ...(D.stand ? [["stand", "Uitslag"]] : [])].map(([k, x]) => h`<button data-a="tab" data-w="vragen" data-id="${k}" ${pr(t === k)}>${x}</button>`)}</div>` })}<div class="in">
  ${t === "maak" ? h`<section class="stack"><p>${D.open ? "De vragenlijst is open voor de hele club." : "Dit zijn voorlopige vragen. Pas ze aan, haal ze weg of zet er nieuwe bij."}</p><div class="row"><button class="b" data-a="vraagzet">Nieuwe vraag</button>${adm() && h`<button class="b o" data-a="vraagopen">${D.open ? "Sluit de vragenlijst" : "Open voor de club"}</button>`}</div></section>
    ${kopjes(D.vragen).map((g) => h`<section class="stack"><h2>${g.kop || "Zonder kopje"}</h2><ol class="vrl">${g.l.map((v) => h`<li><button class="vrt" data-a="vraagzet" data-id="${v.id}"><b>${v.tekst}</b><small>${VS[v.soort]}${v.soort === "reis" && `, ${VR[v.opties[0]].toLowerCase()}`}</small></button><button class="t" data-a="vraagschuif" data-id="${v.id}" data-op="true" aria-label="Omhoog: ${v.tekst}" ${raw(v.id === D.vragen[0].id ? "disabled" : "")}>↑</button><button class="t" data-a="vraagschuif" data-id="${v.id}" aria-label="Omlaag: ${v.tekst}" ${raw(v.id === D.vragen[n - 1].id ? "disabled" : "")}>↓</button></li>`)}</ol></section>`)}
    ${D.weg?.length > 0 && h`<section class="stack"><h2>Weggehaald</h2><ul class="vrl">${D.weg.map((v) => h`<li><span class="vrt">${v.tekst}</span><button class="t" data-a="vraagterug" data-id="${v.id}">Terugzetten</button></li>`)}</ul></section>`}`
  : t === "lees" ? h`<section class="stack"><h2>Wie is hoe ver?</h2><div class="wieer">${D.leden.map((x) => h`<button class="vrw" data-a="vraaglees" data-id="${x.id}" ${raw(x.n ? "" : "disabled")}>${kop(x.id)}<span><b>${who(x.id)}</b><small>${x.n ? `${x.n} van ${n} ingevuld` : "Nog niet begonnen"}</small></span></button>`)}</div></section>`
  : t === "stand" && D.stand ? h`${kopjes(D.cijfers ?? []).map((g) => h`<section class="stack"><h2>${g.kop}</h2>${g.l.map((v) => h`<div class="sta"><b>${v.tekst}</b><small>${v.n ? `${plural(v.n, "antwoord", "antwoorden")}` : "Nog geen antwoorden"}</small>${v.soort === "getal" ? v.n > 0 && h`<p><b>${String(v.gem).replace(".", ",")}</b> gemiddeld, ${String(v.som).replace(".", ",")} samen</p>` : v.rij.map((x) => h`<div class="opt"><s style="width:${Math.round(100 * x.n / v.rij[0].n)}%"></s><span>${x.k}</span><b>${x.n}</b></div>`)}</div>`)}</section>`)}`
  : h`<section><p>Alles wordt vanzelf bewaard. De uitslag blijft geheim tot het boek. Alleen wat je zelf opschrijft leest de commissie eerder. Wat je er liever niet in hebt, sla je over.</p></section>${kopjes(D.vragen).map((g) => h`<section class="stack"><h2>${g.kop}</h2><form class="vrf">${g.l.map(vraagveld)}</form></section>`)}`}</div>`;
};
addEventListener("change", async (e) => {
  const id = e.target.dataset?.vraag; if (!id) return; const v = D.vragen?.find((x) => x.id === id); if (!v) return;
  const nieuw = v.soort === "keuze" ? $$(`[data-vraag="${id}"]`).filter((x) => x.checked).map((x) => x.value).join("\n") : e.target.value.trim(); if (nieuw === v.mijn) return;
  try { await api("kies_vraag_antwoord", { id, tekst: nieuw }); v.mijn = nieuw; toast("Bewaard."); } catch (x) { toast(`Niet bewaard. ${x.message}`); }
});
function vraagblad(v) {
  const s = sheet({ title: v.id ? "Vraag aanpassen" : "Nieuwe vraag", body: h`<form id="vf"><label>Vraag<textarea id="vf-t" rows="3" maxlength="300" required>${v.tekst}</textarea></label><label>Kopje<input id="vf-k" maxlength="60" list="vf-l" value="${v.kop}"></label><datalist id="vf-l">${[...new Set(D.vragen.map((x) => x.kop))].map((k) => h`<option value="${k}">`)}</datalist>
    <label>Antwoord<select id="vf-s">${opts(Object.entries(VS), v.soort)}</select></label><label id="vf-rl">Waaruit?<select id="vf-r">${opts(Object.entries(VR), v.opties[0] ?? "weekend")}</select></label><label id="vf-ol">Keuzes, elk op een eigen regel<textarea id="vf-o" rows="5">${(v.soort === "reis" ? [] : v.opties).join("\n")}</textarea></label><div class="row"><button class="b">Opslaan</button>${v.id && h`<button type="button" class="t mut" id="vf-w">Weghalen</button>`}</div></form>` }), zie = () => { const w = $("#vf-s", s).value; $("#vf-ol", s).hidden = !["een", "keuze"].includes(w); $("#vf-rl", s).hidden = w !== "reis"; };
  const doe = async (a, p, t) => { try { await api(a, p); s.close(); toast(t); go(); } catch (x) { toast(x.message); } };
  $("#vf-s", s).onchange = zie; zie(); $("#vf-w", s)?.addEventListener("click", () => doe("kies_vraag_weg", { id: v.id }, "Weggehaald. Onderaan kun je hem terugzetten."));
  $("#vf", s).onsubmit = (e) => { e.preventDefault(); doe("kies_vraag_zet", { id: v.id, tekst: $("#vf-t", s).value, kop: $("#vf-k", s).value, soort: $("#vf-s", s).value, reis: $("#vf-r", s).value, opties: $("#vf-o", s).value.split("\n") }, "Opgeslagen."); };
}

function bolbij(b, id) {
  const t = sheet({ title: bnaam(b), body: h`<form id="bg"><div class="bolvoor">${bolrond(b)}</div><label>Functie van ${who(id)} (mag leeg)<input id="bg-f" maxlength="80" placeholder="Voorzitter"></label><button class="b">Toevoegen</button></form>` });
  $("#bg", t).onsubmit = async (e) => {
    e.preventDefault(); const kn = $("#bg .b", t), functie = $("#bg-f", t).value; kn.disabled = true;
    try {
      await api("kies_bol_geef", { id: b.id, lid: id, functie });
      t.close(); toast("Toegevoegd."); go();
    } catch (x) { toast(x.message); kn.disabled = false; }
  };
}
// c is wat je aan het maken bent; het blijft bestaan als je tussendoor een foto uitzoekt
function bolblad(c) {
  const s = sheet({ title: c.id ? "Bolletje bewerken" : "Nieuw bolletje", body: h`<form id="bf"><div class="bolvoor" id="bf-v"></div>
    <label>Naam<input id="bf-n" maxlength="80" required value="${c.naam}" placeholder="Barcommissie 2024"></label><label>Uitleg (mag leeg)<input id="bf-u" maxlength="300" value="${c.uitleg}"></label>
    <label ${raw(red() ? "" : "hidden")}>Wat is het?<select id="bf-s">${opts([["bol", "Bolletje, voor iets dat je hebt gedaan"], ["reis", "Reis of weekend waar je mee was"]], c.soort)}</select></label>
    <fieldset><legend>Plaatje</legend><div class="chips wrap">${[["een", "1 kleur"], ["twee", "2 kleuren"], ["foto", "Foto"], ["gif", "Gif"]].map(([k, t]) => h`<button type="button" class="chip" data-pl="${k}">${t}</button>`)}</div><div class="row" id="bf-k"></div></fieldset>
    <fieldset><legend>Wie hebben het?</legend>${S.members.map((m) => { const x = c.leden.find((y) => y.id === m.id); return h`<div class="item wiel"><label><input type="checkbox" data-lid="${m.id}" ${x && raw("checked")}>${m.name}</label><input data-fu="${m.id}" maxlength="80" value="${x?.functie}" placeholder="Functie (mag leeg)" aria-label="Functie van ${m.name}" ${raw(x ? "" : "hidden")}></div>`; })}</fieldset>
    <button class="b">Opslaan</button></form>` }), f = $("#bf", s);
  const lees = () => { c.naam = $("#bf-n", s).value; c.uitleg = $("#bf-u", s).value; c.soort = $("#bf-s", s).value; c.leden = $$("[data-lid]", s).filter((x) => x.checked).map((x) => ({ id: x.dataset.lid, functie: $(`[data-fu="${x.dataset.lid}"]`, s).value })); };
  const teken = () => {
    $("#bf-v", s).innerHTML = bolrond({ ...c, naam: c.naam || "?", d: c.pl === "foto" ? c.beeld : c.pl === "gif" ? c.gif || (c.g && gifs.get(c.id + c.g)) || c.stil : "", g: "", kleur2: c.pl === "twee" ? c.kleur2 : "" }).raw; $$("[data-pl]", s).forEach((b) => b.setAttribute("aria-pressed", b.dataset.pl === c.pl));
    const wil = c.pl; if ($("#bf-k", s).dataset.pl !== wil) { $("#bf-k", s).dataset.pl = wil; $("#bf-k", s).innerHTML = h`${wil === "foto" ? h`<button type="button" class="b o" id="bf-f">${c.beeld ? "Andere foto" : "Kies een foto"}</button>` : wil === "gif" ? h`<label>Kies een gif of kort filmpje<input type="file" id="bf-g" accept="image/gif,video/*"></label>` : h`<label>Kleur<input type="color" data-kl="kleur1" value="${c.kleur1}"></label>${wil === "twee" && h`<label>Tweede kleur<input type="color" data-kl="kleur2" value="${c.kleur2 || "#ffe35a"}"></label>`}`}`.raw; }
  };
  f.onclick = (e) => { const b = e.target.closest("[data-pl]"); if (b) { c.pl = b.dataset.pl; if (c.pl === "twee") c.kleur2 ||= "#ffe35a"; teken(); } if (e.target.closest("#bf-f")) { lees(); kiesfoto({ title: "Kies een foto", klaar: (photo, beeld) => { c.photo = photo; c.beeld = beeld; c.nieuw = true; bolblad(c); } }); } };
  f.onchange = async (e) => {
    const x = e.target, i = x.files?.[0]; if (x.id !== "bf-g" || !i) return; const k = f.querySelector("button.b:not([type])"); k.disabled = true; k.textContent = "Gifje klaarmaken";
    try { const g = await gifje(i); c.gif = g.gif; c.stil = g.beeld; teken(); } catch (y) { x.value = ""; toast(y.message || "Dit gifje lukt niet. Probeer een ander."); }
    k.disabled = false; k.textContent = "Opslaan";
  };
  f.oninput = (e) => { const x = e.target; if (x.dataset.kl) c[x.dataset.kl] = x.value; if (x.dataset.lid) { const i = $(`[data-fu="${x.dataset.lid}"]`, s); i.hidden = !x.checked; } if (x.id === "bf-n") c.naam = x.value; if (x.id === "bf-s") c.soort = x.value; teken(); };
  f.onsubmit = async (e) => {
    e.preventDefault(); lees(); if (c.pl === "foto" && !c.beeld) return toast("Kies eerst een foto, of neem een kleur."); if (c.pl === "gif" && !c.stil) return toast("Kies eerst een gif, of neem een kleur."); const k = f.querySelector("button.b:not([type])"); k.disabled = true;
    try { const r = await api("kies_bol_zet", { id: c.id, naam: c.naam, uitleg: c.uitleg, soort: c.soort, kleur1: c.kleur1, kleur2: c.pl === "twee" ? c.kleur2 : "", leden: c.leden, ...(c.pl === "gif" ? (c.gif ? { beeld: c.stil, gif: c.gif } : {}) : c.pl !== "foto" ? { beeld: "" } : c.nieuw ? { beeld: c.beeld, photo: c.photo } : {}) }); s.close(); toast("Opgeslagen."); if ((view === "bol" && doel === r.id) || (c.terug && view === "wie")) go(); else location.hash = "bol-" + r.id; } catch (x) { toast(x.message); k.disabled = false; }
  };
  teken();
}
// Een foto uit de app kiezen en uitsnijden. klaar krijgt het id van de foto en de uitsnede.
function kiesfoto({ title, wie, klaar, heel }) {
  const naam = wie && (wie === S.me.id ? "jou" : who(wie)); let l = [], keer = 0, lid = "";
  const s = sheet({ title, body: h`<label>Zoek een clubgenoot<input id="pf-z" type="search" autocomplete="off" placeholder="Typ een naam"></label><div class="chips wrap" id="pf-n" hidden></div><label>Of kies een album<select id="pf-f">${opts([...(wie ? [["wie", `Foto's met ${naam}`]] : []), ["", "Alle foto's"], ...S.albums.filter((a) => a.n > 0).map((a) => [a.id, a.name])], wie ? "wie" : "")}</select></label><div class="pf" id="pf"></div><button class="b o" id="pf-m" hidden>Meer foto's</button>` });
  const laad = async (meer) => {
    const f = lid ? "lid" : $("#pf-f", s).value, k = ++keer; if (!meer) l = [];
    try {
      const r = await api("photos", { sort: "taken", limit: 60, offset: l.length, ...(f === "lid" ? { person: lid } : f === "wie" ? { person: wie } : f ? { album: f } : {}) }); if (k !== keer || !$("#pf", s)) return;
      r.photos.forEach(fresh); l.push(...r.photos.filter((p) => p.g));
      if (f === "wie" && !r.total) { $("#pf-f", s).value = ""; $("#pf-f", s).options[0].textContent = `Foto's met ${naam} (nog geen)`; return laad(); }
      $("#pf", s).innerHTML = !l.length ? "<p>Nog geen foto's. Zet eerst zijn naam bij een paar foto's.</p>".replace("zijn naam", lid ? who(lid) : "namen") : l.map((p) => h`<button class="tile" data-kies="${p.id}">${img(p)}</button>`.raw).join(""); $("#pf-m", s).hidden = r.photos.length < 60;
    } catch (e) { toast(e.message); }
  };
  const namen = (q) => S.members.filter((m) => q && norm(m.name).includes(norm(q))), kies = (m) => { lid = m?.id ?? ""; $$("[data-lid]", s).forEach((b) => b.setAttribute("aria-pressed", b.dataset.lid === lid)); laad(); };
  $("#pf-z", s).oninput = (e) => { const x = namen(e.target.value), n = $("#pf-n", s); n.hidden = !e.target.value; n.innerHTML = x.length ? x.map((m) => h`<button type="button" class="chip" data-lid="${m.id}" aria-pressed="false">${m.name}</button>`.raw).join("") : "<span>Geen clubgenoot met die naam.</span>"; const een = x.length === 1 ? x[0] : null; if ((een?.id ?? "") !== lid) kies(een); else if (een) $("[data-lid]", n).setAttribute("aria-pressed", true); };
  $("#pf-n", s).onclick = (e) => { const b = e.target.closest("[data-lid]"); if (b) { const m = S.members.find((x) => x.id === b.dataset.lid); kies(lid === m.id ? null : m); } };
  $("#pf-f", s).onchange = () => { $("#pf-z", s).value = ""; $("#pf-n", s).hidden = true; lid = ""; laad(); }; $("#pf-m", s).onclick = () => laad(true); $("#pf", s).onclick = (e) => { const b = e.target.closest("[data-kies]"); if (b && heel) klaar(l.find((p) => p.id === b.dataset.kies)); else if (b) uitsnede(l.find((p) => p.id === b.dataset.kies), klaar, () => kiesfoto({ title, wie, klaar })); }; laad();
}
async function uitsnede(p, klaar, terug) {
  const s = sheet({ title: "Schuif en zoom", body: h`<div class="snij" id="snij"><p>Foto laden</p></div><label>Zoom<input type="range" id="sn-z" min="1" max="8" step="0.02" value="1"></label><div class="row"><button class="b" id="sn-ok" disabled>Opslaan</button><button class="b o" id="sn-t">Andere foto</button></div>` }); $("#sn-t", s).onclick = terug;
  // via fetch, anders mag de browser de uitsnede niet uitlezen
  const im = new Image(); let u; try { const r = await fetch(p.g, { cache: "reload" }); if (!r.ok) throw 0; im.src = u = URL.createObjectURL(await r.blob()); await im.decode(); } catch { return toast("Deze foto wil niet laden. Probeer een andere."); }
  const vak = $("#snij", s); if (!vak) return URL.revokeObjectURL(u); s.addEventListener("close", () => URL.revokeObjectURL(u), { once: true });
  const w = im.naturalWidth, H = im.naturalHeight, kort = Math.min(w, H), P = new Map(), Z = $("#sn-z", s); let z = 1, cx = w / 2, cy = H > w ? H * 0.42 : H / 2;
  vak.replaceChildren(im); im.alt = "Uitsnede van je profielfoto"; im.draggable = false;
  const teken = () => { const zij = kort / z, V = vak.clientWidth, k = V / zij; cx = Math.max(zij / 2, Math.min(w - zij / 2, cx)); cy = Math.max(zij / 2, Math.min(H - zij / 2, cy)); im.style.cssText = `width:${w * k}px;height:${H * k}px;transform:translate(${V / 2 - cx * k}px,${V / 2 - cy * k}px)`; Z.value = z; return k; };
  const zoom = (n) => { z = Math.max(1, Math.min(8, n)); teken(); };
  Z.oninput = () => zoom(+Z.value); vak.onwheel = (e) => { e.preventDefault(); zoom(z * Math.exp(-e.deltaY / 500)); };
  vak.onpointerdown = (e) => { vak.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); };
  vak.onpointermove = (e) => {
    const a = P.get(e.pointerId); if (!a) return; const k = vak.clientWidth / (kort / z), ver = () => { const [m, n] = [...P.values()]; return Math.hypot(m[0] - n[0], m[1] - n[1]); }, d0 = P.size > 1 && ver();
    cx -= (e.clientX - a[0]) / k / P.size; cy -= (e.clientY - a[1]) / k / P.size; P.set(e.pointerId, [e.clientX, e.clientY]); if (d0) zoom(z * (ver() / d0)); else teken();
  };
  vak.onpointerup = vak.onpointercancel = (e) => P.delete(e.pointerId); vak.tabIndex = 0;
  vak.onkeydown = (e) => { const st = kort / z / 20, d = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key]; if (d) { e.preventDefault(); cx += d[0]; cy += d[1]; teken(); } };
  teken(); const ok = $("#sn-ok", s); ok.disabled = false;
  ok.onclick = async () => {
    ok.disabled = true; const zij = kort / z, c = document.createElement("canvas"); c.width = c.height = 200; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 200, 200); x.imageSmoothingQuality = "high"; x.drawImage(im, cx - zij / 2, cy - zij / 2, zij, zij, 0, 0, 200, 200);
    try { await klaar(p.id, c.toDataURL("image/jpeg", 0.85)); } catch (e) { ok.disabled = false; toast(e.message); }
  };
}

/* ---------- spelletjes ---------- */
let G = null; // de ronde waar je in zit; blijft staan als je even naar een ander scherm gaat
const GAMES = { bollen: ["Gok de clubgenoot", "Je ziet alleen zijn bolletjes. Wie is dit?"], zoom: ["Ingezoomd", "Je ziet een stukje. Wie is dit?"], jaar: ["Raad het jaar", "Eén foto. Welk jaar was dit?"], eerder: ["Wat was eerder?", "Twee foto's. Tik op de oudste."], quote: ["Wie zei dit?", "Eén uitspraak, vier verdachten."], lijst: ["Wat was dit lijstje?", "Je ziet de volgorde. Waar ging het over?"] };
// Bij Ingezoomd: hoeveel gezichten hoog het stukje is, na elke keer uitzoomen. Daarna de hele foto.
const ZOOM = [0.42, 0.8, 1.6, 4], NAAR = [1, 0.85, 0.4, 0];
// Het eerste stukje ligt aan de rand van het gezicht (haar, oor, kin, kleding). Bij uitzoomen schuift het gezicht in beeld.
function beginplek(q, w, h, breed, z) {
  const [x, y, fh] = q.punt; if (!q.mid) return [x, y, fh]; const v = ZOOM[0] * fh / 2, u = Math.min(v * breed, 0.36 * fh);
  const [rx, ry] = q.rand.find(([a, b]) => a > u && a < w - u && b > v && b < h - v) ?? [x, y], [mx, my] = q.mid; return [mx + (rx - mx) * NAAR[z], my + (ry - my) * NAAR[z], fh];
}
async function lens() {
  const im = $(".lens img"), q = G.qs[G.i], z = G.z; if (!im) return;
  if (G.res) { im.style.transform = "none"; im.style.opacity = 1; return; }
  try { await im.decode(); } catch { return; }
  if (!im.isConnected || G?.res) return;
  const L = im.parentNode, w = im.naturalWidth, H = im.naturalHeight, s0 = Math.min(L.clientWidth / w, L.clientHeight / H), [px, py, fh] = beginplek(q, w, H, L.clientWidth / L.clientHeight, z);
  const k = Math.max(1, L.clientHeight / (ZOOM[z] * fh * s0)), ox = (L.clientWidth - w * s0) / 2, oy = (L.clientHeight - H * s0) / 2;
  // het stukje in het midden, maar nooit voorbij de rand van de foto
  const klem = (t, o, m, len) => (m * s0 * k <= len ? (len - m * s0 * k) / 2 - o * k : Math.min(-o * k, Math.max(len - (o + m * s0) * k, t)));
  const x = klem(L.clientWidth / 2 - (ox + px * s0) * k, ox, w, L.clientWidth), y = klem(L.clientHeight / 2 - (oy + py * s0) * k, oy, H, L.clientHeight);
  im.style.transform = `translate(${x}px,${y}px) scale(${k})`; if (im.style.opacity !== "1") { im.getBoundingClientRect(); im.style.opacity = 1; requestAnimationFrame(() => im.classList.add("glij")); }
}
const tijd = (s) => (s ? `${dt(s, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}, ${s.slice(11, 16)}` : "");
screens.spel = () => {
  if (G) return G.i < G.qs.length ? vraag() : uitslag();
  const wait = { bollen: !(D.bolwie > 4) && `Gaat open met vijf clubgenoten die twee of meer bolletjes hebben, nu ${D.bolwie ?? 0}`, zoom: D.wie < 5 && `Gaat open met vijf foto's waarvan zeker is wie erop staat, nu ${D.wie}`, jaar: D.years < 3 && `Gaat open met foto's uit drie verschillende jaren, nu ${D.years}`, eerder: D.hours < 6 && "Gaat open als er meer foto's met een opnametijd zijn", quote: D.playable < 4 && `Gaat open met vier quotes van anderen, nu ${D.playable}`, lijst: !(D.lijsten > 3) && "Gaat open als de oude lijstjes erin staan" };
  const top = D.rank[0]?.points || 1;
  return h`${wall("Spel", "Wie kent de club het best?", { strip: strip() })}<div class="in"><section class="todos">${D.arcade.filter((k) => !k.id.includes(".")).map((k) => h`<button class="todo game" data-a="arcade" data-id="${k.id}"><img class="thumb" src="arcade/${k.id}.png" alt=""><span><b>${k.titel}</b><span class="mut">${k.uitleg}${k.lijst[0] && ` Record: ${k.lijst[0].naam}, ${k.lijst[0].punten}`}</span></span></button>`)}${Object.entries(GAMES).map(([k, [t, u]]) => h`<button class="todo game" data-a="play" data-id="${k}" ${raw(wait[k] ? "disabled" : "")}>${thumb()}<span><b>${t}</b><span class="mut">${wait[k] || u}</span></span></button>`)}</section>
    <section class="stack"><h2>Ranglijst</h2>${D.rank.length ? h`<ol class="rank">${D.rank.map((r) => h`<li class="${r.id === S.me.id ? "me" : ""}"><s style="width:${(r.points / top) * 100}%"></s>${kop(r.id)}<span>${r.name}</span><b>${r.points}</b></li>`)}</ol><p class="mut">Je beste ronde van elk spel telt.</p>` : h`<p>Nog niemand heeft gespeeld. De eerste staat meteen bovenaan.</p>`}</section>${full()}
    <section><form id="quote"><h2>Quote insturen</h2><p>Hoe meer quotes, hoe leuker het spel. De mooiste kunnen in het boek.</p><label>Wat werd er gezegd?<textarea id="q-body" rows="2" maxlength="300" required></textarea></label>
      <label>Wie zei het?<select id="q-said" required><option value="">Kies een naam</option>${S.members.map((m) => h`<option value="${m.id}">${m.name}</option>`)}</select></label><label>Waar of wanneer? (mag leeg)<input id="q-ctx" maxlength="200"></label><button class="b">Insturen</button></form></section>
    ${D.quotes.length > 0 && h`<section><details><summary>${red() ? `Alle ${plural(D.quotes.length, "quote", "quotes")} bekijken (verklapt antwoorden)` : "Quotes van jou"}</summary>${D.quotes.map((q) => h`<div class="item"><span class="grow">${q.body}<small>${who(q.said)}${q.context && `, ${q.context}`}</small></span><button class="t mut" data-a="quotehide" data-id="${q.id}">Weg</button></div>`)}</details></section>`}</div>`;
};
const boekstem = (id, mijn) => h`<div class="boekstem"><span>Moet dit lijstje in het boek?</span>${[[true, "Ja"], [false, "Nee"]].map(([v, t]) => h`<button class="b ${mijn === v ? "" : "o"}" data-a="boekstem" data-id="${id}" data-v="${v}" ${pr(mijn === v)}>${t}</button>`)}</div>`;
function vraag() {
  const q = G.qs[G.i], r = G.res, pic = (id) => G.pics[id] ?? {};
  const mark = (v) => (!r ? "" : String(v) === String(r.good) ? "good" : String(v) === String(G.mine) ? "bad" : "");
  const say = r && (r.points === 100 ? "Goed" : r.points ? (G.game === "zoom" ? "Goed" : "Net een jaar ernaast") : "Fout");
  const btn = (v, t) => h`<button class="opt ${mark(v)}" data-a="answer" data-id="${v}" ${raw(r ? "disabled" : "")}><span>${t}</span></button>`;
  return h`<div class="play ${G.game === "zoom" ? `zoom ${r ? "heel" : ""}` : G.game === "lijst" ? "wat" : ""}"><header class="wall"><div class="in"><div class="top"><span class="mut">${G.i + 1} van ${G.qs.length}, ${G.score} punten</span><button class="t" data-a="stopgame">Stoppen</button></div><h1>${GAMES[G.game][0]}</h1></div></header>
    ${G.game === "jaar" ? h`<img class="big" src="${pic(q.photos[0]).g}" alt="Clubfoto, het jaar moet je raden"><div class="years">${q.opts.map((y) => btn(y, y))}</div>`
    : G.game === "zoom" ? h`<div class="lens" style="--f:url('${pic(q.photo).g}')"><img src="${pic(q.photo).g}" alt="Ingezoomd stukje van een clubgenoot" style="opacity:${r ? 1 : 0}"></div><div class="namen">${S.members.map((m) => btn(m.id, m.name))}</div>`
    : G.game === "eerder" ? h`<div class="duo">${q.photos.map((id, i) => h`<button class="${mark(i)}" data-a="answer" data-id="${i}" ${raw(r ? "disabled" : "")} aria-label="Foto ${i + 1} is ouder"><img src="${pic(id).g}" alt="Foto ${i + 1}">${r && h`<span>${tijd(r.taken[i])}</span>`}</button>`)}</div>`
    : G.game === "bollen" ? h`<div class="raadbol ${q.bol.length > 6 ? "veel" : ""}">${q.bol.map((x) => { const b = G.bol.get(x.id); return h`<div class="${x.dicht && !r ? "dicht" : ""}">${b && bolrond(b)}<span>${x.naam}</span></div>`; })}</div><div class="in opts">${q.opts.map((id) => btn(id, who(id)))}</div>`
    : G.game === "lijst" ? h`<ol class="rl kort">${q.rij.map((n, i) => h`<li><b>${i + 1}</b><span>${n}</span></li>`)}</ol><div class="in opts">${q.opts.map((t) => btn(t, t))}</div>`
    : h`<blockquote>${q.text}</blockquote><div class="in opts">${q.opts.map((id) => btn(id, who(id)))}</div>`}
    <div class="in next" aria-live="polite">${r && G.game === "lijst" ? boekstem(r.lijst, r.mijn) : ""}${r ? h`<div class="grow"><b>${say}</b><span class="mut">${G.game === "jaar" ? dt(r.taken[0]) : G.game === "zoom" ? `Dit is ${who(r.good)}${r.taken[0] ? `, ${dt(r.taken[0])}` : ""}` : G.game === "bollen" ? `Dit is ${who(r.good)}` : G.game === "lijst" ? r.good + (r.context ? `, ${r.context}` : "") : G.game === "quote" ? who(r.good) + (r.context ? `, ${r.context}` : "") : `${r.points} punten`}</span></div><button class="b" data-a="nextq">${r.done ? "Uitslag" : "Volgende"}</button>` : G.game === "zoom" ? h`<p class="grow mut" id="worth">Nu goed is ${100 - 25 * G.z} punten</p><button class="b o" data-a="zoomout" ${raw(G.z > 2 ? "disabled" : "")}>Zoom uit</button>` : ""}</div></div>`;
}
function uitslag() {
  const max = G.qs.length * 100, i = D.rank.findIndex((r) => r.id === S.me.id);
  return h`${wall(h`${G.score}<br>punten`, `${GAMES[G.game][0]}, van de ${max}`, { under: h`<p class="say">${G.score >= max * 0.8 ? "Jij was er duidelijk bij." : G.score >= max * 0.5 ? "Niet slecht, je was half wakker." : "Was je er eigenlijk wel bij?"}${i >= 0 && ` Je staat nu op plek ${i + 1}.`}</p><div class="row"><button class="b" data-a="play" data-id="${G.game}">Nog een keer</button><button class="t" data-a="stopgame">Terug naar de spellen</button></div>` })}<div class="in">${full()}</div>`;
}

/* ---------- foto's laden en bekijken ---------- */
const filt = () => Object.fromEntries(Object.entries(F).filter(([, v]) => v !== ""));
async function loadPhotos(more) { const r = await api("photos", { ...filt(), offset: more ? P.photos.length : 0, limit: more ? (wide() ? 200 : 60) : Math.max(wide() ? 120 : 60, Math.min(200, P.photos.length)) }); r.photos.forEach(fresh); P = { total: r.total, photos: more ? [...P.photos, ...r.photos.filter((x) => !P.photos.some((y) => y.id === x.id))] : r.photos }; keep(); }
const refilter = () => { P = { total: 0, photos: [] }; if (picked) picked = new Set(); return go("fotos"); };

const merchdt = (p) => { const w = p.wanneer || p.taken?.slice(0, 4) || ""; return w.length < 5 ? w : dt(w.length < 10 ? w + "-01" : w, { month: "long", year: "numeric", ...(w.length > 9 && { day: "numeric" }) }); };
let L = [];
function viewer(i) {
  const v = $("#viewer"), p = L[i], typed = v.open && p && v.dataset.id === p.id ? $$("#vform input").filter((x) => x.value !== x.defaultValue).map((x) => [x.id, x.value]) : [];
  cur = i; if (!p) return v.close(); v.dataset.id = p.id;
  const mine = p.uploader === S.me.id, can = mine || red();
  v.innerHTML = h`<div class="pic">${p.g ? h`<img src="${p.g}" alt="${p.caption || "Foto van " + who(p.uploader)}">` : h`<span class="noimg">Van dit bestandstype kan de app geen voorbeeld laten zien. Het origineel is wel bewaard.</span>`}<button class="x" data-a="vclose" aria-label="Sluiten">×</button>${i > 0 && h`<button class="nv" data-a="vprev" aria-label="Vorige">‹</button>`}${i < L.length - 1 && h`<button class="nv n" data-a="vnext" aria-label="Volgende">›</button>`}</div>
  <div class="in"><div class="row sp"><div class="grow"><b>${p.wanneer ? `Merch van ${merchdt(p)}` : dt(p.taken) || "Datum onbekend"}</b><p class="mut">Van ${who(p.uploader)}. ${print(p)}</p></div><button class="like" data-a="like" data-id="${p.id}" ${pr(p.liked)}>${p.liked ? "♥" : "♡"} ${p.likes}</button></div>
  ${red() && h`<div class="stack" style="gap:6px"><h3>In het boek?</h3><div class="chips wrap">${[["ja", "Ja"], ["misschien", "Misschien"], ["nee", "Nee"]].map(([k, t]) => h`<button class="chip" data-a="vbook" data-id="${k}" ${pr(p.book === k)}>${t}</button>`)}</div></div>`}
  <div class="stack" style="gap:6px"><h3>Wie staan erop?</h3><div class="chips wrap">${S.members.map((m) => h`<button class="chip" data-a="vperson" data-id="${m.id}" ${pr(p.people.includes(m.id))}>${m.name}</button>`)}</div></div>
  ${!p.albums?.length && alnaam(GOK[p.id]?.album) && h`<div class="stack gokvraag"><p><b>Hoort dit bij ${alnaam(GOK[p.id].album)}?</b> ${waarom([GOK[p.id]])}.</p><div class="row"><button class="b" data-a="vgok" data-id="ja">Ja, zet erin</button><button class="t" data-a="vgok" data-id="nee">Nee</button></div></div>`}
  <div class="stack" style="gap:6px"><h3>Albums, meer mag ook</h3><div class="chips wrap">${S.albums.map((a) => h`<button class="chip" data-a="valbum" data-id="${a.id}" ${pr(p.albums.includes(a.id))}>${a.name}</button>`)}<button class="chip" data-a="newalbum">Nieuw album</button></div></div>
  <form id="vform"><label>Bijschrift<input id="v-cap" maxlength="300" value="${p.caption}" placeholder="Wat gebeurt hier?"></label><label>${p.wanneer === undefined ? "Datum" : "Foto gemaakt op"}<input id="v-date" type="date" value="${p.taken?.slice(0, 10)}"></label>${!p.exif && h`<p class="mut">In dit bestand zat geen opnamedatum. Controleer de datum even.</p>`}<button class="b">Opslaan</button></form>
  <div class="row"><button class="t" data-a="orig" data-id="${p.id}">Origineel downloaden (${mb(p.size)})</button>${can && h`<button class="t" data-a="vdel">Verwijderen</button>`}</div></div>`.raw;
  for (const [id, t] of typed) document.getElementById(id).value = t;
  if (!v.open) v.showModal();
}
async function change(p, action = "photo_edit") { await api(action, { ids: [L[cur].id], ...p }); }

function sheet(html, ready) { const s = $("#sheet"); s.innerHTML = h`<div class="stack"><div class="row sp"><h2 class="grow">${html.title}</h2><button class="t" data-a="sclose">Sluiten</button></div>${html.body}</div>`.raw; if (!s.open) s.showModal(); ready?.(s); return s; }
const sure = (title, text, label) => new Promise((ok) => { const s = sheet({ title, body: h`<p>${text}</p><div class="row"><button class="b" id="yes">${label}</button><button class="b o" id="no">Annuleren</button></div>` }); let r = false; $("#yes", s).onclick = () => { r = true; s.close(); }; $("#no", s).onclick = () => s.close(); s.addEventListener("close", () => ok(r), { once: true }); });
const selbar = () => (wide() ? sorteer() : h`<div class="selbar"><div class="chips"><b>${picked.size} gekozen</b><button class="chip" data-a="pickall">Alles in beeld</button>${picked.size > 0 && h`<button class="chip" data-a="bulk" data-id="album">Album</button><button class="chip" data-a="bulk" data-id="people">Personen</button>${red() && h`<button class="chip" data-a="bulk" data-id="book">Boek</button>`}<button class="chip" data-a="bulkdel">Verwijderen</button>`}</div></div>`);

/* ---------- uploaden ---------- */
// De balk staat boven elke pagina, van het kiezen van de foto's tot je hem zelf wegklikt.
function upbox() {
  if (Q.kiest) return h`<div class="up"><div class="row sp"><b>Even wachten op je telefoon</b><button class="t" data-a="upstop">Sluiten</button></div><progress></progress><p>Na het kiezen zet je telefoon de foto's klaar. Bij veel foto's kan dat even duren. Hier zie je straks hoe ver we zijn.</p></div>`;
  if (!Q.items.length) return "";
  const c = (s) => Q.items.filter((x) => x.st === s).length, end = (x) => ["klaar", "dubbel", "fout"].includes(x.st), all = Q.items.length, busy = c("wacht") + c("bezig"), over = all - busy, deel = Q.items.reduce((a, x) => a + (end(x) ? 1 : Math.min(0.95, x.got / x.file.size || 0)), 0), small = Q.items.filter((x) => x.small && x.st === "klaar").length;
  return h`<div class="up"><div class="row sp"><b>${busy ? `Foto ${Math.min(all, over + 1)} van ${all} uploaden` : c("klaar") || !c("fout") ? `Klaar: ${plural(c("klaar"), "foto", "foto's")} erbij` : "Uploaden is niet gelukt"}</b>${!busy && h`<button class="t" data-a="upclear">Sluiten</button>`}</div>
    ${busy ? h`<progress max="${all}" value="${deel}"></progress><p>${navigator.onLine ? "Houd de site open tot dit klaar is. Je kunt intussen rondkijken." : "Je hebt geen verbinding. We gaan vanzelf verder als die terug is."}</p>` : ""}
    ${c("dubbel") > 0 && !busy && h`<p>${plural(c("dubbel"), "foto stond", "foto's stonden")} er al in en ${c("dubbel") === 1 ? "is" : "zijn"} niet nog een keer bewaard.</p>`}
    ${small > 0 && !busy && h`<p>${plural(small, "foto is", "foto's zijn")} klein, waarschijnlijk via WhatsApp verstuurd. Heb je het origineel nog in je fotorol? Upload dat dan ook.</p>`}
    ${!busy && gokNieuw().length > 0 && h`<p>Van ${plural(gokNieuw().length, "foto", "foto's")} denken we te weten waar ${gokNieuw().length === 1 ? "die bij hoort" : "ze bij horen"}: ${albumlijst(gokNieuw())}. Klopt dat?</p>`}
    ${c("fout") > 0 && h`<ul>${Q.items.filter((x) => x.st === "fout").map((x) => h`<li>${x.file.name}: ${x.err}</li>`)}</ul>`}${!busy && h`<div class="row">${c("fout") > 0 && h`<button class="b" data-a="retry">Mislukte foto's opnieuw proberen</button>`}${!busy && gokNieuw().length > 0 && h`<button class="b" data-a="gok">Voorstel bekijken</button>`}${c("klaar") > 0 && h`<button class="b o" data-a="mijnfotos">Bekijk ze</button>`}</div>`}</div>`;
}
// Openen van de fotorol: vanaf hier tot de foto's er zijn (of je annuleert) laten we zien dat er iets gebeurt
function kiesbestanden(klaar, breed) {
  const i = $(breed ? "#pickbreed" : "#pick"), weg = () => { Q.kiest = false; showUp(); }; i.value = "";
  i.onchange = () => { weg(); const l = [...i.files].filter(isPhoto), n = i.files.length - l.length; if (n) toast(`${plural(n, "bestand", "bestanden")} overgeslagen, dat ${n === 1 ? "is geen foto" : "zijn geen foto's"}.`); klaar(l); }; i.oncancel = weg; i.click(); Q.kiest = true; showUp();
}
let raf; const showUp = () => { raf ||= requestAnimationFrame(() => { raf = 0; $("#up").innerHTML = val(upbox()); const d = $("#desk"); if (d) d.innerHTML = val(voortgang()); }); };
// Het origineel gaat in stukken naar Drive. Valt de verbinding weg, dan vragen we waar we gebleven waren.
async function original(x, id) {
  const CH = 4 << 20, f = x.file; let at = 0, fails = 0, ask = false;
  const part = async (body, off) => (await fetch(window.LUSTRUM_API, { method: "POST", headers: { "Content-Type": "application/octet-stream", "X-Lustrum-Token": token, "X-Lustrum-Photo": id, "X-Lustrum-Offset": off }, body })).json();
  for (;;) {
    let r; try { r = await part(ask ? new Blob([]) : f.slice(at, at + CH), at); } catch { r = { error: "De verbinding viel weg." }; }
    if (r.done) return;
    if (r.next !== undefined) { if (r.next > at) fails = 0; else if (!ask && ++fails > 5) throw new Error("De upload komt niet verder."); at = r.next; ask = false; x.got = at; showUp(); continue; }
    if (r.restart || r.auth === false || ++fails > 5) throw new Error(r.error || "De upload mislukte.");
    ask = true; await new Promise((k) => setTimeout(k, 1000 * 2 ** fails));
  }
}
async function send(x, kind) {
  const f = x.file, mime = mimeOf(f);
  if (!mime.startsWith("image/")) throw Object.assign(new Error("dit is geen foto."), { final: true });
  if (f.size > 52428800) throw Object.assign(new Error("groter dan 50 MB."), { final: true });
  const buf = await f.arrayBuffer(), sha = await sha256(buf), { datum: ex, plek } = exif(buf), pv = await previews(f);
  x.small = pv && Math.max(pv.w, pv.h) < 1700;
  // Staat dezelfde foto er al, minstens zo groot? Dan niet nog een keer uploaden, wel in het gekozen album zetten.
  const vg = kind !== "merch" && pv ? await vingerVan(pv.klein).catch(() => null) : null;
  if (vg) { const z = await api("kies_dubbel_zoek", { ...vg, w: pv.w, hh: pv.h, taken: ex, exif: !!ex, album: x.album || null }).catch(() => ({})); if (z.id) { x.id = z.id; return "dubbel"; } }
  const r = await api("photo_start", { kind, name: f.name, mime, size: f.size, sha, w: pv?.w, h: pv?.h, taken: ex || (kind === "merch" || Date.now() - f.lastModified < 864e5 ? null : localStamp(f.lastModified)), exif: !!ex, album: x.album || null });
  x.id = r.id; if (r.duplicate) return "dubbel";
  if (kind === "merch" && !pv) throw Object.assign(new Error("Dit bestand kan de app niet lezen. Probeer een JPG of PNG."), { final: true });
  if (pv) await Promise.all([put(r.put.klein, pv.klein, "image/jpeg"), put(r.put.groot, pv.groot, "image/jpeg")]);
  if (kind !== "merch" && !r.stored) await original(x, r.id);
  await api("photo_done", { id: r.id }); if (plek && kind !== "merch") await api("kies_gok_plek", { id: r.id, ...plek }).catch(() => {}); if (vg) await api("kies_dubbel_vinger", { id: r.id, ...vg }).catch(() => {}); if (!x.album && kind !== "merch") Q.los = true; return "klaar";
}
let lock;
async function pump() {
  while (Q.running < (wide() ? 3 : 2)) {
    const x = Q.items.find((i) => i.st === "wacht"); if (!x) break;
    x.st = "bezig"; Q.running++;
    (async () => {
      for (let t = 0; ; t++) { if (!navigator.onLine) await new Promise((ok) => addEventListener("online", ok, { once: true })); try { x.st = await send(x); if (x.k) Rij.done(x.k); break; } catch (e) { x.got = 0; if (e.final || t >= (e.net || /verbinding/.test(e.message) ? 8 : 2) || !token) { x.st = "fout"; x.err = e.message; x.final = e.final; break; } await new Promise((r) => setTimeout(r, Math.min(60000, 1500 * 3 ** t))); } }
      Q.running--; showUp(); pump();
      if (!Q.running && !Q.items.some((i) => i.st === "wacht")) { lock?.release?.().catch(() => {}); lock = null; if (Q.los) { Q.los = false; gokTel().then(showUp); } if (S && Q.items.some((i) => i.k) && !Q.items.some((i) => i.k && i.st === "fout" && !i.final)) Rij.clear(S.me.id); if (S && ["vandaag", "fotos", "upload", "merch"].includes(view)) go(); }
    })();
  }
  showUp();
}
function enqueue(files, album) {
  if (!files.length) return;
  if (!Q.items.some((i) => ["wacht", "bezig"].includes(i.st))) Q.items = [];
  Q.items.push(...[...files].map((file) => ({ file, album, st: "wacht", got: 0 })));
  navigator.wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {});
  pump();
}
addEventListener("beforeunload", (e) => { if (Q.running) e.preventDefault(); });
const pickOne = () => new Promise((ok) => { const i = $("#pickone"); i.value = ""; i.onchange = () => ok(i.files[0]); i.click(); });

async function download(p) {
  toast("Het origineel wordt opgehaald");
  const r = await fetch(window.LUSTRUM_API, { method: "POST", headers: { "Content-Type": "application/json", "X-Lustrum-Token": token }, body: JSON.stringify({ action: "photo_original", p: { id: p.id } }) }).catch(() => null);
  if (!r?.ok) throw new Error("Het origineel kon niet worden opgehaald.");
  const a = document.createElement("a"); a.href = URL.createObjectURL(await r.blob()); a.download = `${p.taken?.slice(0, 10) ?? "foto"}_${who(p.uploader)}.${p.ext}`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}

/* ---------- uploaden vanaf een computer ---------- */
let stage = [], skipped = null, reading = 0; // klaargezet per map, nog niet verstuurd
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "").replace(/s(?=\d|$)/g, "");
const guess = (dir) => { for (const d of dir.split("/").reverse()) { const a = d && S.albums.find((x) => (norm(x.map ?? x.name) === norm(d) || norm(x.name) === norm(d))); if (a) return a.id; } return ""; };
const duur = (s) => (s < 90 ? "nog ongeveer een minuut" : s < 5400 ? `nog ongeveer ${Math.round(s / 60)} minuten` : `nog ongeveer ${(s / 3600).toFixed(1).replace(".", ",")} uur`);
screens.upload = () => {
  const l = D.left, busy = Q.items.some((x) => ["wacht", "bezig"].includes(x.st)), n = stage.reduce((a, g) => a + g.items.length, 0), size = stage.reduce((a, g) => a + g.items.reduce((b, x) => b + x.file.size, 0), 0);
  const list = [["", "Later sorteren"], ...S.albums.map((a) => [a.id, a.name])];
  return h`${wall(wide() ? "Sleep je foto's hierheen" : "Gooi je foto's erin", wide() ? "Losse foto's of hele mappen, zoveel als je wilt" : "Zoveel als je wilt", { under: h`<div class="row"><button class="b" data-a="files">Kies foto's</button><button class="b o" data-a="folder">Kies een map</button></div>` })}<div class="in">
    ${!S.drive && h`<section><h2>Nog even wachten</h2><p>${adm() ? "Koppel eerst je Google Drive, daar komen de foto's in." : "De beheerder moet eerst Google Drive koppelen. Tot die tijd kan er niets binnenkomen."}</p>${adm() && h`<button class="t" data-a="drive">Google Drive koppelen</button>`}</section>`}
    ${!busy && !stage.length && l.todo > 0 && h`<section class="stack"><h2>Je was nog niet klaar</h2><p>Vorige keer bleven er ${plural(l.todo, "foto", "foto's")} liggen. ${l.roots.length ? "Klik op verder, dan gaan we door waar je was." : "Sleep dezelfde foto's of map er nog een keer in. Wat al binnen is, slaan we over."}</p><div class="row">${l.roots.length > 0 && h`<button class="b" data-a="resume">Verder uploaden</button>`}<button class="t" data-a="forget">Laat maar zitten</button></div></section>`}
    ${reading > 0 && h`<section><h2>Mappen bekijken</h2></section>`}
    ${n > 0 ? h`<section class="stack"><div class="row sp"><h2>${plural(n, "foto", "foto's")} klaar om te uploaden</h2><button class="t mut" data-a="unstage">Alles weghalen</button></div>
      ${skipped?.done > 0 && h`<p>${plural(skipped.done, "foto was", "foto's waren")} al binnen.</p>`}${skipped?.other > 0 && h`<p>${plural(skipped.other, "ander bestand", "andere bestanden")} overgeslagen, zoals video's. De app bewaart alleen foto's.</p>`}
      <div class="groups">${stage.length > 1 && h`<div class="group"><span class="grow"><b>Alles tegelijk</b></span><select data-stage="all" aria-label="Album voor alles">${opts([["-", "Kies per map"], ...list], "-")}</select></div>`}
      ${stage.map((g, i) => h`<div class="group">${g.url ? h`<img class="thumb" src="${g.url}" alt="">` : h`<span class="thumb"></span>`}<span class="grow"><b>${g.dir.split("/").pop() || "Losse foto's"}</b><span class="mut">${plural(g.items.length, "foto", "foto's")}, ${mb(g.items.reduce((a, x) => a + x.file.size, 0))}${g.dir.includes("/") && `, uit ${g.dir.split("/").slice(0, -1).join(" / ")}`}</span></span>
        <select data-stage="${i}" aria-label="Album voor ${g.dir || "losse foto's"}">${opts([...list, ...(g.dir && !guess(g.dir) ? [["new", `Nieuw album: ${g.dir.split("/").pop().slice(0, 60)}`]] : [])], g.album)}</select><button class="t mut" data-a="unstage" data-id="${i}">Weg</button></div>`)}</div>
      <button class="b big-b" data-a="sendall" ${raw(S.drive ? "" : "disabled")}>${busy ? "Voeg toe" : "Upload"} ${plural(n, "foto", "foto's")} (${mb(size)})</button></section>` : skipped && !busy && !reading && h`<section><p>${skipped.done ? "Deze foto's zijn al binnen." : "Hier zaten geen foto's in."}</p></section>`}
    <div id="desk">${voortgang()}</div>
    ${!n && !Q.items.length && h`<section class="cols"><div><h3>Originelen graag</h3><p>Pak de foto's van je computer, je telefoon of uit een back-up. Via WhatsApp zijn ze te klein om te drukken.</p></div><div><h3>Map wordt album</h3><p>Heet je map net als een album, dan zetten we hem daar vast in. Je kunt het altijd aanpassen.</p></div><div><h3>Dubbel mag</h3><p>Foto's die er al in staan, herkennen we en slaan we over.</p></div></section>`}${!Q.items.length && full()}</div>`;
};
function voortgang() {
  if (!Q.items.length) return "";
  const c = (s) => Q.items.filter((x) => x.st === s).length, end = (x) => ["klaar", "dubbel", "fout"].includes(x.st), all = Q.items.length, over = Q.items.filter(end).length, tot = Q.items.reduce((a, x) => a + x.file.size, 0), got = Q.items.reduce((a, x) => a + (end(x) ? x.file.size : x.got), 0), busy = over < all, sec = (Date.now() - Q.t0) / 1000, small = Q.items.filter((x) => x.small && x.st === "klaar").length;
  return h`<section class="stack"><h2>${busy ? `${over} van ${all} foto's` : "Alles is binnen"}</h2>
    ${busy ? h`<progress max="${tot}" value="${got}"></progress><p>${mb(got)} van ${mb(tot)}${sec > 15 && got > 0 && `, ${duur((sec / got) * (tot - got))}`}. ${navigator.onLine ? "Laat dit tabblad openstaan. Je kunt intussen gewoon verder in de app." : "Je bent offline. We gaan vanzelf verder als je weer verbinding hebt."}</p>` : h`<p>${plural(c("klaar"), "nieuwe foto", "nieuwe foto's")}.</p>`}
    ${c("dubbel") > 0 && h`<p>${plural(c("dubbel"), "foto stond", "foto's stonden")} er al in.</p>`}${small > 0 && h`<p>${plural(small, "foto is", "foto's zijn")} te klein voor een grote afdruk. Heb je het origineel nog ergens?</p>`}${!busy && gokNieuw().length > 0 && h`<p>Van ${plural(gokNieuw().length, "foto", "foto's")} hebben we een vermoeden waar ze bij horen: ${albumlijst(gokNieuw())}.</p>`}
    ${c("fout") > 0 && h`<details open><summary>${plural(c("fout"), "foto is", "foto's zijn")} niet gelukt</summary><ul class="errs">${Q.items.filter((x) => x.st === "fout").slice(0, 200).map((x) => h`<li><b>${x.dir ? x.dir + "/" : ""}${x.file.name}</b> ${x.err}</li>`)}</ul></details>`}
    ${!busy && h`<div class="row">${c("fout") > 0 && h`<button class="b" data-a="retry">Opnieuw proberen</button>`}${gokNieuw().length > 0 && h`<button class="b ${c("fout") ? "o" : ""}" data-a="gok">Voorstel bekijken</button>`}<button class="b ${c("fout") || gokNieuw().length ? "o" : ""}" data-a="sortnow">Nu sorteren</button><button class="t" data-a="upclear">Klaar</button></div>`}</section>`;
}
async function setStage(read, resume) {
  if (view !== "upload") { location.hash = "upload"; await new Promise((r) => setTimeout(r, 50)); await go("upload"); }
  reading++; skipped = null; draw();
  let found = []; try { found = await read; } finally { reading--; }
  const me = S.me.id, left = (await Rij.left(me)).items, have = new Set([...stage.flatMap((g) => g.items), ...Q.items].map((x) => x.k)); skipped = { done: 0, other: 0 };
  for (const x of found) {
    if (!isPhoto(x.file)) { skipped.other++; continue; }
    x.k = keyOf(me, x); if (have.has(x.k)) continue; have.add(x.k);
    const old = left.get(x.k); if (old?.done) { skipped.done++; continue; }
    if (resume && !old) continue;
    let g = stage.find((y) => y.dir === x.dir); if (!g) stage.push((g = { dir: x.dir, album: old ? old.album : guess(x.dir), items: [] }));
    g.items.push(x); if (!g.url && /jpe?g|png|webp/.test(x.file.type)) g.url = URL.createObjectURL(x.file);
  }
  stage.sort((a, b) => a.dir.localeCompare(b.dir, "nl", { numeric: true }));
  if (view === "upload") draw();
}
async function sendAll() {
  const groups = stage, save = []; let made = false;
  for (const g of groups) if (g.album === "new") { g.album = (await api("album_add", { name: g.dir.split("/").pop().slice(0, 60) })).id; made = true; }
  stage = []; skipped = null; groups.forEach((g) => g.url && URL.revokeObjectURL(g.url));
  const items = groups.flatMap((g) => g.items.map((x) => ({ ...x, album: g.album, st: "wacht", got: 0 })));
  if (!Q.items.some((i) => ["wacht", "bezig"].includes(i.st))) { Q.items = []; Q.t0 = Date.now(); save.push(Rij.clear(S.me.id)); }
  save.push(Rij.add(S.me.id, items)); await Promise.race([Promise.all(save), new Promise((r) => setTimeout(r, 2000))]); // onthouden mag het uploaden nooit ophouden
  Q.items.push(...items);
  navigator.wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {});
  pump(); D.left = { items: new Map(), todo: 0, roots: [] }; if (made) await go(); else draw(); scrollTo(0, 0);
}
let own = false, depth = 0; const files = (e) => !own && S && wide() && e.dataTransfer?.types.includes("Files"), over = (on) => document.body.classList.toggle("drop", on);
addEventListener("dragstart", () => { own = true; }); addEventListener("dragend", () => { own = false; });
addEventListener("dragenter", (e) => { if (files(e)) { e.preventDefault(); depth++; over(true); } });
addEventListener("dragover", (e) => { if (files(e)) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } });
addEventListener("dragleave", (e) => { if (files(e) && --depth <= 0) { depth = 0; over(false); } });
addEventListener("drop", (e) => { if (!files(e)) return; e.preventDefault(); depth = 0; over(false); $("#sheet").close(); $("#viewer").close(); setStage(readDrop(e.dataTransfer)).catch((x) => toast(x.message)); });
addEventListener("online", () => showUp()); addEventListener("offline", () => showUp());

/* ---------- snel sorteren op een computer ---------- */
let hot = null, anchor = null; const undo = [];
const keys = () => (hot ??= (() => { const r = store.get("recent", []); return [...S.albums].sort((a, b) => (r.indexOf(a.id) + 1 || 99) - (r.indexOf(b.id) + 1 || 99)).map((a) => a.id); })());
function sorteer() {
  const sel = P.photos.filter((p) => picked.has(p.id)), k = keys(), all = (f) => pr(sel.length > 0 && sel.every(f)), off = raw(sel.length ? "" : "disabled"), al = [...S.albums].sort((a, b) => (k.indexOf(a.id) + 1 || 99) - (k.indexOf(b.id) + 1 || 99));
  return h`<aside class="selbar side"><div class="row sp"><h2>${sel.length ? `${sel.length} gekozen` : "Kies foto's"}</h2><button class="t" data-a="select">Klaar</button></div>
    <p>${sel.length ? "Dubbelklik op een foto om hem groot te zien." : "Klik op een foto. Houd Shift ingedrukt voor een hele rij, of kies alles met Ctrl of Cmd en A."}</p>
    <div class="row"><button class="t" data-a="pickall">Alles in beeld</button>${sel.length > 0 && h`<button class="t" data-a="picknone">Niets</button>`}${undo.length > 0 && h`<button class="t" data-a="undo">Ongedaan maken</button>`}</div>
    <h3>Albums, meer mag ook</h3><div class="alb">${al.map((a, i) => h`<button data-a="put" data-id="${a.id}" ${all((p) => p.albums.includes(a.id))} ${off}>${i < 9 ? h`<kbd>${i + 1}</kbd>` : h`<kbd></kbd>`}${a.name}</button>`)}</div>
    <h3>Wie staan erop?</h3><div class="chips wrap">${S.members.map((m) => h`<button class="chip" data-a="tag" data-id="${m.id}" ${all((p) => p.people.includes(m.id))} ${off}>${m.name}</button>`)}</div>
    ${red() && h`<h3>In het boek?</h3><div class="chips wrap">${[["ja", "Ja", "J"], ["misschien", "Misschien", "M"], ["nee", "Nee", "N"]].map(([v, t, l]) => h`<button class="chip" data-a="book" data-id="${v}" ${all((p) => p.book === v)} ${off}>${t} <kbd>${l}</kbd></button>`)}</div>`}
    ${sel.length > 0 && h`<button class="t" data-a="bulkdel">Verwijderen</button>`}</aside>`;
}
function showPick() { if (!wide()) return draw(); $$(".grid .tile").forEach((t) => t.setAttribute("aria-pressed", picked.has(t.dataset.id))); const s = $(".selbar"), y = s.scrollTop; s.outerHTML = val(sorteer()); $(".selbar").scrollTop = y; }
function pick(id, range) {
  const at = P.photos.findIndex((p) => p.id === id), from = P.photos.findIndex((p) => p.id === anchor);
  if (range && from >= 0) for (let i = Math.min(at, from); i <= Math.max(at, from); i++) picked.add(P.photos[i].id); else picked.has(id) ? picked.delete(id) : picked.add(id);
  anchor = id; showPick();
}
const split = (l, f) => Object.entries(Object.groupBy ? Object.groupBy(l, f) : l.reduce((a, p) => ((a[f(p)] ??= []).push(p), a), {}));
async function assign(change, back, apply, msg) {
  const sel = P.photos.filter((p) => picked.has(p.id)); if (!sel.length) return; const b = back(sel);
  await api("photo_edit", { ids: sel.map((p) => p.id), ...change }); undo.push(b); if (undo.length > 30) undo.shift(); sel.forEach(apply); toast(msg(plural(sel.length, "foto", "foto's")));
}
addEventListener("dblclick", (e) => { const t = e.target.closest(".tile"); if (!t || !picked || view !== "fotos") return; L = P.photos; viewer(L.findIndex((p) => p.id === t.dataset.id)); });
addEventListener("keydown", (e) => {
  if (!picked || view !== "fotos" || !wide() || $("#sheet").open || $("#viewer").open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.altKey) return;
  const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey, f = c ? { a: () => A.pickall(), z: () => A.undo() }[k] : k === "escape" ? () => (picked.size ? A.picknone() : A.select()) : /^[1-9]$/.test(k) ? () => A.put({ id: keys()[k - 1] }) : red() && { j: () => A.book({ id: "ja" }), m: () => A.book({ id: "misschien" }), n: () => A.book({ id: "nee" }) }[k];
  if (!f || e.repeat) return; e.preventDefault(); Promise.resolve(f()).catch((x) => toast(x.message));
});

/* ---------- knoppen ---------- */
const A = {
  reload: () => go(), iam: (d) => { login({ ...login.step, err: "", pick: d.id ? login.step.members.find((m) => m.id === d.id) : {} }); }, back: () => login({ members: login.step.members }),
  upload: () => wide() ? void (location.hash = "upload") : sheet({ title: "Foto's uploaden", body: h`<p>Kies foto's uit je fotorol. We bewaren het originele bestand, zodat het scherp genoeg is voor druk. Foto's uit WhatsApp zijn daar te klein voor.</p><label>Album<select id="u-album">${opts([["", "Weet ik niet, doe een voorstel"], ...S.albums.map((a) => [a.id, a.name])], ["", "geen"].includes(F.album) ? "" : F.album)}</select></label><button class="b" id="u-go">Kies foto's</button>${/Android/.test(navigator.userAgent) && h`<button class="b o" id="u-breed">Kies via galerij of bestanden</button><p class="mut">Met de tweede knop kies je zelf de app waarin je zoekt, zoals je galerij.</p>`}` }, (s) => { $("#u-go", s).onclick = () => { const al = $("#u-album", s).value; kiesbestanden((l) => enqueue(l, al)); s.close(); }; if ($("#u-breed", s)) $("#u-breed", s).onclick = () => { const al = $("#u-album", s).value; kiesbestanden((l) => enqueue(l, al), true); s.close(); }; }),
  upclear: () => { Q.items = []; showUp(); }, upstop: () => { Q.kiest = false; showUp(); },
  mijnfotos: () => { F = { ...F, album: "", person: "", uploader: S.me.id, year: "", book: "", q: "", sort: "nieuw" }; P = { total: 0, photos: [] }; Q.items = []; showUp(); if (view === "fotos") return go(); location.hash = "fotos"; }, retry: () => { Q.items.forEach((x) => { if (x.st === "fout") x.st = "wacht"; }); pump(); },
  async files() {
    if (!window.showOpenFilePicker) { const i = $("#pick"); i.value = ""; i.onchange = () => setStage(readInput(i.files)); return i.click(); }
    let l; try { l = await showOpenFilePicker({ multiple: true }); } catch { return; } setStage(Promise.all(l.map(async (x) => ({ file: await x.getFile(), dir: "" }))));
  },
  async folder() {
    if (!window.showDirectoryPicker) { const i = $("#pickdir"); i.value = ""; i.onchange = () => setStage(readInput(i.files)); return i.click(); }
    let d; try { d = await showDirectoryPicker(); } catch { return; } setStage(readHandle(d));
  },
  unstage: (d) => { const w = d.id === undefined ? stage.splice(0) : stage.splice(+d.id, 1); w.forEach((g) => g.url && URL.revokeObjectURL(g.url)); skipped = null; draw(); },
  sendall: () => sendAll(), async forget() { await Rij.clear(S.me.id); go(); },
  async resume() {
    const ok = []; for (const x of D.left.roots) if ((await x.requestPermission({ mode: "read" }).catch(() => "")) === "granted") ok.push(x);
    if (!ok.length) return toast("De browser mag de map niet meer lezen. Sleep hem er nog een keer in.");
    await setStage(Promise.all(ok.map((x) => readHandle(x).catch(() => []))).then((l) => l.flat()), true);
    if (stage.length) { const s = stage; stage = []; const it = s.flatMap((g) => g.items.map((x) => ({ ...x, album: D.left.items.get(x.k)?.album ?? "", st: "wacht", got: 0 }))); s.forEach((g) => g.url && URL.revokeObjectURL(g.url)); Q.items = it; Q.t0 = Date.now(); skipped = null; pump(); draw(); } else toast("De foto's staan niet meer in die map.");
  },
  async sortnow() {
    const t = (await api("photos", { album: "geen", uploader: S.me.id, limit: 1 })).total; // alles al in een album? dan de nieuwste foto's, om te taggen
    F = { ...F, album: t ? "geen" : "", person: "", uploader: S.me.id, year: "", book: "", q: "", sort: t ? "oud" : "nieuw" }; P.photos = []; Q.items = []; sortNext = true; location.hash = "fotos";
  },
  async put(d) {
    const a = S.albums.find((x) => x.id === d.id); if (!a || !picked.size) return;
    const sel = P.photos.filter((p) => picked.has(p.id)), er = sel.filter((p) => p.albums.includes(a.id)), af = er.length === sel.length, l = (af ? er : sel.filter((p) => !er.includes(p))).map((p) => p.id);
    await api("kies_album", { ids: l, [af ? "af" : "bij"]: a.id }); undo.push([{ kies: { ids: l, [af ? "bij" : "af"]: a.id } }]); if (undo.length > 30) undo.shift(); toast(`${plural(l.length, "foto", "foto's")} ${af ? "uit" : "in"} ${a.name}`);
    store.set("recent", [a.id, ...store.get("recent", []).filter((x) => x !== a.id)].slice(0, 9)); picked = new Set(); return go();
  },
  async book(d) { await assign({ book: d.id }, (s) => split(s, (p) => p.book).map(([k, l]) => ({ ids: l.map((p) => p.id), book: k })), (p) => { p.book = d.id; }, (n) => `${n}: ${{ ja: "in het boek", misschien: "misschien in het boek", nee: "niet in het boek" }[d.id]}`); draw(); },
  kies: (d) => kiesZet(d.id), kiesback: () => { if (K.i > 0) { K.i--; draw(); } }, kiesskip: () => { if (K.l[K.i]) { K.skip.add(K.l[K.i].id); K.i++; kiesLaden(); draw(); } },
  // eerst om toestemming vragen (dat mag alleen meteen na een tik), dan pas de rest
  async meldaan() { if ((await Notification.requestPermission()) !== "granted") { store.set("meldweg", 1); toast("Meldingen blijven uit."); } else { toast("Even geduld"); await meldZet(true); toast("Meldingen staan aan. Je krijgt zo een eerste bericht."); } if ($("#sheet").open) $("#sheet").close(); draw(); },
  async meldaf() { await meldAf(); if ($("#sheet").open) $("#sheet").close(); draw(); toast("Meldingen staan uit op dit apparaat."); }, meldweg: () => { store.set("meldweg", 1); $("#sheet").close(); draw(); toast("Je vindt het nog bij Instellingen."); },
  meldvraag: () => sheet({ title: "Meldingen", body: h`<div class="stack">${meldBlok()}<button class="t mut" data-a="meldweg">Laat deze tip niet meer zien</button></div>` }),
  app: () => (window.appvraag ? appVraag() : appVenster()), appja: () => appVraag(), appweg: () => { store.set("appweg", 1); $("#sheet").close(); draw(); toast("Je vindt de knop nog bij Instellingen."); },
  bakzet: ({ id }) => bakZet(id), bakover: () => { B.i++; draw(); }, bakweer: () => go(), bakgroot: () => { L = D.photos.filter((x) => !x.film); viewer(L.indexOf(D.photos[B.i])); },
  bakander: () => sheet({ title: "Welk album dan wel?", body: h`<form id="bander"><label>Album<select id="ba">${opts(S.albums.filter((a) => !BAK.includes(a.name)).map((a) => [a.id, a.name]))}</select></label><button class="b">Zet hem erin</button></form>` }, (s) => { $("#bander", s).onsubmit = async (e) => { e.preventDefault(); const n = $("#ba", s).value; s.close(); try { await bakZet(n); } catch (x) { toast(x.message); } }; }),
  indelen: () => { W.gedaan = 0; location.hash = "indelen"; }, wiezet: ({ id }) => { W.sel.has(id) ? W.sel.delete(id) : W.sel.add(id); const b = $(`[data-a="wiezet"][data-id="${id}"]`); b.setAttribute("aria-pressed", W.sel.has(id)); $('[data-a="wieklaar"]').disabled = !W.sel.size; },
  wieklaar: () => wieDoor("namen"), wieniemand: () => wieDoor("niemand"), wieover: () => wieDoor(), wieterug: () => { if (W.i > 0) { W.i--; W.sel = null; W.over.delete(W.l[W.i].id); draw(); } }, wiegroot: () => { L = W.l; viewer(W.i); }, wieweer: () => go(),
  gok: () => { Q.items.some((x) => ["wacht", "bezig"].includes(x.st)) || (Q.items = []); showUp(); if (view === "gok") return go(); location.hash = "gok"; }, gokgroot: ({ id }) => { L = gokGroep(id); viewer(0); },
  goktik: ({ id }) => { GO.weg.has(id) ? GO.weg.delete(id) : GO.weg.add(id); const y = scrollY; draw(); scrollTo(0, y); }, gokja: ({ id }) => gokZet(id, id),
  gokander: ({ id }) => sheet({ title: "Welk album dan wel?", body: h`<form id="gander"><label>Album<select id="ga">${opts(S.albums.filter((a) => a.id !== id).map((a) => [a.id, a.name]))}</select></label><button class="b">Zet ze erin</button></form>` }, (s) => { $("#gander", s).onsubmit = async (e) => { e.preventDefault(); const n = $("#ga", s).value; s.close(); try { await gokZet(id, n); } catch (x) { toast(x.message); } }; }),
  async goknee({ id }) { const ids = gokGroep(id).map((p) => p.id); await api("kies_gok_nee", { ids, album: id }); undo.push([{ gok: { ids, album: id, aan: false } }]); toast("Oké, dit stellen we niet meer voor."); gokKlaar(ids); },
  async vgok({ id }) { const p = L[cur], al = GOK[p.id]?.album; if (!al) return; if (id === "ja") { await A.valbum({ id: al }); gokKlaar([p.id]); } else { await api("kies_gok_nee", { ids: [p.id], album: al }); gokKlaar([p.id]); viewer(cur); } },
  async kiesagain() { K.skip = new Set(); await go(); }, kiesgroot: () => { L = K.l; viewer(K.i); },
  async tag(d) {
    const sel = P.photos.filter((p) => picked.has(p.id)), has = sel.filter((p) => p.people.includes(d.id)), off = has.length === sel.length;
    await assign({ [off ? "removePeople" : "addPeople"]: [d.id] }, () => [{ ids: (off ? sel : sel.filter((p) => !p.people.includes(d.id))).map((p) => p.id), [off ? "addPeople" : "removePeople"]: [d.id] }], (p) => { p.people = off ? p.people.filter((x) => x !== d.id) : [...new Set([...p.people, d.id])]; }, (n) => `${who(d.id)} ${off ? "weg van" : "op"} ${n}`); showPick();
  },
  async dagander({ id }) { await api("kies_dag_ander", { id }); toast("Iedereen ziet nu deze foto."); return go(); },
  async undo() { const u = undo.pop(); if (!u) return; for (const x of u) x.kies ? await api("kies_album", x.kies) : x.film ? await api("kies_film_plek", x.film) : x.gok ? await api("kies_gok_nee", x.gok) : await api("photo_edit", x); toast("Teruggezet."); return go(); },
  sort: () => { F = { ...F, album: "geen", person: "", uploader: "", year: "", book: "", q: "" }; P.photos = []; if (view === "fotos") return go(); location.hash = "fotos"; },
  tab: (d) => { const w = d.w; sub[w] = d.id; const vast = w === "merch" || w === "polls"; if (!vast) store.set("sub-" + w, d.id); if (view === w) return vast ? draw() : go(); location.hash = w; },
  // Oude merch gaat naar het album Merch, hetzelfde als de map Merch in Drive.
  async merchfoto() { const { id } = D.oudId ? { id: D.oudId } : await api("album_add", { name: "Merch" }); kiesbestanden((l) => enqueue(l, id)); },
  sticker: ({ id }) => { const p = D.oud.find((x) => x.id === id); sheet({ title: p.caption, body: h`<div class="stack stickergroot"><img src="${STICK[p.beeld]}" alt="${p.caption}"><p class="mut">${merchdt(p) || "Datum onbekend"}</p></div>` }); },
  film({ id, al, af }) {
    const l = D.films.filter((x) => (!al || x.album === al) && (!af || filmaf(x))); let i = l.findIndex((x) => x.id === id);
    const s = sheet({ title: "Filmpje", body: h`<div id="film"></div>` }), toon = () => { const x = l[i], open = x.yt ? `https://www.youtube.com/watch?v=${x.id}` : `https://drive.google.com/file/d/${x.id}/view`;
      $("#film", s).innerHTML = h`<div class="filmvak">${x.yt ? h`<iframe src="https://www.youtube-nocookie.com/embed/${x.id}?playsinline=1&rel=0" title="Filmpje uit ${x.naam}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>` : h`<iframe src="https://drive.google.com/file/d/${x.id}/preview" title="Filmpje uit ${x.naam}" allow="autoplay; fullscreen" allowfullscreen></iframe>`}</div><div class="row sp"><span>${[x.titel, x.naam].filter(Boolean).join(", ")}${l.length > 1 && `, ${i + 1} van ${l.length}`}</span>${l.length > 1 && h`<span class="row"><button class="t" data-f="-1" ${raw(i ? "" : "disabled")}>Vorige</button><button class="t" data-f="1" ${raw(i < l.length - 1 ? "" : "disabled")}>Volgende</button></span>`}</div><div class="row sp"><p class="mut">Speelt het niet? <a class="t" href="${open}" target="_blank" rel="noopener noreferrer">Open het in ${x.yt ? "YouTube" : "Google Drive"}</a></p>${x.yt && red() && h`<button class="t mut" data-a="filmweg" data-id="${x.id}">Van de site halen</button>`}</div>`.raw; };
    toon(); $("#film", s).onclick = (e) => { const b = e.target.closest("[data-f]"); if (b) { i += +b.dataset.f; toon(); } }; s.addEventListener("close", () => $("#film", s)?.replaceChildren(), { once: true });
  },
  filmbij() {
    const s = sheet({ title: "YouTube toevoegen", body: h`<form id="fy"><label>Plak de link<textarea id="fy-l" rows="4" required placeholder="https://youtu.be/..."></textarea></label><p class="mut">Meer filmpjes van hetzelfde album? Zet elke link op een eigen regel. Een filmpje mag op YouTube op verborgen staan, maar niet op privé.</p>
      <label>Naam (mag leeg)<input id="fy-t" maxlength="60" placeholder="De reveal"></label><label>Waar hoort het bij?<select id="fy-a" required>${opts([["", "Kies een album"], ...S.albums.map((a) => [a.id, a.name])], F.album)}</select></label><button class="b">Op de site zetten</button></form>` });
    $("#fy", s).onsubmit = async (e) => { e.preventDefault(); const k = $("#fy .b", s); k.disabled = true; try { const { n } = await api("kies_film_zet", { links: $("#fy-l", s).value, titel: $("#fy-t", s).value, album: $("#fy-a", s).value }); s.close(); toast(`${plural(n, "filmpje staat", "filmpjes staan")} op de site.`); go(); } catch (x) { toast(x.message); k.disabled = false; } };
  },
  async filmopen() { if (!(await sure("Aanzetten voor iedereen?", "De hele club ziet dan alle filmpjes uit je Drive.", "Aanzetten"))) return; await api("kies_film_open"); toast("Iedereen ziet de filmpjes nu."); return go(); },
  async filmweg({ id }) { if (!(await sure("Van de site halen?", "Op YouTube blijft het filmpje gewoon staan.", "Weghalen"))) return; await api("kies_film_weg", { id }); toast("Weggehaald."); return go(); },
  tijdnaar: ({ id }) => $("#j-" + id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }),
  tijdreis: ({ id }) => tijdblad({ ...D.momenten.find((e) => e.id === id) }), tijdzet({ id }) { const e = D.momenten.find((x) => x.id === id), p = e && D.foto[e.fotos[0]]; tijdblad(e ? { ...e, photo: p?.id, beeld: p?.s } : { naam: "", tekst: "", van: "", prec: "" }); },
  vraagzet: ({ id }) => vraagblad(D.vragen.find((v) => v.id === id) ?? { tekst: "", kop: D.vragen.at(-1)?.kop ?? "", soort: "lid", opties: [] }),
  async vraagschuif({ id, op }) { await api("kies_vraag_schuif", { id, op: op === "true" }); return go(); }, async vraagterug({ id }) { await api("kies_vraag_weg", { id, weg: false }); toast("Teruggezet."); return go(); },
  async vraagopen() { const o = !D.open; if (!(await sure(o ? "Openen voor de club?" : "Vragenlijst sluiten?", o ? "Iedereen kan de vragen dan zien en invullen." : "Alleen de commissie ziet hem dan nog. Antwoorden blijven bewaard.", o ? "Openen" : "Sluiten"))) return; await api("kies_vraag_open", { open: o }); toast(o ? "De vragenlijst is open." : "De vragenlijst is dicht."); return go(); },
  async vraaglees({ id }) { const r = await api("kies_vraag_lees", { lid: id }); sheet({ title: who(id), body: h`<dl class="vra">${r.antwoorden.map((x) => h`<dt>${x.tekst}</dt><dd>${x.antwoord}</dd>`)}</dl>` }); },
  merchdatum(d) {
    const p = D.oud.find((x) => x.id === d.id), [j, m, dg] = (p.wanneer || p.taken?.slice(0, 4) || "").split("-"), nu = +S.today.slice(0, 4), jaren = [...new Set([...Array.from({ length: nu - 2017 }, (_, i) => String(nu + 1 - i)), ...(j ? [j] : [])])].sort().reverse();
    sheet({ title: "Van wanneer is dit?", body: h`<form id="md"><label>Wat is het? (mag leeg)<input id="md-n" maxlength="300" value="${p.caption}" placeholder="Clubtrui"></label><label>Jaar<select id="md-j">${opts([["", "Weet ik niet"], ...jaren.map((x) => [x, x])], j ?? "")}</select></label>
      <label>Maand (mag leeg)<select id="md-m">${opts([["", "Alleen het jaar"], ...Array.from({ length: 12 }, (_, i) => [String(i + 1).padStart(2, "0"), dt(`2026-${String(i + 1).padStart(2, "0")}-01`, { month: "long" })])], m ?? "")}</select></label><label id="md-dl">Dag (mag leeg)<select id="md-d">${opts([["", "Geen dag"], ...Array.from({ length: 31 }, (_, i) => [String(i + 1).padStart(2, "0"), String(i + 1)])], dg ?? "")}</select></label><button class="b">Opslaan</button></form>` }, (s) => {
      const J = $("#md-j", s), M = $("#md-m", s), T = $("#md-d", s), zie = () => { M.disabled = !J.value; T.disabled = !J.value || !M.value; }; J.onchange = M.onchange = zie; zie();
      $("#md", s).onsubmit = async (e) => { e.preventDefault(); const w = [J.value, J.value && M.value, J.value && M.value && T.value].filter(Boolean).join("-"), n = $("#md-n", s).value; try { await api("kies_merch_datum", { id: p.id, wanneer: w, ...(p.beeld && { titel: n }) }); if (!p.beeld && n !== p.caption) await api("photo_edit", { ids: [p.id], caption: n }); s.close(); toast("Opgeslagen."); go(); } catch (x) { toast(x.message); } };
    });
  },
  merchalles: () => { F = { ...F, album: D.oudId, person: "", uploader: "", year: "", book: "", q: "" }; P.photos = []; location.hash = "fotos"; },
  album: (d) => { F.album = d.id === "alles" ? "" : d.id; return refilter(); }, clear: () => { F = { album: "", person: "", uploader: "", year: "", book: "", q: "", sort: F.sort }; return refilter(); },
  async more() { await loadPhotos(true); draw(); },
  select: () => { picked = picked ? null : new Set(); hot = null; draw(); }, pickall: () => { P.photos.forEach((p) => picked.add(p.id)); showPick(); }, picknone: () => { picked = new Set(); showPick(); },
  tile: (d, e) => { if (picked) pick(d.id, e?.shiftKey); else { L = P.photos; viewer(L.findIndex((p) => p.id === d.id)); } },
  open: (d) => { L = S[d.src]; viewer(L.findIndex((p) => p.id === d.id)); },
  async like(d) { await api("photo_like", { id: d.id }); for (const p of new Set([...L, ...S.day, ...P.photos].filter((x) => x.id === d.id))) { p.liked = !p.liked; p.likes += p.liked ? 1 : -1; } $("#viewer").open ? viewer(cur) : draw(); },
  vclose: () => $("#viewer").close(), sclose: () => $("#sheet").close(), vprev: () => viewer(Math.max(0, cur - 1)),
  async vnext() { if (cur >= L.length - 2 && L === P.photos && P.photos.length < P.total) { await loadPhotos(true); L = P.photos; } viewer(Math.min(L.length - 1, cur + 1)); },
  async vbook(d) { const p = L[cur], b = p.book === d.id ? "nieuw" : d.id; await change({ book: b }); p.book = b; viewer(cur); },
  async valbum(d) { const p = L[cur], af = p.albums.includes(d.id); await api("kies_album", { ids: [p.id], [af ? "af" : "bij"]: d.id }); p.albums = af ? p.albums.filter((x) => x !== d.id) : [...p.albums, d.id]; if (!af) { const k = S.albums.find((x) => x.id === p.album && (x.name === BAK[2] || x.name === BAK[3] && /wintersport/i.test(S.albums.find((y) => y.id === d.id)?.name) || BAK.includes(x.name) && S.albums.find((y) => y.id === d.id)?.name.startsWith(x.name.slice(0, -2)))); if (k) p.albums = p.albums.filter((x) => x !== k.id); } p.album = p.albums[0] ?? null; if (!af && F.album === "geen" && L === P.photos && cur < L.length - 1) { toast(`In ${S.albums.find((x) => x.id === d.id).name} gezet`); return A.vnext(); } const y = $("#viewer").scrollTop; viewer(cur); $("#viewer").scrollTop = y; },
  async vperson(d) { const p = L[cur], on = p.people.includes(d.id); await change({ [on ? "removePeople" : "addPeople"]: [d.id] }); p.people = on ? p.people.filter((x) => x !== d.id) : [...p.people, d.id]; const y = $("#viewer").scrollTop; viewer(cur); $("#viewer").scrollTop = y; },
  newalbum: () => sheet({ title: "Nieuw album", body: h`<form id="nalbum"><label>Naam<input id="na" maxlength="60" required></label><button class="b">Maken</button></form>` }, (s) => { $("#nalbum", s).onsubmit = async (e) => { e.preventDefault(); try { const { id } = await api("album_add", { name: $("#na").value }); const home = await api("home"); S.albums = home.albums; s.close(); if (!L[cur].albums.includes(id)) await A.valbum({ id }); else viewer(cur); } catch (x) { toast(x.message); } }; }),
  zelfde: (d) => A.paar(d, true), anders: (d) => A.paar(d, false),
  async paar(d, zelfde) { const [a, b] = [d.x, d.y].sort(); await api("kies_dubbel_zet", { a, b, zelfde }); toast(zelfde ? "Samengevoegd." : "Beide blijven staan."); return go(); },
  plaats(d) {
    const a = S.albums.find((x) => x.id === d.id);
    sheet({ title: a.soort, body: h`<form id="pl"><label>Waar was het?<input id="pl-n" maxlength="60" value="${a.plaats}" placeholder="Plaats of land"></label><p class="mut">${a.soort} blijft er altijd bij staan.</p><button class="b">Opslaan</button></form>` }, (s) => { $("#pl", s).onsubmit = async (e) => { e.preventDefault(); try { await api("kies_plaats", { album: a.id, plaats: $("#pl-n", s).value }); s.close(); toast("Opgeslagen."); go(); } catch (x) { toast(x.message); } }; });
  },
  orig: () => download(L[cur]),
  async vdel() { if (!(await sure("Foto verwijderen?", "Het origineel gaat naar de prullenbak van Google Drive en is daar nog 30 dagen terug te halen.", "Verwijderen"))) return; await change({}, "photo_delete"); $("#viewer").close(); toast("Foto verwijderd."); go(); },
  bulk(d) {
    const ids = [...picked], done = async (p) => { p.leeg || p.bij ? await api("kies_album", { ids, ...p }) : await api("photo_edit", { ids, ...p }); $("#sheet").close(); toast(`${plural(ids.length, "foto", "foto's")} aangepast.`); picked = new Set(); go(); };
    const lists = { album: ["Zet ook in welk album?", [...S.albums.map((a) => [a.id, a.name]), ["", "Uit alle albums"]], (v) => (v ? { bij: v } : { leeg: true })], people: ["Wie staat erop?", S.members.map((m) => [m.id, m.name]), null], book: ["In het boek?", [["ja", "Ja"], ["misschien", "Misschien"], ["nee", "Nee"], ["nieuw", "Nog niet gekozen"]], (v) => ({ book: v })] }, [title, l, f] = lists[d.id];
    sheet({ title, body: h`<div class="chips wrap">${l.map(([k, t]) => h`<button class="chip" data-v="${k}" ${pr(false)}>${t}</button>`)}</div>${!f && h`<button class="b" id="ok">Toevoegen</button>`}` }, (s) => {
      const err = (p) => p.catch((e) => toast(e.message));
      $$("[data-v]", s).forEach((b) => (b.onclick = () => (f ? err(done(f(b.dataset.v))) : b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"))));
      if (!f) $("#ok", s).onclick = () => { const x = $$('[aria-pressed="true"]', s).map((b) => b.dataset.v); if (x.length) err(done({ addPeople: x })); };
    });
  },
  async bulkdel() { if (!(await sure(`${plural(picked.size, "foto", "foto's")} verwijderen?`, red() ? "De originelen gaan naar de prullenbak van Google Drive en zijn daar nog 30 dagen terug te halen." : "Alleen je eigen foto's gaan weg. De originelen staan nog 30 dagen in de prullenbak van Google Drive.", "Verwijderen"))) return; const r = await api("photo_delete", { ids: [...picked] }); toast(`${plural(r.deleted.length, "foto", "foto's")} verwijderd.`); picked = new Set(); go(); },
  async vote(d) { const q = D.polls.find((x) => x.id === d.poll), on = q.options.filter((o) => o.mine).map((o) => o.id), has = on.includes(d.id); await api("poll_vote", { id: q.id, options: has ? on.filter((x) => x !== d.id) : q.multi ? [...on, d.id] : [d.id] }); return go(); },
  async pollclose(d) { await api("poll_close", { id: d.id }); go(); }, async polldel(d) { if (await sure("Lijstje verwijderen?", "Alle stemmen gaan ook weg.", "Verwijderen")) { await api("poll_delete", { id: d.id }); go(); } },
  newpoll: (d) => sheet({ title: "Nieuw lijstje", body: h`<form id="np"><label>Waarop zetten we iedereen op volgorde?<input id="np-q" maxlength="200" placeholder="Vaakst te laat" required value="${d?.q}"></label><p class="mut">Iedereen rangschikt alle ${S.members.length} clubgenoten. Nummer 1 past er het best bij. Niemand ziet dat dit lijstje van jou komt.</p><label>Open tot en met (mag leeg)<input id="np-d" type="date" min="${S.today}"></label><button class="b">Plaatsen</button></form>` }, (s) => {
    $("#np", s).onsubmit = async (e) => { e.preventDefault(); try { sub.polls = "stem"; await api("kies_rang_add", { vraag: $("#np-q").value, closes: $("#np-d").value || null }); s.close(); go(); } catch (x) { toast(x.message); } };
  }),
  rang(d) { const q = D.rang.find((x) => x.id === d.id); rangschik(q, sheet({ title: q.vraag, body: h`<p class="mut">Nummer 1 past er het best bij. Tik de namen aan van 1 tot ${S.members.length}; slepen kan daarna nog. Niemand ziet jouw eigen volgorde.</p><div id="rang"></div>` })); },
  async rangsluit(d) { if (await sure("Lijstje sluiten?", "Daarna kan niemand zijn volgorde nog inleveren of aanpassen. Iedereen ziet dan de uitslag.", "Sluiten")) { await api("kies_rang_sluit", { id: d.id }); go(); } },
  async rangweg(d) { if (await sure("Lijstje weghalen?", "Het verdwijnt voor iedereen, met alle volgordes erbij.", "Weghalen")) { await api("kies_rang_weg", { id: d.id }); go(); } },
  async vaklike(d) { await api("kies_vak_like", { id: d.id }); go(); },
  async vakweg(d) { if (await sure("Voorspelling weghalen?", "Hij verdwijnt voor iedereen.", "Weghalen")) { await api("kies_vak_weg", { id: d.id, code: geheim[d.id] }); go(); } },
  datum: (d) => sheet({ title: d.id === "weekend" ? "Wanneer is het weekend?" : "Wanneer is de vakantie?", body: h`<form id="df"><label>Eerste dag<input id="df-d" type="date" value="${d.id === "weekend" ? S.weekend : S.holiday}"></label><p class="mut">Leeg laten kan ook, dan staat er dat de datum nog volgt.</p><button class="b">Opslaan</button></form>` }, (s) => { $("#df", s).onsubmit = async (e) => { e.preventDefault(); try { await api("kies_vak_datum", { wat: d.id, datum: $("#df-d").value || null }); s.close(); go(); } catch (x) { toast(x.message); } }; }),
  vakpoll: (d) => { const q = D.polls.find((x) => x.id === d.id); return sheet({ title: q ? "Vraag bewerken" : "Nieuwe vakantievraag", body: h`<form id="vp"><label>Vraag<input id="vp-q" maxlength="200" required value="${q?.question}" placeholder="Wie gaat op zijn bek?"></label>
    ${q && h`<fieldset><legend>Antwoorden</legend>${q.options.map((o) => h`<input data-o="${o.id}" maxlength="120" value="${o.label}" aria-label="Antwoord">`)}</fieldset><p class="mut">Stemmen blijven bij hun antwoord staan. Maak je een antwoord leeg, dan verdwijnt het en tellen die stemmen niet meer mee.</p>`}
    <label>${q ? "Antwoorden erbij" : "Antwoorden"}, één per regel<textarea id="vp-o" rows="${q ? 2 : 5}" ${raw(q ? "" : "required")}></textarea></label>${!q && h`<button type="button" class="t" id="vp-all">Zet alle clubgenoten erin</button>`}
    <label>Open tot en met (mag leeg)<input id="vp-d" type="date" value="${q?.closes ? localStamp(new Date(q.closes) - 1).slice(0, 10) : ""}"></label>${!q?.multi && h`<label class="ck"><input type="checkbox" id="vp-m">Meer antwoorden mogelijk</label>`}<button class="b">${q ? "Opslaan" : "Plaatsen"}</button></form>` }, (s) => {
    if (!q) $("#vp-all", s).onclick = () => { $("#vp-o", s).value = S.members.map((m) => m.name).join("\n"); };
    $("#vp", s).onsubmit = async (e) => { e.preventDefault(); try { await api("kies_vak_poll", { id: q?.id, question: $("#vp-q").value, multi: !!$("#vp-m")?.checked, closes: $("#vp-d").value || null, options: [...$$("[data-o]", s).map((x) => ({ id: x.dataset.o, label: x.value })), ...$("#vp-o").value.split("\n").map((label) => ({ label }))] }); s.close(); go(); } catch (x) { toast(x.message); } };
  }); },
  async lijststem(d) { await api("kies_lijst_stem", { id: d.id }); go(); }, async lijstboek(d) { await api("kies_lijst_boek", { id: d.id }); go(); },
  async lijstweg(d) { if (await sure("Idee weghalen?", "Het verdwijnt voor iedereen, met de stemmen erbij.", "Weghalen")) { await api("kies_lijst_weg", { id: d.id }); go(); } },
  async merchvote(d) { await api("merch_vote", { id: d.id }); go(); }, async merchdel(d) { if (await sure("Idee verwijderen?", "De stemmen gaan ook weg.", "Verwijderen")) { await api("merch_delete", { id: d.id }); go(); } },
  newmerch: () => sheet({ title: "Merch-idee insturen", body: h`<form id="nm"><label>Wat is het?<input id="nm-t" maxlength="80" required></label><label>Toelichting (mag leeg)<textarea id="nm-b" rows="3" maxlength="600"></textarea></label><label>Schets of voorbeeld (mag leeg)<input type="file" id="nm-f" accept="image/*"></label><button class="b">Insturen</button></form>` }, (s) => {
    $("#nm", s).onsubmit = async (e) => { e.preventDefault(); const b = $(".b", s); b.disabled = true; try { const f = $("#nm-f").files[0], x = f && { file: f, got: 0 }; if (x) await send(x, "merch"); await api("merch_add", { title: $("#nm-t").value, body: $("#nm-b").value, photo: x?.id ?? null }); s.close(); go(); } catch (y) { toast(y.message); b.disabled = false; } };
  }),
  async claim(d) { await api("pack_claim", { id: d.id }); go(); }, async packdel(d) { await api("pack_delete", { id: d.id }); go(); },
  async lock() { await api("loc_admin", { locked: !D.locked }); go(); }, async correct(d) { await api("loc_admin", { correct: d.id }); go(); },
  async nieuwste() {
    if (Q.items.some((x) => ["wacht", "bezig"].includes(x.st))) return toast("Je foto's worden nog geüpload. Doe het daarna.");
    let n = 0; try { n = await haalNieuw(); } catch { return toast("Geen verbinding. Probeer het zo nog eens."); }
    if (K.out.length) await kiesOpslaan(); if (n > VERSIE) return vernieuw(true);
    if ($("#sheet").open) $("#sheet").close(); toast("Je hebt al de nieuwste versie."); return go();
  },
  async settings() { const g = await api("kies_gezicht_wie").catch(() => null); sheet({ title: S.me.name, body: h`<div class="stack"><h3>${adm() ? "Profielfoto's" : "Je profielfoto"}</h3>${adm() && h`<p class="mut">Iedereen kiest zijn eigen. Jij kunt ze allemaal kiezen, wijzigen en weghalen.</p>`}<div>${(adm() ? [S.me, ...S.members.filter((m) => m.id !== S.me.id)] : [S.me]).map((m) => h`<div class="item prof">${kop(m.id)}<span class="grow">${m.name}</span><button class="t" data-a="profiel" data-id="${m.id}">${prof[m.id]?.d ? "Wijzigen" : "Kiezen"}</button>${prof[m.id]?.d && h`<button class="t mut" data-a="profielweg" data-id="${m.id}">Weg</button>`}</div>`)}</div></div><div class="stack"><h3>Meldingen</h3>${meldBlok()}</div>${appKan() && h`<div class="stack"><h3>Rover als app</h3><button class="b o" data-a="app">Zet op je beginscherm</button></div>`}${adm() && h`<div class="stack"><h3>Clubgenoten uitnodigen</h3><p>Wie deze link opent, kiest zijn naam en een eigen pincode.</p><input id="inv" readonly value="${location.origin + location.pathname}#code=${encodeURIComponent(S.code).replace(/[!'()*.~_-]/g, (c) => "%" + c.charCodeAt().toString(16).toUpperCase())}" aria-label="Uitnodigingslink"><button class="b" id="copy">Kopieer link</button></div>
    <form id="dates"><h3>Datums voor het aftellen</h3><label>Lustrumweekend<input type="date" id="d-w" value="${S.weekend}"></label><label>Vakantie<input type="date" id="d-h" value="${S.holiday}"></label><button class="b o">Opslaan</button></form>
    <div><h3>Leden</h3><p class="mut">De redactie kiest foto's voor het boek en mag alles opruimen.</p>${S.members.filter((m) => m.id !== S.me.id).map((m) => h`<div class="item"><span class="grow">${m.name}</span><select data-role="${m.id}" aria-label="Rol van ${m.name}" style="width:auto">${opts([["lid", "Lid"], ["redactie", "Redactie"], ["beheer", "Beheerder"]], m.role)}</select><button class="t" data-reset="${m.id}">Nieuwe pin</button></div>`)}</div>
    <div class="stack" style="gap:8px;justify-items:start"><h3>Google Drive</h3><p>${S.drive ? `Gekoppeld. Er staat ${mb(S.bytes)} aan originelen in je Drive.` : "Nog niet gekoppeld."}</p><button class="b o" data-a="drive">${S.drive ? "Opnieuw koppelen" : "Koppelen"}</button>${S.drive && h`<button class="b" data-a="importeer">Fotomap uit Drive toevoegen</button>`}</div>`}
    ${g?.leden && h`<div><h3>Gezichten herkennen</h3><p class="mut">Zet je vaak genoeg bij foto's wie erop staat, dan vult de app dezelfde persoon zelf in op de rest. Dat gebeurt alleen in deze app. Klopt een naam niet, haal hem weg bij de foto.</p>
      <label class="item"><span class="grow"><b>Herken mij op foto's</b></span><input type="checkbox" id="gz" ${g.ik && "checked"}></label>
      ${g.leden.map((m) => h`<div class="item"><span class="grow">${who(m.id)}</span><span class="mut">${!m.aan ? "Uit" : m.bekend ? `Herkend, ${plural(m.app, "foto", "foto's")} erbij gevonden` : m.zelf < g.genoeg ? `Nog ${plural(g.genoeg - m.zelf, "foto", "foto's")} met naam nodig` : "Nog meer foto's nodig, liefst alleen"}</span></div>`)}</div>`}<button class="b o" data-a="nieuwste">Kijk of er een nieuwe versie is</button><button class="b o" data-a="logout">Uitloggen op dit apparaat</button><p class="mut">Versie ${VERSIE || "proef"}</p>` }, (s) => {
    const t = (f) => async (e) => { e?.preventDefault?.(); try { await f(e); } catch (x) { toast(x.message); } };
    if ($("#copy", s)) { $("#copy", s).onclick = t(async () => { await kopieer($("#inv").value); toast("Link gekopieerd."); }); $("#dates", s).onsubmit = t(async () => { await api("admin", { weekend: $("#d-w").value || null, holiday: $("#d-h").value || null }); toast("Opgeslagen."); go(); }); }
    $$("[data-role]", s).forEach((x) => (x.onchange = t(async () => { await api("admin", { id: x.dataset.role, role: x.value }); toast("Rol aangepast."); go(); })));
    $$("[data-reset]", s).forEach((x) => (x.onclick = t(async () => { await api("admin", { resetPin: x.dataset.reset }); toast(`${who(x.dataset.reset)} kiest bij het inloggen een nieuwe pincode.`); })));
    if ($("#gz", s)) $("#gz", s).onchange = t(async () => { const on = $("#gz", s).checked; await api("kies_gezicht_ik", { aan: on }); toast(on ? "De app herkent je weer." : "De app zet je naam niet meer vanzelf bij foto's."); });
  }); },
  async profielweg({ id }) { await api("kies_profiel_weg", { wie: id }); await profielen(); draw(); A.settings(); toast("Profielfoto weggehaald."); },
  profiel({ id }) {
    kiesfoto({ title: id === S.me.id ? "Kies je profielfoto" : `Profielfoto van ${who(id)}`, wie: id, klaar: async (photo, beeld) => { const uit = view === "club" ? id !== S.me.id : view !== "wie" || D.id !== id; await api("kies_profiel_zet", { wie: id, photo, beeld }); await profielen(); $("#sheet").close(); draw(); toast("Profielfoto opgeslagen."); if (uit) A.settings(); } });
  },
  bolmaak({ id }) { const b = D.bollen.find((x) => x.id === id); bolblad(b ? { ...b, leden: b.leden.map((x) => ({ ...x })), beeld: b.g ? "" : b.d, stil: b.g ? b.d : "", pl: b.g ? "gif" : b.d ? "foto" : b.kleur2 ? "twee" : "een" } : { naam: "", uitleg: "", soort: "bol", kleur1: "#5b2a86", kleur2: "", leden: [], pl: "een" }); },
  // Vanaf een profiel: iemand een bestaand bolletje geven, of er een nieuw maken waar die persoon al bij staat
  bolgeef({ id }) {
    const l = D.bollen.filter((b) => !b.leden.some((x) => x.id === id)), groep = (k, t) => { const x = l.filter((b) => b.soort === k); return x.length > 0 && h`<h3>${t}</h3><div class="kiesbol">${x.map((b) => h`<button data-geef="${b.id}">${bolrond(b)}<span>${bnaam(b)}</span></button>`)}</div>`; };
    const s = sheet({ title: `Bolletje voor ${who(id)}`, body: h`<button class="b" id="bg-n">Nieuw bolletje maken</button>${groep("bol", "Of een bestaand bolletje")}${red() && groep("reis", "Of een reis")}` });
    $("#bg-n", s).onclick = () => bolblad({ naam: "", uitleg: "", soort: "bol", kleur1: "#5b2a86", kleur2: "", leden: [{ id, functie: "" }], pl: "een", terug: id });
    $$("[data-geef]", s).forEach((k) => (k.onclick = () => bolbij(l.find((x) => x.id === k.dataset.geef), id)));
  },
  async bolweg({ id }) { if (await sure("Bolletje weghalen?", "Het verdwijnt van alle profielen.", "Weghalen")) { await api("kies_bol_weg", { id }); location.hash = "club"; } },
  bolalbum: ({ id }) => { F = { ...F, album: id, person: "", uploader: "", year: "", book: "", q: "" }; P.photos = []; location.hash = "fotos"; },
  fotosvan: ({ id }) => { F = { ...F, album: "", person: id, uploader: "", year: "", book: "", q: "" }; P.photos = []; location.hash = "fotos"; },
  async drive() {
    const i = await api("drive_info");
    sheet({ title: "Google Drive koppelen", body: h`<p>Doe dit op een laptop, met het Google-account waar je 200 GB op staat. Heb je meer accounts, kijk dan rechtsboven in script.new of je in het goede zit. De app krijgt alleen toegang tot de map die hij zelf aanmaakt, niet tot de rest van je Drive.</p>
      <ol class="steps"><li>Open <a href="https://script.new" target="_blank" rel="noopener">script.new</a>. Er opent een leeg project.</li>
      <li>Vervang alles in <b>Code.gs</b> door deze code. <button class="b o" data-copy="script">Kopieer code</button></li>
      <li>Klik helemaal links op het tandwiel, <b>Projectinstellingen</b>. Zet bij Algemene instellingen het vinkje aan bij <b>appsscript.json</b> (het manifestbestand in de editor tonen).</li>
      <li>Klik links op het icoon met de punthaken, <b>Editor</b>. Tussen de bestanden staat nu <b>appsscript.json</b>. Open het en vervang alles door dit. <button class="b o" data-copy="manifest">Kopieer manifest</button></li>
      <li>Klik op <b>Opslaan</b>, dan <b>Implementeren</b>, <b>Nieuwe implementatie</b>, type <b>Web-app</b>. Uitvoeren als jijzelf, toegang voor <b>Iedereen</b>. Klik op Implementeren en geef toestemming.</li>
      <li>Kopieer het adres van de web-app en plak het hier.</li></ol>
      <form id="dform"><label>Adres van de web-app<input id="d-url" type="url" required placeholder="https://script.google.com/macros/s/.../exec" value="${i.url}"></label><button class="b">Koppelen en testen</button></form>` }, (s) => {
      $$("[data-copy]", s).forEach((b) => (b.onclick = async () => { try { await kopieer(i[b.dataset.copy]); b.textContent = "Gekopieerd"; } catch { toast("Kopiëren lukte niet."); } }));
      $("#dform", s).onsubmit = async (e) => { e.preventDefault(); const b = $("#dform .b", s); b.disabled = true; try { await api("drive_connect", { url: $("#d-url").value }); s.close(); toast("Google Drive is gekoppeld."); go(); } catch (x) { toast(x.message); b.disabled = false; } };
    });
  },
  importeer: () => sheet({ title: "Fotomap toevoegen", body: h`<p>Zet een hele map uit Google Drive in één album. De app maakt kopieën. Aan de map zelf verandert niets.</p>
    <form id="im"><label>Link naar de map<input id="im-l" required placeholder="https://drive.google.com/drive/folders/..."></label><label>Album<input id="im-a" maxlength="60" required placeholder="Clubvakanties 2025"></label><button class="b">Verder</button></form>` }, (s) => {
    $("#im", s).onsubmit = async (e) => {
      e.preventDefault(); const map = $("#im-l").value.match(/(?:folders\/|id=)([\w-]{15,})/)?.[1], b = $("#im .b", s); if (!map) return toast("Dit is geen link naar een map in Google Drive.");
      b.disabled = true;
      try {
        const a = await api("album_add", { name: $("#im-a").value }), k = await api("import_key");
        const i = { script: importScript({ API: new URL(window.LUSTRUM_API, location.href).href, SLEUTEL: k.key, MAP: map, ALBUM: a.id, LEDEN: S.members.map((m) => [m.name, m.id]) }), manifest: importManifest };
        sheet({ title: "Nog één keer plakken", body: h`<p>Doe dit op een laptop, met hetzelfde Google-account als bij de koppeling. Kijk rechtsboven in script.new of je in het goede account zit.</p>
          <ol class="steps"><li>Open <a href="https://script.new" target="_blank" rel="noopener">script.new</a>. Maak een nieuw project, gebruik niet dat van de koppeling.</li>
          <li>Vervang alles in <b>Code.gs</b> door deze code. <button class="b o" data-copy="script">Kopieer code</button></li>
          <li>Vink bij <b>Projectinstellingen</b> aan dat <b>appsscript.json</b> zichtbaar is en vervang de inhoud door dit. <button class="b o" data-copy="manifest">Kopieer manifest</button></li>
          <li>Klik op <b>Opslaan</b>, kies de functie <b>start</b> en klik op <b>Uitvoeren</b>. Geef toestemming. Het script mag je Drive alleen lezen.</li></ol>
          <p>Daarna loopt het vanzelf door, ook als je je laptop dichtklapt. Bij honderden foto's duurt het een paar uur tot een dag. Deel de code met niemand: er zit een sleutel van jou in, die vervalt als alles binnen is.</p>` }, (s2) => {
          $$("[data-copy]", s2).forEach((c) => (c.onclick = async () => { try { await kopieer(i[c.dataset.copy]); c.textContent = "Gekopieerd"; } catch { toast("Kopiëren lukte niet."); } }));
        });
      } catch (x) { toast(x.message); b.disabled = false; }
    };
  }),
  // 8-bitspellen: elk een eigen bestand in arcade/, pas geladen als je het opent
  async arcade({ id }) {
    if (await ververs()) return; const nu = await api("kies_arcade_home").catch(() => null); if (nu) D.arcade = nu.spellen; // een tabblad kan dagen openstaan
    const k = D.arcade.find((x) => x.id === id); if (!k) return;
    const { start } = await import(`./arcade/${k.id}.js${new URL(import.meta.url).search}`); let l = D.arcade;
    // een spel met twee rollen heeft een tweede ranglijst, met een punt in de naam: spel.rol
    const van = (rol) => (rol ? `${id}.${rol}` : id);
    start({ naam: k.held, titel: k.titel, leden: S.members.map((m) => m.name), ik: S.me.name, lijst: async (rol) => l.find((x) => x.id === van(rol))?.lijst ?? [], sluit: () => view === "spel" && go(),
      klaar: async (r, rol) => { const u = await api("kies_arcade_score", { spel: van(rol), ...r }); l = (await api("kies_arcade_home")).spellen; return u; } });
  },
  async play({ id }) {
    const bol = id === "bollen" && new Map((await bollen()).map((b) => [b.id, b])), r = await (bol ? api("kies_bolspel_start") : id === "lijst" ? api("kies_oud_start") : api("spel_start", { game: id }));
    G = { ...r, bol, i: 0, z: 0, score: 0, res: null, pics: Object.fromEntries(r.photos.map((p) => [p.id, p])) };
    const round = G; (id === "zoom" ? r.qs.map((q) => G.pics[q.photo]) : r.photos).forEach((p) => (new Image().src = p.g));
    draw(); scrollTo(0, 0);
  },
  async answer({ id }) { if (G.res) return; const r = await api(G.game === "bollen" ? "kies_bolspel_answer" : G.game === "lijst" ? "kies_oud_answer" : "spel_answer", { round: G.round, i: G.i, a: ["quote", "zoom", "lijst", "bollen"].includes(G.game) ? id : +id, z: G.z }); G.mine = id; G.res = r; G.score = r.score; draw(); $("[data-a=nextq]").focus({ preventScroll: true }); $(".next").scrollIntoView({ block: "nearest" }); },
  async boekstem(d) { const ja = d.v === "true"; await api("kies_oud_stem", { id: d.id, ja }); if (view !== "spel") return go(); if (G?.res) { G.res.mijn = ja; draw(); } },
  async oudweg(d) { if (await sure("Lijstje weghalen?", "Het verdwijnt uit het spel en uit dit overzicht.", "Weghalen")) { await api("kies_oud_weg", { id: d.id }); go(); } },
  zoomout() { G.z++; lens(); $("#worth").textContent = `Nu goed is ${100 - 25 * G.z} punten`; $("[data-a=zoomout]").disabled = G.z > 2; },
  async nextq() { G.i++; G.z = 0; G.res = null; if (G.i < G.qs.length) draw(); else await go(); scrollTo(0, 0); },
  async stopgame() { G = null; await go(); scrollTo(0, 0); },
  async quotehide({ id }) { if (await sure("Quote weghalen?", "Hij verdwijnt uit het spel.", "Weghalen")) { await api("spel_quote_hide", { id }); go(); } },
  async logout() { G = null; store.set("start", null); await meldAf(); await api("logout").catch(() => {}); token = ""; store.set("token", ""); links = {}; nieuwlink = false; store.set("links", {}); pool = []; poolKey = ""; thuis = ""; GOK = {}; prof = {}; store.set("profiel", {}); bolbeeld = {}; store.set("bollen", {}); gifweg(); wis(); garage(); for (const k in STICK) delete STICK[k]; eerder.clear(); $("#sheet").close(); login(); },
};
addEventListener("click", async (e) => {
  const b = e.target.closest("[data-a]"); if (!b || b.dataset.busy) return;
  b.dataset.busy = 1; try { await A[b.dataset.a](b.dataset, e); } catch (x) { toast(x.message); } finally { delete b.dataset.busy; }
});
addEventListener("change", async (e) => {
  const t = e.target; try {
    if (t.id === "k-album") { K.album = t.value; K.skip = new Set(); t.blur(); return go(); }
    if (t.id.startsWith("f-")) { F[t.id.slice(2)] = t.value; return refilter(); }
    if (t.dataset.stage) { if (t.dataset.stage === "all") { if (t.value !== "-") stage.forEach((g) => (g.album = t.value)); return draw(); } stage[t.dataset.stage].album = t.value; return; }
    if (t.dataset.check) { await api("pack_check", { id: t.dataset.check }); return go(); }
    if (t.dataset.merch) { await api("merch_status", { id: t.dataset.merch, status: t.value }); return go(); }
  } catch (x) { toast(x.message); go(); }
});
addEventListener("submit", async (e) => {
  const f = { quote: () => api("spel_quote_add", { body: $("#q-body").value, said: $("#q-said").value, context: $("#q-ctx").value }), guess: () => api("guess", { place: $("#g-place").value, why: $("#g-why").value }), answer: () => api("loc_admin", { answer: $("#a-place").value }), voorspel: async () => { const code = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join(""), { id } = await api("kies_vak_voorspel", { tekst: $("#v-t").value, code }); geheim[id] = code; store.set("geheim", geheim); }, lijst: () => api("kies_lijst_add", { title: $("#li-t").value, body: $("#li-b").value }), packadd: () => api("pack_add", { list: view, name: $("#p-name").value, category: $("#p-cat").value, shared: $("#p-for").value === "shared", private: $("#p-for").value === "private" }) }[e.target.id];
  if (e.target.id === "vform") { e.preventDefault(); const p = L[cur], c = $("#v-cap").value, d = $("#v-date").value; try { const same = d === (p.taken?.slice(0, 10) ?? ""), tk = same ? p.taken : d ? d + "T12:00:00" : null; await change({ caption: c, ...(same ? {} : { taken: tk }) }); p.caption = c; p.taken = tk; $("#vform").reset(); viewer(cur); toast("Opgeslagen."); } catch (x) { toast(x.message); } return; }
  if (!f) return; e.preventDefault(); try { await f(); e.target.reset(); toast("Opgeslagen."); go(); } catch (x) { toast(x.message); }
});
$("#viewer").addEventListener("close", () => { if (S && view === "fotos") go(); else if (S && ["kies", "vandaag"].includes(view)) draw(); });
addEventListener("keydown", (e) => { if (!$("#viewer").open || $("#sheet").open || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === "ArrowLeft") A.vprev(); if (e.key === "ArrowRight") A.vnext(); });
let tx = null; $("#viewer").addEventListener("touchstart", (e) => { tx = e.target.closest(".pic") && e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
$("#viewer").addEventListener("touchend", (e) => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(d) > 60) d > 0 ? A.vprev() : A.vnext(); });

let sortNext = false; const route = () => { const [, v, id] = location.hash.match(/^#(\w*)-?(.*)$/) ?? [, "", ""]; doel = id; if (id === "paklijst" && sub[v] !== undefined) sub[v] = id; return screens[v] ? v : "vandaag"; };
addEventListener("click", (e) => { if (view === "merch" && e.target.closest("a.n-merch")) regent(); });
addEventListener("hashchange", () => { if (!token || location.hash.startsWith("#code=")) return token ? null : login(); if (view === "kies" && K.out.length) kiesOpslaan(); else if (vernieuw()) return; picked = sortNext ? new Set() : null; hot = null; sortNext = false; go(route()); });
const start = async () => { await go(route()); if (S) meldBij(); };
if (token && route() === "vandaag" && !location.hash.startsWith("#code=")) snelstart();
token ? start() : login();
addEventListener("load", () => setTimeout(() => navigator.serviceWorker?.register("sw.js").catch(() => {}), 2000));
