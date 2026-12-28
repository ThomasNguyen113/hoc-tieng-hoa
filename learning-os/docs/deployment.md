# Đưa vào sử dụng

## Web (GitHub Pages)

1. `npm run build:web` tạo thư mục `dist` gồm trang, danh sách tệp ngoại tuyến, `404.html` và `.nojekyll`.
2. Đưa toàn bộ `dist` lên nhánh `gh-pages`.
3. Đường dẫn gốc là `/hoc-tieng-hoa` (đặt trong `app.json`, mục `experiments.baseUrl`). Đổi tên kho thì đổi ở đó.

Giữ nguyên địa chỉ web khi cập nhật: tiến độ của người học gắn với địa chỉ này.

## Supabase (tùy chọn: đồng bộ và gia sư AI)

Cần chủ ứng dụng tự tạo tài khoản và khóa. Chưa có bước nào dưới đây được chạy trên máy chủ thật.

1. Tạo một dự án Supabase riêng cho ứng dụng.
2. Chạy lần lượt ba tệp trong `supabase/migrations` (`supabase db push`).
3. Tạo tài khoản của người học, rồi **tắt đăng ký mới** trong phần Authentication để người lạ không dùng được gia sư AI.
4. Đặt các biến trong `supabase/functions/.env.example` ở mục Edge Functions > Secrets, sau đó `supabase functions deploy tutor`.
5. Chép `.env.example` thành `.env`, điền địa chỉ dự án và khóa công khai (publishable), rồi xuất lại bản web.
6. Lấy mã người dùng ở Authentication > Users, điền vào `ALLOWED_USER_IDS`. Gia sư AI từ chối mọi tài khoản không có trong danh sách này.

Bước xuất web tự ghi đúng địa chỉ máy chủ vào Content Security Policy.

Đặt thêm giới hạn chi tiêu trong tài khoản của nhà cung cấp AI, để có hai lớp chặn.

## Điện thoại

- **Ngay bây giờ**: mở bản web trên điện thoại rồi chọn "Thêm vào màn hình chính".
- **Bản cài đặt**: `npx eas build --platform android` hoặc `ios`. Cần tài khoản Expo; đưa lên cửa hàng cần thêm tài khoản Google Play hoặc Apple Developer (có phí). Bản cài đặt **chưa được dựng hay thử**.
