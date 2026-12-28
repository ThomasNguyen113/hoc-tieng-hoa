import { createEmptyCard, fsrs, Rating, State, type Card } from 'ts-fsrs';
import { dateOfDay, dayOf } from './day';
import type { Lang } from './types';

/** How a word was recalled. Seeing it does not count. */
export type RecallMode = 'meaning' | 'produce' | 'listen' | 'speak';
export type Grade = 'again' | 'hard' | 'good' | 'easy';

export interface StoredCard {
  lang: Lang;
  due: string;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: string;
  /** Kinds of recall that have succeeded at least once. */
  modes: RecallMode[];
}

const scheduler = fsrs({ request_retention: 0.9, maximum_interval: 365, enable_fuzz: false });
const RATINGS = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy } as const;
const MASTERED_STABILITY_DAYS = 21;
const MASTERED_MODES = 2;
const DIFFICULT_LAPSES = 2;

const store = (card: Card, lang: Lang, modes: RecallMode[]): StoredCard => ({
  lang, due: card.due.toISOString(), stability: card.stability, difficulty: card.difficulty, scheduled_days: card.scheduled_days,
  learning_steps: card.learning_steps, reps: card.reps, lapses: card.lapses, state: card.state, modes,
  ...(card.last_review ? { last_review: card.last_review.toISOString() } : {}),
});

export const newCard = (lang: Lang, now: Date): StoredCard => store(createEmptyCard(now), lang, []);

/** A card that already has some history, used when moving over old progress. */
export function newCardAt(lang: Lang, dueDay: number, intervalDays: number, reps: number): StoredCard {
  if (reps === 0) return { ...newCard(lang, dateOfDay(dueDay)) };
  return {
    lang, due: dateOfDay(dueDay).toISOString(), stability: intervalDays, difficulty: 5, scheduled_days: intervalDays,
    learning_steps: 0, reps, lapses: 0, state: State.Review, modes: ['meaning'],
    last_review: dateOfDay(dueDay - intervalDays).toISOString(),
  };
}

export function reviewCard(card: StoredCard, grade: Grade, mode: RecallMode, now: Date): StoredCard {
  const { lang, modes, ...rest } = card;
  const { card: next } = scheduler.next({ ...rest, state: rest.state as State }, now, RATINGS[grade]);
  const isRecalled = grade !== 'again';
  return store(next, lang, isRecalled && !modes.includes(mode) ? [...modes, mode] : modes);
}

/** Known words come up by the day. A word still being learned (or relearned) waits for its exact time, minutes later. */
export function isDue(card: StoredCard, now: Date): boolean {
  const due = new Date(card.due);
  return card.state === State.Learning || card.state === State.Relearning ? due <= now : dayOf(due) <= dayOf(now);
}
export const isMastered = (card: StoredCard): boolean => (
  card.stability >= MASTERED_STABILITY_DAYS && card.modes.length >= MASTERED_MODES);
export const isDifficult = (card: StoredCard): boolean => card.lapses >= DIFFICULT_LAPSES;
export const isForgotten = (card: StoredCard): boolean => card.state === State.Relearning;

const ORDER: RecallMode[] = ['meaning', 'listen', 'produce', 'speak'];

/** The next kind of recall to ask for: the first one not shown yet, then in rotation. */
export function nextMode(card: StoredCard): RecallMode {
  return ORDER.find((mode) => !card.modes.includes(mode)) ?? ORDER[card.reps % ORDER.length]!;
}
