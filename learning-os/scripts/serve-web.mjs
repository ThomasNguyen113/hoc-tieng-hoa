import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

/** Serves the exported site locally the way GitHub Pages does: same path prefix, 404.html for deep links. */
const PORT = Number(process.env.PORT ?? 4871);
const ROOT = resolve('dist');
const BASE = '/hoc-tieng-hoa/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8' };

createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? '/', `http://localhost:${PORT}`);
  if (!pathname.startsWith(BASE)) { response.writeHead(302, { location: BASE }).end(); return; }
  try {
    const file = resolve(ROOT, decodeURIComponent(pathname.slice(BASE.length)) || 'index.html');
    if (!file.startsWith(ROOT + sep)) throw new Error('outside the site');
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404, { 'content-type': TYPES['.html'] }).end(await readFile('dist/404.html'));
  }
}).listen(PORT, '127.0.0.1', () => process.stdout.write(`http://localhost:${PORT}${BASE}\n`));
