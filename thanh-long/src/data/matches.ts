/**
 * Nối tên gọi chung (dùng trong trợ lý, phối cảnh, bài viết, phụ kiện) sang hàng thật của cửa hàng, món đại diện đứng đầu.
 * Tên không có ở đây thì chính nó là sản phẩm (van bi, băng tan…). Không có món cùng loại thì để trống, không gán món gần giống.
 */
export const REAL: Record<string, string[]> = {
  "bong-den-led-tron": ["bong-led-tron-rapido-9w-rlbu-9w", "bong-led-tron-sunhouse-eco-9w-she-lna01"],
  "bong-den-led-tru": ["bong-led-cong-suat-lon-dien-quang-50w-bu12"],
  "den-led-am-tran": ["den-led-am-tran-rang-dong-at10-9w", "den-led-am-tran-rang-dong-at04", "den-led-am-tran-doi-mau-rang-dong-at20"],
  "den-pha-led": ["den-pha-led-rang-dong-cp06-30w", "den-pha-led-rang-dong-cp06-50w", "den-pha-led-sunhouse-eco-50w"],
  "day-dien-don": ["day-dien-don-cadivi-cv-2-5", "day-dien-don-cadivi-2-0", "day-dien-don-daphaco-2-5"],
  "cong-tac-ba": ["bo-cong-tac-o-cam-panasonic-halumie-mau-trang", "bo-cong-tac-o-cam-panasonic-wide-mau-trang"],
  "o-cam-doi": ["bo-cong-tac-o-cam-panasonic-wide-mau-trang", "bo-cong-tac-o-cam-panasonic-halumie-mau-trang"],
  "o-cam-keo-dai": ["o-cam-keo-dai-lioa-3d3sn3-day-3-m", "o-cam-keo-dai-lioa-3d3sn5-day-5-m", "o-cam-keo-dai-dien-quang-eco-6-lo", "o-cam-keo-dai-dien-quang-eco-8-lo"],
  "cb-tep": ["cb-tep-panasonic-1-cuc-6ka", "cb-tep-panasonic-2-cuc-6ka"],
  "cb-chong-giat": ["cb-chong-giat-panasonic-rcbo-2-cuc-30ma", "cb-coc-chong-giat-panasonic-30ma"],
  "ong-upvc": ["ong-upvc-binh-minh-phi-27-day-1-9-mm", "ong-upvc-binh-minh-phi-21-day-1-7-mm", "ong-upvc-binh-minh-phi-34-day-2-2-mm", "ong-upvc-binh-minh-phi-42-day-2-2-mm", "ong-upvc-binh-minh-phi-49-day-2-5-mm", "ong-upvc-binh-minh-phi-60-day-2-5-mm", "ong-upvc-binh-minh-phi-90-day-2-6-mm"],
  "co-upvc": ["co-90-upvc-binh-minh-phi-27", "co-90-upvc-binh-minh-phi-21", "co-90-upvc-binh-minh-phi-34", "co-90-upvc-binh-minh-phi-60", "co-90-upvc-binh-minh-phi-90"],
  "te-upvc": ["te-upvc-binh-minh-phi-27", "te-upvc-binh-minh-phi-21", "te-upvc-binh-minh-phi-34", "te-upvc-binh-minh-phi-90"],
  "keo-dan-ong": ["keo-dan-ong-binh-minh-lon-200-g", "keo-dan-ong-binh-minh-tuyp-50-g", "keo-dan-ong-binh-minh-lon-500-g"],
  "voi-lavabo": ["voi-lavabo-lanh-toto-tvlc101nsr", "voi-lavabo-nong-lanh-caesar-b490cu"],
  "voi-rua-bep": ["voi-bep-lanh-caesar-k035c", "voi-bep-nong-lanh-caesar-k415c", "voi-bep-inax-sfv-17"],
  "sen-cay-tam": ["sen-cay-nong-lanh-american-standard-loven-wf-1m72"],
  "voi-xit-ve-sinh": ["voi-xit-ve-sinh-luva-gk5", "voi-xit-ve-sinh-luva-gk6", "voi-xit-ve-sinh-inax-cfv-102a"],
  "chau-lavabo": ["chau-lavabo-dat-ban-inax-al-295v"],
  "bon-cau": ["bon-cau-hai-khoi-inax-c-306van"],
  "pheu-thoat-san": ["pheu-thoat-san-chong-hoi-caesar-st1212-phi-60", "pheu-thoat-san-caesar-st1212l-phi-90"],
  "xi-phong": ["ong-xa-chu-p-inax-a-325pl", "bo-xa-lavabo-inax-a-325ps"],
  "may-bom-nuoc": ["may-bom-day-cao-panasonic-gp-129jxk-125w", "may-bom-day-cao-panasonic-gp-201jxk", "may-bom-tang-ap-panasonic-a-130jak-125w"],
  "may-khoan": ["may-khoan-pin-bosch-gsb-120-li", "may-khoan-pin-hukan-g1-xc3", "may-khoan-pin-hukan-g1-xc5"],
  "bo-tua-vit": ["tua-vit-da-nang-6-trong-1-sk-tools-sk02000", "bo-tua-vit-vien-thong-6-cay-asaki-ak-9076"],
  "but-thu-dien": ["but-thu-dien-dien-tu-stanley-66-137-s", "but-thu-dien-uni-t-ut12d-row"],
  "mo-let": ["mo-let-stanley-stmt87433-8-10-inch", "mo-let-sk-tools-sk01216-8-inch", "mo-let-stanley-stmt87434-8-12-inch"],
  "thuoc-cuon": ["thuoc-cuon-stanley-stht37191-5-m", "thuoc-cuon-stanley-powerlock-5-m"],
  "thang-nhom": ["thang-nhom-chu-a-poongsan-ps-2060"],
  "o-khoa": ["khoa-treo-dong-viet-tiep-0145m", "khoa-treo-gang-viet-tiep-1466-45"],
  "son-nuoc-noi-that": ["son-noi-that-maxilite-smooth-me5-5-lit", "son-noi-that-maxilite-smooth-me5-18-lit", "son-maxilite-che-phu-hieu-qua-mk14-5-lit"],
  "ong-tuoi-vuon": ["bo-cuon-ong-tuoi-takagi-r110cgvn-10-m", "bo-cuon-ong-tuoi-treo-tuong-takagi-r115cgvn-15-m"],
  "voi-xit-tuoi": ["voi-xit-tuoi-cay-takagi-qg1571fj"],
};
type P = { slug: string; name: string };
const phi = (s: string) => s.match(/phi (\d+)/i)?.[1];
/** Mỗi tên lấy một món đang bán; "voi-lavabo:3" lấy tối đa ba lựa chọn. */
export function match<T extends P>(names: string[], ps: T[], not: string[] = []): T[] {
  const by = new Map(ps.filter((p) => !not.includes(p.slug)).map((p) => [p.slug, p])), out = new Set<T>();
  for (const x of names) { const [s, n] = x.split(":"), real = (REAL[s] ?? []).flatMap((r) => by.get(r) ?? []), own = by.get(s); (real.length ? real.slice(0, Math.min(9, Math.max(1, +(n ?? 1) || 1))) : own ? [own] : []).forEach((p) => out.add(p)); }
  return [...out];
}
/** Phụ kiện đi kèm một món: ống, co, tê phải cùng phi; bỏ món cùng loại với chính nó. */
export function matchKit<T extends P>(main: P, names: string[], ps: T[]): T[] {
  const d = phi(main.name), kitchen = /bếp/i.test(main.name);
  return match(names.flatMap((s) => {
    const real = REAL[s] ?? []; if (real.includes(main.slug) || (kitchen && s === "xi-phong")) return [];
    if (!d || !/-upvc$/.test(s)) return [s]; const live = real.filter((r) => ps.some((p) => p.slug === r));
    return live.length ? live.filter((r) => phi(ps.find((p) => p.slug === r)!.name) === d) : [s];
  }), ps).filter((p) => p.slug !== main.slug);
}
/** Tên chung có hàng thật thì không gắn đường dẫn vào dòng báo giá: khách mới hỏi loại hàng, chưa chọn mẫu. */
export const askSlug = (s?: string) => (s && REAL[s] ? undefined : s);
export const covers = (names: string[], slug: string) => names.some((s) => s === slug || REAL[s]?.includes(slug));
/** Đổi điểm chạm trong phối cảnh sang hàng đang bán, bỏ điểm không có món. */
export function placeRooms<R extends { hot: { slug: string }[] }, T extends P>(rooms: R[], ps: T[]) {
  const items = new Map<string, T>(), rs = rooms.map((r) => ({ ...r, hot: r.hot.flatMap((h) => { const [p] = match([h.slug], ps); if (p) items.set(p.slug, p); return p ? [{ ...h, slug: p.slug }] : []; }) })).filter((r) => r.hot.length);
  return { rooms: rs, items: [...items.values()] };
}
