import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { mapsUrl, phoneFmt, type Settings } from "@/lib/config";
import type { Category } from "@/lib/types";

export function Footer({ s, cats }: { s: Settings; cats: Category[] }) {
  const col = "grid gap-0.5 content-start", a = "inline-flex items-center min-h-9 text-petrol-100 hover:text-white hover:underline underline-offset-4";
  const social = [["Facebook", s.facebook], ["TikTok", s.tiktok], ["YouTube", s.youtube]].filter((x) => x[1]);
  return (
    <footer className="bg-petrol-900 text-white mt-auto no-print">
      <div aria-hidden className="h-3 bg-petrol-500 relative"><span className="absolute left-[12%] -top-1 h-5 w-10 bg-yellow-500" /><span className="absolute right-[22%] -top-1 h-5 w-10 bg-yellow-500" /></div>
      <div className="wrap grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div><Logo /><address className="not-italic mt-6 grid gap-3">
          <a href={mapsUrl(s)} target="_blank" rel="noopener" data-ev="click_direction" data-label="chan-trang" className="flex gap-3 hover:underline underline-offset-4"><MapPin className="size-5 text-yellow-500 shrink-0 mt-0.5" aria-hidden />{s.address}</a>
          <a href={`tel:${s.phone}`} data-ev="click_call" data-label="chan-trang" className="flex gap-3 text-xl font-extrabold spec"><Phone className="size-5 text-yellow-500 shrink-0 mt-1" aria-hidden />{phoneFmt(s.phone)}</a>
          <p className="flex gap-3"><Clock className="size-5 text-yellow-500 shrink-0 mt-0.5" aria-hidden />{s.open} – {s.close}, tất cả các ngày{s.closed_note && ` (${s.closed_note})`}</p></address>
          {social.length > 0 && <p className="flex gap-5 mt-5">{social.map(([n, h]) => <a key={n} href={h} target="_blank" rel="noopener" className={a}>{n}</a>)}</p>}</div>
        <nav aria-label="Ngành hàng" className={col}><p className="font-bold mb-2">Ngành hàng</p>{cats.slice(0, 8).map((c) => <Link key={c.slug} href={`/danh-muc/${c.slug}`} className={a}>{c.name}</Link>)}<Link href="/danh-muc" className={a + " font-bold !text-yellow-500"}>Tất cả ngành hàng</Link></nav>
        <nav aria-label="Hỗ trợ" className={col}><p className="font-bold mb-2">Cần giúp chọn hàng?</p>{[["Hỏi giá, báo giá", "/bao-gia"], ["Theo dõi báo giá", "/bao-gia/tra-cuu"], ["Gửi ảnh nhờ tìm hàng", "/gui-anh"], ["Trợ lý chọn hàng", "/tu-van"], ["Đo phi ống trên màn hình", "/cong-cu/do-phi-ong"], ["Công cụ tính", "/cong-cu"], ["Góc tư vấn", "/goc-tu-van"]].map(([t, h]) => <Link key={h} href={h} className={a}>{t}</Link>)}</nav>
        <nav aria-label="Cửa hàng" className={col}><p className="font-bold mb-2">Cửa hàng</p>{[["Ghé cửa hàng", "/cua-hang"], ["Liên hệ", "/lien-he"], ["Ưu đãi", "/khuyen-mai"], ["Tài khoản", "/tai-khoan"], ["Voucher của tôi", "/voucher"], ["Mua hàng, đổi trả, bảo hành", "/chinh-sach"], ["Bảo vệ dữ liệu cá nhân", "/bao-mat"]].map(([t, h]) => <Link key={h} href={h} className={a}>{t}</Link>)}</nav>
      </div>
      <div className="border-t border-white/15"><p className="wrap py-5 text-[.875rem] text-petrol-200 max-md:pb-24">Ảnh sản phẩm là ảnh chụp hoặc ảnh dựng 3D để minh họa loại hàng, có thể khác mẫu thực tế. Ảnh banner là ảnh minh họa từ Unsplash, không phải ảnh cửa hàng. Mẫu mã, giá và tình trạng hàng được cửa hàng xác nhận khi bạn hỏi giá. <Link href="/nguon-anh" className="underline underline-offset-4 hover:text-white">Nguồn ảnh</Link></p></div>
    </footer>
  );
}
