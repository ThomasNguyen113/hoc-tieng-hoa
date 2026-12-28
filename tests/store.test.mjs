import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../app/js/services/store.js';

const memory = (initial = {}) => {
  const data = new Map(Object.entries(initial));
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};
const studied = { version: 1, courses: {}, days: [5] };

test('saves progress and picks up changes from another tab', () => {
  const storage = memory();
  const [a, b] = [createStore(storage, assert.fail), createStore(storage, assert.fail)];
  a.set(studied);
  b.reload();
  assert.deepEqual(b.get(), studied);
});

test('reports damaged progress, keeps a copy and starts fresh', () => {
  const storage = memory({ 'hoc-ngoai-ngu:progress': '{broken' });
  const messages = [];
  const store = createStore(storage, (message) => messages.push(message));
  assert.deepEqual(store.get().days, []);
  assert.equal(messages.length, 1);
  assert.equal(storage.getItem('hoc-ngoai-ngu:progress:hong'), '{broken');
});

test('reports when saving fails', () => {
  const messages = [];
  const storage = { getItem: () => null, setItem: () => { throw new Error('full'); } };
  createStore(storage, (message) => messages.push(message)).set(studied);
  assert.equal(messages.length, 1);
});
