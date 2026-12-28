import { BUSINESS_COURSES } from '../content/business';
import { ENGLISH_LESSONS } from '../content/en';
import { FOUNDATION, HSK1_LESSONS } from '../content/zh';
import type { AppState } from './state';

export const PASS_SCORE = 80;
export const LESSON_STEPS = ['vocab', 'grammar', 'listen', 'speak', 'read', 'write'] as const;
export const ENGLISH_STEPS = ['learn', 'listen', 'speak', 'write'] as const;
export const BUSINESS_STEPS = ['vocab', 'listen', 'speak', 'read', 'write'] as const;
/** Level 0 is finished only when these sound checks are passed too. */
export const SOUND_CHECKS = ['tones-hear', 'pairs-hear', 'tones-say'] as const;
export type SoundCheck = (typeof SOUND_CHECKS)[number];

export const stepScore = (state: AppState, id: string, step: string): number | null => state.steps[id]?.[step]?.score ?? null;
const passed = (state: AppState, id: string, step: string) => (stepScore(state, id, step) ?? -1) >= PASS_SCORE;

export const isModulePassed = (state: AppState, id: string): boolean => passed(state, id, 'check');
export const isSoundPassed = (state: AppState, check: SoundCheck): boolean => passed(state, 'sound', check);
export const isLessonPassed = (state: AppState, id: string, steps: readonly string[] = LESSON_STEPS): boolean => (
  steps.every((step) => passed(state, id, step)));
/** Lessons finished in the first version of the app stay open whatever their score. */
const wasStarted = (state: AppState, id: string) => Object.keys(state.steps[id] ?? {}).length > 0;

export function isFoundationPassed(state: AppState): boolean {
  return FOUNDATION.every((module) => isModulePassed(state, module.id)) && SOUND_CHECKS.every((check) => isSoundPassed(state, check));
}

export function isModuleOpen(state: AppState, id: string): boolean {
  const at = FOUNDATION.findIndex((module) => module.id === id);
  return state.settings.unlockAll || at <= 0 || isModulePassed(state, FOUNDATION[at - 1]!.id);
}

export function isLessonOpen(state: AppState, id: string): boolean {
  if (state.settings.unlockAll || wasStarted(state, id)) return true;
  const at = HSK1_LESSONS.findIndex((lesson) => lesson.id === id);
  return at === 0 ? isFoundationPassed(state) : isLessonPassed(state, HSK1_LESSONS[at - 1]!.id);
}

/** Professional words open in three steps, together with the general course. */
export function businessTier(state: AppState): 0 | 1 | 2 | 3 {
  if (state.settings.unlockAll) return 3;
  const done = HSK1_LESSONS.filter((lesson) => isLessonPassed(state, lesson.id)).length;
  const halfway = FOUNDATION.slice(0, 7).every((module) => isModulePassed(state, module.id));
  if (done >= 8) return 3;
  if (done >= 4) return 2;
  return halfway || isFoundationPassed(state) ? 1 : 0;
}

export type NextLesson =
  | { kind: 'foundation'; id: string } | { kind: 'sound'; id: SoundCheck } | { kind: 'lesson'; id: string; step: string } | { kind: 'review' };

export function nextChinese(state: AppState): NextLesson {
  const module = FOUNDATION.find((item) => !isModulePassed(state, item.id));
  if (module && !HSK1_LESSONS.some((lesson) => wasStarted(state, lesson.id))) return { kind: 'foundation', id: module.id };
  const check = SOUND_CHECKS.find((item) => !isSoundPassed(state, item));
  if (check) return { kind: 'sound', id: check };
  if (module) return { kind: 'foundation', id: module.id };
  const lesson = HSK1_LESSONS.find((item) => !isLessonPassed(state, item.id));
  if (!lesson) return { kind: 'review' };
  return { kind: 'lesson', id: lesson.id, step: LESSON_STEPS.find((step) => !passed(state, lesson.id, step))! };
}

export function chineseLevel(state: AppState): string {
  if (!isFoundationPassed(state)) return 'Level 0';
  return HSK1_LESSONS.every((lesson) => isLessonPassed(state, lesson.id)) ? 'HSK 1 (phần đầu) ✓' : 'HSK 1';
}

export function courseProgress(state: AppState) {
  const count = (ids: string[], isDone: (id: string) => boolean) => ({ done: ids.filter(isDone).length, total: ids.length });
  return {
    foundation: count(FOUNDATION.map((item) => item.id), (id) => isModulePassed(state, id)),
    hsk1: count(HSK1_LESSONS.map((item) => item.id), (id) => isLessonPassed(state, id)),
    business: count(BUSINESS_COURSES.map((item) => item.id), (id) => isLessonPassed(state, `biz-${id}`, BUSINESS_STEPS)),
    english: count(ENGLISH_LESSONS.map((item) => item.id), (id) => isLessonPassed(state, id, ENGLISH_STEPS)),
  };
}
