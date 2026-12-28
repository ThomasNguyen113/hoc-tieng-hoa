import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

test('offline list covers every app file', () => {
  const app = fileURLToPath(new URL('../app/', import.meta.url));
  const source = readFileSync(join(app, 'sw.js'), 'utf8');
  const listed = [...source.match(/FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const onDisk = readdirSync(app, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(app, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .filter((name) => name !== 'sw.js');
  assert.deepEqual(listed.filter((name) => name !== './').sort(), onDisk.sort());
});
