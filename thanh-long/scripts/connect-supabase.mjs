// npm run supabase – hỏi mật khẩu database (gõ không hiện chữ), thử kết nối, ghi .env.local, chép dữ liệu trên máy lên và tạo kho ảnh.
import fs from "node:fs"; import { spawnSync } from "node:child_process"; import postgres from "postgres";
const F = process.env.ENV_FILE || ".env.local"; if (!fs.existsSync(F)) { console.error("Chưa có .env.local. Chạy: npm run env:init"); process.exit(1); }
let env = fs.readFileSync(F, "utf8"); const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1].trim() ?? "", set = (k, v) => { env = env.replace(new RegExp(`^${k}=.*$`, "m"), () => `${k}=${v}`); };
const ref = get("SUPABASE_URL").match(/^https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1]; if (!ref) { console.error("Dòng SUPABASE_URL trong .env.local chưa đúng."); process.exit(1); }
let left = ""; const input = process.stdin; input.setEncoding("utf8"); if (input.isTTY) input.setRawMode(true);
const ask = (label) => new Promise((done) => { process.stdout.write(label); let v = ""; const eat = (s) => { for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "\u0003") process.exit(1); if (c === "\r" || c === "\n") { left = c === "\r" ? s.slice(i + 1).replace(/^\n/, "") : s.slice(i + 1); input.off("data", eat); input.pause(); process.stdout.write("\n"); return done(v.trim()); } if (c === "\b" || c === "\u007f") { if (v) { v = v.slice(0, -1); process.stdout.write("\b \b"); } } else if (c >= " ") { v += c; process.stdout.write("*"); } } }; input.on("data", eat); input.resume(); if (left) { const s = left; left = ""; eat(s); } });
const hosts = (process.env.SETUP_HOSTS || "aws-0-ap-southeast-1.pooler.supabase.com:6543,aws-1-ap-southeast-1.pooler.supabase.com:6543").split(","), tls = process.env.SETUP_HOSTS ? "" : "?sslmode=require"; let url = "";
for (let n = 0; n < 3 && !url; n++) {
  const pw = await ask("Mật khẩu database Supabase: "); if (!pw) continue; const errs = [];
  for (const h of hosts) { const u = `postgresql://postgres.${ref}:${encodeURIComponent(pw)}@${h}/postgres${tls}`, s = postgres(u, { max: 1, prepare: false, connect_timeout: 12 }); try { await s`select 1`; url = u; } catch (e) { errs.push(String(e.message)); } await s.end({ timeout: 1 }); if (url) break; }
  if (!url) console.log(errs.some((e) => /password|SASL|auth/i.test(e)) ? "Mật khẩu chưa đúng. Nếu vừa đặt lại, chờ khoảng một phút rồi thử lại." : "Không kết nối được: " + errs.join(" | "));
}
if (!url) process.exit(1); console.log("Kết nối được.");
let key = get("SUPABASE_SERVICE_ROLE_KEY"); if (!key) key = await ask("Secret key để lưu ảnh (sb_secret_..., chưa có thì bấm Enter): "); if (input.isTTY) input.setRawMode(false); input.pause();
const run = (s) => spawnSync("npm run -s " + s, { shell: true, stdio: "inherit", env: { ...process.env, DATABASE_URL: url, SUPABASE_URL: key ? get("SUPABASE_URL") : "", SUPABASE_SERVICE_ROLE_KEY: key } }).status;
const s = postgres(url, { max: 1, prepare: false }); let has = 0; try { [{ n: has }] = await s`select count(*)::int n from products`; } catch {} await s.end({ timeout: 1 });
if (has) console.log(`Trên Supabase đã có ${has} sản phẩm, không chép lại.`); else if (run("db:push")) process.exit(1);
const bad = run("db:migrate"); set("DATABASE_URL", url); if (key && !bad) set("SUPABASE_SERVICE_ROLE_KEY", key); fs.writeFileSync(F, env);
console.log(bad ? "\nDữ liệu đã lên, nhưng secret key chưa dùng được nên chưa lưu. Chạy lại lệnh này để nhập lại." : "\nXong. Tắt website đang chạy (Ctrl+C) rồi chạy lại npm run dev để chuyển sang Supabase."); process.exit(0);
