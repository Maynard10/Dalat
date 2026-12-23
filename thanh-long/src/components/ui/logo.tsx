/** Biểu tượng: chữ T là khớp "tê", chữ L là khớp "co", dùng chung một thân ống. */
export function Mark({ className = "size-10", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const p = tone === "light" ? "#ffffff" : "#06485a";
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <path d="M8 12.5h28M20 12.5V31a5 5 0 0 0 5 5h12" stroke={p} strokeWidth="8.5" />
      <path d="M4 5.5h6.5v14H4zM33.5 5.5H40v14h-6.5zM36 29h6.5v14H36z" fill="#ffb80a" />
    </svg>
  );
}
export function Logo({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${tone === "light" ? "text-white" : "text-petrol-700"} ${className}`}>
      <Mark tone={tone} className="size-10 shrink-0" />
      <span className="leading-none whitespace-nowrap">
        <span className={`block text-[.72rem] font-bold tracking-[.02em] ${tone === "light" ? "text-yellow-500" : "text-petrol-500"}`}>Điện Nước</span>
        <span className="block text-[1.32rem] mt-[3px]" style={{ fontWeight: 900, fontStretch: "110%", letterSpacing: "-.035em" }}>Thành Long</span>
      </span>
    </span>
  );
}
