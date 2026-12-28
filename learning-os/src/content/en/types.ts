import type { Bi, Skill } from '../../core/types';

export type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export const CEFR: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
export type Area = Exclude<Skill, 'speaking' | 'writing' | 'pronunciation'> | 'business';

export interface PlacementItem {
  id: string; area: Area; level: Cefr;
  /** Text to read, or to hear when `audio` is set. */
  passage?: string; audio?: string;
  question: string; options: string[]; answer: number;
}

export interface EnglishExpression { id: string; en: string; vi: string; example: string; exampleVi: string; zh?: { text: string; reading: string } }

export interface EnglishLesson {
  id: string; module: number; level: Cefr; focus: Area | 'speaking' | 'writing' | 'pronunciation';
  title: Bi;
  explain: Bi;
  expressions: EnglishExpression[];
  listening: { script: string; question: string; options: string[]; answer: number };
  practice: { question: string; options: string[]; answer: number; why: Bi }[];
  speak: string[];
  write: { task: Bi; model: string; checklist: string[] };
}
