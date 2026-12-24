import "server-only";
import { createHash, randomInt } from "node:crypto";
import { headers } from "next/headers";
import { q } from "./db";
import { siteUrl } from "./config";

/** Giới hạn tần suất theo IP đã băm (không lưu IP gốc). */
export async function limited(action: string, max: number, seconds: number, extra = "") {
  const h = await headers();
  // Chỉ tin header riêng của nơi đang chạy, nơi khác thì khách tự đặt được để né giới hạn
  const ip = (process.env.VERCEL ? h.get("x-vercel-forwarded-for") : process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME ? h.get("x-nf-client-connection-ip") : null) ?? h.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
  const key = createHash("sha256").update(`${action}|${ip}|${extra}|${process.env.RATE_SALT ?? "tl"}`).digest("hex").slice(0, 32);
  const bucket = Math.floor(Date.now() / 1000 / seconds) * seconds;
  const [r] = await q<{ hits: number }>("insert into rate_limits(key,bucket) values($1,$2) on conflict(key,bucket) do update set hits=rate_limits.hits+1 returning hits", [key, bucket]);
  if (Math.random() < 0.01) await q("delete from rate_limits where bucket<$1", [Math.floor(Date.now() / 1000) - 172800]);
  return r.hits > max;
}
/** Chặn POST từ trang khác. */
export function sameOrigin(req: Request) {
  const o = req.headers.get("origin"); if (!o) return false;
  try { const h = new URL(o).host; return h === (req.headers.get("x-forwarded-host") ?? req.headers.get("host")) || h === new URL(siteUrl).host; } catch { return false; }
}
const AB = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const code = (n: number) => Array.from({ length: n }, () => AB[randomInt(AB.length)]).join("");
export const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
