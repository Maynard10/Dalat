import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { q } from "./db"; import { hashPassword, verifyPassword } from "./auth"; import { cleanPhone, phoneOk } from "./format";

/** Tài khoản khách. Cookie và bảng phiên riêng, không dùng chung với quản trị. */
const COOKIE = "tl_kh", DAYS = 60;
export type Me = { id: string; phone: string; name: string; customer_type: string; address: string };
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

const Name = z.string().trim().min(2, "Cho cửa hàng biết tên của bạn").max(80), Pass = z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự").max(200);
const Phone = z.string().max(20).refine(phoneOk, "Số di động gồm 10 số, ví dụ 0905 123 456").transform(cleanPhone), Type = z.enum(["gia-dinh", "tho", "nha-thau"]).default("gia-dinh");
export const SignUp = z.object({ name: Name, phone: Phone, password: Pass, customer_type: Type });
export const SignIn = z.object({ phone: Phone, password: z.string().min(1, "Nhập mật khẩu").max(200) });
export const Profile = z.object({ name: Name, customer_type: Type, address: z.string().trim().max(160).default("") });
export const NewPass = z.object({ old: z.string().max(200), password: Pass });
const slug = z.string().max(120), Item = z.object({ key: z.string().max(300), slug: slug.optional(), name: z.string().min(1).max(200), spec: z.string().max(120), qty: z.number().positive().max(999999), unit: z.string().max(30), note: z.string().max(200).optional(), image: z.string().max(200).optional() });
export const Lists = z.object({ quote: z.array(Item).max(300), liked: z.array(slug).max(200), saved: z.array(z.object({ name: z.string().max(120), at: z.number(), items: z.array(Item).max(300) })).max(30) });

export async function startSession(id: string) {
  const token = randomBytes(32).toString("base64url");
  await q("insert into customer_sessions(token_hash,customer_id,expires_at) values($1,$2,now()+make_interval(days=>$3::int))", [sha(token), id, DAYS]);
  await q("update customers set last_login_at=now() where id=$1", [id]); await q("delete from customer_sessions where expires_at<now()");
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https"), path: "/", maxAge: DAYS * 86400 });
}
export async function stopSession() { const c = await cookies(), t = c.get(COOKIE)?.value; if (t) await q("delete from customer_sessions where token_hash=$1", [sha(t)]); c.delete(COOKIE); }
/** Khách không có cookie thì không tốn truy vấn nào. */
export async function currentCustomer(): Promise<Me | null> {
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  return (await q<Me>("select c.id,c.phone,c.name,c.customer_type,c.address from customer_sessions s join customers c on c.id=s.customer_id where s.token_hash=$1 and s.expires_at>now() and c.active", [sha(t)]))[0] ?? null;
}
export async function signUp(d: z.infer<typeof SignUp>) {
  const [r] = await q<{ id: string }>("insert into customers(phone,name,password_hash,customer_type) values($1,$2,$3,$4) on conflict(phone) do nothing returning id", [d.phone, d.name, await hashPassword(d.password), d.customer_type]);
  return r?.id ?? null;
}
let dummy: Promise<string> | undefined;
/** Luôn băm một lần dù số có tồn tại hay không, để thời gian trả lời không lộ số nào đã đăng ký. */
export async function signIn(d: z.infer<typeof SignIn>) {
  const [c] = await q<{ id: string; password_hash: string; active: boolean }>("select id,password_hash,active from customers where phone=$1", [d.phone]);
  const ok = await verifyPassword(d.password, c?.password_hash ?? (await (dummy ??= hashPassword("x".repeat(12))))); return c && ok && c.active ? c.id : null;
}
export async function changePassword(id: string, d: z.infer<typeof NewPass>) {
  const [c] = await q<{ password_hash: string }>("select password_hash from customers where id=$1", [id]); if (!c || !(await verifyPassword(d.old, c.password_hash))) return false;
  await q("update customers set password_hash=$1 where id=$2", [await hashPassword(d.password), id]); await q("delete from customer_sessions where customer_id=$1", [id]); return true;
}
export type MyLead = { id: string; code: string; token: string; kind: string; status: string; unread: number; created_at: string; last: { sender: string; kind: string; body: string } | null; total: number | null; items: { name: string; spec: string; qty: number; unit: string; slug: string | null }[] };
export const myLeads = (id: string) => q<MyLead>(`select l.id,l.code,l.token,l.kind,l.status,l.customer_unread unread,l.created_at,
  (select jsonb_build_object('sender',m.sender,'kind',m.kind,'body',left(m.body,200)) from lead_messages m where m.lead_id=l.id order by m.n desc limit 1) last,
  (select (m.data->>'total')::float8 from lead_messages m where m.lead_id=l.id and m.kind='quote' order by m.n desc limit 1) total,
  coalesce((select jsonb_agg(jsonb_build_object('name',i.name,'spec',i.spec,'qty',i.qty::float8,'unit',i.unit,'slug',p.slug) order by i.sort) from lead_items i left join products p on p.id=i.product_id where i.lead_id=l.id),'[]') items
  from leads l where l.customer_id=$1 order by l.created_at desc limit 50`, [id]);
