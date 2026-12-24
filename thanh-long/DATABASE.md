# Cơ sở dữ liệu

PostgreSQL 15 trở lên. Cấu trúc ở `supabase/migrations/0001_init.sql`. Thêm thay đổi bằng file mới `0002_….sql`, không sửa file đã chạy.

| Bảng | Nội dung |
|---|---|
| `settings` | thông tin cửa hàng, dạng khoá và JSON |
| `users`, `sessions` | tài khoản quản trị (`owner`, `staff`), phiên đăng nhập đã băm |
| `categories`, `products` | ngành hàng, sản phẩm. Quy cách, thông số, ảnh, hỏi đáp lưu JSON |
| `banners` | thanh thông báo, banner lớn, banner phụ, có giờ bật tắt |
| `campaigns`, `campaign_products` | chiến dịch và sản phẩm áp dụng |
| `vouchers` | mỗi mã một dòng, mỗi thiết bị một mã cho mỗi chiến dịch |
| `customers`, `customer_sessions` | tài khoản khách, không bắt buộc. Mật khẩu và phiên đã băm, `lists` giữ danh sách báo giá, đã lưu, quan tâm |
| `leads`, `lead_items`, `lead_notes`, `attachments` | yêu cầu của khách. `leads.token` là khoá của link riêng `/yeu-cau/<token>`; `waiting` = khách đang chờ trả lời |
| `lead_messages` | tin nhắn hai chiều, báo giá (bản chụp món và giá trong `data`), khách đồng ý hoặc chưa ưng |
| `articles` | bài tư vấn |
| `events` | sự kiện đo lường, không có thông tin cá nhân |
| `rate_limits` | chống spam, lưu IP đã băm |

## Quy tắc quan trọng

- `products.price` trống nghĩa là "Giá theo báo giá". `is_demo = true` là hàng mẫu, không hiện khi có `DATABASE_URL`.
- Trạng thái chiến dịch **tính theo giờ hiện tại** khi đọc (nháp, chờ chạy, đang chạy, tạm dừng, kết thúc), không cần tác vụ hẹn giờ hay deploy lại.
- Phát voucher khoá dòng chiến dịch nên không vượt số lượng. Dùng voucher là một câu `UPDATE … where status='claimed'` nên hai người bấm cùng lúc chỉ một người thành công.
- `leads.won_at` ghi lần đầu chuyển sang Đã chốt đơn. Doanh thu trên Tổng quan lấy từ `order_value` của các dòng này.
- `leads.customer_id` chỉ có khi khách gửi lúc đang đăng nhập, hoặc tự thêm bằng mã yêu cầu và số điện thoại. Không tự nối theo số điện thoại vì số chưa được xác minh. Xoá tài khoản thì cột này về trống, yêu cầu vẫn còn.
- RLS bật ở mọi bảng, không có policy nào: khoá công khai của Supabase không đọc được gì. Chỉ máy chủ website đọc ghi.

## Sao lưu

Gói Supabase miễn phí không kèm sao lưu tự động. Hằng tuần chạy `pg_dump "$DATABASE_URL" > sao-luu.sql`, hoặc xuất Excel ở trang quản trị.
