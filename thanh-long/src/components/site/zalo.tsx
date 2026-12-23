"use client";
import { MessageCircle } from "lucide-react";
import { copy, toast } from "@/lib/client";
/** Zalo không cho điền sẵn tin nhắn qua liên kết, nên chép nội dung rồi mở khung chat để khách dán. */
export function ZaloLink({ phone, text, item, label = "Nhắn Zalo", className = "btn btn-o" }: { phone: string; text?: string; item?: string; label?: string; className?: string }) {
  return (
    <a href={`https://zalo.me/${phone}`} target="_blank" rel="noopener" data-ev="click_zalo" data-item={item} className={className}
      onClick={() => { if (text) copy(text).then((ok) => ok && toast("Đã chép nội dung hỏi giá. Dán vào khung chat Zalo.")); }}>
      <MessageCircle className="size-5 shrink-0" aria-hidden />{label}
    </a>
  );
}
