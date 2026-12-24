import type { Metadata } from "next"; import { PageHead } from "@/components/site/crumbs"; import { Track } from "@/components/shop/quote";
export const metadata: Metadata = { title: "Theo dõi yêu cầu báo giá", robots: { index: false } };
export default function P() { return <><PageHead title="Theo dõi yêu cầu" crumbs={[["Báo giá", "/bao-gia"], ["Theo dõi", "/bao-gia/tra-cuu"]]}>Đọc trả lời, xem báo giá và nhắn lại cho cửa hàng.</PageHead><div className="wrap py-10 md:py-14"><Track /></div></>; }
