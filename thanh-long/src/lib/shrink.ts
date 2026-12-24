/** Thu nhỏ ảnh ngay trên máy khách trước khi gửi: đỡ tốn mạng và không vượt giới hạn 4,5 MB mỗi lần gửi của Netlify/Vercel. Không đọc được ảnh thì trả nguyên tệp. */
export const MAX_SEND = 4.2e6;
export async function shrink(f: File, side = 2000): Promise<File> {
  if (!/^image\/(jpe?g|png|webp|heic|heif|avif)$/.test(f.type) || f.size < 7e5) return f;
  try {
    const b = await createImageBitmap(f, { imageOrientation: "from-image" }), k = Math.min(1, side / Math.max(b.width, b.height)), c = document.createElement("canvas");
    c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height); b.close();
    // PNG có thể có nền trong suốt nên chuyển sang WebP, còn lại dùng JPEG
    const o = await new Promise<Blob | null>((r) => c.toBlob(r, f.type === "image/png" ? "image/webp" : "image/jpeg", 0.82));
    return o && o.size < f.size ? new File([o], f.name.replace(/\.\w+$/, "") + "." + o.type.split("/")[1].replace("jpeg", "jpg"), { type: o.type }) : f;
  } catch { return f; }
}
