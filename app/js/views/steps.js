import { buildListening, buildReading, buildVocabQuiz, buildWriting } from '../core/exercises.js';
import { button, el, foreign, listenButtons, meaning, phrase, show, t } from './dom.js';
import { runQuiz } from './quiz.js';
import { speakingStep } from './speaking.js';

function vocabStep(root, { lesson, course, finish }) {
  const card = (index) => {
    const word = lesson.vocab[index];
    if (!word) {
      runQuiz(root, { questions: buildVocabQuiz(lesson), course, onDone: finish });
      return;
    }
    show(root,
      el('p', { class: 'counter' }, t(`Từ ${index + 1} trên ${lesson.vocab.length}`, `Word ${index + 1} of ${lesson.vocab.length}`)),
      el('h2', { class: 'big-word' }, foreign(word)),
      el('p', { class: 'hint' }, meaning(word.vi, word.en)),
      word.note ? el('p', { class: 'note' }, word.note) : null,
      listenButtons(word.text, course.speechLang),
      el('div', { class: 'actions' },
        index > 0 ? button(t('Từ trước', 'Back'), () => card(index - 1)) : null,
        button(index + 1 < lesson.vocab.length ? t('Từ tiếp theo', 'Next word') : t('Làm bài kiểm tra nhanh', 'Quick quiz'), () => card(index + 1), 'btn btn-main')));
  };
  card(0);
}

const withAudio = (item, course) => el('li', {}, phrase(item), listenButtons(item.text, course.speechLang));

function grammarStep(root, { lesson, course, finish }) {
  show(root,
    el('h2', {}, t('Cách ghép câu', 'How sentences work')),
    ...lesson.grammar.map((point) => el('section', { class: 'grammar' },
      el('h3', {}, point.title),
      el('p', {}, meaning(point.explain, point.explainEn)),
      el('ul', { class: 'lines' }, (point.examples ?? []).map((item) => withAudio(item, course))))),
    button(t('Đã hiểu', 'Got it'), () => finish(100), 'btn btn-main'));
}

function listenStep(root, { lesson, course, finish }) {
  const all = lesson.dialogue.map((line) => line.text).join(' ');
  const script = el('details', {},
    el('summary', {}, t('Xem lời thoại', 'Show the script')),
    el('ul', { class: 'lines' }, lesson.dialogue.map((line) => el('li', {},
      el('strong', {}, foreign(line.speaker)),
      phrase(line), listenButtons(line.text, course.speechLang)))));
  show(root,
    el('h2', {}, t('Nghe hội thoại', 'Listen to the dialogue')),
    el('p', {}, t('Nghe hai lần không nhìn chữ, sau đó mới mở lời thoại.', 'Listen twice before opening the script.')),
    listenButtons(all, course.speechLang),
    script,
    button(t('Làm bài nghe', 'Listening quiz'), () => runQuiz(root, { questions: buildListening(lesson), course, onDone: finish }), 'btn btn-main'));
}

function readStep(root, { lesson, course, finish }) {
  const passage = () => el('article', { class: 'passage' },
    el('h2', {}, t(lesson.reading.title, lesson.reading.titleEn)),
    el('div', { class: 'passage-text' }, lesson.reading.lines.map((line) => el('p', { class: 'phrase-text' }, foreign(line)))),
    el('details', {},
      el('summary', {}, t('Xem nghĩa', 'Show the meaning')),
      el('ul', { class: 'lines' }, lesson.reading.lines.map((line) => withAudio(line, course)))));
  runQuiz(root, { questions: buildReading(lesson), course, onDone: finish, context: passage });
}

function writeStep(root, { lesson, course, finish }) {
  runQuiz(root, { questions: buildWriting(lesson), course, onDone: finish });
}

export const STEP_INFO = {
  vocab: { label: ['Từ mới', 'New words'], run: vocabStep },
  grammar: { label: ['Ghép câu', 'Sentences'], run: grammarStep },
  listen: { label: ['Nghe', 'Listening'], run: listenStep },
  speak: { label: ['Nói', 'Speaking'], run: speakingStep },
  read: { label: ['Đọc', 'Reading'], run: readStep },
  write: { label: ['Viết', 'Writing'], run: writeStep },
};
