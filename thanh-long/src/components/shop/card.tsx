"use client";
import { useState } from "react";
import Link from "next/link";
import { Eye, Heart, Scale } from "lucide-react";
import { Img } from "@/components/ui/img";
import { Modal } from "@/components/ui/modal";
import { store, toast, track, useStore } from "@/lib/client";
import { vnd } from "@/lib/format";
import type { Card } from "@/lib/types";
import { AskBody, AskButton } from "./ask";

export const STOCK: Record<string, [string, string]> = { in_stock: ["Còn hàng", "text-green-600"], order: ["Đặt trước", "text-petrol-500"], out: ["Tạm hết", "text-red-600"], unconfirmed: ["Hỏi tình trạng hàng", "text-muted"] };
export type Contact = { phone: string; zalo: string };
export function LikeButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const on = useStore((s) => s.liked.includes(slug));
  return <button type="button" aria-pressed={on} aria-label={`${on ? "Bỏ lưu" : "Lưu"} ${name}`} onClick={() => { const r = store.toggle("liked", slug); toast(r ? "Đã lưu vào danh sách quan tâm" : "Đã bỏ lưu", r ? { label: "Xem", href: "/yeu-thich" } : undefined); }} className={"grid place-items-center size-11 rounded-full bg-white/90 text-petrol-700 hover:bg-white " + className}><Heart key={String(on)} className={`size-5 ${on ? "anim-pop fill-red-600 text-red-600" : ""}`} aria-hidden /></button>;
}
export function CompareButton({ slug, name, text }: { slug: string; name: string; text?: boolean }) {
  const on = useStore((s) => s.compare.includes(slug));
  return <button type="button" aria-pressed={on} aria-label={`${on ? "Bỏ so sánh" : "So sánh"} ${name}`} onClick={() => store.toggle("compare", slug)} className={text ? `btn btn-sm ${on ? "btn-p" : "btn-o"}` : `grid place-items-center size-11 rounded-full ${on ? "bg-petrol-700 text-white" : "bg-white/90 text-petrol-700 hover:bg-white"}`}><Scale className="size-5" aria-hidden />{text && (on ? "Đang so sánh" : "So sánh")}</button>;
}
export function Price({ p, big }: { p: Pick<Card, "price" | "old_price" | "unit">; big?: boolean }) {
  if (!p.price) return <p className={`font-bold text-petrol-700 ${big ? "text-2xl" : ""}`}>Giá theo báo giá</p>;
  return <p className="flex flex-wrap items-baseline gap-x-2"><span className={`font-extrabold spec ${p.old_price ? "text-red-600" : "text-ink"} ${big ? "text-3xl" : "text-lg"}`}>{vnd(p.price)}</span><span className="text-sm text-muted">/{p.unit}</span>{p.old_price && <><s className="text-muted spec">{vnd(p.old_price)}</s><span className="tag bg-red-600 text-white">-{Math.round((1 - p.price / p.old_price) * 100)}%</span></>}</p>;
}
export function ProductCard({ p, c, list = "", spec, priority }: { p: Card; c: Contact; list?: string; spec?: string; priority?: boolean }) {
  const [q, setQ] = useState(false); const href = `/san-pham/${p.slug}${spec ? `?qc=${encodeURIComponent(spec)}` : ""}`;
  return (
    <article className="group relative flex flex-col h-full" data-view="view_item_list" data-item={p.slug} data-label={list}>
      <div className="relative bg-shelf overflow-hidden rounded-md">
        <Link href={href} tabIndex={-1} aria-hidden data-ev="select_item" data-item={p.slug} data-label={list}><Img src={p.image} alt="" priority={priority} sizes="(max-width:48rem) 48vw, (max-width:80rem) 24vw, 300px" className="aspect-square w-full object-cover transition-transform duration-500 ease-out group-hover:scale-106" /></Link>
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1 pointer-events-none">{p.offer && <span className="tag bg-red-600 text-white">{p.offer.label}</span>}{p.is_new && <span className="tag bg-yellow-500 text-petrol-900">Mới</span>}</div>
        <div className="absolute right-1.5 top-1.5 grid gap-1"><LikeButton slug={p.slug} name={p.name} /><div className="hidden md:grid gap-1 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition"><button type="button" aria-label={"Xem nhanh " + p.name} onClick={() => { setQ(true); track("view_item", { item: p.slug, label: "xem-nhanh" }); }} className="grid place-items-center size-11 rounded-full bg-white/90 text-petrol-700 hover:bg-white"><Eye className="size-5" aria-hidden /></button><CompareButton slug={p.slug} name={p.name} /></div></div>
      </div>
      <div className="flex flex-col flex-1 pt-3">
        <p className="text-[.82rem] text-muted">{p.brand ?? p.cat_name}</p>
        <h3 className="font-bold leading-snug mt-0.5"><Link href={href} data-ev="select_item" data-item={p.slug} data-label={list} className="hover:text-petrol-500 hover:underline underline-offset-4 decoration-yellow-500 decoration-2">{p.name}</Link></h3>
        {spec ? <p className="text-[.92rem] font-bold text-petrol-500 mt-1">{p.variant_label}: {spec}</p> : p.variants.length > 0 && <p className="text-[.9rem] text-muted spec mt-1 line-clamp-1">{p.variants.slice(0, 4).join(", ")}{p.variants.length > 4 && "…"}</p>}
        <div className="mt-auto pt-2.5"><Price p={p} /><AskButton p={p} phone={c.phone} zalo={c.zalo} spec={spec} className="btn btn-sm btn-o w-full mt-2" /></div>
      </div>
      <Modal wide open={q} onClose={() => setQ(false)} title={p.name}><div className="grid md:grid-cols-2 gap-6"><div><Img src={p.image} alt={"Ảnh minh họa " + p.name} sizes="400px" className="w-full aspect-square object-cover bg-shelf rounded-md" /><p className="mt-3">{p.summary}</p><dl className="mt-3 text-[.95rem]">{p.specs.map((s) => <div key={s.k} className="flex justify-between gap-4 border-b border-line py-1.5"><dt className="text-muted">{s.k}</dt><dd className="font-semibold text-right">{s.v}</dd></div>)}</dl><div className="flex gap-2 mt-4"><Link href={href} className="btn btn-sm btn-p">Xem chi tiết</Link><CompareButton text slug={p.slug} name={p.name} /></div></div><AskBody p={p} phone={c.phone} zalo={c.zalo} spec0={spec} /></div></Modal>
    </article>
  );
}
export const Grid = ({ items, c, list, specs = {} }: { items: Card[]; c: Contact; list: string; specs?: Record<string, string | undefined> }) => <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 md:gap-x-6 md:gap-y-10">{items.map((p) => <li key={p.id}><ProductCard p={p} c={c} list={list} spec={specs[p.slug]} /></li>)}</ul>;
export const GridSkeleton = ({ n = 8 }: { n?: number }) => <ul aria-hidden className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 md:gap-x-6">{Array.from({ length: n }, (_, i) => <li key={i}><div className="skel aspect-square" /><div className="skel h-4 mt-3 w-4/5" /><div className="skel h-4 mt-2 w-1/2" /><div className="skel h-10 mt-3" /></li>)}</ul>;
