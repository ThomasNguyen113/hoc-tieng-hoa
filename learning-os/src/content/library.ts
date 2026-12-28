import type { Word } from '../core/types';
import { BUSINESS_COURSES } from './business';
import { ENGLISH_LESSONS } from './en';
import { HSK1_LESSONS } from './zh';

const lessonWords = HSK1_LESSONS.flatMap((lesson) => lesson.vocab);
const businessWords = BUSINESS_COURSES.flatMap((course) => course.words);

/** Chinese words, one entry per written form; a business entry adds its category to the lesson entry. */
export const CHINESE_WORDS: Word[] = [
  ...lessonWords.map((word) => {
    const business = businessWords.find((item) => item.text === word.text);
    return business ? { ...business, ...word, category: business.category, example: business.example } : word;
  }),
  ...businessWords.filter((word) => !lessonWords.some((item) => item.text === word.text)),
];

export interface EnglishEntry { id: string; text: string; vi: string; example: string; exampleVi: string; zh?: { text: string; reading: string }; lessonId: string }
export const ENGLISH_ENTRIES: EnglishEntry[] = ENGLISH_LESSONS.flatMap((lesson) => lesson.expressions.map((item) => ({
  id: item.id, text: item.en, vi: item.vi, example: item.example, exampleVi: item.exampleVi, zh: item.zh, lessonId: lesson.id,
})));

const wordById = new Map(CHINESE_WORDS.map((word) => [word.id, word]));
const wordByText = new Map(CHINESE_WORDS.map((word) => [word.text, word]));
const entryById = new Map(ENGLISH_ENTRIES.map((entry) => [entry.id, entry]));

export const findWord = (id: string) => wordById.get(id);
/** The library id of a written word, so a word met in two courses keeps one review history. */
export const wordId = (word: Word): string => wordByText.get(word.text)?.id ?? word.id;
export const findEntry = (id: string) => entryById.get(id);
