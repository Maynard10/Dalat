"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { store, useStore } from "@/lib/client";
export function CompareBar() {
  const c = useStore((s) => s.compare), p = usePathname(); if (c.length < 1 || p === "/so-sanh") return null;
  return <div className="fixed z-40 inset-x-0 bottom-15 md:bottom-0 bg-petrol-900 text-white anim-sheet no-print max-md:mb-[env(safe-area-inset-bottom)]"><div className="wrap flex items-center gap-3 py-2"><p className="font-semibold mr-auto">So sánh {c.length}/4 sản phẩm</p><Link href="/so-sanh" className={`btn btn-y btn-sm ${c.length < 2 ? "opacity-60" : ""}`}>{c.length < 2 ? "Chọn thêm 1" : "So sánh"}</Link><button type="button" aria-label="Bỏ so sánh tất cả" onClick={() => store.set({ compare: [] })} className="grid place-items-center size-11"><X className="size-5" aria-hidden /></button></div></div>;
}
