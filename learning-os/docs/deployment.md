# Đưa vào sử dụng

## Web (GitHub Pages)

1. `npm run build:web` tạo thư mục `dist` gồm trang, danh sách tệp ngoại tuyến, `404.html` và `.nojekyll`.
2. Đưa toàn bộ `dist` lên nhánh `gh-pages`.
3. Đường dẫn gốc là `/hoc-tieng-hoa` (đặt trong `app.json`, mục `experiments.baseUrl`). Đổi tên kho thì đổi ở đó.

Giữ nguyên địa chỉ web khi cập nhật: tiến độ của người học gắn với địa chỉ này.

## Supabase

Dự án `chinese-learning-os` (Singapore, gói miễn phí) đã được tạo ngày 2026-12-28 và đã chạy ba tệp trong `supabase/migrations`.

### Đồng bộ

1. **Tắt đăng ký mới** ở Authentication > Sign In / Providers.
2. Tạo tài khoản người học ở Authentication > Users > Add user, chọn tự xác nhận email. Ứng dụng đăng nhập bằng email và mật khẩu, không gửi email nào, vì dịch vụ email có sẵn của Supabase chỉ dành để thử.
3. Chép `.env.example` thành `.env`, điền địa chỉ dự án và khóa công khai (publishable), rồi xuất lại bản web.

Gói miễn phí tạm dừng dự án khi lâu không dùng. Khi đó ứng dụng vẫn học được bình thường, chỉ không đồng bộ được cho đến khi mở lại dự án trong trang quản lý.

### Gia sư AI (chưa bật)

1. Đặt các biến trong `supabase/functions/.env.example` ở Edge Functions > Secrets. `ALLOWED_USER_IDS` lấy ở Authentication > Users; gia sư từ chối mọi tài khoản không có trong danh sách.
2. `supabase functions deploy tutor`.
3. Đặt `EXPO_PUBLIC_TUTOR=on` trong `.env` rồi xuất lại bản web.

Bước xuất web tự ghi đúng địa chỉ máy chủ vào Content Security Policy.

Đặt thêm giới hạn chi tiêu trong tài khoản của nhà cung cấp AI, để có hai lớp chặn.

## Điện thoại

- **Ngay bây giờ**: mở bản web trên điện thoại rồi chọn "Thêm vào màn hình chính".
- **Bản cài đặt**: `npx eas build --platform android` hoặc `ios`. Cần tài khoản Expo; đưa lên cửa hàng cần thêm tài khoản Google Play hoặc Apple Developer (có phí). Bản cài đặt **chưa được dựng hay thử**.
