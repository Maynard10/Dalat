/** Ảnh tĩnh đã tạo sẵn nhiều cỡ (studio/images.mjs) hoặc ảnh tải lên từ quản trị. `src` là đường dẫn gốc không đuôi. */
const widths = (s: string) => (s.startsWith("/img/sp/") ? [320, 640, 820] : s.startsWith("/img/cut/") ? [320, 640] : s.startsWith("/img/canh/") ? [640, 960, 1440, 2000] : [320, 640, 1440]);
export const imgUrl = (src: string, w = 640, ext = "webp") => { const l = widths(src); return `${src}-${l.find((x) => x >= w) ?? l[l.length - 1]}.${ext}`; };
type P = { src: string; alt: string; sizes?: string; className?: string; priority?: boolean; mobile?: string; w?: number; h?: number; style?: React.CSSProperties };
export function Img({ src, alt, sizes = "100vw", className, priority, mobile, w = 4, h = 4, style }: P) {
  if (!src) return <span className={"block bg-shelf " + (className ?? "")} role={alt ? "img" : undefined} aria-label={alt || undefined} style={style} />;
  const set = (s: string, e: string) => widths(s).map((x) => `${s}-${x}.${e} ${x}w`).join(", ");
  return (
    <picture className="contents">
      {mobile && <source media="(max-width: 47.99rem)" type="image/avif" srcSet={set(mobile, "avif")} sizes="100vw" />}
      {mobile && <source media="(max-width: 47.99rem)" type="image/webp" srcSet={set(mobile, "webp")} sizes="100vw" />}
      <source type="image/avif" srcSet={set(src, "avif")} sizes={sizes} />
      <img src={imgUrl(src, 640)} srcSet={set(src, "webp")} sizes={sizes} alt={alt} width={w * 100} height={h * 100} className={className} style={style}
        loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding={priority ? "sync" : "async"} />
    </picture>
  );
}
