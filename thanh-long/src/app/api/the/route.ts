import { getProducts, toCard } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export async function GET(req: Request) { const l = (new URL(req.url).searchParams.get("s") ?? "").split(",").slice(0, 60), ps = await getProducts(); return Response.json(l.flatMap((s) => { const p = ps.find((x) => x.slug === s); return p ? [toCard(p)] : []; })); }
