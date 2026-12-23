import { z } from "zod"; import { json, limited, sameOrigin } from "@/lib/guard"; import { claim, myVouchers } from "@/lib/vouchers"; import { bust } from "@/lib/cache";
export const dynamic = "force-dynamic";
const V = z.object({ slug: z.string().max(120).optional(), visitor_id: z.string().min(16).max(64), source: z.string().max(60).default("") });
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Yêu cầu không hợp lệ" }, 403); const b = V.safeParse(await req.json().catch(() => null)); if (!b.success) return json({ error: "Dữ liệu không hợp lệ" }, 400);
  if (!b.data.slug) return json(await myVouchers(b.data.visitor_id)); // danh sách voucher của thiết bị này
  if (await limited("voucher", 60, 3600)) return json({ error: "Bạn thử hơi nhiều lần. Quay lại sau nhé." }, 429);
  const r = await claim(b.data.slug, b.data.visitor_id, b.data.source); if ("code" in r) bust(); return json(r, "error" in r ? 409 : 201);
}
