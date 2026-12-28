import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isTypedCorrect, matchTokens, normalizeText, similarity } from '../app/js/core/text.js';
import { dayNumber, dueIds, newCard, reviewCard } from '../app/js/core/srs.js';
import * as progress from '../app/js/core/progress.js';
import * as ex from '../app/js/core/exercises.js';

const line = (text, reading, vi, tokens = []) => ({ text, reading, vi, en: vi, tokens: tokens.map((t) => ({ text: t, reading: t })) });
const lesson = {
  id: 'L1',
  vocab: ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ ...line(id, id, `nghĩa ${id}`), id })),
  sentences: [line('我叫安娜。', 'Wǒ jiào Ānnà.', 'x', ['我', '叫', '安娜']), line('再见！', 'Zàijiàn!', 'y', ['再见'])],
  reading: { questions: [{ question: 'Ai?', questionEn: 'Who?', options: [{ text: '我', reading: 'wǒ' }, { text: '你', reading: 'nǐ' }], answer: 1 }] },
};

test('normalizes case, punctuation and apostrophes', () => {
  assert.equal(normalizeText("  I'm   Tom! "), 'im tom');
  assert.equal(normalizeText('你好！我叫安娜。'), '你好 我叫安娜');
});

test('scores similarity from 0 to 1, ignoring what cannot be heard', () => {
  assert.equal(similarity('你好！', '你好'), 1);
  assert.equal(similarity('你好', ''), 0);
  assert.equal(similarity('', ''), 0);
  assert.equal(similarity('我是老师', '我是老人'), 0.75);
  assert.equal(similarity('她很忙。', '他很忙'), 1);
  assert.equal(similarity('二十三', '23'), 1);
  assert.equal(similarity('十五', '15'), 1);
  assert.equal(similarity('四十', '40'), 1);
  assert.equal(similarity('零三六二', '0362'), 1);
});

test('marks which words were heard, each only once', () => {
  const heard = (words, said) => matchTokens(words.map((text) => ({ text })), said).map((w) => w.isHeard);
  assert.deepEqual(heard(['我', '叫', '小明'], '我叫安娜'), [true, true, false]);
  assert.deepEqual(heard(['不', '不'], '不'), [true, false]);
});

test('accepts characters or pinyin however it is typed', () => {
  const hello = { text: '你好！', reading: 'Nǐ hǎo!' };
  ['你好', 'ni hao', 'NiHao', 'nǐ hǎo', 'ni3 hao3'].forEach((typed) => assert.equal(isTypedCorrect(typed, hello), true, typed));
  ['', ' ! ', '你', 'ni'].forEach((typed) => assert.equal(isTypedCorrect(typed, hello), false, typed));
  assert.equal(isTypedCorrect('nv', { text: '女', reading: 'nǚ' }), true);
});

test('spaces reviews further apart when remembered and resets when forgotten', () => {
  const card = newCard(100);
  assert.deepEqual(card, { box: 0, due: 101 });
  const later = reviewCard(card, true, 101);
  assert.deepEqual(later, { box: 1, due: 103 });
  assert.deepEqual(reviewCard(later, false, 103), { box: 0, due: 104 });
  assert.deepEqual(reviewCard({ box: 6, due: 0 }, true, 0), { box: 6, due: 64 });
  assert.deepEqual(dueIds({ x: { due: 5 }, y: { due: 3 }, z: { due: 9 } }, 5), ['y', 'x']);
});

test('numbers days by the local calendar', () => {
  assert.equal(dayNumber(new Date(2026, 0, 2, 0, 5)) - dayNumber(new Date(2026, 0, 1, 23, 55)), 1);
});

test('records steps without mutating, keeps best score and existing cards', () => {
  const start = progress.emptyProgress();
  const args = { courseId: 'en', lesson, step: 'vocab', today: 10 };
  const one = progress.recordStep(start, { ...args, score: 80 });
  assert.deepEqual(start, progress.emptyProgress());
  const reviewed = progress.recordReview(one, { courseId: 'en', wordId: 'a', isRemembered: true, today: 11 });
  const two = progress.recordStep(reviewed, { ...args, score: 50, today: 11 });
  assert.equal(progress.lessonSteps(two, 'en', 'L1').vocab, 80);
  assert.equal(two.courses.en.cards.a.box, 1);
  assert.deepEqual(two.days, [10, 11]);
  assert.equal(progress.nextStep(two, 'en', 'L1'), 'grammar');
});

test('completes a lesson only when every step is recorded', () => {
  const done = progress.STEPS.reduce(
    (p, step) => progress.recordStep(p, { courseId: 'en', lesson, step, score: 0, today: 1 }),
    progress.emptyProgress(),
  );
  assert.equal(progress.isLessonDone(done, 'en', 'L1'), true);
  assert.equal(progress.nextStep(done, 'en', 'L1'), null);
  assert.equal(progress.isLessonDone(done, 'zh', 'L1'), false);
});

test('counts the streak through today or yesterday', () => {
  assert.equal(progress.streak([7, 8, 9], 9), 3);
  assert.equal(progress.streak([7, 8], 9), 2);
  assert.equal(progress.streak([5, 9], 9), 1);
  assert.equal(progress.streak([], 9), 0);
});

test('round-trips saved progress and rejects malformed files', () => {
  const saved = progress.recordStep(progress.emptyProgress(), { courseId: 'en', lesson, step: 'vocab', score: 100, today: 1 });
  assert.deepEqual(progress.parseProgress(JSON.stringify(saved)), saved);
  const bad = ['null', '[]', '{"version":2}', '{"version":1,"courses":{"en":{"lessons":{},"cards":{"a":{"box":"x"}}}},"days":[]}', 'nope'];
  bad.forEach((json) => assert.throws(() => progress.parseProgress(json)));
});

test('builds listening choices that contain the answer', () => {
  const questions = ex.buildListening(lesson);
  assert.equal(questions.length, 8);
  questions.forEach((q) => {
    assert.ok(q.options.includes(q.answer) && q.options.length <= 4 && q.audio);
    assert.equal(new Set(q.options).size, q.options.length);
  });
});

test('never offers a homophone or synonym as a wrong answer', () => {
  const vocab = [line('他', 'tā', 'anh ấy'), line('她', 'tā', 'cô ấy'), line('好', 'hǎo', 'tốt')];
  ex.buildVocabQuiz({ vocab }).forEach((q) => {
    assert.equal(q.options.filter((o) => o.reading === q.answer.reading).length, 1);
  });
});

test('arranges only longer sentences and types all of them', () => {
  assert.deepEqual(ex.buildWriting(lesson).map((q) => q.kind), ['arrange', 'type', 'type']);
  assert.equal(ex.buildReading(lesson)[0].answer.text, '你');
});

test('repeats missed questions and scores the first try', () => {
  const [q1, q2] = [{ n: 1 }, { n: 2 }];
  let session = ex.startSession([q1, q2]);
  session = ex.answerSession(session, false);
  assert.deepEqual(session.queue, [q2, q1]);
  session = ex.answerSession(session, true);
  session = ex.answerSession(session, false);
  session = ex.answerSession(session, true);
  assert.equal(session.queue.length, 0);
  assert.equal(ex.sessionScore(session), 50);
  assert.equal(ex.sessionScore(ex.startSession([])), 100);
});

test('vocab quiz asks for each word by its meaning', () => {
  const questions = ex.buildVocabQuiz(lesson);
  assert.deepEqual(questions.map((q) => q.answer.id).sort(), ['a', 'b', 'c', 'd', 'e', 'f']);
  questions.forEach((q) => assert.equal(q.hint, q.answer));
});
