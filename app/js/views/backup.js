import { parseProgress } from '../core/progress.js';
import { button, el, t } from './dom.js';

function download(store) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(store.get())], { type: 'application/json' }));
  el('a', { href: url, download: 'tien-do-hoc.json' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function restore(file, store, notify) {
  try {
    const next = parseProgress(await file.text());
    if (!window.confirm('Thay toàn bộ tiến độ hiện tại bằng file này?\nReplace all current progress with this file?')) return;
    store.set(next);
    notify('Đã khôi phục tiến độ.', 'Progress restored.');
  } catch {
    notify('File này không phải file tiến độ của phần mềm.', 'This is not a progress file from this app.');
  }
}

export function backupTools(store, notify) {
  const input = el('input', {
    type: 'file', accept: 'application/json,.json', id: 'restore',
    on: { change: () => { if (input.files[0]) restore(input.files[0], store, notify); } },
  });
  return el('details', { class: 'backup' },
    el('summary', {}, t('Sao lưu tiến độ hoặc chuyển sang máy khác', 'Back up or move to another device')),
    el('p', {}, t(
      'Tiến độ lưu riêng trên từng máy. Muốn học tiếp ở máy khác, tải file ở máy này rồi mở ở máy kia.',
      'Progress is kept on each device. To continue elsewhere, download the file here and open it there.',
    )),
    button(t('Tải file tiến độ', 'Download progress file'), () => download(store)),
    el('label', { for: 'restore' }, t('Mở file tiến độ', 'Open a progress file')), input);
}
