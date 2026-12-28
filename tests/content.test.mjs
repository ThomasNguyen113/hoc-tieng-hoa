import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validateCourse, validateLesson } from '../app/js/core/validate.js';

const root = new URL('../app/content/', import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

for (const id of readdirSync(root)) {
  const course = readJson(`${id}/course.json`);
  const lessons = course.stages.flatMap((stage) => stage.lessons).filter((entry) => entry.file);

  test(`course ${id} is valid`, () => {
    assert.deepEqual(validateCourse(course), []);
    assert.equal(course.id, id);
  });

  for (const entry of lessons) {
    test(`lesson ${entry.id} is valid`, () => {
      const lesson = readJson(`${id}/lessons/${entry.file}`);
      assert.deepEqual(validateLesson(lesson), []);
      assert.equal(lesson.id, entry.id);
    });
  }

  test(`word ids are unique across course ${id}`, () => {
    const ids = lessons.flatMap((e) => readJson(`${id}/lessons/${e.file}`).vocab.map((w) => w.id));
    assert.equal(new Set(ids).size, ids.length);
  });
}

test('every sentence uses only words taught so far', () => {
  const course = readJson('zh/course.json');
  const files = course.stages.flatMap((stage) => stage.lessons).filter((entry) => entry.file);
  const known = new Set();
  for (const { file } of files) {
    const lesson = readJson(`zh/lessons/${file}`);
    [...lesson.vocab.map((word) => word.text), ...lesson.names].forEach((word) => known.add(word));
    const tokens = [...lesson.sentences, ...lesson.dialogue, ...lesson.reading.lines].flatMap((l) => l.tokens);
    assert.deepEqual([...new Set(tokens.map((token) => token.text).filter((text) => !known.has(text)))], [], file);
  }
});

test('a word keeps the same pinyin everywhere, except for tone changes', () => {
  const plain = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const seen = new Map();
  for (const file of readdirSync(new URL('zh/lessons/', root))) {
    const lesson = readJson(`zh/lessons/${file}`);
    const lines = [...lesson.sentences, ...lesson.dialogue, ...lesson.reading.lines, ...lesson.grammar.flatMap((g) => g.examples)];
    for (const { text, reading } of [...lesson.vocab, ...lines.flatMap((l) => l.tokens)]) {
      const isToneFree = ['不', '个'].includes(text);
      const key = isToneFree ? plain(reading) : reading;
      assert.equal(seen.get(text) ?? key, key, `${file}: ${text}`);
      seen.set(text, key);
    }
  }
});

test('reports broken content', () => {
  assert.ok(validateCourse({}).length > 0);
  assert.ok(validateLesson(undefined).length > 0);
  const errors = validateLesson({
    id: 'x', title: 'x',
    vocab: [{ id: 'a' }, { id: 'a' }],
    sentences: [{ text: '你好', reading: 'r', vi: 'v', en: 'e', tokens: [{ text: '你', reading: 'nǐ' }] }],
    reading: { lines: [{}], questions: [{ question: 'q', options: [{ text: '1' }], answer: 2 }] },
  }).join('\n');
  assert.match(errors, /trùng id/);
  assert.match(errors, /tokens/);
  assert.match(errors, /đáp án/);
  assert.match(errors, /lựa chọn không hợp lệ/);
});
