import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { extname, isAbsolute, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('app/', import.meta.url)); // Chỉ thư mục này được phục vụ.
const HOST = '127.0.0.1';
const PORT = 4870; // Cố định: tiến độ học lưu theo địa chỉ này.

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

const HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-cache',
};

/** Đổi URL thành đường dẫn file; trả về null nếu nằm ngoài thư mục công khai. */
export function resolvePath(url) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }
  const relative = normalize(pathname === '/' ? 'index.html' : pathname.slice(1));
  const isInside = !relative.startsWith('..') && !isAbsolute(relative);
  return isInside && MIME[extname(relative)] ? join(ROOT, relative) : null;
}

async function handle(req, res) {
  const file = resolvePath(req.url);
  if (!file) {
    res.writeHead(404, HEADERS).end('Not found');
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { ...HEADERS, 'Content-Type': MIME[extname(file)] }).end(body);
  } catch (error) {
    if (error.code !== 'ENOENT') console.error(error);
    res.writeHead(error.code === 'ENOENT' ? 404 : 500, HEADERS).end('Not found');
  }
}

export function createApp() {
  return createServer(handle);
}

function openBrowser() {
  // Edge có sẵn giọng đọc tự nhiên và nhận dạng giọng nói.
  spawn('cmd', ['/c', 'start', 'msedge', `http://localhost:${PORT}/`], { stdio: 'ignore' })
    .on('error', () => console.error(`Hãy tự mở trình duyệt tại http://localhost:${PORT}/`));
}

function main() {
  const shouldOpen = process.argv.includes('--open');
  const server = createApp();
  server.on('error', (error) => {
    if (error.code !== 'EADDRINUSE') throw error;
    console.log('Phần mềm đang chạy sẵn.');
    if (shouldOpen) openBrowser();
  });
  server.listen(PORT, HOST, () => {
    console.log(`Đang chạy tại http://localhost:${PORT}/`);
    if (shouldOpen) openBrowser();
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
