# Hệ thống thiết kế

## Ý tưởng

Cửa hàng bán ống, dây, van, bóng đèn. Đường ống petrol với khớp nối vàng là chữ ký: nó tạo ra logo (chữ T nối chữ L bằng ba khớp vàng), chạy ngang chân trang, làm trục các bước và dựng thành cảnh hero. Ngành hàng bày trên **kệ** với nhãn giá vàng, giống quầy thật.

Câu chủ đạo: **"Hỏng gì, ghé Long."** Ngắn, nói đúng lúc khách cần, có tên cửa hàng. Đây là đề xuất, chủ cửa hàng duyệt trước khi in ấn.

## Màu

| Vai trò | Biến | Mã |
|---|---|---|
| Nền thương hiệu | petrol 950 / 900 / 800 / 700 | `#03242e` `#04303d` `#053c4b` `#06485a` |
| Ống, chi tiết | petrol 500 | `#0b6b86` |
| Hành động chính, khớp nối | yellow 500 | `#ffb80a` |
| Nền | trắng, ivory, sand | `#ffffff` `#f6f3ea` `#ebe6d8` |
| Khuyến mãi, lỗi, đóng cửa | red 600 | `#c0261a` |
| Mở cửa, thành công | green 600 | `#1a7443` |
| Banner mùa khô | earth | `#a9472a` |
| Chữ | ink, muted | `#10242b` `#4a6068` |

Mỗi màn hình chỉ có một nút vàng nổi bật nhất. Đỏ chỉ cho khuyến mãi thật, lỗi và trạng thái đóng cửa.

## Chữ

Archivo (biến thể độ rộng và độ đậm, đủ dấu tiếng Việt, lưu cùng website). Tiêu đề kéo rộng, đậm 850. Chữ thường 16px, dòng 1.55. Số liệu dùng lớp `.spec` để thẳng cột.

## Hình khối

Bo góc 2, 4, 6px. Bóng đổ chỉ cho thứ nổi lên thật (hộp thoại, nhãn kệ). Icon Lucide nét 2, riêng Zalo và logo vẽ tay. Vùng chạm tối thiểu 44px.

## Thành phần

- Nút: `.btn` với `.btn-y` (chính), `.btn-p` (phụ), `.btn-o` (viền), `.btn-sm`, `.btn-lg`
- Form: `.lbl`, `.field`, lỗi nằm ngay dưới ô
- `ProductCard`, `Grid`, `GridSkeleton`, `AskButton`, `Variants`, `Qty`, `LeadForm`, `Modal`, `Img`, `Crumbs`, `PageHead`
- Quản trị: `AForm`, `F`, `TA`, `Sel`, `Ck`, `Images`, `Head`, `Sec`, `Tb`

## Chuyển động

180–300ms cho phản hồi, 700ms cho ảnh. Có ở: đổi banner, rê vào thẻ, mở hộp thoại, điểm chạm trong phòng, thông báo đã thêm. `prefers-reduced-motion` tắt toàn bộ, banner không tự chạy.

## Ảnh

Dựng 3D trong `studio/`, một bộ đèn và một nền cho cả bộ nên đồng nhất. Xuất AVIF và WebP nhiều cỡ. Khi có ảnh thật: vuông, nền sáng, vật chiếm khoảng 75% khung.

## Học được gì từ nơi khác

| Nguồn | Áp dụng |
|---|---|
| Điện Máy Xanh, Điện Máy Chợ Lớn | tìm kiếm luôn ở trên, ngành hàng bằng ảnh, thông số ngay trên thẻ |
| IKEA | mua theo phòng với điểm chạm trên ảnh |
| Baymard (nghiên cứu trải nghiệm mua sắm) | gợi ý tìm kiếm, bộ lọc, giữ quy cách đã chọn |

Home Depot và Leroy Merlin chặn truy cập tự động (lỗi 403) nên không phân tích trực tiếp được.
