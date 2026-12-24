import type { Metadata } from "next";
import { PageHead } from "@/components/site/crumbs";
import photos from "@/data/photos.json";

export const metadata: Metadata = { title: "Nguồn ảnh sản phẩm", description: "Tác giả và giấy phép của các ảnh chụp minh họa dùng trên website Điện Nước Thành Long.", alternates: { canonical: "/nguon-anh" } };

type Photo = { title: string; author: string; page: string; license: string; license_url?: string };

export default function P() {
  return <><PageHead title="Nguồn ảnh sản phẩm" crumbs={[["Nguồn ảnh", "/nguon-anh"]]} /><div className="wrap py-10 md:py-14"><div className="prose">
    <p>Đây là ảnh minh họa đúng loại hàng, không phải ảnh chụp tại cửa hàng và có thể khác mẫu thực tế. Các ảnh đã được cắt và đổi cỡ. Ảnh theo giấy phép CC BY-SA sau khi cắt vẫn dùng cùng giấy phép đó.</p>
    <ul>{(Object.entries(photos) as [string, Photo][]).map(([k, p]) => <li key={k}><a href={p.page} target="_blank" rel="noopener">{p.title}</a>, tác giả {p.author}, {p.license_url ? <a href={p.license_url} target="_blank" rel="noopener license">{p.license}</a> : p.license}</li>)}</ul>
  </div></div></>;
}
