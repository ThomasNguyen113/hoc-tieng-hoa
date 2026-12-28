import type { Bi } from '../../core/types';
import { LESSONS_1 } from './lessons-1';
import { LESSONS_2 } from './lessons-2';

export * from './types';
export { OPEN_TASKS, PLACEMENT_ITEMS } from './placement';
export const ENGLISH_LESSONS = [...LESSONS_1, ...LESSONS_2];

export const ENGLISH_MODULES: Bi[] = [
  { vi: 'Củng cố ngữ pháp', en: 'Grammar improvement' },
  { vi: 'Từ vựng công việc', en: 'Business vocabulary' },
  { vi: 'Diễn đạt tự nhiên', en: 'Natural English expressions' },
  { vi: 'Nghe hiểu', en: 'Listening comprehension' },
  { vi: 'Nói trôi chảy', en: 'Speaking fluency' },
  { vi: 'Phát âm', en: 'Pronunciation' },
  { vi: 'Đọc hiểu', en: 'Reading comprehension' },
  { vi: 'Viết', en: 'Writing' },
  { vi: 'Thư công việc', en: 'Business email' },
  { vi: 'Họp và đàm phán', en: 'Meetings and negotiations' },
  { vi: 'Thuyết trình', en: 'Presentation skills' },
  { vi: 'Giao tiếp chuyên nghiệp', en: 'Professional communication' },
];
