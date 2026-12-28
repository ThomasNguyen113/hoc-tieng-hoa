import type { Area } from '../content/en';
import type { Bi, Skill } from '../core/types';

export const SKILL_TITLES: Record<Skill, Bi> = {
  pronunciation: { vi: 'Phát âm', en: 'Pronunciation' }, vocabulary: { vi: 'Từ vựng', en: 'Vocabulary' }, grammar: { vi: 'Ngữ pháp', en: 'Grammar' },
  listening: { vi: 'Nghe', en: 'Listening' }, speaking: { vi: 'Nói', en: 'Speaking' }, reading: { vi: 'Đọc', en: 'Reading' }, writing: { vi: 'Viết', en: 'Writing' },
};
export const AREA_TITLES: Record<Area, Bi> = {
  grammar: SKILL_TITLES.grammar, vocabulary: SKILL_TITLES.vocabulary, listening: SKILL_TITLES.listening, reading: SKILL_TITLES.reading,
  business: { vi: 'Giao tiếp công việc', en: 'Business communication' },
};
