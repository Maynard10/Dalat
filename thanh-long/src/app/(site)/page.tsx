import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, Navigation, Phone, Ruler } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { Shelves } from "@/components/home/shelves";
import { ProductTabs } from "@/components/home/tabs";
import { Needs } from "@/components/home/needs";
import { Showroom } from "@/components/home/showroom";
import { Countdown } from "@/components/home/countdown";
import { PasteTeaser } from "@/components/home/paste";
import { Recent } from "@/components/shop/lists";
import { StoreMap } from "@/components/site/map";
import { Img } from "@/components/ui/img";
import { rooms } from "@/data/rooms";
import { getArticles, getBanners, getCategories, getProducts, liveCampaigns, popularSlugs, shop, toCard } from "@/lib/catalog";
import { mapsUrl, openState, phoneFmt, placeUrl, season } from "@/lib/config";
import { date } from "@/lib/format";
import { storeLd, Ld } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };
const cut = { petrol: "bg-petrol-800 text-white", yellow: "bg-yellow-500 text-petrol-900", ivory: "bg-sand text-petrol-900", earth: "bg-earth text-white" } as Record<string, string>;

export default async function Home() {
  const [s, cats, all, banners, live, arts, pop] = await Promise.all([shop(), getCategories(), getProducts(), getBanners(), liveCampaigns(), getArticles(), popularSlugs()]);
  const st = openState(s), c = { phone: s.phone, zalo: s.zalo_on ? s.zalo : "" }, ss = season(), by = (f: (p: (typeof all)[number]) => boolean) => all.filter(f).sort((a, b) => Number(!a.price) - Number(!b.price)).slice(0, 8).map(toCard);
  const camp = live.filter((x) => x.placements.includes("home")), heroCamp = live.filter((x) => x.placements.includes("hero") && x.banner);
  const slides = [...heroCamp.map((x) => ({ id: x.id, eyebrow: "Ưu đãi đến " + date(x.ends_at), title: x.name, body: x.tagline || x.benefit, cta_label: x.cta_label, cta_href: "/khuyen-mai/" + x.slug, image: x.banner, image_mobile: x.banner_mobile, theme: x.theme })), ...banners.filter((b) => b.slot === "hero").map(({ id, eyebrow, title, body, cta_label, cta_href, image, image_mobile, theme }) => ({ id, eyebrow, title, body, cta_label, cta_href, image, image_mobile, theme }))].slice(0, 5);
  const side = banners.filter((b) => b.slot === "side").slice(0, 2);
  const seas = by((p) => p.seasons.includes(ss)), popular = pop.flatMap((x) => { const p = all.find((y) => y.slug === x); return p ? [toCard(p)] : []; }).slice(0, 8);
  // Gợi ý: mỗi ngành hàng một món, ưu tiên món đã có giá
  const pickOne = all.filter((p) => p.featured).sort((a, b) => Number(!a.price) - Number(!b.price)).filter((p, i, l) => l.findIndex((x) => x.cat === p.cat) === i).slice(0, 8).map(toCard);
  const tabs = [
    { id: "quan-tam", t: popular.length ? "Được quan tâm nhiều" : "Cửa hàng gợi ý", href: "/san-pham", items: popular.length ? popular : pickOne, note: popular.length ? "Xếp theo lượt xem và hỏi giá trên website trong 30 ngày qua." : undefined },
    { id: "moi", t: "Hàng mới", href: "/san-pham?loc=moi", items: by((p) => p.is_new) }, { id: "uu-dai", t: "Đang ưu đãi", href: "/khuyen-mai", items: by((p) => !!p.offer) },
    { id: "gia-dinh", t: "Cho gia đình", href: "/san-pham?cho=gia-dinh", items: by((p) => p.audience.includes("gia-dinh") && !p.audience.includes("tho")) }, { id: "tho", t: "Cho thợ, công trình", href: "/san-pham?cho=tho", items: by((p) => p.audience.includes("tho") && !p.audience.includes("gia-dinh")) },
    { id: "mua", t: ss === "mua-kho" ? "Mùa khô" : "Mùa mưa", href: "/san-pham?mua=" + ss, items: seas },
  ].filter((t) => t.items.length);
  const cards = Object.fromEntries(rooms.flatMap((r) => r.hot).flatMap((h) => { const p = all.find((x) => x.slug === h.slug); return p ? [[h.slug, toCard(p)]] : []; }));
  const f = camp[0];
  const rs = rooms.filter((r) => r.hot.some((h) => cards[h.slug]));
  return (<>
    <Ld data={storeLd(s)} />
    <Hero slides={slides} />
    <section aria-label="Ghé cửa hàng nhanh" className="wrap relative z-10 md:-mt-18 max-md:px-0">
      <div className="grid md:grid-cols-[1.25fr_1fr_1fr] md:shadow-pop">
        <div className="bg-yellow-500 text-petrol-900 p-5 md:p-7 flex flex-col">
          <p className="flex items-center gap-2 font-extrabold text-lg"><span aria-hidden className={`size-3 rounded-full ${st.open ? "bg-green-600" : "bg-red-600"}`} />{st.label}</p>
          <p className="flex gap-2 mt-2 text-[1.05rem] font-semibold"><MapPin className="size-5 shrink-0 mt-0.5" aria-hidden />{s.address}</p>
          <p className="flex gap-2 mt-1"><Clock className="size-5 shrink-0 mt-0.5" aria-hidden />{s.open} – {s.close} mỗi ngày</p>
          <div className="grid grid-cols-[auto_1fr] md:max-lg:grid-cols-1 gap-2 mt-auto pt-5"><a href={mapsUrl(s)} target="_blank" rel="noopener" data-ev="click_direction" data-label="trang-chu" className="btn btn-p whitespace-nowrap max-xs:px-3"><Navigation className="size-5" aria-hidden />Chỉ đường</a><a href={`tel:${s.phone}`} data-ev="click_call" data-label="trang-chu" className="btn border-2 border-petrol-900 hover:bg-petrol-900 hover:text-white spec whitespace-nowrap max-xs:px-2"><Phone className="size-5" aria-hidden />{phoneFmt(s.phone)}</a></div>
        </div>
        {side.map((b) => <Link key={b.id} href={b.cta_href} data-ev="select_promotion" data-view="view_promotion" data-label={"phu:" + b.title.replace("\n", " ")} className={`group relative overflow-hidden min-h-56 md:min-h-60 ${cut[b.theme]}`}><Img src={b.image} alt="" sizes="(max-width:48rem) 100vw, 420px" w={11} h={9} className="absolute inset-0 w-full h-full object-cover object-right-bottom transition-transform duration-700 ease-out group-hover:scale-105" /><span aria-hidden className={`absolute inset-0 ${b.theme === "yellow" ? "bg-linear-to-r from-[#f0a800] from-45% to-transparent to-85%" : "bg-linear-to-r from-petrol-950 from-50% to-transparent to-80%"}`} /><span className="relative flex flex-col h-full p-5 md:p-6"><span className="font-semibold text-[.92rem]">{b.eyebrow}</span><span className="display text-2xl whitespace-pre-line mt-1">{b.title}</span><span className="mt-auto pt-4 inline-flex items-center gap-2 font-bold underline decoration-2 underline-offset-4">{b.cta_label}<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden /></span></span></Link>)}
      </div>
    </section>

    <section className="wrap pt-14 md:pt-20"><div className="flex flex-wrap items-end justify-between gap-3 mb-7"><h2 className="h1">Đi một vòng kệ hàng</h2><Link href="/danh-muc" className="link py-2">Tất cả ngành hàng</Link></div><Shelves cats={cats} /></section>

    <section className="bg-petrol-50 mt-16 md:mt-24 py-14 md:py-20"><div className="wrap grid lg:grid-cols-[22rem_1fr] gap-8 lg:gap-14"><div className="lg:sticky lg:top-24 self-start"><h2 className="h1">Bạn đang cần tìm gì cho ngôi nhà của mình?</h2><p className="mt-4 text-lg">Không cần biết đúng tên món hàng. Chọn việc cần làm, trả lời hai ba câu ngắn.</p><p className="mt-5"><Link href="/gui-anh" className="link">Hoặc gửi ảnh món cũ</Link></p></div><Needs c={c} /></div></section>

    {f ? (
      <section className="bg-red-600 text-white"><div className="wrap grid lg:grid-cols-2 gap-8 items-center py-12 md:py-16" data-view="view_promotion" data-label={"chien-dich:" + f.slug}><div><p className="font-bold">Từ {date(f.starts_at)} đến {date(f.ends_at)}</p><h2 className="h1 mt-2">{f.name}</h2><p className="text-lg mt-3 max-w-[44ch]">{f.benefit || f.tagline}</p><Countdown end={new Date(f.ends_at).toISOString()} className="mt-5" /><Link href={"/khuyen-mai/" + f.slug} data-ev="select_promotion" data-label={"chien-dich:" + f.slug} className="btn btn-y btn-lg mt-6">{f.cta_label}</Link>{camp.length > 1 && <Link href="/khuyen-mai" className="inline-block ml-5 font-bold underline underline-offset-4 py-2">Xem {camp.length} chương trình</Link>}</div><Img src={f.banner || "/img/canh/bn-dung-cu"} alt="" sizes="(max-width:64rem) 100vw, 640px" w={20} h={10} className="w-full aspect-[16/10] object-cover object-right" /></div></section>
    ) : seas.length > 0 && (
      <section className={`relative overflow-hidden ${ss === "mua-kho" ? "bg-[#9d3a20]" : "bg-petrol-800"} text-white`} data-view="view_promotion" data-label={"mua:" + ss}><Img src={ss === "mua-kho" ? "/img/canh/bn-mua-kho" : "/img/canh/bn-phong-tam"} mobile={ss === "mua-kho" ? "/img/canh/bn-mua-kho-m" : "/img/canh/bn-phong-tam-m"} alt="" w={20} h={10} className={`md:absolute inset-0 w-full md:h-full object-cover object-right max-md:aspect-[5/4] ${ss === "mua-kho" ? "" : "opacity-40"}`} />
        <div className="wrap relative md:min-h-[30rem] flex flex-col justify-center py-10 md:py-16"><p className="font-bold">{ss === "mua-kho" ? "Tháng 11 – tháng 4" : "Tháng 5 – tháng 10"}</p><h2 className="h1 mt-2 max-w-[14ch]">{ss === "mua-kho" ? "Mùa khô, đừng để vườn khát" : "Mùa mưa, nhà khô và an toàn"}</h2><p className="text-lg mt-3 max-w-[36ch]">{ss === "mua-kho" ? "Bơm, phao, ống mềm và béc tưới. Xem trước mẫu, hỏi giá rồi ghé lấy." : "Phễu thoát sàn, thiết bị chống giật và đồ chống ẩm cần kiểm tra trước mùa mưa."}</p><div className="flex flex-wrap gap-3 mt-6"><Link href={"/san-pham?mua=" + ss} data-ev="select_promotion" data-label={"mua:" + ss} className="btn btn-y btn-lg">Xem {seas.length} món theo mùa</Link></div></div></section>
    )}

    {tabs.length > 0 && <section className="wrap py-14 md:py-20"><h2 className="h1 mb-6">Trên quầy hôm nay</h2><ProductTabs tabs={tabs} c={c} /></section>}

    {rs.length > 0 && <section className="bg-petrol-800 text-white py-14 md:py-20"><div className="wrap mb-7"><h2 className="h1">Vào từng phòng, chạm món cần thay</h2><p className="mt-3 text-lg text-petrol-100 max-w-[58ch]">Mỗi điểm vàng là một món có thể hỏi giá. Bật “Lên đèn” để xem ánh sáng buổi tối.</p></div><Showroom rooms={rs} cards={cards} c={c} /></section>}

    <section className="bg-yellow-500 text-petrol-900"><div className="wrap grid lg:grid-cols-[1fr_1.1fr] gap-8 lg:gap-16 py-14 md:py-20 items-center"><div><h2 className="h1">Thợ có danh sách? Dán vào đây.</h2><p className="text-lg mt-4 max-w-[46ch]">Chép từ Excel, Zalo hay ghi chú. Website tự tách tên hàng, quy cách, số lượng để bạn kiểm tra rồi gửi hỏi giá một lần.</p><ol className="mt-7 grid gap-3 font-bold">{["Dán hoặc tải file Excel, CSV", "Sửa số lượng, thêm ghi chú", "Gửi, nhận mã để theo dõi"].map((t, i) => <li key={t} className="flex items-center gap-3"><span className="grid place-items-center size-9 bg-petrol-900 text-white font-extrabold spec">{i + 1}</span>{t}</li>)}</ol></div><PasteTeaser /></div></section>

    <section className="wrap py-14 md:py-20"><h2 className="h1 mb-8">Tính trước khi mua</h2><div className="grid lg:grid-cols-[1.3fr_1fr] gap-6 lg:gap-10">
      <Link href="/cong-cu/do-phi-ong" data-ev="select_promotion" data-label="cong-cu:do-phi-ong" className="group relative bg-petrol-700 text-white overflow-hidden p-6 md:p-10 min-h-[30rem] md:min-h-80 flex flex-col"><svg aria-hidden viewBox="0 0 300 300" className="absolute -right-16 -bottom-24 md:-bottom-10 w-[21rem] md:w-[27rem] transition-transform duration-700 group-hover:scale-105" fill="none">{[140, 112, 86, 66, 50, 36].map((r, i) => <circle key={r} cx="160" cy="160" r={r} stroke={i === 3 ? "#ffb80a" : "#0b6b86"} strokeWidth={i === 3 ? 12 : 7} />)}<text x="160" y="169" textAnchor="middle" fontSize="26" fontWeight="900" fill="#fff">27</text></svg><span className="relative max-w-[17rem]"><Ruler className="size-9 text-yellow-500" aria-hidden /><span className="block h2 mt-4">Đo phi ống ngay trên màn hình</span><span className="block mt-3">Áp đầu ống lên điện thoại, chỉnh vòng tròn cho khớp, biết ngay phi 21, 27 hay 34.</span></span><span className="relative mt-auto pt-6 font-bold underline decoration-yellow-500 decoration-2 underline-offset-4">Mở thước đo</span></Link>
      <ul className="grid content-between">{[["Lượng sơn cần mua", "Nhập kích thước phòng, trừ cửa", "luong-son", "son-nuoc"], ["Số bóng đèn cho phòng", "Theo diện tích và công năng", "so-bong-den", "bong-led"], ["Tiền điện mỗi tháng", "Biểu giá sinh hoạt 5 bậc", "tien-dien", "o-cam-keo-dai"], ["Checklist vật tư xây sửa", "Tick món cần, gửi hỏi giá", "checklist", "phu-kien-ong"]].map(([t, d, h, im]) => <li key={h} className="border-t border-line last:border-b"><Link href={"/cong-cu/" + h} className="group flex items-center gap-4 py-3.5"><Img src={"/img/cut/" + im} alt="" sizes="64px" className="size-16 object-contain" /><span className="min-w-0"><span className="block font-extrabold text-lg leading-tight group-hover:underline decoration-yellow-500 decoration-2 underline-offset-4">{t}</span><span className="text-muted">{d}</span></span><ArrowRight className="size-5 ml-auto text-petrol-500 transition-transform group-hover:translate-x-1" aria-hidden /></Link></li>)}</ul></div></section>

    <Recent c={c} />

    <section className="grid lg:grid-cols-2 bg-ivory"><StoreMap lat={s.lat} lng={s.lng} q={s.legal + ", " + s.address} className="min-h-80 lg:min-h-[34rem]" /><div className="px-4 md:px-12 lg:px-16 py-12 lg:py-20 self-center max-w-2xl"><h2 className="h1">Thấy biển đỏ Thành Long là tới</h2><p className="text-lg mt-4">{s.story}</p><p className="mt-5 font-semibold">Đánh giá trên Google: {s.google_rating.toLocaleString("vi-VN", { minimumFractionDigits: 1 })}/5 từ {s.google_count} người <span className="font-normal text-muted">(xem ngày {date(s.google_checked)})</span></p><div className="flex flex-wrap gap-3 mt-6"><Link href="/cua-hang" className="btn btn-p">Xem cửa hàng</Link><a href={placeUrl(s)} target="_blank" rel="noopener" className="btn btn-o">Đọc đánh giá trên Google</a></div></div></section>

    {arts.length > 0 && <section className="wrap py-14 md:py-20"><div className="flex flex-wrap items-end justify-between gap-3 mb-7"><h2 className="h1">Biết trước khỏi mua nhầm</h2><Link href="/goc-tu-van" className="link py-2">Tất cả bài viết</Link></div><div className="grid lg:grid-cols-[1.5fr_1fr] gap-8 lg:gap-12">
      <article className="group"><Link href={"/goc-tu-van/" + arts[0].slug} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-md"><Img src={arts[0].cover} alt="" sizes="(max-width:64rem) 100vw, 780px" w={16} h={9} className="w-full aspect-[16/9] object-cover transition-transform duration-700 group-hover:scale-103" /></Link><p className="text-muted mt-4">{arts[0].topic} · {arts[0].minutes} phút đọc</p><h3 className="h2 mt-1"><Link href={"/goc-tu-van/" + arts[0].slug} className="hover:underline decoration-yellow-500 decoration-3 underline-offset-6">{arts[0].title}</Link></h3><p className="mt-2 text-lg max-w-[60ch]">{arts[0].excerpt}</p></article>
      <ul className="grid content-start">{arts.slice(1, 5).map((a) => <li key={a.id} className="border-t border-line first:border-t-0 lg:first:pt-0 py-4"><Link href={"/goc-tu-van/" + a.slug} className="group grid grid-cols-[7rem_1fr] gap-4 items-center"><Img src={a.cover} alt="" sizes="112px" className="w-28 aspect-[4/3] object-cover rounded-md" /><span><span className="text-sm text-muted">{a.topic}</span><span className="block font-extrabold leading-snug group-hover:underline decoration-yellow-500 decoration-2 underline-offset-4">{a.title}</span></span></Link></li>)}</ul></div></section>}
  </>);
}
