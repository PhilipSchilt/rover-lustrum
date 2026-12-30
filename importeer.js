// Script dat de beheerder in zijn eigen Google-account draait om een bestaande map met foto's in de app te zetten.
// Het leest de map alleen (scope drive.readonly) en stuurt kopieën via dezelfde weg als een gewone upload.
export const importManifest = JSON.stringify({
  timeZone: "Europe/Amsterdam", runtimeVersion: "V8", exceptionLogging: "STACKDRIVER",
  oauthScopes: ["drive.readonly", "script.external_request", "script.scriptapp"].map((s) => "https://www.googleapis.com/auth/" + s),
  dependencies: { enabledAdvancedServices: [{ userSymbol: "Drive", serviceId: "drive", version: "v3" }] },
}, null, 2);

function code() {
  const TEGELIJK = 4, STUK = 4 * 1024 * 1024, WERKTIJD = 4 * 60 * 1000;

  // Kies deze functie en klik op Uitvoeren.
  function start() {
    stopKlok();
    PropertiesService.getScriptProperties().deleteAllProperties();
    ScriptApp.newTrigger("verder").timeBased().everyMinutes(10).create();
    verder();
  }

  // Draait elke 10 minuten tot alles binnen is.
  function verder() {
    const slot = LockService.getScriptLock();
    if (!slot.tryLock(1000)) return;
    try {
      const begin = Date.now(), stand = PropertiesService.getScriptProperties(), fotos = lijst();
      let n = Number(stand.getProperty("n") || 0), fout = Number(stand.getProperty("fout") || 0), ronde = Number(stand.getProperty("ronde") || 1);
      while (n < fotos.length && Date.now() - begin < WERKTIJD) {
        fout += zet(fotos.slice(n, n + TEGELIJK));
        n += TEGELIJK;
        stand.setProperties({ n: String(n), fout: String(fout) });
      }
      console.log("Ronde " + ronde + ": " + Math.min(n, fotos.length) + " van " + fotos.length + " foto's gedaan, " + fout + " mislukt.");
      if (n < fotos.length) return;
      if (fout && ronde < 3) { stand.setProperties({ n: "0", fout: "0", ronde: String(ronde + 1) }); return; } // mislukte foto's nog eens proberen, de rest wordt herkend
      stopKlok();
      haal(api("logout", {})); // de sleutel vervalt
      console.log("Klaar.");
    } finally { slot.releaseLock(); }
  }
  function stopKlok() { ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t)); }

  function drive(pad) { return { url: "https://www.googleapis.com/drive/v3/files" + pad, headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true }; }

  // Alle foto's in de map en de submappen, steeds in dezelfde volgorde.
  function lijst() {
    const uit = [], mappen = [MAP];
    while (mappen.length) {
      const map = mappen.shift(), hier = [];
      let pagina = "";
      do {
        const r = haal(drive("?" + [
          "q=" + encodeURIComponent("'" + map + "' in parents and trashed=false"), "pageSize=1000", "orderBy=name,createdTime",
          "supportsAllDrives=true", "includeItemsFromAllDrives=true", "pageToken=" + encodeURIComponent(pagina),
          "fields=" + encodeURIComponent("nextPageToken,files(id,name,mimeType,size,sha256Checksum,thumbnailLink,owners(displayName,emailAddress),imageMediaMetadata(time,width,height,rotation))"),
        ].join("&")));
        const o = JSON.parse(r.getContentText());
        if (!o.files) throw new Error("De map kon niet gelezen worden: " + r.getContentText().slice(0, 200));
        hier.push(...o.files);
        pagina = o.nextPageToken || "";
      } while (pagina);
      const film = new Set(hier.filter((f) => f.mimeType.startsWith("video/")).map((f) => f.name.replace(/\.\w+$/, "")));
      hier.forEach((f) => {
        if (f.mimeType === "application/vnd.google-apps.folder") return mappen.push(f.id);
        if (!f.mimeType.startsWith("image/") || !f.sha256Checksum || Number(f.size) >= 50000000) return;
        if (Number(f.size) < 200000 && film.has(f.name.replace(/\.\w+$/, ""))) return; // plaatje dat de camera bij een filmpje maakt
        uit.push(f);
      });
    }
    return uit;
  }

  function api(actie, p) { return { url: API, method: "post", contentType: "application/json", headers: { "x-lustrum-token": SLEUTEL }, payload: JSON.stringify({ action: actie, p: p }), muteHttpExceptions: true }; }
  function haal(q) { return UrlFetchApp.fetchAll([q])[0]; }
  function json(r) { try { return JSON.parse(r.getContentText()); } catch (e) { return { error: "antwoord " + r.getResponseCode() }; } }
  function alle(vragen) { return vragen.length ? UrlFetchApp.fetchAll(vragen) : []; }

  // Wie de foto in Drive zette, telt in de app als inzender.
  function maker(f) {
    const e = (f.owners || [])[0] || {}, tekst = ((e.displayName || "") + " " + String(e.emailAddress || "").split("@")[0]).toLowerCase();
    const woorden = tekst.split(/[^a-zà-ÿ]+/), namen = LEDEN.map((l) => [l[0].toLowerCase(), l[1]]).sort((a, b) => b[0].length - a[0].length);
    const raak = namen.find((l) => woorden.includes(l[0])) || namen.find((l) => woorden.some((w) => w.startsWith(l[0])));
    return raak ? raak[1] : null;
  }

  // Zet een paar foto's tegelijk in de app. Geeft terug hoeveel er mislukten.
  function zet(groep) {
    const werk = groep.map((f) => ({ f: f }));
    const goed = (w) => !w.fout && !w.klaar;
    alle(werk.map((w) => {
      const f = w.f, m = f.imageMediaMetadata || {}, draai = (m.rotation || 0) % 2, t = /^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d:\d\d)/.exec(m.time || "");
      return api("photo_start", {
        name: f.name, mime: f.mimeType, size: Number(f.size), sha: f.sha256Checksum, w: draai ? m.height : m.width, h: draai ? m.width : m.height,
        taken: t ? t[1] + "-" + t[2] + "-" + t[3] + " " + t[4] : null, exif: !!t, album: ALBUM, by: maker(f),
      });
    })).forEach((r, i) => { const o = json(r), w = werk[i]; if (o.duplicate) w.klaar = true; else if (o.error) w.fout = o.error; else { w.id = o.id; w.put = o.put; w.heeft = o.stored; } });

    // Kleine versies komen van Google zelf, zodat ook HEIC van een iPhone overal te zien is.
    let bezig = werk.filter(goed);
    bezig.forEach((w) => { if (!w.f.thumbnailLink) w.fout = "geen voorbeeld"; });
    bezig = bezig.filter(goed);
    const kop = drive("").headers, maten = [["groot", 1500], ["klein", 420]];
    const beeld = alle(bezig.flatMap((w) => maten.map((m) => ({ url: w.f.thumbnailLink.replace(/=s\d+[^=]*$/, "") + "=s" + m[1], headers: kop, muteHttpExceptions: true }))));
    const zetten = [];
    bezig.forEach((w, i) => maten.forEach((m, k) => {
      const r = beeld[i * 2 + k];
      if (r.getResponseCode() !== 200) w.fout = "voorbeeld " + r.getResponseCode();
      else zetten.push({ w: w, q: { url: adres(w.put[m[0]]), method: "put", contentType: "image/jpeg", headers: { "Cache-Control": "max-age=604800" }, payload: r.getBlob().getAs("image/jpeg").getBytes(), muteHttpExceptions: true } });
    }));
    const klaar = zetten.filter((z) => goed(z.w));
    alle(klaar.map((z) => z.q)).forEach((r, i) => { if (r.getResponseCode() >= 300) klaar[i].w.fout = "opslaan " + r.getResponseCode(); });

    // Het origineel gaat ongewijzigd mee, in stukken van 4 MB.
    let sturen = bezig.filter((w) => goed(w) && !w.heeft);
    alle(sturen.map((w) => drive("/" + w.f.id + "?alt=media&supportsAllDrives=true"))).forEach((r, i) => {
      const w = sturen[i]; w.op = 0; w.pech = 0;
      if (r.getResponseCode() !== 200) w.fout = "ophalen " + r.getResponseCode(); else w.data = r.getBlob().getBytes();
    });
    while ((sturen = sturen.filter((w) => goed(w) && !w.heeft)).length) {
      alle(sturen.map((w) => ({ url: API, method: "post", contentType: "application/octet-stream", headers: { "x-lustrum-token": SLEUTEL, "x-lustrum-photo": w.id, "x-lustrum-offset": String(w.op) }, payload: w.leeg ? [] : w.data.slice(w.op, w.op + STUK), muteHttpExceptions: true })))
        .forEach((r, i) => {
          const o = json(r), w = sturen[i];
          if (o.done) w.heeft = true;
          else if (typeof o.next === "number") { w.op = o.next; w.leeg = false; }
          else if (o.restart || ++w.pech > 3) w.fout = o.error;
          else { w.leeg = true; w.op = 0; } // vraag eerst hoever hij was
        });
    }
    const af = bezig.filter((w) => goed(w) && w.heeft);
    alle(af.map((w) => api("photo_done", { id: w.id }))).forEach((r, i) => { const o = json(r); if (o.error) af[i].fout = o.error; });
    werk.filter((w) => w.fout).forEach((w) => console.warn(w.f.name + ": " + w.fout));
    return werk.filter((w) => w.fout).length;
  }
  function adres(u) { return /^https?:/.test(u) ? u : API.replace(/^(https?:\/\/[^/]+).*/, "$1") + u; }
}

export const importScript = (vast) => Object.entries(vast).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`).join("\n") + "\n" +
  code.toString().replace(/^[^{]*\{\n/, "").replace(/\}\s*$/, "").replace(/^ {2}/gm, "");
