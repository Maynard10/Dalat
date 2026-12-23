import { z } from "zod"; import { q } from "@/lib/db"; import { limited, sameOrigin } from "@/lib/guard"; import { currentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
/** Chỉ nhận tên sự kiện trong danh sách; redeem_voucher và confirmed_order do máy chủ ghi, không nhận từ trình duyệt. */
const CLIENT_EVENTS = ["page_view", "view_item", "view_item_list", "select_item", "search", "search_no_result", "view_promotion", "select_promotion", "claim_voucher", "click_call", "click_zalo", "click_direction", "add_to_quote", "submit_quote", "generate_lead", "share_product", "use_calculator"] as const;
const s = (n: number) => z.string().max(n).default("");
const Ev = z.object({ name: z.enum(CLIENT_EVENTS), item: s(120), label: s(80), path: s(200), visitor_id: z.string().min(8).max(64), session_id: z.string().min(8).max(64), is_new: z.boolean().default(false), source: s(60), medium: s(60), campaign: s(60) });
const pii = (t: string) => t.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]").replace(/(?:\+?84|0)[\d\s.-]{8,12}\d/g, "[sdt]");
export async function POST(req: Request) {
  if (!sameOrigin(req) || /bot|crawl|spider|headlesschrome-lighthouse|lighthouse/i.test(req.headers.get("user-agent") ?? "")) return new Response(null, { status: 204 });
  const b = z.object({ events: z.array(Ev).max(40) }).safeParse(await req.json().catch(() => null)); if (!b.success) return new Response(null, { status: 400 });
  if (await limited("events", 240, 60) || (await currentUser())) return new Response(null, { status: 204 });
  const v = b.data.events; if (v.length) await q(`insert into events(name,item,label,path,visitor_id,session_id,is_new,source,medium,campaign) select x->>'name',x->>'item',x->>'label',x->>'path',x->>'visitor_id',x->>'session_id',(x->>'is_new')::boolean,x->>'source',x->>'medium',x->>'campaign' from jsonb_array_elements($1::jsonb) x`, [v.map((e) => ({ ...e, label: pii(e.label) }))]);
  return new Response(null, { status: 204 });
}
