# Kết quả kiểm thử

Đo ngày 23/12/2026 trên bản build production, máy Windows 11, Microsoft Edge, Node.js 26. Chạy trên localhost, chưa đo trên hosting thật.

## Lighthouse

| Trang | Hiệu năng | Tiếp cận | SEO | Best practices | LCP | CLS | TBT | Dung lượng |
|---|---|---|---|---|---|---|---|---|
| Trang chủ, di động | 97 | 100 | 100 | 100 | 1,66s | 0 | 184ms | 723 KB |
| Sản phẩm, di động | 99 | 100 | 100 | 100 | 1,28s | 0 | 95ms | 453 KB |
| Ngành hàng, di động | 98 | 100 | 100 | 100 | 2,26s | 0 | 100ms | 425 KB |
| Báo giá, di động | 100 | 100 | 100 | 100 | 0,98s | 0 | 87ms | 386 KB |
| Tính tiền điện, di động | 99 | 100 | 100 | 100 | 0,95s | 0 | 119ms | 406 KB |
| Trang chủ, máy tính | 100 | 100 | 100 | 100 | 0,34s | 0 | 0ms | 600 KB |
| Sản phẩm, máy tính | 100 | 100 | 100 | 100 | 0,31s | 0 | 0ms | 441 KB |

Di động mô phỏng 4G chậm, CPU chậm 4 lần. Ba dòng đầu là trung vị 3 lần đo, còn lại đo 1 lần. Kết quả dao động vài điểm giữa các lần: trước lần tối ưu font cuối, trang ngành hàng từng đo LCP 2,48s và 2,67s. Khi máy đang dựng ảnh 3D bằng GPU, trang chủ chỉ đo được 70; số đó bị loại vì đo lại lúc máy rảnh cho 95 trở lên.

**INP chưa có số.** Chỉ đo được khi có khách thật dùng website.

## Tự động

| Bài | Kết quả |
|---|---|
| Kiểm tra kiểu, build | không lỗi, không cảnh báo |
| Kiểm thử đơn vị (`test:unit`) | 36/36 |
| Hành trình trên PostgreSQL nhúng (`test:e2e`) | 58/58 |
| Hành trình qua kết nối PostgreSQL, có mã thiết lập | 59/59 |
| 35 trang × 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 | 315 lượt, 0 vấn đề |
| WCAG A, AA bằng axe, ở 1024 đến 1920 | 0 vi phạm |
| Liên kết nội bộ | 130 liên kết, 0 hỏng |
| Website thật khi chưa xác nhận sản phẩm nào | 62 lượt, 0 vấn đề |
| 10 trang quản trị × 375, 1280 | 20 lượt, 0 tràn, 0 vi phạm WCAG A/AA |

### Đo lại ngày 24/12/2026, sau khi thêm tài khoản khách và 86 sản phẩm có giá

| Bài | Kết quả |
|---|---|
| Kiểm thử đơn vị | 36/36 |
| Hành trình chính, PostgreSQL nhúng và PostgreSQL qua kết nối | 58/58 và 59/59 |
| Tài khoản khách (`test:account`), trên cả hai loại | 33/33 mỗi loại |
| 36 trang × 320, 390, 768, 1024, 1440, kèm axe | 0 vấn đề |
| Website khi chưa xác nhận sản phẩm nào, 32 trang × 390, 1440 | 0 vấn đề, 86 món thị trường không lộ ra |

Lần quét đầu có 5 lỗi tải tài nguyên do mạng của máy đổi giữa chừng (`ERR_NETWORK_CHANGED`) ở cỡ 320 và 390. Quét lại hai cỡ này thì sạch. Sau khi thay banner bằng ảnh chụp: chạy lại các hành trình, đều đạt; 32 trang × 320, 390, 820, 1440 kèm axe, 0 vấn đề; Lighthouse trang chủ di động đo 3 lần: hiệu năng 97, 95, 95, ba mục còn lại 100, LCP 1,7–1,8s, CLS 0, 780 KB. Các trang khác chưa đo lại. Tài khoản khách chưa thử tạo trên Supabase thật.

"Vấn đề" gồm: tràn ngang, lỗi console, ảnh vỡ, phản hồi lỗi, thiếu hoặc thừa tiêu đề chính.

## Hành trình đã chạy trên trình duyệt thật

Tìm "phi 27" rồi giữ đúng quy cách tới lúc gửi báo giá; dán danh sách; tra mã yêu cầu; nhân viên báo giá, chốt đơn; chiến dịch tự chạy, tự dừng, tạm dừng theo giờ; voucher không vượt số lượng khi nhiều người nhận cùng lúc; hai máy xác nhận một mã thì chỉ một máy thành công; chống spam; phân quyền nhân viên; thêm sản phẩm, ảnh; xuất nhập Excel; bốn cỡ poster.

## Lỗi tìm thấy và đã sửa

- Máy tính bảng: hàng nút phủ lên mũi tên chuyển banner nên bấm không ăn
- Điện thoại: khung banner lệch 8px, hở mép ảnh sau khi bấm chuyển
- Poster dọc bị lỗi khi tạo
- Giới hạn nhận voucher quá chặt với khách dùng chung mạng di động
- Tìm "ống phi 27" xếp phụ kiện lên trước ống
- Tổng quan quản trị tràn ngang trên điện thoại
- Nút chuyển banner bị che ở 1024px, số điện thoại gãy dòng
- Icon báo giá rớt dòng ở 320px
- Phòng mẫu hiện "Hỏi giá cả 0 món", ngành hàng trống lại mời bỏ lọc
- Tải thừa 84 KB font mỗi trang
- Website treo khi nối Supabase thật vì gửi dồn nhiều câu truy vấn trên một kết nối; database giả lập không lộ lỗi này

## Chưa kiểm thử

- Vercel, và hành trình đầy đủ (58 bước) trên Supabase thật. Ngày 24/12/2026 mới thử trên Supabase: chép dữ liệu, 6 trang chính, gửi yêu cầu kèm ảnh, báo cáo quản trị, xoá tệp
- GA4, GTM, Google Ads, Meta, TikTok, Clarity với tài khoản thật
- Safari trên iPhone, máy Android thật, trình đọc màn hình thật
- Quét QR bằng camera thật, in tem trên máy in thật
- Tải lớn nhiều người cùng lúc

## Chạy lại

```bash
npm run build
npm run test:serve
```

Mở cửa sổ khác:

```bash
npm run test:unit
npm run test:e2e
npm run test:sweep
node e2e/lh.mjs /
```

## Trao đổi hai chiều với khách (24/12/2026)

`node e2e/chat.mjs` chạy trọn luồng khách gửi, cửa hàng nhắn và báo giá, khách đồng ý, cửa hàng chốt: 36/36 trên CSDL nhúng và 36/36 trên Postgres thử, cả hai chạy trên localhost. Có kiểm tra khách không mở được tệp của khách khác, báo giá cũ không đồng ý được, bấm nhiều lần chỉ ghi một câu trả lời, số liệu truy cập không chứa link riêng. Chưa thử trên điện thoại thật và chưa thử gửi SMS, Zalo thật.

## Nối gợi ý sang hàng thật (24/12/2026)

`src/data/matches.ts` nối 33 tên gọi chung sang 82 món có hãng và giá; trợ lý, phối cảnh, bài viết, công cụ, phụ kiện đều dùng bảng này. Thử với dữ liệu giống web sau khi ẩn 33 món mẫu (105 món): 6 phòng, 10 lượt trợ lý, 6 bài viết, 5 công cụ không có mục trống hay đường dẫn hỏng. Unit 43/43, hành trình 58/58 và 59/59, trò chuyện 36/36, tài khoản 33/33, quét 37 trang × 390/1440: 0 vấn đề. Sau lượt quét chỉ đổi thêm một điểm ở phòng Công trình (ống phi 27 → phi 90), đã thử lại riêng phần phối cảnh. Chưa thử trên điện thoại thật.

## Tự rà soát quản trị và tìm kiếm (25/12/2026)

Đã sửa: tìm “ống phi 60”, “vòi sen”, “phao”, “kiểm tra điện”, mã hàng ra đúng món; “quạt trần”, “bình nóng lạnh” báo không có thay vì ra món lạ; danh sách khách có nút Trả lời và dạng thẻ trên điện thoại; mục đang mở tự hiện trên thanh quản trị; sửa giá nhanh trong danh sách sản phẩm; link gửi khách dùng địa chỉ web thật khi mở quản trị trên máy (`SHARE_URL`). Unit 52/52, hành trình 60/60 và 61/61, trò chuyện 36/36 hai lượt, tài khoản 33/33, quét 37 trang × 390/1440: 0 vấn đề, 13 trang quản trị × 390/1440 không lỗi tiếp cận, không tràn. Chưa thử trên điện thoại thật.
