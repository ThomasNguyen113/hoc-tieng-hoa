import { newCard, reviewCard } from './srs.js';

export const STEPS = ['vocab', 'grammar', 'listen', 'speak', 'read', 'write'];
const VERSION = 1;
const EMPTY_COURSE = { lessons: {}, cards: {} };

export function emptyProgress() {
  return { version: VERSION, courses: {}, days: [] };
}

export function courseProgress(progress, courseId) {
  return progress.courses[courseId] ?? EMPTY_COURSE;
}

function withCourse(progress, courseId, course, today) {
  return {
    ...progress,
    courses: { ...progress.courses, [courseId]: course },
    days: progress.days.includes(today) ? progress.days : [...progress.days, today],
  };
}

/** Ghi điểm một bước (giữ điểm cao nhất); học xong từ vựng thì đưa từ vào sổ ôn. */
export function recordStep(progress, { courseId, lesson, step, score, today }) {
  const course = courseProgress(progress, courseId);
  const steps = course.lessons[lesson.id] ?? {};
  const fresh = step === 'vocab'
    ? Object.fromEntries(lesson.vocab.map((word) => [word.id, newCard(today)]))
    : {};
  return withCourse(progress, courseId, {
    lessons: {
      ...course.lessons,
      [lesson.id]: { ...steps, [step]: Math.max(score, steps[step] ?? 0) },
    },
    cards: { ...fresh, ...course.cards },
  }, today);
}

export function recordReview(progress, { courseId, wordId, isRemembered, today }) {
  const course = courseProgress(progress, courseId);
  const card = reviewCard(course.cards[wordId], isRemembered, today);
  return withCourse(progress, courseId, {
    ...course, cards: { ...course.cards, [wordId]: card },
  }, today);
}

export function lessonSteps(progress, courseId, lessonId) {
  return courseProgress(progress, courseId).lessons[lessonId] ?? {};
}

export function isLessonDone(progress, courseId, lessonId) {
  const steps = lessonSteps(progress, courseId, lessonId);
  return STEPS.every((step) => step in steps);
}

export function nextStep(progress, courseId, lessonId) {
  const steps = lessonSteps(progress, courseId, lessonId);
  return STEPS.find((step) => !(step in steps)) ?? null;
}

/** Số ngày học liên tục, tính cả khi hôm nay chưa học. */
export function streak(days, today) {
  const studied = new Set(days);
  const start = studied.has(today) ? today : today - 1;
  const countFrom = (day) => (studied.has(day) ? 1 + countFrom(day - 1) : 0);
  return countFrom(start);
}

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isCard = (card) => isRecord(card)
  && Number.isInteger(card.box) && card.box >= 0 && Number.isInteger(card.due);
const isCourse = (course) => isRecord(course)
  && isRecord(course.lessons)
  && Object.values(course.lessons).every(
    (steps) => isRecord(steps) && Object.values(steps).every(Number.isFinite),
  )
  && isRecord(course.cards) && Object.values(course.cards).every(isCard);

/** Đọc tiến độ từ chuỗi JSON; báo lỗi nếu file không đúng dạng. */
export function parseProgress(json) {
  const data = JSON.parse(json);
  const isValid = isRecord(data) && data.version === VERSION
    && isRecord(data.courses) && Object.values(data.courses).every(isCourse)
    && Array.isArray(data.days) && data.days.every(Number.isInteger);
  if (!isValid) throw new Error('File tiến độ không đúng định dạng.');
  return data;
}
