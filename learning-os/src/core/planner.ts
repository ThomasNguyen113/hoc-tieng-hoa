import type { AppState } from './state';
import type { Lang, Skill } from './types';
import { weekday } from './day';

export interface Block { id: string; lang: Lang; skills: Skill[]; label: { vi: string; en: string }; minutes: number }

const CHINESE: Block[] = [
  { id: 'zh-sound', lang: 'zh', skills: ['pronunciation', 'vocabulary'], label: { vi: 'Phát âm, pinyin và từ vựng', en: 'Pronunciation, pinyin and vocabulary' }, minutes: 8 },
  { id: 'zh-grammar', lang: 'zh', skills: ['grammar'], label: { vi: 'Ngữ pháp và ghép câu', en: 'Grammar and sentences' }, minutes: 7 },
  { id: 'zh-listen', lang: 'zh', skills: ['listening'], label: { vi: 'Nghe', en: 'Listening' }, minutes: 8 },
  { id: 'zh-speak', lang: 'zh', skills: ['speaking'], label: { vi: 'Luyện nói', en: 'Speaking' }, minutes: 12 },
  { id: 'zh-read', lang: 'zh', skills: ['reading', 'writing'], label: { vi: 'Đọc và viết', en: 'Reading and writing' }, minutes: 7 },
];
const ENGLISH: Block[] = [
  { id: 'en-words', lang: 'en', skills: ['vocabulary', 'grammar'], label: { vi: 'Từ vựng công việc và ngữ pháp', en: 'Business vocabulary and grammar' }, minutes: 5 },
  { id: 'en-talk', lang: 'en', skills: ['listening', 'speaking', 'pronunciation'], label: { vi: 'Nghe và nói', en: 'Listening and speaking' }, minutes: 8 },
  { id: 'en-text', lang: 'en', skills: ['reading', 'writing'], label: { vi: 'Đọc và viết', en: 'Reading and writing' }, minutes: 5 },
];
/** While Level 0 is unfinished, sound work grows and free speaking shrinks. */
const FOUNDATION_MINUTES: Record<string, number> = { 'zh-sound': 16, 'zh-grammar': 4, 'zh-listen': 9, 'zh-speak': 8, 'zh-read': 5 };
const WEAK_SHIFT = 2;
const MIN_BLOCK = 3;

/** Shares whole minutes in proportion so that they add up exactly to the total. */
export function share(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum === 0 || total <= 0) return weights.map(() => 0);
  const exact = weights.map((weight) => (total * weight) / sum);
  const floors = exact.map(Math.floor);
  const missing = total - floors.reduce((a, b) => a + b, 0);
  const byRemainder = exact.map((value, i) => ({ i, rest: value - floors[i]! })).sort((a, b) => b.rest - a.rest || a.i - b.i);
  const extra = new Set(byRemainder.slice(0, missing).map(({ i }) => i));
  return floors.map((value, i) => value + (extra.has(i) ? 1 : 0));
}

function towardsWeak(blocks: Block[], weak: Skill | null): Block[] {
  const target = weak && blocks.find((block) => block.skills.includes(weak));
  if (!target) return blocks;
  const giver = [...blocks].filter((block) => block.id !== target.id && block.minutes >= MIN_BLOCK + WEAK_SHIFT).sort((a, b) => b.minutes - a.minutes)[0];
  if (!giver) return blocks;
  return blocks.map((block) => {
    if (block.id === target.id) return { ...block, minutes: block.minutes + WEAK_SHIFT };
    return block.id === giver.id ? { ...block, minutes: block.minutes - WEAK_SHIFT } : block;
  });
}

export interface PlanInput {
  dailyMinutes: number; chineseShare: number; skills: Skill[];
  isFoundation: boolean; weak: { zh: Skill | null; en: Skill | null };
}

export function buildPlan({ dailyMinutes, chineseShare, skills, isFoundation, weak }: PlanInput): Block[] {
  const chosen = (blocks: Block[]) => blocks.filter((block) => block.skills.some((skill) => skills.includes(skill)));
  const chinese = chosen(CHINESE).map((block) => (isFoundation ? { ...block, minutes: FOUNDATION_MINUTES[block.id]! } : block));
  const english = chosen(ENGLISH);
  const zhMinutes = english.length === 0 ? dailyMinutes : chinese.length === 0 ? 0 : Math.round((dailyMinutes * chineseShare) / 100);
  const fit = (blocks: Block[], total: number, weakSkill: Skill | null) => {
    const minutes = share(total, blocks.map((block) => block.minutes));
    return towardsWeak(blocks.map((block, i) => ({ ...block, minutes: minutes[i]! })), weakSkill).filter((block) => block.minutes > 0);
  };
  return [...fit(chinese, zhMinutes, isFoundation ? null : weak.zh), ...fit(english, dailyMinutes - zhMinutes, weak.en)];
}

export const minutesOn = (state: AppState, day: number, lang?: Lang): number => state.sessions
  .filter((session) => session.day === day && (!lang || session.lang === lang))
  .reduce((sum, session) => sum + session.seconds, 0) / 60;

export function blockMinutes(state: AppState, block: Block, day: number): number {
  return state.sessions.filter((session) => session.day === day && session.lang === block.lang && block.skills.includes(session.skill))
    .reduce((sum, session) => sum + session.seconds, 0) / 60;
}

const LOOK_BACK_DAYS = 7;
const MAX_EXTRA_SHARE = 0.25;
const DONE_SHARE = 0.5;

export interface Recovery { missedDays: number[]; missedMinutes: number; extraPerDay: number; days: number }

/** Missed days of the last week and a gentle way back: never more than a quarter extra a day, or simply carry on. */
export function recovery(state: AppState, today: number): Recovery {
  const first = state.sessions.reduce((min, session) => Math.min(min, session.day), Infinity);
  const target = state.settings.dailyMinutes;
  const missedDays = Array.from({ length: LOOK_BACK_DAYS }, (_, i) => today - LOOK_BACK_DAYS + i)
    .filter((day) => day > first && !(day in state.moves) && minutesOn(state, day) < target * DONE_SHARE);
  const missedMinutes = Math.round(missedDays.reduce((sum, day) => sum + target - minutesOn(state, day), 0));
  if (missedMinutes === 0) return { missedDays, missedMinutes: 0, extraPerDay: 0, days: 0 };
  const extraPerDay = Math.min(Math.max(5, Math.round(target * MAX_EXTRA_SHARE)), missedMinutes);
  return { missedDays, missedMinutes, extraPerDay, days: Math.min(LOOK_BACK_DAYS, Math.ceil(missedMinutes / extraPerDay)) };
}

/** Minutes planned for a day, including sessions moved to it. */
export function targetFor(state: AppState, day: number): number {
  const moved = Object.values(state.moves).filter((to) => to === day).length;
  return state.settings.dailyMinutes + moved * Math.round(state.settings.dailyMinutes * MAX_EXTRA_SHARE);
}

export const weekDays = (day: number): number[] => Array.from({ length: 7 }, (_, i) => day - weekday(day) + i);
