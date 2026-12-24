import { getProducts, toCard } from "@/lib/catalog"; import { match } from "@/data/matches";
export const dynamic = "force-dynamic";
/** ?s= mã sản phẩm. Thêm g=1 khi là tên gọi chung cần đổi sang hàng thật, bo= các món không hợp câu trả lời của khách. */
export async function GET(req: Request) { const u = new URL(req.url).searchParams, list = (k: string) => (u.get(k) ?? "").split(",").slice(0, 60), l = list("s"), ps = await getProducts(); return Response.json((u.get("g") ? match(l, ps, list("bo")) : l.flatMap((s) => ps.find((x) => x.slug === s) ?? [])).map(toCard)); }
