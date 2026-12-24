# Điện Nước Thành Long

Website bán hàng và marketing cho Cửa Hàng Điện Nước Thành Long, 498A Nguyễn Viết Xuân, Hội Phú, Gia Lai.

## Chạy thử

Cần Node.js 22 trở lên. Không cần tài khoản dịch vụ nào.

```bash
npm install
npm run dev
```

- Website: http://localhost:3000
- Quản trị: http://localhost:3000/quan-tri. Lần đầu sẽ hiện trang tạo tài khoản chủ cửa hàng.

Chế độ thử lưu dữ liệu trong `.data/`. Xoá `.data/pg` để làm lại từ đầu.

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm run dev` / `build` / `start` | phát triển / đóng gói / chạy bản đóng gói |
| `npm run db:migrate` | tạo bảng và dữ liệu đầu cho `DATABASE_URL` |
| `npm run typecheck` | kiểm tra kiểu |
| `npm run test:unit` | tìm kiếm, tách danh sách, tiền điện, giờ mở cửa |
| `npm run test:e2e` | hành trình khách và quản trị trên trình duyệt thật (chạy `npm run test:serve` trước, dùng Microsoft Edge) |
| `npm run test:account` | tài khoản khách, chạy sau `test:e2e` |
| `npm run sheet:market` | tạo lại sheet sản phẩm thị trường kèm nguồn giá |
| `npm run db:import -- file.xlsx` | nhập sheet sản phẩm vào cơ sở dữ liệu đang cấu hình |
| `npm run test:sweep` | quét mọi trang: tràn ngang, lỗi console, ảnh vỡ, WCAG |

## Cấu trúc

```
src/app/(site)       trang cho khách
src/app/quan-tri     trang quản trị, server action, poster, QR, xuất Excel
src/app/api          API công khai: tìm kiếm, yêu cầu, voucher, sự kiện
src/components       giao diện, chia theo khu vực
src/lib              nghiệp vụ và truy cập dữ liệu (không có giao diện)
src/data             dữ liệu đầu, kịch bản trợ lý, checklist, điểm chạm trên ảnh phòng
supabase/migrations  cấu trúc cơ sở dữ liệu
studio               mã dựng ảnh minh họa 3D
e2e, scripts         kiểm thử, tiện ích
```

## Tài liệu

[Thiết kế](DESIGN_SYSTEM.md) · [Dữ liệu](DATABASE.md) · [Marketing](MARKETING_STRATEGY.md) · [SEO 90 ngày](SEO_PLAN_90_DAYS.md) · [Đo lường](ANALYTICS.md) · [Hướng dẫn quản trị](ADMIN_GUIDE.md) · [Đưa lên mạng, chi phí](DEPLOYMENT.md) · [Kết quả kiểm thử](TEST_REPORT.md) · [Việc cần chủ cửa hàng bổ sung](CAN_BO_SUNG.md)

## Lựa chọn kỹ thuật

- Next.js 16, React 19, TypeScript, Tailwind 4, PostgreSQL. Khi thử dùng PGlite, khi chạy thật dùng Supabase, cùng một bộ câu lệnh SQL.
- Không dùng shadcn/ui và Motion như gợi ý ban đầu: hộp thoại dùng `<dialog>` có sẵn, chuyển động dùng CSS. Trang nhẹ hơn, ít thứ phải nâng cấp.
- Đăng nhập tự viết (scrypt, phiên lưu dạng băm) thay cho Supabase Auth để chế độ thử chạy được không cần mạng và không phụ thuộc nhà cung cấp.
- Ảnh sản phẩm là ảnh chụp giấy phép mở (`src/data/photos.json`) hoặc ảnh 3D tự dựng, phối cảnh phòng là ảnh 3D. Tất cả có nhãn minh họa. Không có ảnh AI giả làm ảnh cửa hàng.
