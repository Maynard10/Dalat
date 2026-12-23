/** Soạn câu hỏi giá từ đúng sản phẩm, quy cách, số lượng khách đã chọn. */
const lower = (s: string) => (/^[A-ZĐ]{2,}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
export const line = (i: { name: string; spec?: string; qty: number; unit: string }) => `${i.qty} ${i.unit || "cái"} ${lower(i.name)}${i.spec ? " " + lower(i.spec) : ""}`;
export const askPrice = (i: { name: string; spec?: string; qty: number; unit: string }) => `Chào Thành Long, mình muốn hỏi giá ${line(i)}. Cửa hàng hiện có mẫu này không ạ?`;
export const askList = (l: { name: string; spec?: string; qty: number; unit: string }[]) => `Chào Thành Long, mình cần báo giá:\n${l.map((i, n) => `${n + 1}. ${line(i)}`).join("\n")}\nCửa hàng báo giá giúp mình ạ.`;
