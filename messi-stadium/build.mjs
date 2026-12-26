// Gói thành index.html (bản công khai) và Messi-san-van-dong.html (bản trên máy, có ảnh riêng). Dùng lại three + esbuild đã cài ở ../thanh-long/studio.
//   node build.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const dir = path.dirname(fileURLToPath(import.meta.url)), nm = path.join(dir, '../thanh-long/studio/node_modules');
const esbuild = createRequire(path.join(nm, 'x.js'))('esbuild');
const photo = path.join(dir, 'photo-miami.webp'); // ảnh riêng, không đưa lên git
const make = async (out, P) => {
  const r = await esbuild.build({ entryPoints: [path.join(dir, 'src/main.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, nodePaths: [nm], charset: 'utf8', legalComments: 'none', define: { USER_PHOTO: JSON.stringify(P) } });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  writeFileSync(path.join(dir, out), readFileSync(path.join(dir, 'src/index.html'), 'utf8').replace('/*BUNDLE*/', () => js));
  console.log(out, (js.length / 1024 | 0) + ' KB');
};
await make('index.html', '');
if (existsSync(photo)) await make('Messi-san-van-dong.html', 'data:image/webp;base64,' + readFileSync(photo).toString('base64'));
