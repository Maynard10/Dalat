import type { Category, Product } from "./types"; import type { Facet } from "@/components/shop/listing"; import { normalize } from "./format"; import { buildDoc, search } from "./search";
export type SP = Record<string, string | string[] | undefined>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const T: Record<string, (p: Product, v: string) => boolean> = {
  nganh: (p, v) => p.cat === v, hieu: (p, v) => p.brand === v, cho: (p, v) => p.audience.includes(v), mua: (p, v) => p.seasons.includes(v),
  loc: (p, v) => (v === "moi" ? p.is_new : v === "uu-dai" ? !!p.offer : v === "con-hang" ? p.stock === "in_stock" : v === "co-gia" ? !!p.price : true),
};
const L: Record<string, [string, [string, string][]]> = { cho: ["Mua cho", [["gia-dinh", "Gia đình"], ["tho", "Thợ, công trình"]]], mua: ["Theo mùa", [["mua-kho", "Mùa khô"], ["mua-mua", "Mùa mưa"]]], loc: ["Tình trạng", [["moi", "Hàng mới"], ["uu-dai", "Đang ưu đãi"], ["con-hang", "Còn hàng"], ["co-gia", "Có giá niêm yết"]]] };
/** Lọc + đếm: số cạnh mỗi lựa chọn tính theo các điều kiện còn lại. */
export function filter(base: Product[], sp: SP, cats?: Category[]) {
  const act = Object.keys(T).filter((k) => one(sp[k]) && (k !== "nganh" || cats)), pass = (p: Product, skip?: string) => act.every((k) => k === skip || T[k](p, one(sp[k])));
  const items = base.filter((p) => pass(p)), count = (k: string, v: string) => base.filter((p) => pass(p, k) && T[k](p, v)).length;
  const mk = (k: string, label: string, o: [string, string][]): Facet => ({ key: k, label, opts: o.map(([v, t]) => ({ v, t, n: count(k, v) })).filter((x) => x.n || one(sp[k]) === x.v) });
  const brands = [...new Set(base.map((p) => p.brand).filter(Boolean) as string[])].sort();
  const facets = [...(cats ? [mk("nganh", "Ngành hàng", cats.map((c) => [c.slug, c.name]))] : []), mk("hieu", "Thương hiệu", brands.map((b) => [b, b])), ...Object.entries(L).map(([k, [l, o]]) => mk(k, l, o))];
  const x = one(sp.xep), by = (f: (a: Product, b: Product) => number) => [...items].sort(f), P = (p: Product, d: number) => p.price ?? d;
  const sorted = x === "ten" ? by((a, b) => a.name.localeCompare(b.name, "vi")) : x === "moi" ? by((a, b) => +b.is_new - +a.is_new || +new Date(b.created_at) - +new Date(a.created_at)) : x === "gia-tang" ? by((a, b) => P(a, 1e12) - P(b, 1e12)) : x === "gia-giam" ? by((a, b) => P(b, 0) - P(a, 0)) : items;
  return { items: sorted, facets };
}
export const inChild = (ps: Product[], q: string) => { const hits = new Set(search(ps.map(buildDoc), q).map((h) => h.slug)); const r = ps.filter((p) => hits.has(p.slug)); return r.length ? r : ps.filter((p) => normalize(p.name + " " + p.keywords).includes(normalize(q))); };
