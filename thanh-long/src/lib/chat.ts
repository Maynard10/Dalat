import "server-only";
import { q, tx } from "./db"; import { notify } from "./leads"; import { savePrivate, storageReady } from "./storage"; import { vnNow } from "./format"; import { quoteState, totalOf, type Msg, type QuoteInput, type Thread } from "./chat-types"; import type { z } from "zod";

export const tokenOk = (t: string) => /^[0-9a-f]{32}$/.test(t);
const FILES = (c: string) => `coalesce((select jsonb_agg(jsonb_build_object('path',a.path,'mime',a.mime,'name',a.name)) from attachments a where ${c}),'[]')`;
export const messages = async (lead: string) => (await q<Msg>(`select m.id,m.n::float8 n,m.sender,m.kind,m.user_name,m.body,m.data,m.created_at,${FILES("a.message_id=m.id")} files from lead_messages m where m.lead_id=$1 order by m.n`, [lead])).map((m) => ({ ...m, created_at: new Date(m.created_at).toISOString() }));
export const leadByToken = async (t: string) => (tokenOk(t) ? (await q<{ id: string; phone: string }>("select id,phone from leads where token=$1", [t]))[0] : undefined);

/** Nội dung khách xem ở link riêng. Không có số điện thoại, địa chỉ, ghi chú nội bộ hay tên nhân viên. */
export async function customerThread(id: string): Promise<Thread> {
  const [[l], items, m] = await Promise.all([
    q<Omit<Thread, "items" | "messages">>(`select l.code,l.kind,l.status,l.note,l.created_at,l.pickup_at,${FILES("a.lead_id=l.id and a.message_id is null")} files from leads l where l.id=$1`, [id]),
    q<Thread["items"][0]>("select i.name,i.spec,i.qty::float8 qty,i.unit,i.note,case when p.visible then p.slug end slug from lead_items i left join products p on p.id=i.product_id where lead_id=$1 order by i.sort", [id]), messages(id)]);
  return { ...l, created_at: new Date(l.created_at).toISOString(), pickup_at: l.pickup_at && new Date(l.pickup_at).toISOString(), items, messages: m.map((x) => ({ ...x, user_name: "" })) };
}
export const markSeen = (id: string) => q("update leads set customer_seen_at=now(),customer_unread=0 where id=$1 and (customer_unread>0 or customer_seen_at is null or customer_seen_at<now()-interval '1 minute')", [id]);

async function store(files: File[]) {
  if (files.length && !storageReady) throw new Error("Website chưa bật lưu tệp. Gửi ảnh qua Zalo giúp mình.");
  return Promise.all(files.slice(0, 4).map(savePrivate));
}
export async function shopSay(id: string, user: string, body: string, files: File[]) {
  const saved = await store(files);
  await tx(async (q) => {
    const [m] = await q<{ id: string }>("insert into lead_messages(lead_id,sender,user_name,body) values($1,'shop',$2,$3) returning id", [id, user, body]);
    for (const f of saved) await q("insert into attachments(lead_id,message_id,path,mime,size,name) values($1,$2,$3,$4,$5,$6)", [id, m.id, f.path, f.mime, f.size, f.name]);
    await q("update leads set waiting=false,customer_unread=customer_unread+1,status=case when status='new' then 'contacted' else status end,updated_at=now() where id=$1", [id]);
  });
}
export async function shopQuote(id: string, user: string, d: z.infer<typeof QuoteInput>) {
  await tx(async (q) => {
    await q("select 1 from leads where id=$1 for update", [id]);
    await q("insert into lead_messages(lead_id,sender,kind,user_name,body,data) values($1,'shop','quote',$2,$3,$4::jsonb)", [id, user, d.note, { items: d.items, total: totalOf(d.items), until: d.until }]);
    await q("update leads set waiting=false,customer_unread=customer_unread+1,status=case when status in ('won','followup') then status else 'quoted' end,updated_at=now() where id=$1", [id]);
  });
}
const FULL = "Trao đổi này đã rất dài. Gọi cửa hàng để nói tiếp nhé.";
export async function customerSay(id: string, body: string, files: File[]) {
  const [{ n }] = await q<{ n: number }>("select count(*)::int n from lead_messages where lead_id=$1 and sender='customer'", [id]); if (n >= 200) throw new Error(FULL);
  const saved = await store(files);
  await tx(async (q) => {
    const [m] = await q<{ id: string }>("insert into lead_messages(lead_id,sender,body) values($1,'customer',$2) returning id", [id, body]);
    for (const f of saved) await q("insert into attachments(lead_id,message_id,path,mime,size,name) values($1,$2,$3,$4,$5,$6)", [id, m.id, f.path, f.mime, f.size, f.name]);
    await q("update leads set waiting=true,updated_at=now() where id=$1", [id]);
  });
  await ping(id, "Khách nhắn thêm");
}
/** Khách trả lời đúng bản báo giá đang xem. Khoá dòng leads để không trả lời hai lần hoặc trả lời bản vừa bị thay. Đồng ý CHƯA phải là đơn đã chốt: cửa hàng tự chốt. */
export async function customerAnswer(id: string, quote: string, yes: boolean, note: string, pickup: string | null): Promise<string | null> {
  const err = await tx(async (q) => {
    await q("select 1 from leads where id=$1 for update", [id]);
    const s = quoteState(await q<Msg>("select id,kind,data from lead_messages where lead_id=$1 order by n", [id]), vnNow().ymd);
    if (!s || s.id !== quote) return "Cửa hàng vừa gửi báo giá mới. Xem lại bản mới nhất nhé."; if (s.answer) return "Bạn đã trả lời báo giá này rồi."; if (yes && s.expired) return "Báo giá đã hết hạn. Nhắn cửa hàng báo lại giá mới nhé.";
    await q("insert into lead_messages(lead_id,sender,kind,body) values($1,'customer',$2,$3)", [id, yes ? "yes" : "no", note]);
    await q("update leads set waiting=true,pickup_at=coalesce($2::timestamptz,pickup_at),updated_at=now() where id=$1", [id, pickup]); return null;
  });
  if (!err) await ping(id, yes ? "Khách đồng ý báo giá" : "Khách chưa ưng báo giá");
  return err;
}
async function ping(id: string, what: string) { const [l] = await q<{ code: string }>("select code from leads where id=$1", [id]); await notify(`${what}: ${l.code}. Mở trang quản trị để xem.`).catch(() => {}); }
