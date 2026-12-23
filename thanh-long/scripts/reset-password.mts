/** npm run admin:reset -- email@cuahang.vn – đặt mật khẩu ngẫu nhiên mới cho một tài khoản quản trị, đăng xuất mọi máy. */
import { randomBytes, scryptSync } from "node:crypto"; import { q } from "../src/lib/db";
const email = (process.argv[2] ?? "").toLowerCase(); if (!email) { console.error("Thiếu email"); process.exit(1); }
const p = randomBytes(9).toString("base64url"), s = randomBytes(16), h = s.toString("hex") + ":" + scryptSync(p, s, 64).toString("hex"), [u] = await q<{ id: string }>("update users set password_hash=$1,active=true where email=$2 returning id", [h, email]);
if (!u) { console.error("Không có tài khoản này"); process.exit(1); } await q("delete from sessions where user_id=$1", [u.id]); console.log("Mật khẩu mới (đổi ngay sau khi vào): " + p); process.exit(0);
