// Uploaden vanaf een computer: gesleepte mappen uitlezen en onthouden wat er nog moet als de browser dichtgaat.
import { mimeOf } from "./photo.js?v=50";

const junk = (n) => n.startsWith(".") || /^(thumbs\.db|desktop\.ini|__MACOSX)$/i.test(n);
async function fromHandle(h, dir, root, out) {
  if (junk(h.name)) return;
  if (h.kind === "file") { try { out.push({ file: await h.getFile(), dir, root }); } catch { /* bestand is net weg */ } return; }
  const d = dir ? `${dir}/${h.name}` : h.name; for await (const c of h.values()) await fromHandle(c, d, root ?? h, out);
}
async function fromEntry(e, dir, out) {
  if (junk(e.name)) return;
  if (e.isFile) { try { out.push({ file: await new Promise((ok, no) => e.file(ok, no)), dir }); } catch { /* onleesbaar */ } return; }
  const r = e.createReader(), d = dir ? `${dir}/${e.name}` : e.name;
  for (;;) { const l = await new Promise((ok, no) => r.readEntries(ok, no)); if (!l.length) return; for (const c of l) await fromEntry(c, d, out); }
}
export const readHandle = async (h) => { const out = []; await fromHandle(h, "", null, out); return out; };
export const readInput = (files) => [...files].filter((f) => !junk(f.name)).map((file) => ({ file, dir: (file.webkitRelativePath || "").split("/").slice(0, -1).join("/") }));
// De lijst van een sleepactie is maar heel even leesbaar, dus eerst alles vastpakken en dan pas wachten.
export async function readDrop(dt) {
  const src = [...dt.items].filter((i) => i.kind === "file").map((i) => ({ h: i.getAsFileSystemHandle?.().catch(() => null), e: i.webkitGetAsEntry?.(), f: i.getAsFile() })), out = [];
  for (const { h, e, f } of src) {
    const n = out.length, x = await h;
    try { if (x) await fromHandle(x, "", null, out); else if (e) await fromEntry(e, "", out); else if (f) out.push({ file: f, dir: "" }); }
    catch { out.length = n; if (e) await fromEntry(e, "", out).catch(() => {}); }
  }
  return out;
}
// Verdeelt in foto's en de rest (video's, documenten, te groot).
export const isPhoto = (f) => mimeOf(f).startsWith("image/") && !/svg|icon|adobe|x-/.test(mimeOf(f));

/* ---------- onthouden ---------- */
const open = () => new Promise((ok, no) => { const r = indexedDB.open("rover", 1); r.onupgradeneeded = () => { r.result.createObjectStore("rij", { keyPath: "k" }); r.result.createObjectStore("map", { keyPath: "k" }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let db; const tx = async (mode, f) => { db ??= open(); const t = (await db).transaction(["rij", "map"], mode), r = f(t.objectStore("rij"), t.objectStore("map")); return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result ?? r); t.onerror = t.onabort = () => no(t.error); }); };
export const keyOf = (me, x) => [me, x.dir, x.file.name, x.file.size, x.file.lastModified].join("|");
export const Rij = { // zonder IndexedDB (privévenster) werkt uploaden gewoon, alleen het hervatten niet
  add: (me, items) => tx("readwrite", (r, m) => { for (const x of items) { r.put({ k: x.k, me, album: x.album || "", done: 0 }); if (x.root) m.put({ k: me + "|" + x.dir.split("/")[0], me, h: x.root }); } }).catch(() => {}),
  done: (k) => tx("readwrite", (r) => { const g = r.get(k); g.onsuccess = () => g.result && r.put({ ...g.result, done: 1 }); }).catch(() => {}),
  async left(me) { try { const [r, m] = await Promise.all([tx("readonly", (r) => r.getAll()), tx("readonly", (_, m) => m.getAll())]), l = r.filter((x) => x.me === me); return { items: new Map(l.map((x) => [x.k, x])), todo: l.filter((x) => !x.done).length, roots: m.filter((x) => x.me === me).map((x) => x.h) }; } catch { return { items: new Map(), todo: 0, roots: [] }; } },
  clear: (me) => tx("readwrite", (r, m) => { for (const s of [r, m]) { const c = s.openCursor(); c.onsuccess = () => { const x = c.result; if (!x) return; if (x.value.me === me) x.delete(); x.continue(); }; } }).catch(() => {}),
};
