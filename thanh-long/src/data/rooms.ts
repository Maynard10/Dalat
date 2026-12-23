import hot from "./hotspots.json";
export type Room = { id: string; name: string; day: string; night: string; hot: { slug: string; x: number; y: number }[] };
const H = hot as Record<string, { slug: string; x: number; y: number }[]>;
const R: [string, string, string, string][] = [
  ["phong-khach", "Phòng khách", "Một công tắc ba, hai ổ cắm và đèn âm trần là khung cơ bản. Đèn cây thêm một lớp sáng ấm cho góc đọc.", "Tắt đèn trần, chỉ để đèn cây: bóng 3000K cho ánh sáng vàng dịu."],
  ["nha-bep", "Nhà bếp", "Vòi cổ cao dễ rửa nồi lớn. Mở cánh tủ dưới chậu để thấy bộ xi phông.", "Đèn dài gắn dưới tủ trên giúp mặt bếp không bị bóng người che."],
  ["phong-tam", "Phòng tắm", "Sen cây, vòi lavabo, vòi xịt và phễu thoát sàn: bốn món hay phải thay nhất.", "Buổi tối, ánh sáng quanh gương quan trọng hơn đèn trần."],
  ["phong-ngu", "Phòng ngủ", "Đặt công tắc và ổ cắm ngay tầm tay ở hai bên đầu giường.", "Đèn thả hai bên đủ để đọc sách mà không chói mắt người bên cạnh."],
  ["san-vuon", "Sân vườn", "Bơm, vòi sân, ống mềm và béc xoay cho mùa khô.", "Đèn pha chiếu sân, bật khi cần ra ngoài ban đêm."],
  ["cong-trinh", "Công trình", "Ống luồn dây, ống nước, tủ điện: phần nằm trong tường nên mua đúng ngay từ đầu.", "Làm đêm cần đèn treo tạm và lối đi thông thoáng."],
];
export const rooms: Room[] = R.map(([id, name, day, night]) => ({ id, name, day, night, hot: H[id] ?? [] }));
