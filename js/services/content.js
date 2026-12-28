import { validateCourse, validateLesson } from '../core/validate.js';

const COURSE_IDS = ['zh'];

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Không mở được nội dung (${response.status}).`);
  return response.json();
}

function assertValid(errors) {
  if (errors.length) throw new Error(`Nội dung bài học bị lỗi: ${errors.join('; ')}`);
}

export async function loadCourse(id) {
  if (!COURSE_IDS.includes(id)) throw new Error('Không có khóa học này.');
  const course = await fetchJson(`content/${id}/course.json`);
  assertValid(validateCourse(course));
  return course;
}

export const courseLessons = (course) => course.stages.flatMap((stage) => stage.lessons);

export async function loadLesson(course, lessonId) {
  const entry = courseLessons(course).find((lesson) => lesson.id === lessonId);
  if (!entry?.file) throw new Error('Bài học này chưa có nội dung.');
  const lesson = await fetchJson(`content/${course.id}/lessons/${entry.file}`);
  assertValid(validateLesson(lesson));
  return lesson;
}

/** Tất cả từ của các bài đã có nội dung, dùng cho phần ôn tập. */
export async function loadWords(course) {
  const entries = courseLessons(course).filter((lesson) => lesson.file);
  const lessons = await Promise.all(entries.map((entry) => loadLesson(course, entry.id)));
  return new Map(lessons.flatMap((lesson) => lesson.vocab).map((word) => [word.id, word]));
}
