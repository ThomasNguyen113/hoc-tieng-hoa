# Chinese Learning OS

Ứng dụng cá nhân học tiếng Hoa và tiếng Anh cho người Việt, dùng cho công việc sản xuất và xuất khẩu.
Bản web: https://thomasnguyen113.github.io/hoc-tieng-hoa/

- **Tiếng Hoa** từ con số 0: 14 phần nhập môn, cửa kiểm tra phát âm, rồi HSK 1.
- **Tiếng Anh**: kiểm tra xếp trình độ, 12 mô-đun, mỗi mô-đun có mức B1 và B2.
- **Công việc**: 7 khóa từ vựng song song ba thứ tiếng và 10 tình huống đóng vai.
- Ôn tập ngắt quãng (FSRS), kế hoạch mỗi ngày, thống kê riêng cho từng ngôn ngữ.
- Học được khi không có mạng. Tiến độ nằm trong máy của người học.

## Chạy trên máy

Cần Node.js 22 trở lên.

```bash
npm install
npm run web          # bản đang phát triển
npm run build:web    # xuất bản web vào thư mục dist
npm run serve        # mở bản vừa xuất tại http://localhost:4871/hoc-tieng-hoa/
```

## Kiểm tra

```bash
npm run typecheck
npm test
npm run coverage
npm run serve        # để chạy ở một cửa sổ
npm run e2e          # rồi chạy ở cửa sổ khác, cần Microsoft Edge
```

## Tài liệu

- [Kiến trúc](docs/architecture.md)
- [Đưa lên web, máy chủ và điện thoại](docs/deployment.md)
- [Kiểm thử](docs/testing.md)
- [Tình trạng từng giai đoạn](docs/phase-report.md)

## Nguồn

Bài học do ứng dụng tự biên soạn, không trích từ giáo trình và không được tổ chức HSK hay CEFR chứng nhận. Dữ liệu nét chữ lấy từ
[hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) (Arphic Public License). Phiên bản nội dung và nguồn khung chương trình ghi trong
[src/content/meta.ts](src/content/meta.ts).
