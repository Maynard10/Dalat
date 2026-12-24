import { z } from "zod";
/** Kiểu và phép tính dùng chung cho hai đầu trao đổi (máy chủ, trang khách, trang quản trị). */
export type QuoteRow = { name: string; spec: string; qty: number; unit: string; price: number; slug?: string | null };
export type QuoteData = { items: QuoteRow[]; total: number; until: string | null };
export type Msg = { id: string; n: number; sender: "shop" | "customer"; kind: "text" | "quote" | "yes" | "no"; user_name: string; body: string; data: QuoteData | null; created_at: string; files: { path: string; mime: string; name: string }[] };
export type Thread = { code: string; kind: string; status: string; note: string; created_at: string; pickup_at: string | null; items: { name: string; spec: string; qty: number; unit: string; note: string; slug: string | null }[]; files: { path: string; mime: string; name: string }[]; messages: Msg[] };

const t = (n: number) => z.string().trim().max(n).default("");
export const QuoteInput = z.object({
  items: z.array(z.object({ name: z.string().trim().min(1, "Có dòng chưa ghi tên món").max(200), spec: t(120), unit: t(30), qty: z.number().positive("Số lượng phải lớn hơn 0").max(999999), price: z.number().int().positive("Có món chưa có giá. Nhập giá hoặc bỏ dòng đó.").max(2e9), slug: z.string().max(120).nullish() })).min(1, "Báo giá cần ít nhất một món").max(300),
  until: z.string().regex(/^\d{4}-\d\d-\d\d$/).nullable(), note: t(1000),
});
export const totalOf = (l: { qty: number; price: number }[]) => l.reduce((a, i) => a + Math.round(i.qty * i.price), 0);
/** Báo giá đang có hiệu lực là bản mới nhất. Khách trả lời sau bản đó thì đã chốt ý. */
export function quoteState(m: Msg[], today: string) {
  const i = m.findLastIndex((x) => x.kind === "quote"); if (i < 0) return null;
  const ans = m.slice(i + 1).findLast((x) => x.kind === "yes" || x.kind === "no"), until = m[i].data?.until ?? null;
  return { id: m[i].id, data: m[i].data!, answer: (ans?.kind ?? "") as "" | "yes" | "no", expired: !!until && until < today };
}
/** Tách link của chính website ra để bấm được; link lạ giữ nguyên là chữ. */
export function splitLinks(s: string, origin: string) { return s.split(/(https?:\/\/[^\s<>"]+)/).map((x) => ({ x, href: origin && (x === origin || x.startsWith(origin + "/")) ? x.slice(origin.length) || "/" : null })); }
