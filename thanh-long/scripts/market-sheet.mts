/** npm run sheet:market – tạo data/san-pham-thi-truong.xlsx từ khảo sát giá ngày 24/12/2026.
 *  Trang 1 đúng cột của nút “Nhập hàng loạt”. Trang 2 ghi nguồn từng giá để cửa hàng đối chiếu. */
import fs from "node:fs"; import writeXlsx from "write-excel-file/node"; import { COLS } from "../src/lib/import"; import PHOTOS from "../src/data/photos.json";
const DAY = "24/12/2026", M = "https://meta.vn/", HD = "https://haidangthietbidien.vn/", NH = "https://namhaplastic.com/bang-gia/ong-pvc-binh-minh/", GH = "https://ongnhuagiahan.com/bang-gia-phu-kien-pvc-u-binh-minh.html", SHP = "https://sonhungphat.vn/gia-son-maxilite/", CBP = HD + "danh-muc-san-pham/aptomat/", DMX = "https://www.dienmayxanh.com/bong-den-led/";
const cat: Record<string, string> = { D: "Đèn chiếu sáng", Y: "Dây & cáp điện", O: "Công tắc, ổ cắm", C: "Thiết bị đóng cắt", N: "Ống nước & phụ kiện", V: "Vòi nước, sen tắm", W: "Thiết bị vệ sinh", B: "Máy bơm nước", K: "Dụng cụ, đồ nghề", H: "Hàng sắt, kim khí", S: "Sơn & phụ kiện", T: "Tưới tiêu, sân vườn" };
/** k: hệ số giá đề xuất so với giá khảo sát. Giá niêm yết của hãng (ống, sơn) hạ nhiều hơn vì đại lý thường bán dưới niêm yết. */
type R = [c: string, like: string, brand: string, name: string, variants: string, unit: string, market: number, url: string, specs: string, k?: number, note?: string];
const L = "Giá niêm yết đã gồm VAT 8%", PN = "Ống uPVC hệ inch";
const pipe = (d: number, mm: string, pn: number, m: number): R => ["N", "TL-116", "Bình Minh", `Ống uPVC Bình Minh phi ${d} dày ${mm} mm`, "", "cây 4m", m * 4, NH, `Đường kính: phi ${d}; Độ dày: ${mm} mm; Áp suất: PN${pn}; Chiều dài: 4 m`, 0.9, `${PN}. ${L}: ${m.toLocaleString("vi-VN")}đ/m × 4 m`];
const fit = (like: string, n: string, d: number, p: number, pn = 15): R => ["N", like, "Bình Minh", `${n} uPVC Bình Minh phi ${d}`, "", "cái", p, GH, `Đường kính: phi ${d}; Áp suất: PN${pn}; Kiểu nối: dán keo`, 0.9, L];
const rows: R[] = [
  ["D", "TL-101", "Sunhouse", "Bóng LED tròn Sunhouse Eco 9W SHE-LNA01", "", "bóng", 21000, DMX + "bong-den-led-nam-9w-sunhouse-eco-she-lna01-9w-e", "Công suất: 9W; Kiểu đui: E27"],
  ["D", "TL-101", "Rapido", "Bóng LED tròn Rapido 9W RLBU-9W", "", "bóng", 35000, DMX + "den-led-bup-tron-rapido-rlbu-9w", "Công suất: 9W; Kiểu đui: E27"],
  ["D", "TL-102", "Điện Quang", "Bóng LED công suất lớn Điện Quang 50W BU12", "", "bóng", 239000, M + "den-led-bulb-dien-quang-dq-led-bu12-50765-p122359", "Công suất: 50W; Ánh sáng: trắng (Daylight); Kiểu: bầu kín"],
  ["D", "TL-103", "Rạng Đông", "Đèn LED âm trần Rạng Đông AT04", "", "bộ", 139000, M + "den-led-am-tran-downlight-rang-dong-at04-p126980", "Dòng: AT04; Lắp: âm trần"],
  ["D", "TL-103", "Rạng Đông", "Đèn LED âm trần Rạng Đông AT10 9W", "", "bộ", 140000, M + "den-led-am-tran-downlight-rang-dong-at10-110-9w-p104575", "Công suất: 9W; Lỗ khoét: 110 mm; Lắp: âm trần"],
  ["D", "TL-103", "Rạng Đông", "Đèn LED âm trần đổi màu Rạng Đông AT20", "10W; 12W lỗ 110 mm", "bộ", 169000, M + "den-led-am-tran-rang-dong-at20-p100789", "Ánh sáng: đổi màu; Lắp: âm trần"],
  ["D", "TL-105", "Rạng Đông", "Đèn pha LED Rạng Đông CP06 30W", "6500K trắng; 3000K vàng", "cái", 299000, M + "den-led-chieu-pha-d-rang-dong-cp06-30w-6500k-3000k-ss-p66185", "Công suất: 30W; Dòng: CP06"],
  ["D", "TL-105", "Rạng Đông", "Đèn pha LED Rạng Đông CP06 50W", "6500K trắng; 3000K vàng", "cái", 439000, M + "den-led-chieu-pha-d-cp06-50w-6500k-3000k-ss-p66319", "Công suất: 50W; Dòng: CP06"],
  ["D", "TL-105", "Sunhouse", "Đèn pha LED Sunhouse Eco 50W", "", "cái", 369000, M + "den-pha-led-sunhouse-eco-she-lecpl01-50w-p120840", "Công suất: 50W; Mã hãng: SHE-LECPL01.50W"],
  ["Y", "TL-106", "Cadivi", "Dây điện đơn Cadivi CV 2.5", "", "mét", 25000, M + "day-cap-dien-don-cadivi-cv-2-5-cuon-100m-p110225", "Tiết diện: 2.5 mm²; Quy cách cuộn: 100 m", 0.95, "Giá lẻ 1 m, đã gồm VAT. Mua cả cuộn thường rẻ hơn"],
  ["Y", "TL-106", "Cadivi", "Dây điện đơn Cadivi 2.0", "", "mét", 20000, M + "day-dien-cadivi-2-0-p110161", "Cỡ dây: 2.0", 0.95, "Giá lẻ 1 m"],
  ["Y", "TL-106", "Daphaco", "Dây điện đơn Daphaco 2.5", "", "mét", 16000, M + "day-dien-don-daphaco-2-5-p114169", "Tiết diện: 2.5 mm²", 0.95, "Giá lẻ 1 m"],
  ["O", "TL-110", "Panasonic", "Bộ công tắc ổ cắm Panasonic Wide màu trắng", "", "bộ", 29250, HD + "bo-cong-tac-o-cam-wide-panasonic-mau-trang/", "Dòng: Wide; Màu: trắng", undefined, "Giá khởi điểm của bộ, thay đổi theo số thiết bị trên mặt. Hỏi rõ cấu hình trước khi bán"],
  ["O", "TL-110", "Panasonic", "Bộ công tắc ổ cắm Panasonic Halumie màu trắng", "", "bộ", 30750, HD + "bo-cong-tac-o-cam-halumie-panasonic-mau-trang/", "Dòng: Halumie; Màu: trắng", undefined, "Giá khởi điểm của bộ, thay đổi theo số thiết bị trên mặt. Hỏi rõ cấu hình trước khi bán"],
  ["O", "TL-111", "Lioa", "Ổ cắm kéo dài Lioa 3D3SN3 dây 3 m", "", "cái", 197000, M + "o-cam-dien-lioa-3d3sn3-p125892", "Dây dài: 3 m; Mã hãng: 3D3SN3"],
  ["O", "TL-111", "Lioa", "Ổ cắm kéo dài Lioa 3D3SN5 dây 5 m", "", "cái", 219000, M + "o-cam-dien-lioa-3d3sn5-p125894", "Dây dài: 5 m; Lõi dây: 2 lõi; Mã hãng: 3D3SN5"],
  ["O", "TL-111", "Điện Quang", "Ổ cắm kéo dài Điện Quang ECO 6 lỗ", "", "cái", 150000, M + "o-cam-dien-quang-eco-dq-esk-6eco-6-lo-p88648", "Số lỗ cắm: 6; Mã hãng: ĐQ ESK 6ECO"],
  ["O", "TL-111", "Điện Quang", "Ổ cắm kéo dài Điện Quang ECO 8 lỗ", "", "cái", 175000, M + "o-cam-dien-quang-eco-dq-esk-8eco-8-lo-p88647", "Số lỗ cắm: 8; Mã hãng: ĐQ ESK 8ECO"],
  ["C", "TL-113", "Panasonic", "CB tép Panasonic 1 cực 6kA", "25A; 32A; 40A", "cái", 89100, CBP, "Số cực: 1P; Dòng cắt: 6 kA; Bảo vệ: quá tải, ngắn mạch"],
  ["C", "TL-113", "Panasonic", "CB tép Panasonic 2 cực 6kA", "25A; 32A; 40A", "cái", 255600, CBP, "Số cực: 2P; Dòng cắt: 6 kA; Bảo vệ: quá tải, ngắn mạch", undefined, "TATMart có lúc bán BBD2322CNV (32A) 196.000đ"],
  ["C", "TL-113", "Panasonic", "CB cóc Panasonic HB", "15A; 20A; 30A; 40A", "cái", 60550, CBP, "Số cực: 2P; Dòng cắt: 1.5 kA; Bảo vệ: quá tải, ngắn mạch"],
  ["C", "TL-114", "Panasonic", "CB chống giật Panasonic RCBO 2 cực 30mA", "25A; 32A; 40A", "cái", 648000, CBP, "Số cực: 2P; Dòng rò: 30 mA; Bảo vệ: quá tải, ngắn mạch, chống giật", undefined, "TATMart niêm yết BBDE23231CNV (32A) 647.000đ"],
  ["C", "TL-114", "Panasonic", "CB cóc chống giật Panasonic 30mA", "15A BJS1532S1V; 20A BJS2032S1V; 30A BJS3032S1V", "cái", 428800, CBP, "Số cực: 2P; Dòng rò: 30 mA; Bảo vệ: quá tải, ngắn mạch, chống giật"],
  pipe(21, "1.7", 15, 9720), pipe(27, "1.9", 15, 15012), pipe(34, "2.2", 15, 21708), pipe(42, "2.2", 12, 27756), pipe(49, "2.5", 12, 37044), pipe(60, "2.5", 9, 46764), pipe(90, "2.6", 6, 72900),
  fit("TL-118", "Co 90°", 21, 3780), fit("TL-118", "Co 90°", 27, 5940), fit("TL-118", "Co 90°", 34, 8424), fit("TL-118", "Co 90°", 60, 14148, 6), fit("TL-118", "Co 90°", 90, 33264, 6),
  fit("TL-119", "Tê", 21, 4968), fit("TL-119", "Tê", 27, 7992), fit("TL-119", "Tê", 34, 13068), fit("TL-119", "Tê", 90, 52812, 6),
  fit("TL-120", "Nối thẳng", 21, 2700), fit("TL-120", "Nối thẳng", 27, 3996), fit("TL-120", "Nối thẳng", 34, 6588),
  ["N", "TL-123", "Bình Minh", "Keo dán ống Bình Minh tuýp 50 g", "", "tuýp", 12096, GH, "Khối lượng: 50 g", 0.95, L], ["N", "TL-123", "Bình Minh", "Keo dán ống Bình Minh lon 200 g", "", "lon", 57348, GH, "Khối lượng: 200 g", 0.95, L], ["N", "TL-123", "Bình Minh", "Keo dán ống Bình Minh lon 500 g", "", "lon", 104220, GH, "Khối lượng: 500 g", 0.95, L],
  ["V", "TL-124", "Caesar", "Vòi lavabo nóng lạnh Caesar B490CU", "", "bộ", 1150000, M + "voi-lavabo-caesar-b490cu-p125389", "Nước: nóng lạnh; Xả: nhấn"],
  ["V", "TL-124", "TOTO", "Vòi lavabo lạnh TOTO TVLC101NSR", "", "bộ", 1590000, M + "voi-lavabo-lanh-toto-tvlc101nsr-p111370", "Nước: lạnh"],
  ["V", "TL-125", "Caesar", "Vòi bếp lạnh Caesar K035C", "", "bộ", 859000, M + "voi-bep-lanh-caesar-k035c-p120217", "Nước: lạnh"],
  ["V", "TL-125", "Inax", "Vòi bếp Inax SFV-17", "", "bộ", 939000, M + "voi-bep-inax-sfv-17-p104051", "Mã hãng: SFV-17"],
  ["V", "TL-125", "Caesar", "Vòi bếp nóng lạnh Caesar K415C", "", "bộ", 1450000, M + "voi-rua-bat-nong-lanh-caesar-k415c-p76381", "Nước: nóng lạnh"],
  ["V", "TL-127", "American Standard", "Sen cây nóng lạnh American Standard Loven WF-1M72", "", "bộ", 4890000, M + "sen-cay-american-standard-wf-1m72-loven-nong-lanh-p124569", "Nước: nóng lạnh; Mã hãng: WF-1M72"],
  ["V", "TL-128", "Luva", "Vòi xịt vệ sinh Luva GK5", "", "bộ", 119000, M + "voi-xit-nha-ve-sinh-luva-gk5-p125709", "Mã hãng: GK5"],
  ["V", "TL-128", "Luva", "Vòi xịt vệ sinh Luva GK6", "", "bộ", 159000, M + "voi-xit-nha-ve-sinh-luva-gk6-p125710", "Mã hãng: GK6"],
  ["V", "TL-128", "Inax", "Vòi xịt vệ sinh Inax CFV-102A", "", "bộ", 399000, M + "voi-xit-toilet-inax-cfv-102a-p99510", "Chất liệu: nhựa; Mã hãng: CFV-102A"],
  ["W", "TL-129", "Inax", "Chậu lavabo đặt bàn Inax AL-295V", "", "cái", 1759000, M + "chau-rua-lavabo-dat-ban-inax-al-295v-p98192", "Lắp: đặt bàn; Mã hãng: AL-295V"],
  ["W", "TL-130", "Inax", "Bồn cầu hai khối Inax C-306VAN", "", "bộ", 2990000, M + "bon-cau-hai-khoi-inax-c-306van-bw1-p75475", "Kiểu: hai khối; Mã hãng: C-306VAN/BW1"],
  ["W", "TL-131", "Caesar", "Phễu thoát sàn chống hôi Caesar ST1212 phi 60", "", "cái", 230000, M + "pheu-thoat-san-chong-hoi-caesar-st1212-60-p75610", "Ống thoát: phi 60"],
  ["W", "TL-131", "Caesar", "Phễu thoát sàn Caesar ST1212L phi 90", "", "cái", 210000, M + "pheu-thoat-san-caesar-st1212l-90-p75618", "Ống thoát: phi 90"],
  ["W", "TL-132", "Inax", "Ống xả chữ P Inax A-325PL", "", "cái", 189000, M + "ong-xa-nuoc-chu-p-inax-a-325pl-nhua-p98203", "Kiểu: chữ P; Chất liệu: nhựa"],
  ["W", "TL-132", "Inax", "Bộ xả lavabo Inax A-325PS", "", "bộ", 269000, M + "bo-xa-lavabo-inax-a-325ps-p98581", "Chất liệu: nhựa"],
  ["B", "TL-133", "Panasonic", "Máy bơm đẩy cao Panasonic GP-129JXK 125W", "", "cái", 1290000, M + "may-bom-nuoc-panasonic-gp-129jxk-p30672", "Công suất: 125W; Kiểu: đẩy cao; Lưu lượng tối đa: 30 lít/phút"],
  ["B", "TL-133", "Panasonic", "Máy bơm đẩy cao Panasonic GP-201JXK", "", "cái", 1599000, M + "may-bom-khong-tu-dong-panasonic-gp-201jxk-p121742", "Kiểu: đẩy cao, không tự động"],
  ["B", "TL-133", "Panasonic", "Máy bơm tăng áp Panasonic A-130JAK 125W", "", "cái", 1630000, M + "may-bom-nuoc-tang-ap-panasonic-a130jak-125w-p30673", "Công suất: 125W; Kiểu: tăng áp"],
  ["K", "TL-135", "Hukan", "Máy khoan pin Hukan G1-XC3", "", "bộ", 690000, M + "may-khoan-pin-hukan-g1-xc3-p123083", "Bộ gồm: 2 pin, 1 sạc"],
  ["K", "TL-135", "Hukan", "Máy khoan pin Hukan G1-XC5", "", "bộ", 800000, M + "may-khoan-pin-hukan-g1-xc5-p123100", "Bộ gồm: 2 pin, 1 sạc"],
  ["K", "TL-135", "Bosch", "Máy khoan pin Bosch GSB 120-LI", "", "bộ", 1890000, M + "may-khoan-pin-bosch-gsb-120-li-06019g81l1-p84879", "Bộ gồm: 1 pin, 1 sạc"],
  ["K", "TL-137", "Yato", "Kìm tuốt dây, bấm cos Yato YT-2313", "", "cái", 320000, M + "kim-tuot-day-bam-cos-da-nang-yato-yt-2313-p96767", "Mã hãng: YT-2313"],
  ["K", "TL-137", "Bosch", "Kìm cắt chéo Bosch 160 mm", "", "cái", 360000, M + "kim-cat-cheo-160mm-bosch-1600a01th9-p106456", "Dài: 160 mm; Mã hãng: 1600A01TH9"],
  ["K", "TL-138", "Asaki", "Bộ tua vít viễn thông 6 cây Asaki AK-9076", "", "bộ", 80000, M + "bo-tua-vit-vien-thong-6-cay-asaki-ak-9076-p125374", "Số cây: 6"],
  ["K", "TL-138", "SK Tools", "Tua vít đa năng 6 trong 1 SK Tools SK02000", "", "cây", 130000, M + "to-vit-da-nang-6-trong-1-sk-tools-sk02000-p119143", "Kiểu: 6 trong 1"],
  ["K", "TL-139", "Stanley", "Bút thử điện điện tử Stanley 66-137-S", "", "cây", 55000, M + "but-thu-dien-dien-tu-stanley-66-137-s-p108456", "Mã hãng: 66-137-S"],
  ["K", "TL-139", "Uni-T", "Bút thử điện Uni-T UT12D-ROW", "", "cây", 159000, M + "but-thu-dien-uni-t-ut12d-row-p126329", "Mã hãng: UT12D-ROW"],
  ["K", "TL-140", "SK Tools", "Mỏ lết SK Tools SK01216 8 inch", "", "cái", 250000, M + "mo-let-sk-tools-sk01216-p119114", "Cỡ: 8 inch (203 mm)"],
  ["K", "TL-140", "Stanley", "Mỏ lết Stanley STMT87433-8 10 inch", "", "cái", 250000, M + "mo-let-stanley-stmt87433-8-10-inch-p113761", "Cỡ: 10 inch"],
  ["K", "TL-140", "Stanley", "Mỏ lết Stanley STMT87434-8 12 inch", "", "cái", 260000, M + "mo-let-stanley-stmt87434-8-12-inch-p113762", "Cỡ: 12 inch"],
  ["K", "TL-141", "Stanley", "Thước cuộn Stanley STHT37191 5 m", "", "cái", 150000, M + "thuoc-cuon-thep-stanley-stht37191-p118749", "Dài: 5 m; Bản rộng: 19 mm"],
  ["K", "TL-141", "Stanley", "Thước cuộn Stanley PowerLock 5 m", "", "cái", 220000, M + "thuoc-cuon-powerlock-5m-stanley-stht331588-p91298", "Dài: 5 m; Mã hãng: STHT331588"],
  ["K", "TL-142", "Poongsan", "Thang nhôm chữ A Poongsan PS-2060", "", "cái", 1790000, M + "thang-nhom-chu-a-poongsan-ps-2060-p119408", "Kiểu: chữ A; Mã hãng: PS-2060"],
  ["H", "TL-144", "Việt Tiệp", "Khóa treo gang Việt Tiệp 1466/45", "", "ổ", 37000, "https://trungtamdungcu.com/products/vie-1466-45", "Thân: gang; Cỡ: 45 mm", 1, "Giá chưa VAT, đọc từ kết quả tìm kiếm, trang gốc không hiện giá khi mở lại. Cần xem lại"],
  ["H", "TL-144", "Việt Tiệp", "Khóa treo đồng Việt Tiệp 0145M", "", "ổ", 86000, "https://nhavui.com/khoa-treo-dong-thuong-viet-tiep-0145m-4004", "Thân: đồng; Cỡ: 45 mm; Kèm: 3 chìa", 0.93, "Trung Tâm Dụng Cụ ghi 62.000đ chưa VAT"],
  ["S", "TL-147", "Maxilite", "Sơn nội thất Maxilite Smooth ME5 5 lít", "", "lon", 269000, SHP, "Dung tích: 5 lít; Độ phủ lý thuyết: 11 m²/lít/lớp", 0.95, "Giá niêm yết hãng, bảng tháng 5/2026"],
  ["S", "TL-147", "Maxilite", "Sơn nội thất Maxilite Smooth ME5 18 lít", "", "thùng", 917000, SHP, "Dung tích: 18 lít; Độ phủ lý thuyết: 11 m²/lít/lớp", 0.95, "Giá niêm yết hãng, bảng tháng 5/2026"],
  ["S", "TL-147", "Maxilite", "Sơn Maxilite Che Phủ Hiệu Quả MK14 5 lít", "", "lon", 360000, SHP, "Dung tích: 5 lít; Độ phủ lý thuyết: 12 m²/lít/lớp", 0.95, "Giá niêm yết hãng, bảng tháng 5/2026"],
  ["T", "TL-151", "Takagi", "Vòi xịt tưới cây Takagi QG1571FJ", "", "cái", 200000, M + "voi-tuoi-cay-compact-nozzle-takagi-qg1571fj-p106045", "Mã hãng: QG1571FJ"],
  ["T", "TL-150", "Takagi", "Bộ cuộn ống tưới Takagi R110CGVN 10 m", "", "bộ", 359000, M + "bo-cuon-voi-tuoi-cay-10m-takagi-r110cgvn-p105992", "Ống dài: 10 m; Mã hãng: R110CGVN"],
  ["T", "TL-150", "Takagi", "Bộ cuộn ống tưới treo tường Takagi R115CGVN 15 m", "", "bộ", 419000, M + "bo-cuon-voi-tuoi-cay-treo-tuong-takagi-r115cgvn-p105993", "Ống dài: 15 m; Lắp: treo tường; Mã hãng: R115CGVN"],
];
/** Ảnh chụp theo loại hàng, nguồn ở src/data/photos.json. Không có ảnh đúng loại, hoặc ảnh lộ hiệu khác, thì để trống (dùng ảnh dựng của mã mẫu). */
const PH: Record<string, string> = { "TL-101": "bong-led", "TL-103": "den-am-tran", "TL-106": "day-dien", "TL-110": "cong-tac", "TL-111": "o-cam", "TL-113": "cb", "TL-114": "cb-chong-giat", "TL-116": "ong-nhua", "TL-124": "voi-lavabo", "TL-125": "voi-bep", "TL-127": "sen-cay", "TL-129": "chau-lavabo", "TL-130": "bon-cau", "TL-138": "tua-vit", "TL-140": "mo-let", "TL-142": "thang", "TL-147": "lon-son", "TL-150": "cuon-ong", "TL-151": "voi-xit-tuoi" };
/** Mã mẫu đã đổi sang ảnh chụp, nhưng món này khác kiểu: ghi rõ ảnh dựng cũ để không thừa hưởng nhầm. */
const KEEP: Record<string, string> = { "TL-113": "cb-tep", "TL-114": "cb-chong-giat", "TL-137": "kim" };
const photo = (like: string, name: string) => { if (/^CB cóc/.test(name)) return ""; const n = /PowerLock/.test(name) ? "thuoc-cuon" : /^Kìm cắt/.test(name) ? "kim-cat" : /treo tường/.test(name) ? "cuon-ong-treo" : PH[like]; return n ? "anh-" + n : ""; };
const offer = (m: number, k = 0.98) => { const v = m * k, s = v < 20000 ? 100 : v < 100000 ? 500 : 1000; return Math.floor(v / s + 1e-6) * s; };
type C = { value: string | number; type?: unknown; format?: string; fontWeight?: "bold"; backgroundColor?: string; wrap?: boolean; hyperlink?: string; textColor?: string } | null;
const H = (t: string): C => ({ value: t, fontWeight: "bold", backgroundColor: "#FFB80A", wrap: true }), T = (v: string | number): C => (v === "" ? null : typeof v === "number" ? { value: v, type: Number, format: "#,##0" } : { value: v, type: String });
const sku = (i: number) => "TT-" + String(201 + i);
const main = [COLS.map((c) => H(c[1])), ...rows.map(([c, like, brand, name, variants, unit, m, , specs, k], i) => { const v: Record<string, string | number> = { sku: sku(i), name, cat: cat[c], brand, variants, unit, price: offer(m, k), stock: "Chưa xác nhận", summary: specs.split(";").slice(0, 3).map((x) => x.trim()).join(", ") + ".", visible: "Có", confirmed: "Không", like, specs, images: photo(like, name) ? "/img/sp/" + photo(like, name) : KEEP[like] ? `/img/sp/${KEEP[like]}; /img/sp/${KEEP[like]}.alt` : "" }; return COLS.map(([key]) => T(v[key] ?? "")); })];
const src = [["Mã hàng", "Tên sản phẩm", "Đơn vị", "Giá khảo sát", "Giá đề xuất", "Thấp hơn", "Nơi bán", "Đường dẫn nguồn", "Ngày xem", "Ghi chú", "Giá nhập của cửa hàng (tự điền)", "Giá chốt (tự điền)", "Ảnh dùng", "Tác giả ảnh", "Nguồn ảnh", "Giấy phép ảnh"].map(H), ...rows.map((r, i) => [T(sku(i)), T(r[3]), T(r[5]), T(r[6]), T(offer(r[6], r[9])), { value: 1 - offer(r[6], r[9]) / r[6], type: Number, format: "0.0%" } as C, T(new URL(r[7]).host.replace("www.", "")), T(r[7]), T(DAY), T(r[10] ?? ""), null, null, ...(() => { const n = photo(r[1], r[3]) as keyof typeof PHOTOS, p = n && PHOTOS[n]; return p ? [T(p.title), T(p.author), T(p.page), T(p.license)] : [T("Ảnh dựng 3D, cần ảnh thật"), null, null, null]; })()])];
const read = ["Giá ở trang “Sản phẩm” là GIÁ ĐỀ XUẤT, tính từ giá đang niêm yết công khai trên website bán lẻ hoặc đại lý ngày " + DAY + ". Chưa phải giá cửa hàng đã duyệt.", "Shopee chặn truy cập tự động nên không lấy giá từ Shopee. Nên tự mở Shopee so lại các món bán chạy.", "Cách tính: thấp hơn giá khảo sát khoảng 2%. Dây điện, keo và sơn thấp hơn khoảng 5%, ống và phụ kiện nhựa khoảng 10% vì nguồn là giá niêm yết hoặc giá lẻ. Riêng hai mẫu khóa xem cột Ghi chú.", "Trước khi dùng: điền giá nhập ở trang “Nguồn giá”, kiểm tra không bán lỗ, rồi sửa cột Giá bán ở trang “Sản phẩm”.", "Món nào cửa hàng thật sự có bán thì đổi cột “Cửa hàng có bán” thành Có. Món để Không sẽ không hiện với khách trên website thật.", "Ảnh chụp là ảnh minh họa đúng loại hàng, giấy phép cho dùng bán hàng, KHÔNG phải ảnh chụp đúng mẫu của hãng (trừ thước Stanley PowerLock). Có ảnh thật thì thay trong Quản trị → Sản phẩm.", "Nhập lại: Quản trị → Sản phẩm → Nhập hàng loạt. Website chỉ đọc trang đầu tiên.", "Có tên thương hiệu ở đây không có nghĩa cửa hàng là đại lý của hãng đó."];
fs.mkdirSync("data", { recursive: true });
await writeXlsx([{ data: main, sheet: "Sản phẩm", columns: COLS.map((c) => ({ width: c[2] })), stickyRowsCount: 1 }, { data: src, sheet: "Nguồn giá", columns: [10, 44, 10, 13, 13, 10, 24, 60, 12, 50, 18, 16, 28, 24, 46, 16].map((width) => ({ width })), stickyRowsCount: 1 }, { data: [[H("Đọc trước khi dùng")], ...read.map((x) => [{ value: x, type: String, wrap: true }])], sheet: "Hướng dẫn", columns: [{ width: 110 }] }] as never).toFile("data/san-pham-thi-truong.xlsx");
if (new Set(rows.map((r) => r[3])).size !== rows.length) throw new Error("Trùng tên sản phẩm");
console.log(`${rows.length} sản phẩm, ${new Set(rows.map((r) => r[2])).size} thương hiệu, ${new Set(rows.map((r) => new URL(r[7]).host)).size} nguồn, ${rows.filter((r) => photo(r[1], r[3])).length} có ảnh chụp → data/san-pham-thi-truong.xlsx`);
