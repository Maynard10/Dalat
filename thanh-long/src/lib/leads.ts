import "server-only";
import { z } from "zod";
import { tx } from "./db"; import { code } from "./guard"; import { cleanPhone, phoneOk } from "./format"; import { savePrivate, storageReady } from "./storage";
const t = (n: number) => z.string().trim().max(n).default("");
export const LeadInput = z.object({
  kind: z.enum(["quote", "advice", "photo", "sourcing", "contact"]), name: z.string().trim().min(2, "Cho cửa hàng biết tên của bạn").max(80), phone: z.string().refine(phoneOk, "Số di động chưa đúng"),
  address: t(160), note: t(2000), customer_type: z.enum(["gia-dinh", "tho", "nha-thau"]).default("gia-dinh"), pickup_at: z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/).optional().or(z.literal("").transform(() => undefined)),
  source: t(60), medium: t(60), campaign: t(60), visitor_id: t(64),
  items: z.array(z.object({ slug: z.string().max(120).optional(), name: z.string().trim().min(1).max(200), spec: t(120), qty: z.coerce.number().positive().max(999999), unit: t(30), note: t(200) })).max(300),
});
export async function createLead(d: z.infer<typeof LeadInput>, files: File[], customer: string | null = null) {
  if (files.length && !storageReady) throw new Error("Website chưa bật lưu tệp. Vui lòng gửi ảnh qua Zalo hoặc gọi cửa hàng.");
  const saved = await Promise.all(files.slice(0, 4).map(savePrivate));
  const c = "TL" + code(6);
  const token = await tx(async (q) => {
    const [l] = await q<{ id: string; token: string }>("insert into leads(code,kind,name,phone,address,note,customer_type,pickup_at,source,medium,campaign,visitor_id,customer_id) values($1,$2,$3,$4,$5,$6,$7,$8::timestamptz,$9,$10,$11,$12,$13) returning id,token", [c, d.kind, d.name, cleanPhone(d.phone), d.address, d.note, d.customer_type, d.pickup_at ? d.pickup_at + ":00+07:00" : null, d.source, d.medium, d.campaign, d.visitor_id, customer]);
    for (const [i, x] of d.items.entries()) await q("insert into lead_items(lead_id,product_id,name,spec,qty,unit,note,sort) values($1,(select id from products where slug=$2),$3,$4,$5,$6,$7,$8)", [l.id, x.slug ?? "", x.name, x.spec, x.qty, x.unit, x.note, i]);
    for (const f of saved) await q("insert into attachments(lead_id,path,mime,size,name) values($1,$2,$3,$4,$5)", [l.id, f.path, f.mime, f.size, f.name]);
    return l.token;
  });
  await notify(`Yêu cầu mới ${c} (${d.kind}, ${d.items.length} mặt hàng). Mở trang quản trị để xem.`).catch(() => {});
  return { code: c, token };
}
/** Báo có khách mới qua webhook (Telegram, Zapier…) nếu có cấu hình. Không gửi tên hay số điện thoại ra ngoài. */
export async function notify(text: string) { const u = process.env.LEAD_WEBHOOK_URL; if (u) await fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }), signal: AbortSignal.timeout(3000) }); }
