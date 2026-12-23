import { getProducts, getCategories } from "@/lib/catalog"; import { cached } from "@/lib/cache"; import { buildDoc, search } from "@/lib/search"; import { normalize } from "@/lib/format";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const s = (new URL(req.url).searchParams.get("q") ?? "").slice(0, 80);
  const [ps, cs] = await Promise.all([getProducts(), getCategories()]); const docs = await cached("docs", 10, async () => ps.map(buildDoc));
  const hits = search(docs, s), n = normalize(s);
  const products = hits.slice(0, 6).flatMap((h) => { const p = ps.find((x) => x.slug === h.slug); return p ? [{ slug: p.slug, name: p.name, image: p.images[0] ?? "", cat: p.cat_name, sku: p.sku, variant: h.variant }] : []; });
  return Response.json({ products, total: hits.length, cats: cs.filter((c) => normalize(c.name).includes(n)).slice(0, 3).map(({ slug, name }) => ({ slug, name })) }, { headers: { "Cache-Control": "public, max-age=15" } });
}
