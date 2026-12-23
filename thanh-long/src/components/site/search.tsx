"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Search, X } from "lucide-react";
import Link from "next/link";
import { Img } from "@/components/ui/img";
import { track } from "@/lib/client";

type Res = { products: { slug: string; name: string; image: string; cat: string; sku: string; variant?: string }[]; cats: { slug: string; name: string }[]; total: number };
export const hrefOf = (p: { slug: string; variant?: string }) => `/san-pham/${p.slug}${p.variant ? `?qc=${encodeURIComponent(p.variant)}` : ""}`;
export function SearchBox() {
  const [v, setV] = useState(""), [r, setR] = useState<Res | null>(null), [open, setOpen] = useState(false), [act, setAct] = useState(-1);
  const router = useRouter(), id = useId(), box = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (v.trim().length < 2) { setR(null); return; }
    const c = new AbortController(), t = setTimeout(() => fetch("/api/tim?q=" + encodeURIComponent(v), { signal: c.signal }).then((x) => x.json()).then((d) => { setR(d); setAct(-1); }).catch(() => {}), 160);
    return () => { clearTimeout(t); c.abort(); };
  }, [v]);
  useEffect(() => { const f = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false); document.addEventListener("mousedown", f); return () => document.removeEventListener("mousedown", f); }, []);
  const go = (h: string) => { setOpen(false); router.push(h); };
  const list = r?.products ?? [], show = open && v.trim().length >= 2 && !!r;
  return (
    <form ref={box} role="search" action="/tim-kiem" className="relative" onSubmit={(e) => { e.preventDefault(); if (act >= 0 && list[act]) return go(hrefOf(list[act])); if (v.trim()) go("/tim-kiem?q=" + encodeURIComponent(v.trim())); }}>
      <div className="flex bg-white rounded-md overflow-hidden focus-within:ring-3 ring-yellow-500">
        <input type="search" name="q" value={v} onChange={(e) => { setV(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} autoComplete="off" role="combobox" aria-expanded={show} aria-controls={id} aria-autocomplete="list" aria-activedescendant={act >= 0 ? `${id}-${act}` : undefined} aria-label="Tìm sản phẩm" placeholder="Tìm: ống phi 27, bóng led, co…"
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setAct(Math.min(act + 1, list.length - 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setAct(Math.max(act - 1, -1)); } else if (e.key === "Escape") setOpen(false); }}
          className="flex-1 min-w-0 h-12 pl-4 text-ink placeholder:text-muted outline-none !shadow-none" />
        {v && <button type="button" aria-label="Xoá ô tìm kiếm" onClick={() => setV("")} className="grid place-items-center w-11 text-muted"><X className="size-5" aria-hidden /></button>}
        <Link href="/gui-anh" aria-label="Tìm bằng ảnh" title="Tìm bằng ảnh" className="grid place-items-center w-11 text-petrol-700"><Camera className="size-5" aria-hidden /></Link>
        <button type="submit" aria-label="Tìm" className="grid place-items-center w-14 bg-yellow-500 text-petrol-900 hover:bg-yellow-400"><Search className="size-5" strokeWidth={2.6} aria-hidden /></button>
      </div>
      <div className={`absolute z-20 inset-x-0 top-[calc(100%+6px)] bg-white text-ink rounded-md shadow-pop max-h-[70dvh] overflow-y-auto ${show ? "" : "hidden"}`}>
        <ul id={id} role="listbox" aria-label="Gợi ý sản phẩm">{list.map((p, i) => (
          <li key={p.slug} id={`${id}-${i}`} role="option" aria-selected={i === act} className={`border-b border-line ${i === act ? "bg-petrol-50" : ""}`}>
            <a href={hrefOf(p)} tabIndex={-1} onClick={(e) => { e.preventDefault(); track("select_item", { item: p.slug, label: "goi-y" }); go(hrefOf(p)); }} className="flex items-center gap-3 px-3 py-2 hover:bg-petrol-50">
              <Img src={p.image} alt="" sizes="52px" className="size-13 object-cover rounded-sm bg-shelf" /><span className="min-w-0"><span className="block font-bold leading-snug">{p.name}{p.variant && <span className="text-petrol-500"> · {p.variant}</span>}</span><span className="block text-sm text-muted">{p.cat} · {p.sku}</span></span></a></li>))}</ul>
        {r && !list.length && <div className="p-4"><p className="font-bold">Chưa thấy “{v}” trên website.</p><p className="text-muted text-[.95rem] mt-1">Có thể cửa hàng vẫn có. Nhờ tìm giúp hoặc gửi ảnh món cũ.</p><div className="flex gap-2 mt-3"><Link href={"/tim-kiem?q=" + encodeURIComponent(v)} onClick={() => setOpen(false)} className="btn btn-p btn-sm">Nhờ tìm giúp</Link><Link href="/gui-anh" onClick={() => setOpen(false)} className="btn btn-o btn-sm">Gửi ảnh</Link></div></div>}
        {r && list.length > 0 && <Link href={"/tim-kiem?q=" + encodeURIComponent(v)} onClick={() => setOpen(false)} className="block text-center font-bold text-petrol-700 p-3 hover:bg-petrol-50">Xem cả {r.total} kết quả</Link>}
      </div>
    </form>
  );
}
