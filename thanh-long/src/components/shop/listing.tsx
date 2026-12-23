"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import type { Card } from "@/lib/types";
import { Grid, type Contact } from "./card";

export type Facet = { key: string; label: string; opts: { v: string; t: string; n: number }[] };
/** Bộ lọc nằm trong URL: chia sẻ, quay lại và Google đều đọc được. */
export function Listing({ items, c, facets, list, specs, empty }: { items: Card[]; c: Contact; facets: Facet[]; list: string; specs?: Record<string, string | undefined>; empty?: React.ReactNode }) {
  const sp = useSearchParams(), path = usePathname(), r = useRouter(), [o, setO] = useState(false), [busy, go] = useTransition(), [n, setN] = useState(24);
  const url = (k: string, v: string) => { const q = new URLSearchParams(sp); if (!v || q.get(k) === v) q.delete(k); else q.set(k, v); const s = q.toString(); return path + (s ? "?" + s : ""); };
  const set = (k: string, v: string) => go(() => r.push(url(k, v), { scroll: false }));
  const on = facets.flatMap((f) => { const v = sp.get(f.key), x = f.opts.find((y) => y.v === v); return x ? [{ k: f.key, v: x.v, t: x.t }] : []; });
  const body = <div className="grid gap-6">{facets.filter((f) => f.opts.length > 1 || on.some((x) => x.k === f.key)).map((f) => <fieldset key={f.key}><legend className="font-extrabold mb-2">{f.label}</legend><ul>{f.opts.map((x) => { const a = sp.get(f.key) === x.v; return <li key={x.v}><button type="button" aria-pressed={a} onClick={() => set(f.key, x.v)} className={`flex items-center gap-2.5 w-full min-h-11 md:min-h-9 text-left ${a ? "font-bold text-petrol-700" : ""}`}><span aria-hidden className={`size-4.5 border-2 rounded-sm shrink-0 ${a ? "bg-petrol-700 border-petrol-700 shadow-[inset_0_0_0_3px_#fff]" : "border-petrol-200"}`} />{x.t}<span className="ml-auto text-muted text-sm spec">{x.n}</span></button></li>; })}</ul></fieldset>)}</div>;
  return (
    <div className="grid lg:grid-cols-[15rem_1fr] gap-8 lg:gap-12">
      <aside aria-label="Bộ lọc" className="hidden lg:block self-start sticky top-24">{body}</aside>
      <div aria-busy={busy} className={busy ? "opacity-60 transition-opacity" : ""}>
        <div className="flex flex-wrap items-center gap-2 mb-5"><p className="mr-auto font-semibold" aria-live="polite">{items.length} sản phẩm</p>
          <button type="button" onClick={() => setO(true)} className="btn btn-o btn-sm lg:hidden"><SlidersHorizontal className="size-4" aria-hidden />Lọc{on.length > 0 && ` (${on.length})`}</button>
          <label className="flex items-center gap-2"><span className="max-sm:sr-only text-muted">Xếp theo</span><select className="field !w-auto !min-h-10" value={sp.get("xep") ?? ""} onChange={(e) => set("xep", e.target.value)}><option value="">Mặc định</option><option value="ten">Tên A–Z</option><option value="moi">Mới thêm</option><option value="gia-tang">Giá thấp trước</option><option value="gia-giam">Giá cao trước</option></select></label></div>
        {on.length > 0 && <ul className="flex flex-wrap gap-2 mb-5">{on.map((x) => <li key={x.k}><button type="button" onClick={() => set(x.k, x.v)} className="inline-flex items-center gap-1.5 bg-petrol-700 text-white rounded-md font-semibold px-3 min-h-10">{x.t}<X className="size-4" aria-hidden /><span className="sr-only">, bỏ lọc</span></button></li>)}<li><Link href={path + (sp.get("q") ? "?q=" + encodeURIComponent(sp.get("q")!) : "")} scroll={false} className="link inline-flex items-center min-h-10 px-2">Bỏ hết</Link></li></ul>}
        {items.length ? <><h2 className="sr-only">Danh sách sản phẩm</h2><Grid items={items.slice(0, n)} c={c} list={list} specs={specs} />{items.length > n && <p className="text-center mt-10"><button type="button" onClick={() => setN(n + 24)} className="btn btn-o">Xem thêm {Math.min(24, items.length - n)} sản phẩm</button></p>}</> : empty ?? (!on.length ? <div className="bg-petrol-50 p-8"><p className="h3">Cửa hàng đang cập nhật nhóm này</p><p className="mt-1 text-muted">Chưa có trên web không có nghĩa là hết hàng. Gửi ảnh hoặc ghi tên món, cửa hàng kiểm tra giúp.</p><div className="flex flex-wrap gap-3 mt-4"><Link href="/bao-gia" className="btn btn-y">Hỏi giá</Link><Link href="/gui-anh" className="btn btn-o">Gửi ảnh món cần tìm</Link></div></div> : <div className="bg-petrol-50 p-8"><p className="h3">Không có món nào khớp bộ lọc</p><p className="mt-1 text-muted">Bỏ bớt điều kiện, hoặc gửi ảnh để cửa hàng tìm giúp.</p><div className="flex gap-3 mt-4"><Link href={path} className="btn btn-p">Bỏ lọc</Link><Link href="/gui-anh" className="btn btn-o">Gửi ảnh</Link></div></div>)}
      </div>
      <Modal open={o} onClose={() => setO(false)} title="Lọc sản phẩm">{body}<button type="button" onClick={() => setO(false)} className="btn btn-y w-full mt-6">Xem {items.length} sản phẩm</button></Modal>
    </div>
  );
}
