import { answerSession, sessionScore, startSession } from '../core/exercises.js';
import { isTypedCorrect } from '../core/text.js';
import { speak } from '../services/speech.js';
import { button, el, foreign, listenButtons, meaning, phrase, show, t } from './dom.js';

const CHECK = ['Kiểm tra', 'Check'];

const face = (option, kind) => (kind === 'foreign' ? foreign(option) : meaning(option.vi, option.en));

function choiceBody(question, submit) {
  return el('div', { class: 'options' }, question.options.map((option) => el('button', {
    type: 'button', class: 'option', on: { click: () => submit(option === question.answer) },
  }, face(option, question.face))));
}

function arrangeBody(question, submit) {
  const line = el('div', { class: 'answer-line', role: 'group', 'aria-label': 'Câu của bạn' });
  const bank = el('div', { class: 'bank', role: 'group', 'aria-label': 'Các từ' });
  const check = button(t(...CHECK), () => {
    const built = [...line.children].map((chip) => chip.dataset.text).join('');
    submit(isTypedCorrect(built, question.item));
  }, 'btn btn-main');
  check.disabled = true;
  const move = (event) => {
    const chip = event.currentTarget;
    (chip.parentElement === bank ? line : bank).append(chip);
    check.disabled = bank.children.length > 0;
    chip.focus();
  };
  bank.append(...question.tokens.map((token) => el('button', {
    type: 'button', class: 'chip', 'data-text': token.text, on: { click: move },
  }, foreign(token))));
  return el('div', {}, line, bank, check);
}

function typeBody(question, submit) {
  const input = el('input', {
    class: 'write-line', type: 'text', id: 'write', autocomplete: 'off',
    autocapitalize: 'off', spellcheck: 'false', 'data-focus': true,
  });
  return el('form', {
    on: {
      submit: (event) => {
        event.preventDefault();
        if (input.value.trim()) submit(isTypedCorrect(input.value, question.item));
      },
    },
  },
  el('label', { for: 'write' }, t('Gõ chữ Hán, hoặc pinyin không cần dấu', 'Type characters, or pinyin without tone marks')),
  input,
  el('button', { type: 'submit', class: 'btn btn-main' }, t(...CHECK)));
}

const BODIES = { choice: choiceBody, arrange: arrangeBody, type: typeBody };

function feedback(question, course, isCorrect, onNext) {
  const { item } = question;
  return el('div', { class: `feedback ${isCorrect ? 'is-right' : 'is-wrong'}` },
    el('p', { class: 'feedback-title', tabindex: '-1', 'data-focus': true }, isCorrect
      ? t('Đúng rồi', 'Correct')
      : t('Chưa đúng, câu này sẽ quay lại sau', 'Not yet, this one will come back')),
    item ? phrase(item) : el('p', {}, face(question.answer, question.face)),
    item ? listenButtons(item.text, course.speechLang) : null,
    button(t('Tiếp tục', 'Continue'), onNext, 'btn btn-main'));
}

/** Chạy lần lượt các câu hỏi, câu sai được hỏi lại; xong thì gọi onDone(điểm). */
export function runQuiz(root, { questions, course, onDone, context = () => null }) {
  const ask = (session) => {
    const [question] = session.queue;
    if (!question) {
      onDone(sessionScore(session));
      return;
    }
    const submit = (isCorrect) => {
      const panel = feedback(question, course, isCorrect, () => ask(answerSession(session, isCorrect)));
      body.replaceWith(panel);
      panel.querySelector('[data-focus]').focus();
    };
    const body = BODIES[question.kind](question, submit);
    show(root,
      context(),
      el('p', { class: 'counter' }, t(`Còn ${session.queue.length} câu`, `${session.queue.length} left`)),
      el('h2', {}, t(...question.prompt)),
      question.hint ? el('p', { class: 'hint' }, meaning(question.hint.vi, question.hint.en)) : null,
      question.audio ? listenButtons(question.audio, course.speechLang) : null,
      body);
    if (question.audio) speak(question.audio, course.speechLang);
  };
  ask(startSession(questions));
}
