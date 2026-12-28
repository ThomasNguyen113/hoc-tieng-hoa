import {
  STEPS, courseProgress, isLessonDone, lessonSteps, nextStep, recordReview, recordStep, streak,
} from '../core/progress.js';
import { dayNumber, dueIds } from '../core/srs.js';
import { courseLessons, loadCourse, loadLesson, loadWords } from '../services/content.js';
import { hasVoice, speak } from '../services/speech.js';
import { backupTools } from './backup.js';
import { button, el, foreign, listenButtons, meaning, show, t } from './dom.js';
import { STEP_INFO } from './steps.js';

const today = () => dayNumber(new Date());
const link = (href, label, className) => el('a', { href, class: className }, label);
const toPath = (className) => link('#/', t('Về lộ trình', 'Back to the path'), className);

function lessonStatus({ file, isDone, doneSteps, isNext }) {
  if (!file) return t('Đang soạn', 'Coming');
  if (isDone) return t('Đã xong', 'Done');
  if (doneSteps > 0) return t(`${doneSteps}/${STEPS.length} phần`, `${doneSteps}/${STEPS.length} parts`);
  return isNext ? t('Học bài này', 'Start here') : null;
}

function lessonRow(lesson, course, progress, isNext) {
  const isDone = isLessonDone(progress, course.id, lesson.id);
  const doneSteps = Object.keys(lessonSteps(progress, course.id, lesson.id)).length;
  const inner = [
    el('span', { class: 'lesson-title' }, t(lesson.title, lesson.titleEn)),
    el('span', { class: 'lesson-goal' }, t(lesson.goal, lesson.goalEn)),
    el('span', { class: 'lesson-status' }, lessonStatus({ file: lesson.file, isDone, doneSteps, isNext })),
  ];
  const state = [isDone && 'is-done', isNext && 'is-next'].filter(Boolean).join(' ');
  return el('li', { class: `lesson ${state}` }, lesson.file
    ? el('a', { href: `#/${course.id}/${lesson.id}` }, inner)
    : el('div', { class: 'is-pending' }, inner));
}

function planPanel(plan) {
  const total = plan.reduce((sum, part) => sum + part.minutes, 0);
  return el('details', { class: 'plan', open: true },
    el('summary', {}, t(`Mỗi ngày ${total} phút, hai ngày một bài`, `${total} minutes a day, one lesson every two days`)),
    el('ul', {}, plan.map((part) => el('li', {},
      el('strong', {}, t(`${part.minutes} phút`, `${part.minutes} min`)), t(part.vi, part.en)))));
}

function stageSection(stage, course, progress, next) {
  return el('section', { class: 'stage' },
    el('h2', {}, t(stage.title, stage.titleEn)),
    el('p', {}, t(stage.goal, stage.goalEn)),
    stage.lessons.length
      ? el('ol', { class: 'lessons' }, stage.lessons.map((l) => lessonRow(l, course, progress, l === next)))
      : null);
}

export async function coursePage(root, { store, notify, courseId }) {
  const course = await loadCourse(courseId);
  const isVoiceReady = await hasVoice(course.speechLang);
  const progress = store.get();
  const due = dueIds(courseProgress(progress, courseId).cards, today()).length;
  const days = streak(progress.days, today());
  const next = courseLessons(course).find((l) => l.file && !isLessonDone(progress, courseId, l.id));
  show(root,
    el('h1', {}, t('Lộ trình tiếng Hoa', 'Your Chinese path')),
    days > 0 ? el('p', { class: 'lead' }, t(`Bạn đã học ${days} ngày liên tục.`, `${days}-day streak.`)) : null,
    isVoiceReady ? null : el('p', { class: 'notice' }, t(
      'Máy này chưa có giọng đọc tiếng Hoa. Hãy mở bằng Microsoft Edge hoặc Chrome khi có mạng.',
      'No Chinese voice found. Open this in Microsoft Edge or Chrome while online.',
    )),
    due > 0 ? el('p', { class: 'due' }, t(`${due} từ cần ôn hôm nay. `, `${due} words to review today. `),
      link(`#/${courseId}/review`, t('Ôn ngay', 'Review now'), 'btn btn-main')) : null,
    planPanel(course.dailyPlan),
    ...course.stages.map((stage) => stageSection(stage, course, progress, next)),
    backupTools(store, notify));
}

export async function lessonPage(root, { store, courseId, lessonId }) {
  const course = await loadCourse(courseId);
  const lesson = await loadLesson(course, lessonId);
  const steps = lessonSteps(store.get(), courseId, lessonId);
  const next = nextStep(store.get(), courseId, lessonId);
  show(root,
    toPath('back'),
    el('h1', {}, t(lesson.title, lesson.titleEn)),
    el('p', { class: 'lead' }, next
      ? t('Học lần lượt từ trên xuống.', 'Work from top to bottom.')
      : t('Bạn đã xong bài này. Học lại phần nào cũng được.', 'Lesson done. Repeat any part you like.')),
    el('ol', { class: 'steps' }, STEPS.map((step) => el('li', { class: step === next ? 'is-next' : '' },
      el('a', { href: `#/${courseId}/${lessonId}/${step}` },
        t(...STEP_INFO[step].label),
        el('span', { class: 'score' }, step in steps ? t(`${steps[step]} điểm`, `${steps[step]} points`) : null))))));
}

export async function stepPage(root, { store, courseId, lessonId, step }) {
  const course = await loadCourse(courseId);
  const lesson = await loadLesson(course, lessonId);
  const body = el('div', { class: 'step' });
  const base = `#/${courseId}/${lessonId}`;
  const finish = (score) => {
    store.set(recordStep(store.get(), { courseId, lesson, step, score, today: today() }));
    const next = nextStep(store.get(), courseId, lessonId);
    const [vi, en] = STEP_INFO[step].label;
    show(body,
      el('h2', {}, t(`Xong phần ${vi.toLowerCase()}`, `${en} done`)),
      el('p', { class: 'final-score' }, `${score}`),
      step === 'vocab' ? el('p', {}, t(
        'Các từ này sẽ quay lại trong phần ôn tập, bắt đầu từ ngày mai.',
        'These words come back for review from tomorrow.',
      )) : null,
      next
        ? link(`${base}/${next}`, t(`Sang phần ${STEP_INFO[next].label[0].toLowerCase()}`, `Next: ${STEP_INFO[next].label[1]}`), 'btn btn-main')
        : link('#/', t('Hoàn thành bài, về lộ trình', 'Lesson done, back to the path'), 'btn btn-main'));
  };
  root.replaceChildren(link(base, t(lesson.title, lesson.titleEn), 'back'), body);
  STEP_INFO[step].run(body, { lesson, course, finish });
}

export async function reviewPage(root, { store, courseId }) {
  const course = await loadCourse(courseId);
  const words = await loadWords(course);
  const due = dueIds(courseProgress(store.get(), courseId).cards, today()).filter((id) => words.has(id));
  const ask = ([wordId, ...rest]) => {
    if (!wordId) {
      show(root, el('h1', {}, t('Đã ôn xong hôm nay', 'Reviews done for today')), toPath('btn btn-main'));
      return;
    }
    const word = words.get(wordId);
    const grade = (isRemembered) => {
      store.set(recordReview(store.get(), { courseId, wordId, isRemembered, today: today() }));
      ask(rest);
    };
    const front = el('h1', { class: 'big-word front' }, foreign(word));
    const answer = el('div', {});
    const reveal = button(t('Xem nghĩa', 'Show the meaning'), () => {
      reveal.remove();
      front.classList.remove('front');
      answer.append(
        el('p', { class: 'hint', tabindex: '-1' }, meaning(word.vi, word.en)),
        el('div', { class: 'actions' },
          button(t('Quên', 'Forgot'), () => grade(false)),
          button(t('Nhớ', 'Remembered'), () => grade(true), 'btn btn-main')));
      answer.querySelector('.hint').focus();
    }, 'btn btn-main');
    show(root,
      toPath('back'),
      el('p', { class: 'counter' }, t(`Còn ${rest.length + 1} từ`, `${rest.length + 1} left`)),
      front, listenButtons(word.text, course.speechLang), reveal, answer);
    speak(word.text, course.speechLang);
  };
  ask(due);
}
