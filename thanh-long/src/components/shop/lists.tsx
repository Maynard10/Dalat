"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/client";
import type { Card } from "@/lib/types";
import { Grid, GridSkeleton, ProductCard, type Contact } from "./card";

/** not có giá trị: slugs là tên gọi chung, máy chủ đổi sang hàng đang bán và bỏ các món trong not. */
export function useCards(slugs: string[], not?: string[]) {
  const [d, set] = useState<Card[] | null>(null), k = slugs.join(","), g = not && "&g=1&bo=" + encodeURIComponent(not.join(","));
  useEffect(() => { if (!k) { set([]); return; } let on = true; fetch("/api/the?s=" + encodeURIComponent(k) + (g ?? "")).then((r) => r.json()).then((j) => on && set(j)).catch(() => on && set([])); return () => { on = false; }; }, [k, g]);
  return d;
}
export function Recent({ c, skip }: { c: Contact; skip?: string }) {
  const s = useStore((x) => x.recent), d = useCards(s.filter((x) => x !== skip).slice(0, 6)); if (!d?.length) return null;
  return <section className="wrap py-12"><h2 className="h2 mb-6">Bạn vừa xem</h2><ul className="flex gap-4 overflow-x-auto noscroll snap-x pb-2">{d.map((p) => <li key={p.id} className="w-40 md:w-52 shrink-0 snap-start"><ProductCard p={p} c={c} list="vua-xem" /></li>)}</ul></section>;
}
export function Liked({ c }: { c: Contact }) {
  const s = useStore((x) => x.liked), d = useCards(s);
  if (!d) return <GridSkeleton n={4} />;
  if (!d.length) return <div className="bg-petrol-50 p-8 md:p-12"><p className="h3">Chưa lưu sản phẩm nào</p><p className="text-muted mt-1">Chạm vào biểu tượng trái tim ở sản phẩm bạn muốn xem lại.</p><Link href="/san-pham" className="btn btn-p mt-5">Xem sản phẩm</Link></div>;
  return <Grid items={d} c={c} list="yeu-thich" />;
}
