import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp, resolvePath } from '../server.mjs';

test('refuses paths outside the app folder', () => {
  ['/..%2fserver.mjs', '/..%2fpackage.json', '/js/..%2f..%2fserver.mjs',
    '/..%5cpackage.json', '/%zz', '/C:%2fWindows%2fx.js', '/%2f%2fhost%2fx.js', '/x.exe']
    .forEach((url) => assert.equal(resolvePath(url), null, url));
});

test('serves the app and content with security headers', async (t) => {
  const server = createApp();
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-security-policy'), /default-src 'self'/);
  await home.text();
  assert.equal((await (await fetch(`${base}/content/zh/course.json`)).json()).id, 'zh');
  const none = await fetch(`${base}/none.js`);
  assert.equal(none.status, 404);
  await none.text();
});
