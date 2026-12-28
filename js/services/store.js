import { emptyProgress, parseProgress } from '../core/progress.js';

const KEY = 'hoc-ngoai-ngu:progress';
const BACKUP_KEY = `${KEY}:hong`;

/** Giữ tiến độ trong trình duyệt. onError nhận thông báo khi không lưu/đọc được. */
export function createStore(storage, onError) {
  const load = () => {
    try {
      const saved = storage.getItem(KEY);
      return saved ? parseProgress(saved) : emptyProgress();
    } catch (error) {
      onError(
        'Không đọc được tiến độ đã lưu, nên phần mềm bắt đầu lại từ đầu. Nếu có file sao lưu, hãy mở nó ở cuối trang lộ trình.',
        'Saved progress could not be read, so you are starting fresh. If you have a backup file, open it at the bottom of the path page.',
      );
      try { storage.setItem(BACKUP_KEY, storage.getItem(KEY) ?? ''); } catch { /* bộ nhớ bị khóa: đã báo ở trên */ }
      return emptyProgress();
    }
  };
  let current = load();
  return {
    get: () => current,
    /** Đọc lại khi một tab khác vừa lưu, để không ghi đè lên nhau. */
    reload() { current = load(); },
    key: KEY,
    set(next) {
      current = next;
      try {
        storage.setItem(KEY, JSON.stringify(next));
      } catch {
        onError(
          'Chưa lưu được tiến độ. Bộ nhớ trình duyệt có thể đã đầy hoặc bị tắt.',
          'Progress was not saved. Browser storage may be full or turned off.',
        );
      }
    },
  };
}
