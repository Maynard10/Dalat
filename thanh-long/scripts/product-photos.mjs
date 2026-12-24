// node scripts/product-photos.mjs [--tai] – cắt ảnh chụp sản phẩm từ .data/anh-goc/sp ra public/img/sp/anh-*. Thêm --tai để tải ảnh gốc còn thiếu.
// Nguồn, tác giả, giấy phép: src/data/photos.json
import fs from "node:fs"; import sharp from "sharp";
const dir = ".data/anh-goc/sp/", L = JSON.parse(fs.readFileSync("src/data/photos.json", "utf8"));
if (process.argv.includes("--tai")) await Promise.all(Object.entries(L).map(async ([n, p]) => { const f = dir + n + ".jpg"; if (fs.existsSync(f)) return; const r = await fetch(p.file, { headers: { "user-agent": "catalog-image-fetch/1.0" }, signal: AbortSignal.timeout(40000) }); if (!r.ok) throw new Error(n + " HTTP " + r.status); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); }));
for (const [n, p] of Object.entries(L)) {
  const src = await sharp(dir + n + ".jpg").rotate().toBuffer(), { width: w, height: h } = await sharp(src).metadata(); let im;
  // crop [tâm x, tâm y, cạnh] tính theo chiều rộng/cao ảnh; "full" = giữ trọn ảnh, kéo dài nền ra thành hình vuông
  if (p.crop === "full") { const d = Math.max(w, h), t = (d - h) >> 1, l = (d - w) >> 1; im = await sharp(src).extend({ top: t, bottom: d - h - t, left: l, right: d - w - l, extendWith: "copy" }).toBuffer(); }
  else { const [cx, cy, k] = p.crop, s = Math.round(Math.min(w * k, w, h)), at = (c, m) => Math.round(Math.min(Math.max(c * m - s / 2, 0), m - s)); im = await sharp(src).extract({ left: at(cx, w), top: at(cy, h), width: s, height: s }).toBuffer(); }
  await Promise.all([320, 640, 820].flatMap((x) => [["avif", { quality: 50 }], ["webp", { quality: 74 }]].map(([f, o]) => sharp(im).resize(x, x)[f](o).toFile(`public/img/sp/${n}-${x}.${f}`))));
}
console.log(Object.keys(L).length + " ảnh");
