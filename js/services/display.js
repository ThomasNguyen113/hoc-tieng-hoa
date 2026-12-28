/** Cách hiển thị: ngôn ngữ giải nghĩa và chữ Hán/pinyin. CSS đọc các thuộc tính data-* này. */
const KEY = 'hoc-ngoai-ngu:display';
const CHOICES = { meaning: ['both', 'vi', 'en'], script: ['both', 'pinyin', 'hanzi'] };

function readSaved(storage) {
  try {
    return JSON.parse(storage.getItem(KEY)) ?? {};
  } catch {
    return {}; // Hỏng hoặc bị khóa: dùng mặc định, không mất gì của người học.
  }
}

export function setupDisplay(storage, form, onError) {
  const saved = readSaved(storage);
  const html = document.documentElement;
  const apply = () => Object.keys(CHOICES).forEach((name) => { html.dataset[name] = form.elements[name].value; });
  Object.entries(CHOICES).forEach(([name, values]) => {
    form.elements[name].value = values.includes(saved[name]) ? saved[name] : values[0];
  });
  apply();
  form.addEventListener('change', () => {
    apply();
    try {
      storage.setItem(KEY, JSON.stringify({ ...html.dataset }));
    } catch {
      onError('Chưa lưu được cách hiển thị.', 'Could not save the display setting.');
    }
  });
}
