// HEIC-foto's van iPhones leesbaar maken in browsers die dat zelf niet kunnen (alles behalve Safari).
// Draait los van de pagina, zodat de app niet hapert. Decoder: libheif-js 1.23.7, LGPL-3.0, zie libheif-LICENSE.txt.
import libheif from "./libheif.js";
const lib = Promise.resolve(libheif());
onmessage = async ({ data: { n, buf } }) => {
  try {
    const l = await lib, img = new l.HeifDecoder().decode(new Uint8Array(buf))[0]; if (!img) throw new Error("leeg");
    const w = img.get_width(), h = img.get_height(), px = new ImageData(w, h);
    await new Promise((ok, no) => img.display(px, (r) => (r ? ok() : no(new Error("decoderen")))));
    img.free?.(); const b = await createImageBitmap(px); postMessage({ n, b }, [b]);
  } catch (e) { postMessage({ n, err: String(e.message ?? e) }); }
};
