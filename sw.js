// Lưu sẵn toàn bộ phần mềm để mở được khi không có mạng. Luôn ưu tiên bản mới trên mạng.
const CACHE = 'hoc-v2';
const FILES = [
  './',
  'content/zh/course.json',
  'content/zh/lessons/zh-01.json',
  'content/zh/lessons/zh-02.json',
  'content/zh/lessons/zh-03.json',
  'content/zh/lessons/zh-04.json',
  'content/zh/lessons/zh-05.json',
  'content/zh/lessons/zh-06.json',
  'content/zh/lessons/zh-07.json',
  'content/zh/lessons/zh-08.json',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'index.html',
  'js/core/exercises.js',
  'js/core/progress.js',
  'js/core/srs.js',
  'js/core/text.js',
  'js/core/validate.js',
  'js/main.js',
  'js/services/content.js',
  'js/services/display.js',
  'js/services/speech.js',
  'js/services/store.js',
  'js/views/backup.js',
  'js/views/dom.js',
  'js/views/pages.js',
  'js/views/quiz.js',
  'js/views/speaking.js',
  'js/views/steps.js',
  'manifest.webmanifest',
  'styles/main.css',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith('hoc-') && key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

async function fromNetwork(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const saved = await cache.match(request, { ignoreSearch: true });
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fromNetwork(request));
});
