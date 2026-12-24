import type { NextConfig } from "next";

const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Netlify tự cấp địa chỉ web trong biến URL lúc build
  env: { NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || (process.env.NETLIFY ? process.env.URL : "") || "" },
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite", "sharp", "postgres"],
  outputFileTracingIncludes: { "/**": ["./supabase/migrations/**", "./assets/fonts/**"] },
  // Máy chủ chỉ đọc ảnh WebP để vẽ poster, ảnh AVIF do CDN trả: bỏ ra cho gói nhẹ
  outputFileTracingExcludes: { "/**": ["./public/**/*.avif", "./public/img/**/*-320.webp"] },
  experimental: { serverActions: { bodySizeLimit: "12mb" }, inlineCss: true },
  turbopack: {
    root: __dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    return [
      { source: "/:path*", headers: security },
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
      { source: "/quan-tri/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
