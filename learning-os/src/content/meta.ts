/** Curriculum version and what the content is based on. Raise the version whenever lessons change. */
export const CONTENT = {
  version: '2.0.0',
  date: '2026-12-28',
  framework: {
    zh: 'HSK 3.0 (chín cấp). HSK 1 theo khung mới khoảng 300 từ; ứng dụng hiện dạy phần mở đầu của cấp này.',
    en: 'CEFR A1–C1, dùng làm thang ước lượng.',
  },
  notes: {
    vi: 'Bài học do ứng dụng tự biên soạn, không trích từ giáo trình nào và không phải tài liệu được HSK hay CEFR chứng nhận. Pinyin được máy kiểm tra tính hợp lệ và tính nhất quán; nên nhờ thêm một giáo viên bản ngữ đọc lại.',
    en: 'Lessons are written for this app. They are not copied from a textbook and are not certified by HSK or CEFR bodies. Pinyin is machine-checked for validity and consistency; a native teacher should still review it.',
  },
  sources: [
    { name: 'HSK 3.0, tổng quan (CLI)', url: 'https://studycli.org/hsk/the-new-hsk' },
    { name: 'HSK 3.0, cập nhật 2026 (That’s Mandarin)', url: 'https://www.thatsmandarin.com/hsk/hsk-3-0-2026-update-what-chinese-learners-need-to-know/' },
    { name: 'Make Me a Hanzi / Hanzi Writer data (thứ tự nét, Arphic Public License)', url: 'https://github.com/chanind/hanzi-writer-data' },
  ],
  /** Levels planned but not written yet, shown honestly as such. */
  planned: ['HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6'],
};
