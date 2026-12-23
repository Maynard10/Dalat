export const TZ = "Asia/Ho_Chi_Minh";
export const vnd = (n: number) => new Intl.NumberFormat("vi-VN").format(Math.round(n)) + "đ";
export const num = (n: number, d = 1) => new Intl.NumberFormat("vi-VN", { maximumFractionDigits: d }).format(n);
export const date = (d: Date | string) => new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(d));
export const dateTime = (d: Date | string) => new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(d));
/** Chuỗi cho <input type="datetime-local"> theo giờ Việt Nam. */
export const toLocalInput = (d?: Date | string | null) => (d ? new Date(new Date(d).getTime() + 7 * 3600e3).toISOString().slice(0, 16) : "");
export const fromLocalInput = (s?: string | null) => (s ? new Date(s + ":00+07:00") : null);
export const vnNow = (now = new Date()) => { const d = new Date(now.getTime() + 7 * 3600e3); return { month: d.getUTCMonth() + 1, day: d.getUTCDay(), minutes: d.getUTCHours() * 60 + d.getUTCMinutes(), ymd: d.toISOString().slice(0, 10) }; };
export const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/ø|⌀|φ/g, "phi ").replace(/[^a-z0-9/.,]+/g, " ").replace(/(\d)[.,](?=\d)/g, "$1.").replace(/[.,](?!\d)/g, " ").trim();
export const slugify = (s: string) => normalize(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const phoneOk = (s: string) => /^(0|\+?84)(3|5|7|8|9)\d{8}$/.test(s.replace(/[\s.\-()]/g, ""));
export const cleanPhone = (s: string) => s.replace(/[\s.\-()]/g, "").replace(/^\+?84/, "0");
