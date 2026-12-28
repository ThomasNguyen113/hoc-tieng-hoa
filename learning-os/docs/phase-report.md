# Tình trạng từng giai đoạn

Cập nhật 2026-12-28, phiên bản 2.0.0.

**Nhãn:** Đã thử · Làm một phần · Cần tài khoản ngoài · Chưa làm.
"Đã thử" nghĩa là có phép thử tự động chạy đạt trong máy, chưa phải đã dùng lâu dài.

## 1. Nền tảng

| Phần | Tình trạng |
|---|---|
| Ứng dụng web cài được, học ngoại tuyến | Đã thử |
| Chuyển tiến độ từ ứng dụng cũ | Đã thử |
| Cài đặt (60 phút, tỉ lệ 70/30, ngôn ngữ giải thích, sáu kiểu hiển thị) | Đã thử |
| Cơ sở dữ liệu với phân quyền theo dòng | Đã thử trong Postgres cục bộ và trên dự án Supabase thật |
| Đăng nhập và đồng bộ nhiều máy | Làm một phần: đã nối với dự án thật; luồng đăng nhập và đồng bộ đã thử với máy chủ giả lập, chưa thử bằng tài khoản thật |
| Bản cài đặt Android và iOS | Chưa làm (mã dùng chung, chưa dựng, chưa thử) |

## 2. Tiếng Hoa

| Phần | Tình trạng |
|---|---|
| Nhập môn 14 phần và cửa kiểm tra phát âm | Đã thử |
| HSK 1 | Làm một phần: 12 bài, khoảng 130 trong 300 từ của khung mới |
| HSK 2 đến HSK 6 | Chưa làm |
| Tập viết theo thứ tự nét | Đã thử |

## 3. Phát âm và nói

| Phần | Tình trạng |
|---|---|
| Đo thanh điệu từng âm tiết | Đã thử với giọng tổng hợp; chưa thử với giọng người thật |
| Nghe lại, nói theo, so khớp từ | Đã thử với thiết bị giả; cần Chrome hoặc Edge |
| Chấm từng âm, độ trôi chảy, thanh điệu cả câu | Chưa làm. Lý do trong [kiến trúc](architecture.md#phát-âm-và-thanh-điệu) |

## 4. Tiếng Anh

| Phần | Tình trạng |
|---|---|
| Xếp trình độ: ngữ pháp, từ vựng, nghe, đọc, công việc | Đã thử |
| Xếp trình độ: nói, phát âm, viết | Làm một phần: lưu lại bài, chưa tự chấm được trình độ |
| 12 mô-đun ở mức B1 và B2 | Đã thử một bài từ đầu đến cuối bước học; các bài khác dùng cùng khuôn |
| Bài A1, A2, C1 | Chưa làm |

## 5. Gia sư AI

| Phần | Tình trạng |
|---|---|
| Trò chuyện chữ và giọng, ba chế độ, sửa lỗi, hạn mức chi phí | Cần tài khoản ngoài; phần máy chủ đã thử với AI giả lập |
| Lịch sử hội thoại, xóa, tắt lưu | Đã thử |

## 6. Công việc

| Phần | Tình trạng |
|---|---|
| 7 khóa, 84 từ, mỗi từ có ba thứ tiếng và câu ví dụ | Đã thử |
| 10 tình huống đóng vai có nhận xét và làm lại | Đã thử. Đối thoại theo kịch bản, chấm theo ý và từ khóa, không phải AI |

## 7. Ôn tập, kế hoạch, thống kê

| Phần | Tình trạng |
|---|---|
| Ôn tập ngắt quãng FSRS, bốn kiểu nhớ | Đã thử |
| Kế hoạch ngày, dời buổi lỡ, mục tiêu tuần và tháng | Đã thử |
| Thống kê tách riêng tiếng Hoa và tiếng Anh | Đã thử |
| Nhắc học | Làm một phần: trên web chỉ nhắc khi trang đang mở, kèm tệp lịch để điện thoại tự nhắc |

## 8. Chất lượng

160 phép thử đơn vị và cơ sở dữ liệu, 12 luồng người học trong trình duyệt. Mã đã qua một lượt soát lỗi và một lượt soát bảo mật; những điểm đã xác nhận được sửa, trừ rủi ro các trang GitHub Pages cùng tài khoản dùng chung bộ nhớ trình duyệt.

## Việc tiếp theo

1. Người học dùng thử phòng luyện thanh bằng giọng thật; chỉnh ngưỡng theo kết quả.
2. Viết nốt HSK 1 (khoảng 170 từ), nhờ giáo viên bản ngữ đọc lại.
3. Thử đồng bộ bằng tài khoản thật; bật gia sư AI khi có khóa dịch vụ.
4. HSK 2, rồi bản cài đặt Android.
