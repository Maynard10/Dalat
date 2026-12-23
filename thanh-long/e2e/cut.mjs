// node e2e/cut.mjs <file.png> <outwidth> <slice height> – cắt ảnh dài thành các mảnh để xem
import sharp from "sharp"; const [f, w, h] = process.argv.slice(2), m = await sharp(f).metadata(), H = +h; let i = 0;
for (let y = 0; y < m.height; y += H) await sharp(f).extract({ left: 0, top: y, width: m.width, height: Math.min(H, m.height - y) }).resize(+w).toFile(f.replace(".png", `.${i++}.jpg`)); console.log(m.height, i);
