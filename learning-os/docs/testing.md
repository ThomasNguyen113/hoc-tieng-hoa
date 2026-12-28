# Kiểm thử

| Lớp | Lệnh | Nội dung |
|---|---|---|
| Quy tắc mã | `npm run lint` | Không có lỗi; 8 cảnh báo về `useMemo` đã xem, đều là chỗ cố ý rút đề mới hoặc phụ thuộc đã liệt kê gián tiếp |
| Kiểu dữ liệu | `npm run typecheck` | TypeScript ở chế độ nghiêm ngặt |
| Đơn vị | `npm test` | Thanh điệu với giọng tổng hợp, pinyin, bài tập, mở khóa, ôn tập, kế hoạch, gộp dữ liệu |
| Nội dung | `npm test` | Pinyin hợp lệ, cùng một chữ đọc nhất quán, đáp án tồn tại, không trùng mã |
| Cơ sở dữ liệu | `npm test` | Chạy migration thật trên Postgres trong bộ nhớ (PGlite), thử phân quyền và hạn mức |
| Máy chủ AI | `npm test` | Luồng gia sư với nhà cung cấp giả lập |
| Trình duyệt | `npm run e2e` | 12 luồng của người học trong Microsoft Edge, bốn bề rộng màn hình 320, 768, 1024, 1440 |

## Phép thử trình duyệt dùng thiết bị giả

Giọng đọc, nhận dạng giọng nói và micro được thay bằng bản giả lập. Vì vậy phép thử chứng minh ứng dụng xử lý đúng dữ liệu âm thanh, **không** chứng minh độ chính xác với giọng người thật.

## Cảnh báo của npm audit

Có 7 cảnh báo (2 mức cao) trong `css-what`, `domutils` và `minimatch`, đi kèm `react-native-svg` và công cụ dựng của Expo. Chúng cần dữ liệu CSS hoặc mẫu tên tệp độc hại; ứng dụng không đưa dữ liệu bên ngoài vào các thư viện này. Cách sửa tự động sẽ hạ cấp Expo nên chưa áp dụng.

## Chưa được thử

- Giọng người thật trong phòng luyện thanh, tiếng ồn, các loại micro.
- Safari và Firefox; bản cài đặt Android và iOS.
- Đăng nhập Supabase bằng tài khoản thật và nhà cung cấp AI thật; tệp `supabase/functions/tutor/index.ts` chưa từng chạy trong Deno.
- Trình đọc màn hình với người dùng thật.
- Một giáo viên bản ngữ đọc lại nội dung tiếng Hoa.
