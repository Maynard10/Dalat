import "server-only";
import { createHash, randomBytes, scrypt as _s, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { q } from "./db";

const scrypt = promisify(_s) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
const COOKIE = "tl_admin", DAYS = 14;
export type User = { id: string; email: string; name: string; role: "owner" | "staff" };
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export async function hashPassword(p: string) { const salt = randomBytes(16); return salt.toString("hex") + ":" + (await scrypt(p, salt, 64)).toString("hex"); }
export async function verifyPassword(p: string, h: string) { const [s, k] = h.split(":"); const a = await scrypt(p, Buffer.from(s, "hex"), 64), b = Buffer.from(k, "hex"); return a.length === b.length && timingSafeEqual(a, b); }

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await q("insert into sessions(token_hash,user_id,expires_at) values($1,$2,now()+make_interval(days=>$3::int))", [sha(token), userId, DAYS]);
  await q("delete from sessions where expires_at<now()");
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https"), path: "/", maxAge: DAYS * 86400 });
}
export async function endSession() { const c = await cookies(), t = c.get(COOKIE)?.value; if (t) await q("delete from sessions where token_hash=$1", [sha(t)]); c.delete(COOKIE); }
export async function currentUser(): Promise<User | null> {
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  const [u] = await q<User>("select u.id,u.email,u.name,u.role from sessions s join users u on u.id=s.user_id where s.token_hash=$1 and s.expires_at>now() and u.active", [sha(t)]);
  return u ?? null;
}
/** Gọi ở đầu MỌI trang và action quản trị: layout không đủ để bảo vệ server action. */
export async function requireUser(role?: "owner") { const u = await currentUser(); if (!u) redirect("/quan-tri/dang-nhap"); if (role === "owner" && u.role !== "owner") redirect("/quan-tri?loi=quyen"); return u; }
export const hasUsers = async () => (await q<{ n: number }>("select count(*)::int n from users"))[0].n > 0;
