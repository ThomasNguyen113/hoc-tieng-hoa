export type Lang = 'zh' | 'en';
export type Skill = 'pronunciation' | 'vocabulary' | 'grammar' | 'listening' | 'speaking' | 'reading' | 'writing';

/** One word of a sentence. Punctuation has no reading. */
export interface Token { text: string; reading?: string }

export interface Phrase { text: string; reading: string; vi: string; en: string; tokens: Token[] }
export interface DialogueLine extends Phrase { speaker: { text: string; reading: string } }

export type BusinessCategory =
  | 'communication' | 'project' | 'manufacturing' | 'quality' | 'supplier' | 'trade' | 'coating';

export interface Word {
  id: string;
  text: string;
  reading: string;
  vi: string;
  en: string;
  pos?: string;
  note?: string;
  example?: Phrase;
  /** HSK 3.0 level used in this app; null when the word is professional vocabulary outside the beginner list. */
  hsk?: number | null;
  category?: BusinessCategory;
  difficulty?: 1 | 2 | 3;
}

export interface GrammarPoint {
  title: string; titleEn?: string; explain: string; explainEn: string; examples: Phrase[]; compareEn?: string;
}

export interface ReadingQuestion {
  question: string; questionEn: string; options: { text?: string; reading?: string; vi: string; en: string }[]; answer: number;
}

export interface ChineseLesson {
  id: string;
  title: string;
  titleEn: string;
  vocab: Word[];
  grammar: GrammarPoint[];
  sentences: Phrase[];
  dialogue: DialogueLine[];
  reading: { title: string; titleEn: string; lines: Phrase[]; questions: ReadingQuestion[] };
  task?: { vi: string; en: string };
}

/** Bilingual text shown to the learner. */
export interface Bi { vi: string; en: string }
