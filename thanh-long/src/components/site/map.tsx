"use client";
import { useState } from "react";
import { MapPin, Store } from "lucide-react";
/** Bản đồ và ảnh đường phố nhúng chính thức từ Google, chỉ tải khi khách bấm để trang nhẹ. */
export function StoreMap({ lat, lng, q, className = "" }: { lat: number; lng: number; q: string; className?: string }) {
  const [m, set] = useState<"" | "map" | "sv">("");
  const src = m === "map" ? `https://www.google.com/maps?q=${encodeURIComponent(q)}&ll=${lat},${lng}&z=17&hl=vi&output=embed` : `https://www.google.com/maps?layer=c&cbll=${lat},${lng}&cbp=11,270,0,0,-4&hl=vi&output=svembed`;
  return (
    <div className={"relative bg-petrol-700 overflow-hidden " + className}>
      {m ? <iframe key={m} src={src} title={m === "map" ? "Bản đồ Google Maps đến cửa hàng" : "Ảnh đường phố Google trước cửa hàng"} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="absolute inset-0 w-full h-full border-0" /> : (
        <svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 w-full h-full"><g stroke="#0b6b86" fill="none" strokeWidth="16"><path d="M250-20C262 160 246 340 262 560" strokeWidth="34" /><path d="M255 90h190l40-14h160M252 215c90 24 180 26 290 14M256 350l130-22 300-12M445 90l16 130M540 60c10 150 40 300 90 480M400 328l-14 220" /></g><g fill="#d5e3e5" fontWeight="600" fontSize="17" fontFamily="inherit"><text transform="translate(238 470) rotate(-88)">Nguyễn Viết Xuân</text><text x="300" y="80">Lê Thị Riêng</text><text x="300" y="214" transform="rotate(5 300 214)">Lương Định Của</text><text x="430" y="318">Mạc Đăng Dung</text></g><path d="M226 262c0-24 18-42 40-42s40 18 40 42c0 30-40 66-40 66s-40-36-40-66z" fill="#ffb80a" /><circle cx="266" cy="260" r="14" fill="#04303d" /></svg>)}
      <div className={`absolute left-3 bottom-3 flex flex-wrap gap-2 ${m ? "!bottom-auto top-3 !left-auto right-3" : ""}`}>{m !== "map" && <button type="button" onClick={() => set("map")} className="btn btn-y btn-sm shadow-card"><MapPin className="size-4" aria-hidden />Mở bản đồ</button>}{m !== "sv" && <button type="button" onClick={() => set("sv")} className="btn btn-sm bg-white text-petrol-900 shadow-card"><Store className="size-4" aria-hidden />Xem mặt tiền</button>}</div>
    </div>
  );
}
