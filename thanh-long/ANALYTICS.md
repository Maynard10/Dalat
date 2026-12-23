# Đo lường

Hai lớp độc lập:

1. **Nội bộ**, luôn chạy, là nguồn của trang Tổng quan. Mã thiết bị ngẫu nhiên, không tên, không số điện thoại. Từ khoá tìm kiếm có số điện thoại hoặc email sẽ bị che trước khi lưu. Người đang đăng nhập quản trị và robot không được tính.
2. **Bên thứ ba** (GTM, GA4, Google Ads, Meta, TikTok, Clarity). Chỉ tải khi có mã trong biến môi trường và khách bấm Đồng ý. Dùng GTM thì đừng điền thêm GA4, tránh đếm hai lần.

## Ba mức không được lẫn

| Mức | Sự kiện | Ý nghĩa |
|---|---|---|
| Quan tâm | `click_call`, `click_zalo`, `click_direction` | khách bấm nút. Chưa biết có nói chuyện không |
| Khách tiềm năng | `submit_quote`, `generate_lead` | máy chủ đã lưu yêu cầu thành công |
| Đơn hàng | `confirmed_order`, `redeem_voucher` | nhân viên xác nhận, chỉ máy chủ ghi được |

## Sự kiện

| Sự kiện | Khi nào |
|---|---|
| `page_view` | mở trang |
| `view_item_list`, `select_item`, `view_item` | thấy danh sách, chọn món, xem món |
| `search`, `search_no_result` | tìm kiếm, tìm không ra |
| `view_promotion`, `select_promotion` | thấy hoặc bấm banner, chiến dịch |
| `claim_voucher` | nhận mã |
| `add_to_quote`, `submit_quote`, `generate_lead` | báo giá |
| `share_product`, `use_calculator` | chia sẻ, dùng công cụ |

## Link theo dõi

Tạo ở Quản trị > Quảng bá. Quy ước:

| Nơi đăng | utm_source | utm_medium |
|---|---|---|
| Hồ sơ Google Maps | google_maps | organic |
| Google Ads | google | cpc |
| Facebook / Facebook Ads | facebook | social / cpc |
| TikTok / Zalo | tiktok / zalo | social |
| QR tại cửa hàng | qr | offline |
| Khách giới thiệu | gioi_thieu | referral |

Khách vào từ Google Search không có UTM vẫn được nhận ra qua trang giới thiệu.

## Việc phải làm khi có tài khoản

1. Search Console: thêm tên miền, dán mã vào `GOOGLE_SITE_VERIFICATION`, gửi `/sitemap.xml`.
2. GA4: đánh dấu `generate_lead` là sự kiện chính. Không đánh dấu `click_call`.
3. Google Ads: tạo chuyển đổi "Gửi yêu cầu", điền ID và nhãn.
4. Các pixel mới được viết sẵn, **chưa thử với tài khoản thật**. Kiểm tra bằng Tag Assistant, Meta Pixel Helper trước khi chạy tiền.

INP (độ trễ thao tác) chỉ có số thật khi có khách dùng, xem trong Search Console mục Core Web Vitals.
