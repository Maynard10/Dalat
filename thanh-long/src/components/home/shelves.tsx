import Link from "next/link";
import { Img } from "@/components/ui/img";
import type { Category } from "@/lib/types";
/** Danh mục trình bày như kệ hàng thật: món đứng trên mép kệ, tên là nhãn giá cài vào thanh kệ. */
export function Shelves({ cats }: { cats: Category[] }) {
  return (
    <ul className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-y-8 md:gap-y-10">{cats.map((c) => (
      <li key={c.slug} className="group relative bg-gradient-to-b from-white to-shelf">
        <Link href={`/danh-muc/${c.slug}`} data-ev="select_item" data-item={c.slug} data-label="ke-hang" className="block outline-offset-[-3px]">
          <span className="block px-2 md:px-5 pt-3 h-28 sm:h-40 md:h-52"><Img src={c.image} alt="" sizes="(max-width:40rem) 45vw, 220px" className="w-full h-full object-contain object-bottom drop-shadow-[0_6px_6px_rgb(3_36_46/.22)] transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:scale-104 origin-bottom" /></span>
          <span aria-hidden className="block h-3.5 bg-petrol-700 border-t-2 border-petrol-500" />
          <span className="relative z-10 block mx-1.5 md:mx-3 -mt-2 bg-yellow-500 text-petrol-900 px-2 md:px-3 py-2 min-h-14 md:min-h-16 shadow-card transition-colors group-hover:bg-yellow-400"><span className="block font-extrabold leading-tight max-sm:text-[.84rem] max-sm:[font-stretch:88%]">{c.name}</span><span className="hidden sm:block text-[.82rem] leading-tight mt-0.5">{c.short}</span></span>
        </Link>
        {c.children.length > 0 && <ul className="hidden lg:grid absolute z-20 inset-x-3 top-[calc(100%-2px)] bg-petrol-900 text-white p-2 opacity-0 invisible -translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 transition">{c.children.map((k) => <li key={k.name}><Link href={`/danh-muc/${c.slug}?nhom=${encodeURIComponent(k.name)}`} className="flex items-center min-h-9 px-2 text-[.92rem] font-semibold hover:bg-petrol-700 rounded-sm">{k.name}</Link></li>)}</ul>}
      </li>))}</ul>
  );
}
