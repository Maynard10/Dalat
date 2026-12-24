import { q } from "@/lib/db"; import { json, limited, sameOrigin } from "@/lib/guard"; import { currentCustomer } from "@/lib/customer"; import { tokenOk } from "@/lib/chat";
export const dynamic = "force-dynamic";
/** Các yêu cầu của khách có câu trả lời chưa mở: theo link lưu trên máy và theo tài khoản đang đăng nhập. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Yêu cầu không hợp lệ" }, 403); if (await limited("hop-thu", 120, 600)) return json([], 429);
  const b = await req.json().catch(() => null), t = (Array.isArray(b?.tokens) ? b.tokens : []).filter((x: unknown): x is string => typeof x === "string" && tokenOk(x)).slice(0, 30), me = await currentCustomer(); if (!t.length && !me) return json([]);
  return json(await q("select code,token,customer_unread unread from leads where customer_unread>0 and (token=any(string_to_array($1::text,',')) or customer_id=$2::uuid) order by updated_at desc limit 30", [t.join(","), me?.id ?? null]));
}
