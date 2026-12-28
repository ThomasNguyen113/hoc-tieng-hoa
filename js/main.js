import { STEPS } from './core/progress.js';
import { SPEECH_FAILED, stopAudio } from './services/speech.js';
import { setupDisplay } from './services/display.js';
import { createStore } from './services/store.js';
import { el, show, t } from './views/dom.js';
import { coursePage, lessonPage, reviewPage, stepPage } from './views/pages.js';

const main = document.querySelector('main');
const HOME_COURSE = 'zh';
const toast = document.querySelector('#toast');

let toastTimer;

function notify(vi, en) {
  toast.replaceChildren(t(vi, en));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.replaceChildren(), 8000);
}

const store = createStore(window.localStorage, notify);
setupDisplay(window.localStorage, document.querySelector('#display'), notify);

function pickPage([, lessonId, step]) {
  if (!lessonId) return coursePage;
  if (lessonId === 'review') return reviewPage;
  return STEPS.includes(step) ? stepPage : lessonPage;
}

async function render() {
  stopAudio();
  const parts = window.location.hash.replace(/^#\/?/, '').split('/');
  const [courseId, lessonId, step] = [parts[0] || HOME_COURSE, ...parts.slice(1)];
  // Mỗi trang vẽ vào khung riêng, nên trang cũ tải chậm không ghi đè trang mới.
  const root = el('div', { class: 'page' });
  main.replaceChildren(root);
  try {
    await pickPage(parts)(root, { store, notify, courseId, lessonId, step });
  } catch (error) {
    show(root,
      el('h1', {}, t('Chưa mở được trang này', 'This page could not open')),
      el('p', {}, t(error.message, error.en ?? error.message)),
      el('a', { href: '#/', class: 'btn btn-main' }, t('Về lộ trình', 'Back to the path')));
  }
}

window.addEventListener('hashchange', render);
window.addEventListener(SPEECH_FAILED, () => notify(
  'Chưa đọc được câu này. Hãy kiểm tra mạng rồi bấm Nghe lại. Nếu vẫn không có tiếng, hãy mở bằng Microsoft Edge.',
  'Could not play the voice. Check your connection and tap Listen again. If it stays silent, use Microsoft Edge.',
));
window.addEventListener('storage', (event) => { if (event.key === store.key) store.reload(); });
render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => notify('Chưa bật được chế độ học không cần mạng.', 'Offline study could not be turned on.'));
}
