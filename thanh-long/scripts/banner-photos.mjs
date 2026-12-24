// node scripts/banner-photos.mjs <thư mục ảnh gốc> – cắt ảnh chụp banner ra public/img/canh. Nguồn từng ảnh: NGUON_ANH.md
import sharp from "sharp"; import path from "node:path";
const dir = process.argv[2]; if (!dir) throw new Error("Thiếu thư mục ảnh gốc");
// tên, file gốc, mép trái phần cắt vuông cho điện thoại, lật ngang (để chủ thể nằm bên phải chữ)
const L = [["anh-dung-cu", "tools.jpg", 480], ["anh-tuoi", "water.jpg", 760], ["anh-son", "paint.jpg", 330], ["anh-den", "bulb.jpg", null, true], ["anh-vit", "screws.jpg", null], ["anh-voi", "tap.jpg", 500]];
const out = (b, n) => Promise.all([640, 960, 1440, 2000].flatMap((w) => [["avif", { quality: 48 }], ["webp", { quality: 70 }]].map(([f, o]) => sharp(b).resize({ width: w, withoutEnlargement: true })[f](o).toFile(`public/img/canh/${n}-${w}.${f}`))));
for (const [n, f, x, flip] of L) { let s = sharp(path.join(dir, f)); if (flip) s = s.flop(); const { data, info } = await s.toBuffer({ resolveWithObject: true }); await out(data, n); if (x !== null) await out(await sharp(data).extract({ left: x, top: 0, width: info.height, height: info.height }).toBuffer(), n + "-m"); console.log(n); }
