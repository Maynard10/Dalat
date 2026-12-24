# Đưa lên mạng

Các bước dưới đây do chủ cửa hàng quyết định.

## Netlify miễn phí (đang chọn)

1. Đổi mật khẩu database nếu từng lộ, chạy `npm run supabase` để lưu mật khẩu mới.
2. Netlify → Add new project → Import from GitHub → chọn repo. Branch to deploy: `thanh-long-web`. Base directory: `thanh-long`. Lệnh build và thư mục xuất đã có trong `netlify.toml` ở gốc repo.
3. Chạy `npm run netlify:env`, dán vào ô nhập biến từ tệp .env. Không thêm `SHOW_DEMO_DATA`.
4. Deploy. Địa chỉ web được lấy tự động; có tên miền riêng thì đặt làm Primary domain rồi deploy lại.

Cập nhật web: `git push origin main:thanh-long-web`. Nhánh `main` không tự deploy, vì mỗi lần deploy thành công tốn 15 credit.

Giới hạn gói miễn phí (đọc tài liệu Netlify ngày 24/12/2026): 300 credit/tháng; deploy 15 credit/lần, băng thông 20 credit/GB, 10.000 lượt gọi 2 credit, tính toán 10 credit/GB-giờ. Hết credit thì web tạm dừng đến kỳ sau. Máy chủ đặt ở Ohio (Mỹ), chọn Singapore phải lên gói Pro. Mỗi lần gửi tệp tối đa khoảng 4,5 MB nên ảnh được thu nhỏ trên điện thoại khách trước khi gửi.

## Vercel và Supabase

1. **Supabase**: tạo dự án, vùng Singapore. Hai kho ảnh `media` và `leads` được tạo tự động ở bước 3.
2. Chạy `npm run env:init` để tạo `.env.local`, điền `SUPABASE_URL`, rồi chạy `npm run supabase`: lệnh hỏi mật khẩu database, chép dữ liệu trên máy lên và tạo kho ảnh (làm luôn bước 3). Lệnh dành cho vùng Singapore; vùng khác thì dán tay theo ghi chú trong tệp.
3. Tạo bảng và kho ảnh:

   ```bash
   npm run db:migrate
   ```

   Đã có dữ liệu thật trên máy thì chạy `npm run db:push` **trước** `db:migrate` để chép nguyên lên. Lệnh tự tạo bảng nếu chưa có và dừng lại nếu nơi nhận đã có sản phẩm. Sau đó chạy `db:migrate` để tạo kho ảnh.

4. **Vercel**: nhập repo, đặt Root Directory là `thanh-long`, điền cùng các biến môi trường, chọn vùng `sin1`, triển khai.
5. Mở `/quan-tri` ngay, nhập `ADMIN_SETUP_TOKEN` để tạo tài khoản chủ cửa hàng. Trang này tự khoá sau đó.
6. Vào Sản phẩm, xác nhận các món có bán. Trước bước này web thật chưa hiện sản phẩm nào.
7. Trỏ tên miền, kiểm tra `/robots.txt` và `/sitemap.xml` có đúng tên miền.

Đổi `NEXT_PUBLIC_SITE_URL` thì phải build lại.

## Máy chủ riêng (VPS)

Cần Node.js 22, PostgreSQL 15. `npm ci && npm run build && npm start`, đặt Nginx phía trước để có HTTPS. Không điền biến Supabase thì ảnh lưu trong `.data/`, nhớ sao lưu thư mục này. Nginx phải ghi đè `X-Forwarded-For` để chống spam hoạt động đúng.

## Quên mật khẩu

```bash
npm run admin:reset -- email@cuahang.vn
```

## Chi phí vận hành

Giá tra ngày 23/12/2026, chưa gồm thuế. Kiểm tra lại trang giá trước khi đăng ký.

| Khoản | Khởi đầu | Ổn định |
|---|---|---|
| Vercel | Pro 20 USD/tháng | 20 USD/tháng |
| Supabase | Miễn phí, 500 MB; tự tạm dừng nếu một tuần không ai dùng | Pro 25 USD/tháng, 8 GB, không tạm dừng |
| Tên miền .vn | khoảng 650.000đ năm đầu | khoảng 470.000đ/năm |
| **Cộng mỗi tháng** | **khoảng 20 USD + tên miền** | **khoảng 45 USD + tên miền** |

- Gói Hobby của Vercel miễn phí nhưng chỉ cho mục đích cá nhân, không dùng cho cửa hàng.
- Muốn rẻ hơn: một VPS chạy cả website và PostgreSQL. Đổi lại phải tự lo cập nhật, sao lưu.
- Không có phí theo đơn hàng, theo voucher hay phí AI.

Nguồn: [Vercel Pricing](https://vercel.com/pricing), [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Supabase Pricing](https://supabase.com/pricing), [bảng giá tên miền Sapo](https://www.sapo.vn/bang-gia-dang-ky-ten-mien.html) (trang không ghi ngày cập nhật).

## Trước khi mở cho khách

- [ ] Xong mục "Cần trước khi mở website" trong CAN_BO_SUNG.md
- [ ] Gửi thử một yêu cầu, một ảnh, một voucher trên điện thoại thật
- [ ] `SHOW_DEMO_DATA` để trống hoặc `false`
- [ ] Chạy PageSpeed Insights trên tên miền thật
