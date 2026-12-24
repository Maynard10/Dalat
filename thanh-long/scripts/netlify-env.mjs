// npm run netlify:env – chép các biến cần cho Netlify vào clipboard để dán vào ô "Import from a .env file". Không in giá trị ra màn hình.
import fs from "node:fs"; import { spawnSync } from "node:child_process";
const env = fs.existsSync(".env.local") ? fs.readFileSync(".env.local", "utf8") : "", need = ["DATABASE_URL", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "RATE_SALT"];
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1].trim() ?? "", miss = need.filter((k) => !get(k)); if (miss.length) { console.error("Thiếu trong .env.local: " + miss.join(", ")); process.exit(1); }
const text = [...need.map((k) => `${k}=${get(k)}`), "DATABASE_POOL_MAX=3"].join("\n") + "\n";
const [cmd, ...args] = process.platform === "win32" ? ["clip"] : process.platform === "darwin" ? ["pbcopy"] : ["xclip", "-selection", "clipboard"], r = spawnSync(cmd, args, { input: text });
if (r.status !== 0) { console.error("Không chép được vào clipboard."); process.exit(1); }
console.log(`Đã chép ${need.length + 1} biến vào clipboard. Dán vào Netlify, đừng dán vào chat hay tin nhắn. Xong thì chép một chữ bất kỳ để xoá clipboard.`);
