"use client";
import { useEffect, useState } from "react";
/** Đếm tới đúng giờ kết thúc lưu trên máy chủ, không tự đặt lại. */
export function Countdown({ end, className = "" }: { end: string; className?: string }) {
  const [n, set] = useState<number | null>(null);
  useEffect(() => { const f = () => { const left = Math.max(0, +new Date(end) - Date.now()); set(left); }; f(); const t = setInterval(f, 1000); return () => clearInterval(t); }, [end]);
  if (n === null) return <div className={"h-16 " + className} />; if (n === 0) return <p className={"font-bold " + className}>Chương trình đã kết thúc</p>;
  const s = Math.floor(n / 1000), v = [[Math.floor(s / 86400), "ngày"], [Math.floor(s / 3600) % 24, "giờ"], [Math.floor(s / 60) % 60, "phút"], [s % 60, "giây"]] as const;
  return <div role="timer" aria-label={`Còn ${v[0][0]} ngày ${v[1][0]} giờ`} className={"flex gap-1.5 " + className}>{v.map(([x, l]) => <span key={l} className="bg-petrol-950 text-white text-center min-w-14 py-1.5 rounded-sm"><span className="block text-2xl font-extrabold leading-none spec">{String(x).padStart(2, "0")}</span><span className="text-xs">{l}</span></span>)}</div>;
}
