import { line, phrase } from '../../core/notation';
import type { Bi, BusinessCategory, DialogueLine, Phrase, Word } from '../../core/types';

export interface BusinessCourse {
  id: BusinessCategory;
  title: Bi;
  titleZh: { text: string; reading: string };
  goal: Bi;
  words: Word[];
  dialogue: DialogueLine[];
  reading: { title: Bi; lines: Phrase[]; questions: { q: Bi; options: Bi[]; answer: number }[] };
  writing: { task: Bi; model: Phrase[] };
  /** Scenario used for role-play in this course. */
  scenario: string;
}

export const bi = (vi: string, en: string): Bi => ({ vi, en });

type Example = [notation: string, vi: string, en: string];

/** Builds a course word list; ids are stable because review history points at them. */
export function words(category: BusinessCategory, rows: [string, string, string, string, 1 | 2 | 3, Example][]): Word[] {
  return rows.map(([term, vi, en, pos, difficulty, example]) => {
    const [text, reading] = term.split('/');
    return {
      id: `biz-${category}-${text}`, text: text!, reading: reading!.replace(/_/g, ' '), vi, en, pos,
      difficulty, category, hsk: null, example: phrase(...example),
    };
  });
}

export { line, phrase };
