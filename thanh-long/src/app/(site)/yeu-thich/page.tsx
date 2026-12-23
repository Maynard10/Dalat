import type { Metadata } from "next"; import { contact } from "@/lib/contact"; import { PageHead } from "@/components/site/crumbs"; import { Liked, Recent } from "@/components/shop/lists";
export const metadata: Metadata = { title: "Sản phẩm quan tâm", robots: { index: false } };
export default async function P() { const c = await contact(); return <><PageHead title="Sản phẩm quan tâm" crumbs={[["Quan tâm", "/yeu-thich"]]}>Lưu trên máy này, không cần tài khoản.</PageHead><div className="wrap py-8 md:py-12"><Liked c={c} /></div><Recent c={c} /></>; }
