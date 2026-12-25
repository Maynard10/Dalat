import "server-only";
import { q } from "./db";
import { vnNow } from "./format";

/** Thông tin đã xác thực trên Google Maps ngày 23/12/2026; các trường `null`/`false` chờ chủ cửa hàng xác nhận. */
export const defaults = {
  name: "Điện Nước Thành Long",
  legal: "Cửa Hàng Điện Nước Thành Long",
  phone: "0905065477",
  zalo: "0905065477",
  zalo_on: true,
  address: "498A Nguyễn Viết Xuân, Hội Phú, Gia Lai",
  open: "07:00",
  close: "21:00",
  closed_note: "",
  lat: 13.9598107,
  lng: 108.0061952,
  place_id: "ChIJJeQp3i0gbDERVYOmrLJMrTg",
  facebook: "",
  tiktok: "",
  youtube: "",
  video: "",
  photos: [] as string[],
  story: "Biển hiệu ngoài đường ghi rõ những gì cửa hàng làm: dụng cụ, đồ nghề, hàng sắt, sơn, điện nước dân dụng. Bạn ghé 498A Nguyễn Viết Xuân, mang theo món cũ hoặc tấm ảnh, rồi cùng chọn món thay đúng.",
  policy_delivery: "",
  policy_return: "",
  policy_warranty: "",
  google_rating: 5.0,
  google_count: 2,
  google_checked: "2026-12-23",
  electric_vat: 8,
};
export type Settings = typeof defaults;

export async function getSettings(): Promise<Settings> {
  const rows = await q<{ key: string; value: Partial<Settings> }>("select key,value from settings where key='shop'");
  return { ...defaults, ...(rows[0]?.value ?? {}) };
}
export async function saveSettings(patch: Partial<Settings>) {
  const next = { ...(await getSettings()), ...patch };
  await q("insert into settings(key,value) values('shop',$1) on conflict(key) do update set value=excluded.value, updated_at=now()", [next]);
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
/** Link đưa cho khách, in QR. Khi mở trang quản trị trên máy (localhost) mà dùng chung CSDL với web thật thì lấy địa chỉ web thật ở SHARE_URL. */
export const shareUrl = (/\/\/(localhost|127\.)/.test(siteUrl) && process.env.SHARE_URL?.replace(/\/$/, "")) || siteUrl;
export const phoneFmt = (p: string) => p.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3");
export const mapsUrl = (s: Settings) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.legal)}&destination_place_id=${s.place_id}`;
export const placeUrl = (s: Settings) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.legal)}&query_place_id=${s.place_id}`;

/** Trạng thái mở cửa theo giờ thông thường (không tính ngày nghỉ đột xuất). */
export function openState(s: Settings, now = new Date()) {
  const m = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3);
  const n = vnNow(now).minutes, o = m(s.open), c = m(s.close);
  const open = n >= o && n < c;
  return { open, label: open ? (c - n <= 45 ? `Sắp đóng cửa, ${s.close}` : `Đang mở cửa đến ${s.close}`) : `Đã đóng cửa, mở lại ${s.open}` };
}
/** Mùa ở Gia Lai: khô khoảng tháng 11–4, mưa khoảng tháng 5–10. */
export const season = (now = new Date()) => { const m = vnNow(now).month; return m >= 5 && m <= 10 ? ("mua-mua" as const) : ("mua-kho" as const); };
