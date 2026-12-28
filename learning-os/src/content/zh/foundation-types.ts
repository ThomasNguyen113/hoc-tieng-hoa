import type { Bi, Phrase } from '../../core/types';

/** A syllable with a character that is always read that way, so the voice reads it correctly. */
export interface Sound { hanzi: string; pinyin: string; vi: string; en: string; tip?: Bi }

export type Section =
  | { kind: 'text'; heading: Bi; body: Bi }
  | { kind: 'sounds'; heading: Bi; note?: Bi; sounds: Sound[] }
  | { kind: 'pairs'; heading: Bi; note?: Bi; pairs: [Sound, Sound][] }
  | { kind: 'phrases'; heading: Bi; note?: Bi; phrases: Phrase[] }
  | { kind: 'characters'; heading: Bi; note?: Bi; characters: { hanzi: string; pinyin: string; vi: string; en: string; hint: Bi }[] };

export interface CheckQuestion { prompt: Bi; options: string[]; answer: number; why: Bi; audio?: string }

export interface FoundationModule {
  id: string;
  title: Bi;
  goal: Bi;
  minutes: number;
  sections: Section[];
  /** Fixed knowledge questions; listening questions are generated from the sounds above. */
  check: CheckQuestion[];
  /** Extra generated practice. */
  drill?: 'tones' | 'pairs' | 'sounds';
  /** Single syllables to say aloud in the tone lab. */
  say?: Sound[];
}
