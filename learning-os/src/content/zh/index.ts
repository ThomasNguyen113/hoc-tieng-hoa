import type { ChineseLesson } from '../../core/types';
import { EXTRA_LESSONS } from './lessons-extra';
import l1 from './zh-01.json';
import l2 from './zh-02.json';
import l3 from './zh-03.json';
import l4 from './zh-04.json';
import l5 from './zh-05.json';
import l6 from './zh-06.json';
import l7 from './zh-07.json';
import l8 from './zh-08.json';

export { FOUNDATION } from './foundation';
export type * from './foundation-types';

const first = [l1, l2, l3, l4, l5, l6, l7, l8] as unknown as ChineseLesson[];

/** The opening part of HSK 1. `hsk: 1` means "taught in this app's HSK 1 course", not an official word-list claim. */
export const HSK1_LESSONS: ChineseLesson[] = [...first, ...EXTRA_LESSONS].map((lesson) => ({
  ...lesson, vocab: lesson.vocab.map((word) => ({ hsk: 1, difficulty: 1 as const, ...word })),
}));
