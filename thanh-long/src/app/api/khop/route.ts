import { z } from "zod"; import { getProducts } from "@/lib/catalog"; import { buildDoc, search } from "@/lib/search"; import { json, limited, sameOrigin } from "@/lib/guard";
export const dynamic = "force-dynamic";
/** Đối chiếu từng dòng danh sách với hàng trên website. Chỉ gợi ý khi điểm khớp đủ cao, không đổi chữ khách đã ghi. */
export async function POST(req: Request) {
  if (!sameOrigin(req) || (await limited("khop", 60, 60))) return json([], 429); const b = z.array(z.string().max(320)).max(300).safeParse(await req.json().catch(() => null)); if (!b.success) return json([], 400);
  const ps = await getProducts(), docs = ps.map(buildDoc); return json(b.data.map((t) => { const [h] = search(docs, t, 1), p = h && h.score >= 9 && ps.find((x) => x.slug === h.slug); return p ? { slug: p.slug, name: p.name, image: p.images[0] ?? "", variant: h.variant ?? "" } : null; }));
}
