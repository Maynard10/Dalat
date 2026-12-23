import { z } from "zod"; import { q } from "@/lib/db"; import { json, limited, sameOrigin } from "@/lib/guard"; import { cleanPhone } from "@/lib/format";
export const dynamic = "force-dynamic";
/** Phải khớp cả mã lẫn số điện thoại; không trả tên, địa chỉ hay ghi chú nội bộ. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Yêu cầu không hợp lệ" }, 403); if (await limited("tra-cuu", 12, 600)) return json({ error: "Thử lại sau ít phút." }, 429);
  const b = z.object({ code: z.string().max(12), phone: z.string().max(20) }).safeParse(await req.json().catch(() => null)); if (!b.success) return json({ error: "Dữ liệu không hợp lệ" }, 400);
  const [l] = await q<{ id: string }>("select id,code,kind,status,reply,pickup_at,created_at,updated_at from leads where code=$1 and phone=$2", [b.data.code.trim().toUpperCase(), cleanPhone(b.data.phone)]);
  if (!l) return json({ error: "Không tìm thấy. Kiểm tra lại mã và số điện thoại đã dùng khi gửi." }, 404);
  const items = await q("select i.name,i.spec,i.qty::float8 qty,i.unit,i.quoted_price,p.slug from lead_items i left join products p on p.id=i.product_id where lead_id=$1 order by i.sort", [l.id]); const { id, ...r } = l; void id; return json({ ...r, items });
}
