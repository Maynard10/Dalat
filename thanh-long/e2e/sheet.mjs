// node e2e/sheet.mjs <out.jpg> <height> <a.png> <b.png>… – ghép nhiều ảnh chụp cạnh nhau
import sharp from "sharp"; const [out, h, ...f] = process.argv.slice(2), H = +h; let x = 0; const parts = [];
for (const p of f) { const m = await sharp(p).metadata(), W = m.width > 800 ? 760 : 380, b = await sharp(p).resize(W).toBuffer({ resolveWithObject: true }), c = await sharp(b.data).extract({ left: 0, top: 0, width: W, height: Math.min(H, b.info.height) }).toBuffer(); parts.push({ input: c, left: x, top: 0 }); x += W + 14; }
await sharp({ create: { width: x, height: H, channels: 3, background: "#888" } }).composite(parts).jpeg({ quality: 80 }).toFile(out);
