import type { Metadata } from "next"; import { getCategories, getProducts, toCard } from "@/lib/catalog"; import { contact } from "@/lib/contact"; import { filter, one, type SP } from "@/lib/filter"; import { Listing } from "@/components/shop/listing"; import { PageHead } from "@/components/site/crumbs";
export const metadata: Metadata = { title: "Tất cả sản phẩm điện nước, đồ nghề", description: "Xem mẫu, chọn quy cách và hỏi giá đèn, dây điện, ống nước, vòi, bơm, đồ nghề, sơn tại Điện Nước Thành Long, Gia Lai.", alternates: { canonical: "/san-pham" } };
export default async function P({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams, [all, cats, c] = await Promise.all([getProducts(), getCategories(), contact()]), { items, facets } = filter(all, sp, cats);
  const t = one(sp.loc) === "moi" ? "Hàng mới" : one(sp.mua) === "mua-kho" ? "Cho mùa khô" : one(sp.mua) === "mua-mua" ? "Cho mùa mưa" : one(sp.cho) === "tho" ? "Cho thợ và công trình" : one(sp.cho) === "gia-dinh" ? "Cho gia đình" : "Tất cả sản phẩm";
  return <><PageHead title={t} crumbs={[["Sản phẩm", "/san-pham"]]} /><div className="wrap py-8 md:py-12"><Listing items={items.map(toCard)} c={c} facets={facets} list="san-pham" /></div></>;
}
