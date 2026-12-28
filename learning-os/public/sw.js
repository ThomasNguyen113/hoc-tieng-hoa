/* Filled in by scripts/finish-web.mjs with the files of this build. */
const VERSION = '__VERSION__';
const FILES = [/* __FILES__ */];
const BASE = new URL('./', self.location).href;

/* An open window keeps the version it started with; the new one takes over when all windows are closed.
   Only the first app that lived at this address is replaced at once. */
const replaceFirstApp = () => caches.keys().then((names) => (names.some((name) => name.startsWith('hoc-')) ? self.skipWaiting() : undefined));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES.map((file) => new Request(BASE + file, { cache: 'reload' })))).then(replaceFirstApp));
});

/* Other sites share this address, so only caches of this app are cleaned up. */
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((name) => /^(hoc-|learning-os-)/.test(name) && name !== VERSION).map((name) => caches.delete(name))))
    .then(() => self.clients.claim()));
});

/* Pages: network first, so an update shows up at once; the saved copy is for being offline. Files: saved copy first. */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(BASE)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => (response.ok ? response : caches.match(BASE).then((saved) => saved ?? response)), () => caches.match(BASE)));
    return;
  }
  event.respondWith(caches.match(request).then((saved) => saved ?? fetch(request)));
});
