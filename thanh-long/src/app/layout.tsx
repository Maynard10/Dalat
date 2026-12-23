import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { siteUrl } from "@/lib/config";
import "./globals.css";

// Archivo (giấy phép SIL OFL 1.1). Khai báo hai file riêng vì bản Google xếp latin-ext đè lên bộ tiếng Việt, tải thừa 84 KB mỗi trang.
const latin = localFont({ src: "../../assets/fonts/archivo-latin.woff2", variable: "--font-latin", weight: "100 900", display: "swap", adjustFontFallback: false, declarations: [{ prop: "font-stretch", value: "62% 125%" }, { prop: "unicode-range", value: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" }] });
const viet = localFont({ src: "../../assets/fonts/archivo-vietnamese.woff2", variable: "--font-viet", weight: "100 900", display: "swap", declarations: [{ prop: "font-stretch", value: "62% 125%" }, { prop: "unicode-range", value: "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB" }] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Điện Nước Thành Long – Cửa hàng điện nước tại Hội Phú, Pleiku, Gia Lai", template: "%s | Điện Nước Thành Long" },
  description: "Cửa hàng điện nước, đồ nghề, hàng sắt, sơn tại 498A Nguyễn Viết Xuân, Hội Phú, Gia Lai. Xem mẫu, hỏi giá trước, ghé lấy sau. Gọi 0905 065 477.",
  applicationName: "Điện Nước Thành Long",
  formatDetection: { telephone: false },
  openGraph: { type: "website", locale: "vi_VN", siteName: "Điện Nước Thành Long", images: ["/og.jpg"] },
  twitter: { card: "summary_large_image" },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#053c4b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${latin.variable} ${viet.variable}`}>
      <body>{children}</body>
    </html>
  );
}
