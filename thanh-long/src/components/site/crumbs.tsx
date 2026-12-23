import Link from "next/link"; import { crumbsLd, Ld } from "@/lib/seo";
export function Crumbs({ items }: { items: [string, string][] }) {
  const l: [string, string][] = [["Trang chủ", "/"], ...items];
  return <nav aria-label="Đường dẫn" className="text-[.92rem] py-3 overflow-x-auto noscroll whitespace-nowrap no-print"><Ld data={crumbsLd(l)} /><ol className="flex items-center gap-2">{l.map(([t, h], i) => <li key={h} className="flex items-center gap-2">{i > 0 && <span aria-hidden className="text-petrol-200">/</span>}{i === l.length - 1 ? <span aria-current="page" className="font-semibold">{t}</span> : <Link href={h} className="text-muted hover:text-petrol-700 underline-offset-4 hover:underline py-1.5">{t}</Link>}</li>)}</ol></nav>;
}
/** Đầu trang con: tiêu đề lớn, ảnh cắt nền đặt trên mép kệ. */
export function PageHead({ title, children, crumbs }: { title: string; children?: React.ReactNode; crumbs: [string, string][] }) {
  return <div className="bg-petrol-50 border-b-4 border-petrol-700"><div className="wrap pb-8 md:pb-10"><Crumbs items={crumbs} /><h1 className="h1 mt-3">{title}</h1>{children && <div className="mt-3 text-lg max-w-[64ch]">{children}</div>}</div></div>;
}
