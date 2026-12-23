"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
/** <dialog> gốc của trình duyệt: có sẵn giữ tiêu điểm, phím Esc và lớp nền. Trên điện thoại trượt lên từ đáy. */
export function Modal({ open, onClose, title, children, wide, side }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean; side?: boolean }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = r.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={r} aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === r.current) onClose(); }}
      className={side ? "!m-0 !ml-0 h-dvh w-[min(22rem,88vw)] bg-white open:anim-fade" : `bg-white w-full open:anim-sheet max-md:!mb-0 max-md:!rounded-t-lg md:rounded-lg shadow-pop ${wide ? "md:w-[56rem]" : "md:w-[34rem]"}`}>
      {open && (
        <div className={side ? "h-full flex flex-col" : "max-h-[88dvh] overflow-y-auto overscroll-contain"}>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-white border-b border-line pl-5 pr-2 min-h-14">
            <p className="font-bold">{title}</p>
            <button type="button" onClick={onClose} aria-label="Đóng" className="grid place-items-center size-11 rounded-md hover:bg-petrol-50"><X className="size-5" aria-hidden /></button>
          </div>
          <div className={side ? "flex-1 overflow-y-auto" : "p-5"}>{children}</div>
        </div>
      )}
    </dialog>
  );
}
