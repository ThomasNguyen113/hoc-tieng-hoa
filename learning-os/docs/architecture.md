# Kiến trúc

## Vì sao chọn cách này

| Yêu cầu | Lựa chọn | Lý do |
|---|---|---|
| Android, iOS, web từ một mã nguồn | Expo + React Native + Expo Router | Bản web chạy được ngay; bản điện thoại dùng lại cùng giao diện |
| Người mới học dùng được ngay | Lưu trong máy, không bắt đăng nhập | Không phụ thuộc máy chủ, không tốn phí |
| Đồng bộ nhiều máy, gia sư AI | Supabase (tùy chọn) | Có đăng nhập, Postgres với phân quyền theo dòng, hàm máy chủ giữ khóa AI |
| Ôn tập ngắt quãng | `ts-fsrs` | Thư viện FSRS có sẵn, không tự viết thuật toán |

## Các lớp

```
src/content    Nội dung học, có kiểu dữ liệu, tách khỏi mã xử lý
src/core       Luật học tập thuần túy, không phụ thuộc giao diện: thanh điệu, bài tập, mở khóa, ôn tập, kế hoạch, thống kê, gộp dữ liệu
src/services   Phần chạm vào thiết bị hoặc mạng; tệp .web.ts là bản cho trình duyệt
src/ui         Màu, chữ, thành phần chung, kho trạng thái
src/features   Khối giao diện dùng ở nhiều màn hình
src/app        Các màn hình, đường dẫn theo tên tệp
supabase       Cơ sở dữ liệu và hàm gia sư AI
```

`src/core` không gọi mạng và không đọc đồng hồ trực tiếp, nên kiểm thử được toàn bộ bằng phép thử nhanh.

## Dữ liệu người học

- Một đối tượng `AppState` (phiên bản 2), lưu trong `localStorage` trên web và SQLite trên điện thoại.
- Dữ liệu của ứng dụng cũ (`hoc-ngoai-ngu:progress`) được đọc một lần để chuyển sang và **không bị sửa hay xóa**.
- Khi đọc, bản ghi hỏng bị bỏ từng cái một; một chỗ hỏng không làm mất phần còn lại.
- Khi có Supabase, ứng dụng lưu một bản chụp trong `learner_states` kèm số phiên bản. Hai máy sửa cùng lúc thì gộp lại, không ghi đè.
- Các bảng chi tiết khác trong đặc tả (từ vựng, bài học, phiên học, đánh giá phát âm…) **đã có trong migration nhưng ứng dụng chưa ghi vào**. Chúng dành cho giai đoạn đưa nội dung lên máy chủ.

## Phát âm và thanh điệu

Bốn loại kết quả được giữ riêng, không gộp thành một điểm:

1. **Độ khớp từ**: trình duyệt nghe ra những chữ nào của câu mẫu.
2. **Độ chắc chắn của máy** về chữ nghe được.
3. **Thanh điệu**: phòng luyện thanh đo cao độ (thuật toán YIN) và so với đường giọng mẫu, chỉ cho **từng âm tiết đơn**.
4. **Tự chấm**: luôn được đánh dấu là tự chấm.

Chấm từng âm vị và độ trôi chảy chưa có. Dịch vụ đã xem xét là Azure Pronunciation Assessment: có điểm âm vị cho `zh-CN`, nhưng tài liệu không nêu điểm thanh điệu cho tiếng Hoa. Vì đó là ưu tiên số một, chưa nên trả tiền cho dịch vụ này trước khi thử với giọng thật của người học.

## Gia sư AI

`supabase/functions/tutor` là nơi duy nhất giữ khóa AI. Mỗi lượt: kiểm tra đăng nhập, **giữ chỗ trong hạn mức trước khi gọi AI**, gọi, rồi ghi số token và chi phí thật. Hạn mức gồm số lượt mỗi ngày và số tiền mỗi tháng. Lời của người học không được ghi vào nhật ký.

## Bảo mật

- Không có khóa bí mật trong ứng dụng; `.env` không đưa vào git.
- Mọi bảng của người học bật Row Level Security, mỗi người chỉ thấy dữ liệu của mình.
- Trang web có Content Security Policy. GitHub Pages không cho đặt header riêng nên chính sách nằm trong thẻ `meta`; vì vậy không chặn được việc trang bị nhúng vào khung của trang khác.
