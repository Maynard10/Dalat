"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Img } from "@/components/ui/img";
export type Slide = { id: string; eyebrow: string; title: string; body: string; cta_label: string; cta_href: string; image: string; image_mobile: string; theme: string };
const T: Record<string, { bg: string; tx: string; sub: string; btn: string; mask: string }> = {
  petrol: { bg: "bg-[#063f50]", tx: "text-white", sub: "text-petrol-100", btn: "btn-y", mask: "" }, earth: { bg: "bg-[#a13a1f]", tx: "text-white", sub: "text-white", btn: "btn-y", mask: "" },
  ivory: { bg: "bg-[#e7dfcd]", tx: "text-petrol-900", sub: "text-ink", btn: "btn-p", mask: "" }, yellow: { bg: "bg-yellow-500", tx: "text-petrol-900", sub: "text-petrol-900", btn: "btn-p", mask: "" },
};
export function Hero({ slides, aside }: { slides: Slide[]; aside?: React.ReactNode }) {
  const [i, set] = useState(0), n = slides.length; if (!n) return null; const cur = slides[i % n];
  return (
    <section aria-roledescription="băng quảng bá" aria-label="Nổi bật" className={`relative overflow-clip transition-colors duration-500 ${T[cur.theme]?.bg}`} onKeyDown={(e) => { if (e.key === "ArrowRight") set((i + 1) % n); if (e.key === "ArrowLeft") set((i - 1 + n) % n); }}>
      <div className="grid">{slides.map((s, k) => { const t = T[s.theme] ?? T.petrol, on = k === i, near = on || k === (i + 1) % n; return (
        <div key={s.id} inert={!on} aria-hidden={!on} data-view={on ? "view_promotion" : undefined} data-label={on ? "hero:" + s.title.replace("\n", " ") : undefined} className={`[grid-area:1/1] flex flex-col md:block transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
          <div className="order-2 md:absolute md:inset-0 max-md:-mt-6">{(near || i > 0) && <Img src={s.image} mobile={s.image_mobile || undefined} alt="" priority={k === 0} sizes="100vw" w={20} h={10} className={`w-full object-cover md:h-full ${/\/canh\/(bn|hero)-/.test(s.image) ? "md:object-right" : "photo-fade"} max-md:aspect-square max-md:[mask-image:linear-gradient(to_bottom,transparent,#000_12%)] transition-transform duration-[1200ms] ease-out ${on ? "scale-100" : "scale-104"}`} />}</div>
          <div className={`order-1 relative wrap ${t.tx} pt-8 md:pt-0 md:h-[clamp(30rem,50vw,42rem)] md:flex md:flex-col md:justify-center md:pb-20 md:pt-28`}>
            {s.eyebrow && <p className="font-bold text-[.95rem]">{s.eyebrow}</p>}
            {k === 0 ? <h1 className="display whitespace-pre-line mt-2 text-[clamp(2.7rem,13vw,3.6rem)] md:text-[clamp(3rem,6vw,5.6rem)] !leading-[1.02]">{s.title}</h1> : <p className="display whitespace-pre-line mt-2 text-[clamp(2.7rem,13vw,3.6rem)] md:text-[clamp(3rem,6vw,5.6rem)] !leading-[1.02]">{s.title}</p>}
            {s.body && <p className={`mt-4 max-w-[24rem] text-[1.0625rem] md:text-lg ${t.sub}`}>{s.body}</p>}
            <div className="flex flex-wrap gap-2 md:gap-3 mt-6 relative z-10 w-fit"><Link href={s.cta_href || "/san-pham"} data-ev="select_promotion" data-label={"hero:" + s.title.replace("\n", " ")} className={`btn btn-lg max-xs:px-4 ${t.btn}`}>{s.cta_label || "Xem"}<ArrowRight className="size-5" aria-hidden /></Link>{k === 0 && <Link href="/bao-gia" className="btn btn-lg max-xs:px-4 btn-w">Hỏi giá</Link>}</div>
          </div>
        </div>); })}</div>
      {n > 1 && <div className="z-20 pointer-events-none [&_button]:pointer-events-auto md:absolute md:inset-x-0 md:bottom-[5.25rem] max-md:absolute max-md:bottom-3 max-md:right-3"><div className="wrap max-md:px-0 flex items-center justify-end gap-1">
        <button type="button" aria-label="Banner trước" onClick={() => set((i - 1 + n) % n)} className="grid place-items-center size-11 bg-petrol-950/80 text-white rounded-l-md hover:bg-petrol-950"><ChevronLeft className="size-5" aria-hidden /></button><p aria-live="polite" className="grid place-items-center h-11 px-3 bg-petrol-950/80 text-white font-bold spec">{i + 1}/{n}<span className="sr-only">: {cur.title}</span></p><button type="button" aria-label="Banner sau" onClick={() => set((i + 1) % n)} className="grid place-items-center size-11 bg-petrol-950/80 text-white rounded-r-md hover:bg-petrol-950"><ChevronRight className="size-5" aria-hidden /></button></div></div>}
      {aside}
    </section>
  );
}
