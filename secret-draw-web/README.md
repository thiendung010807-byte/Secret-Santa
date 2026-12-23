# Secret Draw – web bốc thăm tên 1-1

## Tính năng
- Quản trị viên nhập danh sách tên (mỗi dòng một người) và tạo link tham gia.
- Hệ thống tạo trước phép ghép 1-1 ngẫu nhiên, không tự ghép và không trùng người nhận.
- Thành viên chọn tên và bốc; kết quả được lưu, mở lại vẫn xem được kết quả cũ.
- Quản trị viên xem toàn bộ kết quả và xuất CSV mở được bằng Excel.
- Bảng kết quả không được đọc trực tiếp từ trình duyệt; chỉ API máy chủ dùng service role truy cập.

## Triển khai
1. Tạo một project Supabase.
2. Mở SQL Editor, chạy toàn bộ `supabase/schema.sql`.
3. Tạo project Vercel mới, import thư mục này từ GitHub.
4. Thêm Environment Variables theo `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (chỉ dùng server, tuyệt đối không đặt tiền tố NEXT_PUBLIC)
   - `ADMIN_PASSWORD` (mật khẩu dài, khó đoán)
5. Deploy. Mở trang chủ, nhập mật khẩu quản trị, tiêu đề và danh sách thành viên.
6. Sao chép link dạng `/s/ma-dot-boc-tham` gửi cho mọi người.

## Lưu ý bảo mật quan trọng
Do yêu cầu chỉ chọn tên, không có PIN/tài khoản, hệ thống không thể xác minh người đang thao tác có đúng là chủ nhân tên đó hay không. Người biết tên thành viên có thể chọn tên thay họ. Cần dùng PIN riêng hoặc đăng nhập nếu cần xác minh danh tính thật sự.

## Ghi chú
- Danh sách thành viên phải có ít nhất 2 tên và không được trùng.
- Mỗi thành viên nhận đúng một người; mỗi người được nhận đúng một lần.
- Không sửa danh sách sau khi tạo đợt. Muốn tổ chức lại, tạo đợt mới.
- Xuất kết quả hiện ở dạng CSV UTF-8, Excel mở được trực tiếp.


## Cập nhật: QR và thời điểm bắt đầu

Sau khi cập nhật mã nguồn, chạy `supabase/migration_live_start.sql` trong Supabase SQL Editor. Đợt bốc thăm mới sẽ ở trạng thái `waiting`; thành viên có thể mở link/QR và chọn tên nhưng chưa thể bốc. Admin nhấn **Bắt đầu bốc thăm** để chuyển sang `open`. Trang thành viên tự làm mới tiến độ và trạng thái mỗi 2 giây.

Mã QR được tạo từ link tham gia bằng dịch vụ QR Server bên ngoài; cần có kết nối Internet để tải ảnh QR.
