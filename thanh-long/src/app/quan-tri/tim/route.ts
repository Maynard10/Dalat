import { currentUser } from "@/lib/auth"; import { q } from "@/lib/db"; import { json } from "@/lib/guard"; import { getProducts } from "@/lib/catalog"; import { normalize } from "@/lib/format"; export const dynamic = "force-dynamic";
/** Tìm hàng để báo giá: thấy cả hàng đang ẩn. slug chỉ có khi khách mở được trang sản phẩm đó. */
export async function GET(req: Request) {
  if (!(await currentUser())) return json([], 401); const w = normalize(new URL(req.url).searchParams.get("q")?.slice(0, 80) ?? "").split(" ").filter(Boolean); if (!w.length) return json([]);
  const [all, open] = await Promise.all([q<{ slug: string; sku: string; name: string; brand: string | null; unit: string; price: number | null; variants: string[]; keywords: string }>("select slug,sku,name,brand,unit,price,variants,keywords from products order by sort,name"), getProducts()]), can = new Set(open.map((p) => p.slug));
  return json(all.filter((p) => { const d = " " + normalize([p.name, p.sku, p.brand, p.keywords, ...p.variants].join(" ")); return w.every((x) => d.includes(" " + x)); }).slice(0, 8).map(({ slug, sku, name, unit, price, variants }) => ({ sku, name, unit, price, variants, slug: can.has(slug) ? slug : null })));
}
