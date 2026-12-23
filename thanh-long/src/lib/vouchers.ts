import "server-only"; import { q, tx } from "./db"; import { statusSql } from "./catalog"; import { code } from "./guard";
export type Voucher = { id: string; code: string; status: "claimed" | "redeemed" | "cancelled"; expired: boolean; expires_at: Date; claimed_at: Date; redeemed_at: Date | null; order_value: number | null; campaign_id: string; slug: string; name: string; benefit: string; terms: string; kind: string; discount_value: number; min_order: number };
const SEL = "select v.id,v.code,v.status,v.expires_at<=now() expired,v.expires_at,v.claimed_at,v.redeemed_at,v.order_value,c.id campaign_id,c.slug,c.name,c.benefit,c.terms,c.kind,c.discount_value,c.min_order from vouchers v join campaigns c on c.id=v.campaign_id";
export const getVoucher = async (c: string) => (await q<Voucher>(SEL + " where v.code=$1", [c.trim().toUpperCase()]))[0] ?? null;
export const myVouchers = (vid: string) => q<Voucher>(SEL + " where v.visitor_id=$1 and v.status<>'cancelled' order by v.claimed_at desc limit 30", [vid]);
/** Khoá dòng chiến dịch khi phát mã nên không vượt giới hạn dù nhiều người bấm cùng lúc; mỗi thiết bị một mã. */
export const claim = (slug: string, vid: string, source: string) => tx(async (q) => {
  const [c] = await q<{ id: string; status: string; voucher_enabled: boolean; voucher_limit: number | null; voucher_days: number }>(`select c.id,c.voucher_enabled,c.voucher_limit,c.voucher_days,${statusSql} status from campaigns c where slug=$1 for update`, [slug]);
  if (!c || c.status !== "running" || !c.voucher_enabled) return { error: "Chương trình hiện không phát voucher." };
  const [old] = await q<{ code: string }>("select code from vouchers where campaign_id=$1 and visitor_id=$2", [c.id, vid]); if (old) return { code: old.code, again: true };
  if (c.voucher_limit) { const [{ n }] = await q<{ n: number }>("select count(*)::int n from vouchers where campaign_id=$1 and status<>'cancelled'", [c.id]); if (n >= c.voucher_limit) return { error: "Voucher của chương trình đã phát hết." }; }
  const [v] = await q<{ code: string }>("insert into vouchers(code,campaign_id,visitor_id,source,expires_at) select $1,id,$2,$3,least(ends_at,now()+make_interval(days=>voucher_days)) from campaigns where id=$4 returning code", ["TLV" + code(7), vid, source, c.id]); return { code: v.code };
});
/** Một câu UPDATE có điều kiện: hai nhân viên bấm cùng lúc thì chỉ một người thành công. */
export async function redeem(c: string, user: string, value: number | null) {
  const [r] = await q<{ id: string; slug: string; visitor_id: string }>("update vouchers v set status='redeemed',redeemed_at=now(),redeemed_by=$2,order_value=$3 from campaigns c where c.id=v.campaign_id and v.code=$1 and v.status='claimed' and v.expires_at>now() returning v.id,c.slug,v.visitor_id", [c.trim().toUpperCase(), user, value]);
  if (r) await q("insert into events(name,visitor_id,session_id,item,campaign) values('redeem_voucher',$1,'may-chu',$2,$2)", [r.visitor_id, r.slug]); return !!r;
}
