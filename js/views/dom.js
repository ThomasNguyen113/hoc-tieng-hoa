import { SPEED, speak } from '../services/speech.js';

/** Tạo phần tử. Chuỗi con luôn thành văn bản thuần, không bao giờ thành HTML. */
export function el(tag, props = {}, ...children) {
  const { class: className, on = {}, ...attributes } = props;
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attributes)
    .filter(([, value]) => value !== undefined && value !== null && value !== false)
    .forEach(([name, value]) => node.setAttribute(name, value === true ? '' : value));
  Object.entries(on).forEach(([event, handler]) => node.addEventListener(event, handler));
  node.append(...children.flat().filter((child) => child !== null && child !== undefined));
  return node;
}

/** Chữ giao diện: hiện tiếng Anh khi người học chọn nghĩa là English, còn lại hiện tiếng Việt. */
export function t(vi, en) {
  return el('span', {}, el('span', { class: 'ui-vi' }, vi), el('span', { class: 'ui-en', lang: 'en' }, en));
}

/** Chữ Hán và pinyin; phần nào hiện do cài đặt hiển thị quyết định. */
export function foreign({ text, reading }) {
  return [el('span', { class: 'hz', lang: 'zh-CN' }, text), el('span', { class: 'py', lang: 'zh-Latn' }, reading)];
}

export function meaning(vi, en) {
  return [el('span', { class: 'vi' }, vi), el('span', { class: 'en', lang: 'en' }, en)];
}

export function button(label, onClick, className = 'btn') {
  return el('button', { type: 'button', class: className, on: { click: onClick } }, label);
}

export function listenButtons(text, lang) {
  return el('span', { class: 'listen' },
    button(t('Nghe', 'Listen'), () => speak(text, lang), 'btn btn-quiet'),
    button(t('Nghe chậm', 'Slowly'), () => speak(text, lang, SPEED.slow), 'btn btn-quiet'));
}

/** Một câu tiếng Hoa kèm pinyin và nghĩa. */
export function phrase(item) {
  return el('div', { class: 'phrase' },
    el('p', { class: 'phrase-text' }, foreign(item)),
    el('p', { class: 'phrase-vi' }, meaning(item.vi, item.en)));
}

/** Thay nội dung và đưa con trỏ bàn phím/trình đọc màn hình tới phần mới. */
export function show(root, ...children) {
  root.replaceChildren(...children.filter(Boolean));
  const target = root.querySelector('[data-focus]') ?? root.querySelector('h1, h2');
  if (!target) return;
  if (!target.matches('button, input, a')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
