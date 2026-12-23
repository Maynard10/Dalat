"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Home, LayoutGrid, MapPin, Tag } from "lucide-react";
import { useStore } from "@/lib/client";
const T = [["Trang chủ", "/", Home], ["Danh mục", "/danh-muc", LayoutGrid], ["Ưu đãi", "/khuyen-mai", Tag], ["Hỏi giá", "/bao-gia", ClipboardList], ["Liên hệ", "/lien-he", MapPin]] as const;
export function BottomNav() {
  const p = usePathname(), n = useStore((s) => s.quote.length);
  return (
    <nav aria-label="Thanh dưới" className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-line pb-[env(safe-area-inset-bottom)] no-print">
      <ul className="grid grid-cols-5">{T.map(([t, h, I]) => { const on = h === "/" ? p === "/" : p.startsWith(h) || (h === "/danh-muc" && p.startsWith("/san-pham")); return (
        <li key={h}><Link href={h} aria-current={on ? "page" : undefined} className={`relative flex flex-col items-center justify-center gap-0.5 h-15 text-xs font-semibold ${on ? "text-petrol-700" : "text-muted"}`}>
          {on && <span aria-hidden className="absolute top-0 h-1 w-9 bg-yellow-500" />}<span className="relative"><I className="size-5.5" strokeWidth={on ? 2.4 : 1.9} aria-hidden />{h === "/bao-gia" && n > 0 && <span className="absolute -top-1.5 -right-3 grid place-items-center min-w-4.5 h-4.5 px-1 rounded-full bg-yellow-500 text-petrol-900 text-[.7rem] font-bold">{n}</span>}</span>{t}</Link></li>); })}</ul>
    </nav>
  );
}
