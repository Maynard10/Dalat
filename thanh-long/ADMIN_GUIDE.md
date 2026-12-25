# Hướng dẫn quản trị

Vào `tenmien/quan-tri`. Dùng được trên điện thoại.

## Mỗi ngày (5 phút)

1. Mở **Khách hàng**, bấm **Trả lời** ở dòng của khách. Số đỏ là khách đang chờ trả lời, họ luôn nằm trên cùng. Trên máy tính, bấm **Báo khi có khách mới** để trình duyệt nhắc bạn (trang quản trị phải đang mở).
2. Bấm tên khách, đọc **Khách cần gì**, rồi chọn một trong hai:
   - **Nhắn tin**: hỏi thêm quy cách, gửi ảnh, bấm **Gợi ý hàng** để chèn món kèm link. Có mẫu soạn sẵn, sửa lại trước khi gửi.
   - **Gửi báo giá**: nhập đơn giá, thêm món nếu cần, chọn ngày hết hạn. Báo lại giá thì gửi bản mới, bản trước tự thành **Bản cũ**.
3. Web không tự nhắn vào điện thoại khách. Bấm **Chép tin, mở Zalo khách** rồi dán, hoặc **Nhắn SMS từ điện thoại**. Khách mở link là đọc được, không cần tài khoản. Khi khách đã xem, dòng này đổi thành **Khách đã xem lúc…**
4. Khách nhắn lại, gửi ảnh, bấm **Đồng ý báo giá** hoặc **Chưa ưng** ngay trên trang của họ, và bạn thấy trong cùng khung.
5. Khách đồng ý thì gọi xác nhận, sau đó ở mục **Xử lý** chọn **Đã chốt đơn**, kiểm số tiền thật và **Lưu**. Chỉ lúc này Tổng quan mới tính doanh thu.
6. Đã giải quyết qua điện thoại thì bấm **Đã xử lý, bỏ khỏi hàng chờ**. **Ghi chú nội bộ** chỉ nhân viên thấy.

## Sản phẩm

- **Lần đầu:** mở Sản phẩm, tick các món cửa hàng có bán, chọn **Xác nhận cửa hàng có bán**. Món chưa xác nhận không hiện trên web thật.
- **Sửa giá nhiều món:** Xuất Excel, sửa cột Giá bán, nhập lại file. Trùng mã hàng thì cập nhật.
- **86 món thị trường (mã TT-…):** giá khảo sát từ website bán lẻ ngày 24/12/2026, chưa phải giá cửa hàng. Mở `data/san-pham-thi-truong.xlsx`, so với giá nhập ở trang "Nguồn giá", sửa cột Giá bán, đổi "Cửa hàng có bán" thành Có rồi nhập lại.
- Không nhập giá thì khách thấy "Giá theo báo giá".
- Sửa giá nhiều món: **Sản phẩm** > **Sửa giá nhanh**, gõ giá rồi Enter để lưu và sang món kế tiếp.
- Giá cũ chỉ nhập khi cửa hàng từng bán đúng giá đó.
- Hết hàng: chọn Tạm hết. Ngừng bán: Ẩn. Hạn chế xoá.

## Chạy khuyến mãi

1. **Chiến dịch > Tạo chiến dịch**. Điền tên, thời gian, ưu đãi, thể lệ.
2. Muốn khách mang mã đến cửa hàng: bật **Cho khách nhận voucher**, đặt số lượng.
3. Chọn nơi hiện: banner lớn, khu ưu đãi, thanh thông báo.
4. Trạng thái **Đăng**. Chương trình tự chạy và tự dừng đúng giờ.
5. Bấm **Tạo bài, poster** để lấy bài đăng, link, mã QR, ảnh bốn cỡ.

## Khách đưa voucher

Dùng camera điện thoại quét mã QR trên máy khách (điện thoại của bạn phải đang đăng nhập quản trị), hoặc mở **Voucher** và gõ mã. Hiện **Dùng được** thì nhập giá trị đơn, bấm **Xác nhận đã dùng**. Mỗi mã chỉ dùng một lần.

## Quảng bá

- Chọn sản phẩm, lấy bài Facebook, tin Zalo, tiêu đề quảng cáo. Đọc lại trước khi đăng.
- Chọn đúng **Đăng ở** để biết khách từ đâu tới.
- **In tem QR dán kệ**: khách quét tem xem thông số, lưu lại món để mua lần sau.

## Đọc Tổng quan

- **Khách tìm nhưng web chưa có**: danh sách gợi ý nhập hàng tốt nhất. Xem mỗi tuần.
- **Bấm gọi** chỉ là lượt bấm. **Yêu cầu đã gửi** mới là khách để lại thông tin.
- Ô ghi "Chưa có dữ liệu" nghĩa là chưa ai làm việc đó, không phải lỗi.

## Banner, bài viết, cài đặt

- **Banner**: ngang 2:1 cho máy tính, vuông cho điện thoại, có giờ bật tắt.
- **Bài viết**: cách đoạn bằng dòng trống, `## ` cho tiêu đề nhỏ, chọn giờ tương lai để hẹn đăng.
- **Cài đặt**: hotline, Zalo, giờ mở cửa, nghỉ Tết, ảnh thật, chính sách.

## Tài khoản

Mỗi người một tài khoản. Nhân viên không xuất được dữ liệu khách, không xoá, không đổi cài đặt. Ai nghỉ việc thì bấm **Khoá**.

### Tài khoản khách

Khách tự tạo trên website, không bắt buộc. Vào **Khách hàng → Tài khoản khách** để tìm, khoá hoặc đặt lại mật khẩu. Website không gửi SMS nên khi khách gọi báo quên, hãy gọi lại đúng số đã đăng ký rồi mới đọc mật khẩu tạm.

Quên mật khẩu chủ cửa hàng: nhờ người kỹ thuật, xem DEPLOYMENT.md.
