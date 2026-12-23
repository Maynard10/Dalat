"use client";
import { useState } from "react"; import { useRouter } from "next/navigation";
export function PasteTeaser() {
  const [t, set] = useState(""), r = useRouter();
  return <form onSubmit={(e) => { e.preventDefault(); if (t.trim()) sessionStorage.setItem("tl:paste", t); r.push("/bao-gia"); }} className="bg-white p-4 md:p-5 shadow-pop"><label htmlFor="paste-h" className="lbl">Danh sách vật tư, mỗi dòng một món</label><textarea id="paste-h" rows={6} value={t} onChange={(e) => set(e.target.value)} className="field spec !text-[1.05rem]" placeholder={"Ống uPVC phi 27 – 5 cây\nCo phi 27 – 12 cái\nBóng LED 9W – 6 bóng"} /><button className="btn btn-p btn-lg w-full mt-3">{t.trim() ? "Tách danh sách" : "Mở trang báo giá"}</button></form>;
}
