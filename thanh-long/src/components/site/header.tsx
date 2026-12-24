"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Heart, Menu, Phone, UserRound } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Img } from "@/components/ui/img";
import { Modal } from "@/components/ui/modal";
import { useStore } from "@/lib/client";
import { useMe } from "@/components/account/me";
import { SearchBox } from "./search";
import { Inbox } from "./inbox";

export type NavCat = { slug: string; name: string; short: string; image: string; children: { name: string; q: string }[]; count: number };
type Note = { id: string; title: string; cta_label: string; cta_href: string };
const NAV = [["Ưu đãi", "/khuyen-mai"], ["Hàng mới", "/san-pham?loc=moi"], ["Theo không gian", "/khong-gian"], ["Công cụ tính", "/cong-cu"], ["Góc tư vấn", "/goc-tu-van"], ["Cửa hàng", "/cua-hang"]];

export function Announce({ notes }: { notes: Note[] }) {
  const [i, set] = useState(0); if (!notes.length) return null; const n = notes[i % notes.length];
  return (
    <div className="bg-petrol-950 text-white no-print">
      <div className="wrap flex items-center justify-center gap-1 min-h-11 text-[.875rem]">
        {notes.length > 1 && <button type="button" aria-label="Thông báo trước" onClick={() => set((i - 1 + notes.length) % notes.length)} className="grid place-items-center size-11 shrink-0"><ChevronLeft className="size-4" aria-hidden /></button>}
        <p key={n.id} className="anim-fade py-1.5 text-center leading-snug" aria-live="polite">{n.title}{n.cta_href && <> <Link href={n.cta_href} data-ev="select_promotion" data-label={"thanh-bao:" + n.title} className="inline-block font-bold text-yellow-500 underline underline-offset-4 whitespace-nowrap py-1">{n.cta_label || "Xem"}</Link></>}</p>
        {notes.length > 1 && <button type="button" aria-label="Thông báo sau" onClick={() => set((i + 1) % notes.length)} className="grid place-items-center size-11 shrink-0"><ChevronRight className="size-4" aria-hidden /></button>}
      </div>
    </div>
  );
}

export function Header({ cats, phone, phoneText, hasPromo }: { cats: NavCat[]; phone: string; phoneText: string; hasPromo: boolean }) {
  const path = usePathname(), me = useMe(); const [mega, setMega] = useState(false), [drawer, setDrawer] = useState(false), [slim, setSlim] = useState(false);
  const quote = useStore((s) => s.quote.length), liked = useStore((s) => s.liked.length); const box = useRef<HTMLDivElement>(null);
  useEffect(() => { setMega(false); setDrawer(false); }, [path]);
  useEffect(() => { const f = () => setSlim((v) => (v ? scrollY > 60 : scrollY > 160)); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => { if (!mega) return; const k = (e: KeyboardEvent) => e.key === "Escape" && setMega(false), c = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setMega(false); document.addEventListener("keydown", k); document.addEventListener("mousedown", c); return () => { document.removeEventListener("keydown", k); document.removeEventListener("mousedown", c); }; }, [mega]);
  const badge = (n: number) => n > 0 && <span key={n} className="anim-pop absolute -top-0.5 -right-0.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-yellow-500 text-petrol-900 text-xs font-bold spec">{n}</span>;
  return (
    <header ref={box} className="sticky top-0 z-50 bg-petrol-800 text-white no-print">
      <div className={`wrap flex flex-wrap items-center gap-x-3 max-[359px]:gap-x-1 lg:gap-x-6 transition-[padding] duration-200 ${slim ? "py-1.5" : "py-2.5 lg:py-4"}`}>
        <button type="button" onClick={() => setDrawer(true)} className="lg:hidden grid place-items-center size-11 -ml-2" aria-label="Mở danh mục"><Menu className="size-6" aria-hidden /></button>
        <Link href="/" aria-label="Điện Nước Thành Long, về trang chủ" className="mr-auto lg:mr-0"><Logo className="max-[359px]:[zoom:.8]" /></Link>
        <div className="order-last w-full lg:order-none lg:w-auto lg:flex-1 max-lg:pt-1.5"><SearchBox /></div>
        <a href={`tel:${phone}`} data-ev="click_call" data-label="dau-trang" className="hidden lg:flex items-center gap-3 min-h-11"><span className="grid place-items-center size-10 rounded-full bg-yellow-500 text-petrol-900"><Phone className="size-5" aria-hidden /></span><span className="leading-tight"><span className="block text-[.8rem] text-petrol-100">Gọi hỏi hàng</span><span className="block font-extrabold text-lg spec">{phoneText}</span></span></a>
        <a href={`tel:${phone}`} data-ev="click_call" data-label="dau-trang" aria-label={"Gọi " + phoneText} className="lg:hidden grid place-items-center size-11"><Phone className="size-5" aria-hidden /></a>
        <Link href="/tai-khoan" className="relative hidden sm:grid place-items-center size-11" aria-label={me ? `Tài khoản của ${me.name}` : "Đăng nhập hoặc tạo tài khoản"}><UserRound className="size-6" aria-hidden />{me && <span aria-hidden className="absolute right-1.5 bottom-1.5 size-3 rounded-full bg-green-600 border-2 border-petrol-800" />}</Link>
        <Link href="/yeu-thich" className="relative hidden sm:grid place-items-center size-11" aria-label={`Sản phẩm quan tâm (${liked})`}><Heart className="size-6" aria-hidden />{badge(liked)}</Link>
        <Link href="/bao-gia" className="relative grid place-items-center size-11" aria-label={`Danh sách báo giá (${quote})`}><ClipboardList className="size-6" aria-hidden />{badge(quote)}</Link>
      </div>
      <div className={`hidden lg:grid transition-[grid-template-rows] duration-200 bg-petrol-700 ${slim && !mega ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}>
        <nav aria-label="Chính" className="overflow-hidden" inert={slim && !mega}>
          <div className="wrap flex items-center gap-1">
            <button type="button" aria-expanded={mega} aria-controls="mega" onClick={() => setMega(!mega)} className="flex items-center gap-2 bg-yellow-500 text-petrol-900 font-bold px-5 min-h-12 mr-3"><Menu className="size-5" aria-hidden />Danh mục sản phẩm<ChevronDown className={`size-4 transition-transform ${mega ? "rotate-180" : ""}`} aria-hidden /></button>
            {NAV.map(([t, h]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined} className="relative font-semibold px-3.5 min-h-12 flex items-center hover:text-yellow-500 aria-[current=page]:text-yellow-500">{t}{h === "/khuyen-mai" && hasPromo && <span className="ml-1.5 size-2 rounded-full bg-yellow-500"><span className="sr-only">đang có chương trình</span></span>}</Link>)}
          </div>
        </nav>
      </div>
      <Inbox />
      {mega && <Mega cats={cats} />}
      <Modal side open={drawer} onClose={() => setDrawer(false)} title="Danh mục">
        <nav aria-label="Danh mục di động" className="text-ink pb-6">
          <Link href="/tai-khoan" className="flex items-center gap-3 px-4 min-h-14 bg-petrol-50 border-b border-line text-petrol-700"><UserRound className="size-6" aria-hidden /><span className="leading-tight"><span className="block font-bold">{me ? me.name : "Đăng nhập, tạo tài khoản"}</span><span className="block text-sm text-muted">{me ? "Yêu cầu và danh sách của bạn" : "Không bắt buộc"}</span></span><ChevronRight className="size-4 ml-auto text-muted" aria-hidden /></Link>
          <ul>{cats.map((c) => <li key={c.slug}><Link href={`/danh-muc/${c.slug}`} className="flex items-center gap-3 px-4 min-h-14 border-b border-line"><Img src={c.image} alt="" sizes="44px" className="size-11 object-contain" /><span className="font-bold leading-tight">{c.name}</span><ChevronRight className="size-4 ml-auto text-muted" aria-hidden /></Link></li>)}</ul>
          <ul className="mt-3">{[...NAV, ["Hỏi giá, báo giá", "/bao-gia"], ["Gửi ảnh nhờ tìm hàng", "/gui-anh"], ["Trợ lý chọn hàng", "/tu-van"], ["Sản phẩm quan tâm", "/yeu-thich"], ["Liên hệ", "/lien-he"]].map(([t, h]) => <li key={h}><Link href={h} className="flex items-center px-4 min-h-12 font-semibold text-petrol-700">{t}</Link></li>)}</ul>
        </nav>
      </Modal>
    </header>
  );
}
function Mega({ cats }: { cats: NavCat[] }) {
  const [a, set] = useState(0); const c = cats[a]; if (!c) return null;
  return (
    <div id="mega" className="hidden lg:block absolute inset-x-0 top-full bg-white text-ink shadow-pop anim-fade">
      <div className="wrap grid grid-cols-[18rem_1fr] min-h-96">
        <ul className="py-3 border-r border-line">{cats.map((x, i) => <li key={x.slug}><Link href={`/danh-muc/${x.slug}`} onMouseEnter={() => set(i)} onFocus={() => set(i)} className={`flex items-center justify-between pl-3 pr-4 min-h-10 font-semibold border-l-4 ${i === a ? "bg-petrol-50 border-yellow-500 text-petrol-700" : "border-transparent"}`}>{x.name}<ChevronRight className="size-4" aria-hidden /></Link></li>)}</ul>
        <div key={c.slug} className="anim-fade grid grid-cols-[1fr_22rem] gap-8 p-8 pr-0">
          <div><p className="h2">{c.name}</p><p className="text-muted mt-2">{c.short}</p>
            <ul className="mt-5 grid gap-1">{c.children.map((k) => <li key={k.name}><Link href={`/danh-muc/${c.slug}?nhom=${encodeURIComponent(k.name)}`} className="inline-flex items-center min-h-10 font-semibold text-petrol-700 hover:underline decoration-yellow-500 decoration-2 underline-offset-4">{k.name}</Link></li>)}</ul>
            <Link href={`/danh-muc/${c.slug}`} className="btn btn-p btn-sm mt-5">Xem cả ngành hàng</Link></div>
          <div className="bg-shelf grid place-items-center p-6"><Img src={c.image} alt="" sizes="320px" className="w-full h-72 object-contain" /></div>
        </div>
      </div>
    </div>
  );
}
