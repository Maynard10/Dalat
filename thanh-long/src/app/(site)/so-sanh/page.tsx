import type { Metadata } from "next"; import { contact } from "@/lib/contact"; import { PageHead } from "@/components/site/crumbs"; import { Compare } from "@/components/shop/compare";
export const metadata: Metadata = { title: "So sánh sản phẩm", robots: { index: false } };
export default async function P() { return <><PageHead title="So sánh sản phẩm" crumbs={[["So sánh", "/so-sanh"]]} /><div className="wrap py-8 md:py-12"><Compare c={await contact()} /></div></>; }
