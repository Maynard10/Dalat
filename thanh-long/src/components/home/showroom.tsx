"use client";
import { useState } from "react";
import Link from "next/link";
import { ClipboardPlus, Moon, Sun, X } from "lucide-react";
import { Img } from "@/components/ui/img";
import type { Room } from "@/data/rooms";
import type { Card } from "@/lib/types";
import { AddButton, AskButton } from "@/components/shop/ask";
import { LikeButton, type Contact } from "@/components/shop/card";
import { store, toast, track } from "@/lib/client";

export function Showroom({ rooms, cards, c, start }: { rooms: Room[]; cards: Record<string, Card>; c: Contact; start?: string }) {
  const [r, setR] = useState(Math.max(0, rooms.findIndex((x) => x.id === start))), [night, setNight] = useState(false), [pin, setPin] = useState<number | null>(null), [seenN, setSeenN] = useState(false);
  const room = rooms[r], spots = room.hot.filter((h) => cards[h.slug]), uniq = [...new Map(spots.map((h) => [h.slug, cards[h.slug]])).values()], sel = pin !== null ? spots[pin] : null, p = sel && cards[sel.slug];
  const pick = (i: number | null) => { setPin(i); if (i !== null) track("select_item", { item: spots[i].slug, label: "khong-gian:" + room.id }); };
  return (
    <div>
      <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 mb-4">
        <div role="group" aria-label="Chọn không gian" className="flex gap-1 overflow-x-auto noscroll max-md:-mx-4 max-md:px-4">{rooms.map((x, i) => <button key={x.id} type="button" aria-pressed={i === r} onClick={() => { setR(i); setPin(null); }} className={`shrink-0 min-h-11 px-4 font-bold rounded-md transition-colors ${i === r ? "bg-yellow-500 text-petrol-900" : "text-white hover:bg-petrol-700"}`}>{x.name}</button>)}</div>
        <button type="button" role="switch" aria-checked={night} aria-label="Xem lúc lên đèn" onClick={() => { setNight(!night); setSeenN(true); }} className="ml-auto flex items-center gap-1 p-1 rounded-full bg-petrol-950"><span className={`flex items-center gap-1.5 h-10 px-3.5 rounded-full font-bold text-[.92rem] ${!night ? "bg-white text-petrol-900" : "text-petrol-100"}`}><Sun className="size-4" aria-hidden />Ban ngày</span><span className={`flex items-center gap-1.5 h-10 px-3.5 rounded-full font-bold text-[.92rem] ${night ? "bg-yellow-500 text-petrol-900" : "text-petrol-100"}`}><Moon className="size-4" aria-hidden />Lên đèn</span></button>
      </div>
      <div className="lg:wrap grid lg:grid-cols-[1fr_21rem] lg:items-stretch">
        <div key={room.id} className="relative anim-fade overflow-hidden bg-petrol-950">
          <Img src={"/img/canh/" + room.id} alt={`Phối cảnh minh họa ${room.name.toLowerCase()} với ${uniq.length} sản phẩm có thể bấm xem`} sizes="(max-width:64rem) 100vw, 960px" w={16} h={10} className="w-full aspect-[16/10] max-md:aspect-[5/4] object-cover" />
          {(night || seenN) && <Img src={"/img/canh/" + room.id + "-toi"} alt="" sizes="(max-width:64rem) 100vw, 960px" w={16} h={10} className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${night ? "opacity-100" : "opacity-0"}`} />}
          {/* Món nằm ngoài khung ảnh (đèn trần) chỉ có trong danh sách */}
          {spots.map((h, i) => h.y > 0 && <button key={i} type="button" aria-expanded={pin === i} aria-label={`${i + 1}, ${cards[h.slug].name}`} onClick={() => pick(pin === i ? null : i)} style={{ left: `var(--x)`, top: Math.min(h.y, 94) + "%", ["--x" as string]: `${h.x}%`, ["--xm" as string]: `${50 + (h.x - 50) * 1.28}%` }} className="absolute max-md:!left-[var(--xm)] size-11 -translate-x-1/2 -translate-y-1/2 grid place-items-center group"><span className={`grid place-items-center rounded-full font-extrabold text-sm spec shadow-card transition-all ${pin === i ? "size-9 bg-petrol-900 text-yellow-500 ring-3 ring-yellow-500" : "size-7 bg-yellow-500 text-petrol-900 ring-4 ring-white/70 group-hover:size-8.5"}`}>{uniq.findIndex((u) => u.slug === h.slug) + 1}</span></button>)}
        </div>
        <div className="bg-white text-ink flex flex-col lg:h-0 lg:min-h-full">
          {p ? <div key={p.slug} className="anim-fade p-5 flex flex-col gap-3 overflow-y-auto"><div className="flex items-start justify-between gap-2"><p className="h3">{p.name}</p><button type="button" aria-label="Đóng thông tin sản phẩm" onClick={() => setPin(null)} className="grid place-items-center size-11 -mt-2 -mr-2 shrink-0"><X className="size-5" aria-hidden /></button></div><div className="relative"><Img src={p.image} alt="" sizes="320px" className="w-full aspect-[16/11] object-cover bg-shelf rounded-md" /><LikeButton slug={p.slug} name={p.name} className="absolute right-2 top-2" /></div><p>{p.summary}</p><div className="grid gap-2"><AskButton p={p} phone={c.phone} zalo={c.zalo} label="Hỏi giá món này" /><AddButton p={p} /><Link href={"/san-pham/" + p.slug} className="link text-center py-2">Xem chi tiết</Link></div></div>
            : <div className="flex flex-col min-h-0 flex-1"><p className="p-5 pb-3 text-[1.02rem]">{night ? room.night : room.day}</p>
              <ol className="flex-1 overflow-y-auto border-t border-line">{uniq.map((x, i) => <li key={x.slug} className="border-b border-line"><button type="button" onClick={() => pick(spots.findIndex((h) => h.slug === x.slug))} className="flex items-center gap-3 w-full text-left px-5 min-h-13 hover:bg-petrol-50 font-semibold -outline-offset-3"><span className="grid place-items-center size-7 shrink-0 rounded-full bg-yellow-500 text-petrol-900 text-sm font-extrabold spec">{i + 1}</span>{x.name}</button></li>)}</ol>
              <div className="p-4"><button type="button" className="btn btn-p w-full" onClick={() => { uniq.forEach((x) => { store.add({ slug: x.slug, name: x.name, spec: "", qty: 1, unit: x.unit, image: x.image }); track("add_to_quote", { item: x.slug, label: "khong-gian:" + room.id }); }); toast(`Đã thêm ${uniq.length} món của ${room.name.toLowerCase()}`, { label: "Gửi hỏi giá", href: "/bao-gia" }); }}><ClipboardPlus className="size-5" aria-hidden />Hỏi giá cả {uniq.length} món</button></div></div>}
        </div>
      </div>
      <p className="wrap mt-3 text-sm text-petrol-200">Phối cảnh dựng 3D để minh họa, không phải ảnh chụp cửa hàng hay nhà khách.</p>
    </div>
  );
}
