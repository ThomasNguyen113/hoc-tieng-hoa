import type { Href } from 'expo-router';
import { FOUNDATION, HSK1_LESSONS } from '../content/zh';
import { nextChinese, type SoundCheck } from '../core/mastery';
import type { AppState } from '../core/state';
import type { Bi } from '../core/types';

export const SOUND_TITLES: Record<SoundCheck, Bi> = {
  'tones-hear': { vi: 'Nghe phân biệt bốn thanh', en: 'Hear the four tones' },
  'pairs-hear': { vi: 'Nghe phân biệt cặp âm dễ nhầm', en: 'Hear confusing sound pairs' },
  'tones-say': { vi: 'Nói đúng bốn thanh', en: 'Say the four tones' },
};
export const STEP_TITLES: Record<string, Bi> = {
  vocab: { vi: 'Từ vựng', en: 'Vocabulary' }, grammar: { vi: 'Ngữ pháp', en: 'Grammar' }, listen: { vi: 'Nghe', en: 'Listening' },
  speak: { vi: 'Nói', en: 'Speaking' }, read: { vi: 'Đọc', en: 'Reading' }, write: { vi: 'Viết', en: 'Writing' }, learn: { vi: 'Học', en: 'Learn' },
};

/** The one thing to do next in Chinese, with its title and link. */
export function nextStep(state: AppState): { title: Bi; detail: Bi; href: Href } {
  const next = nextChinese(state);
  if (next.kind === 'foundation') {
    const at = FOUNDATION.findIndex((module) => module.id === next.id);
    return { title: FOUNDATION[at]!.title, detail: { vi: `Nhập môn, phần ${at + 1} trên ${FOUNDATION.length}`, en: `Level 0, part ${at + 1} of ${FOUNDATION.length}` }, href: `/chinese/foundation/${next.id}` };
  }
  if (next.kind === 'sound') {
    return { title: SOUND_TITLES[next.id], detail: { vi: 'Kiểm tra phát âm trước khi vào HSK 1', en: 'Sound check before HSK 1' }, href: `/chinese/sound/${next.id}` };
  }
  if (next.kind === 'lesson') {
    const at = HSK1_LESSONS.findIndex((lesson) => lesson.id === next.id);
    const lesson = HSK1_LESSONS[at]!;
    const step = STEP_TITLES[next.step]!;
    return { title: { vi: lesson.title, en: lesson.titleEn }, detail: { vi: `HSK 1, bài ${at + 1}: ${step.vi}`, en: `HSK 1, lesson ${at + 1}: ${step.en}` }, href: `/chinese/lesson/${next.id}` };
  }
  return { title: { vi: 'Ôn tập và luyện tình huống', en: 'Review and role-play' }, detail: { vi: 'Bạn đã xong các bài hiện có', en: 'All current lessons are done' }, href: '/review' };
}
