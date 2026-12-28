import { dateOfDay } from './day';
import { minutesOn, weekDays } from './planner';
import { isDue, isMastered } from './srs';
import type { AppState } from './state';
import type { Lang, Skill } from './types';

const RECENT = 10;
const WEAK_BELOW = 80;

/** Average of the latest measured results; null means "not measured yet", never zero. */
export function skillScore(state: AppState, lang: Lang, skill: Skill): number | null {
  const recent = state.scores.filter((score) => score.lang === lang && score.skill === skill).slice(-RECENT);
  return recent.length === 0 ? null : Math.round(recent.reduce((sum, item) => sum + item.score, 0) / recent.length);
}

export function weakestSkill(state: AppState, lang: Lang): Skill | null {
  const skills: Skill[] = ['pronunciation', 'vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing'];
  const measured = skills.map((skill) => ({ skill, score: skillScore(state, lang, skill) }))
    .filter((item): item is { skill: Skill; score: number } => item.score !== null && item.score < WEAK_BELOW);
  return measured.sort((a, b) => a.score - b.score)[0]?.skill ?? null;
}

/** Days in a row with study. Today not studied yet does not break it. */
export function streak(state: AppState, today: number): number {
  const studied = new Set(state.sessions.map((session) => session.day));
  let day = studied.has(today) ? today : today - 1;
  let count = 0;
  while (studied.has(day)) { count += 1; day -= 1; }
  return count;
}

export function cardCounts(state: AppState, lang: Lang, now: Date) {
  const cards = Object.values(state.cards).filter((card) => card.lang === lang);
  return { total: cards.length, due: cards.filter((card) => isDue(card, now)).length, mastered: cards.filter(isMastered).length };
}

export const totalMinutes = (state: AppState, lang?: Lang): number => state.sessions
  .filter((session) => !lang || session.lang === lang).reduce((sum, session) => sum + session.seconds, 0) / 60;

export function weekMinutes(state: AppState, today: number) {
  return weekDays(today).map((day) => ({ day, zh: minutesOn(state, day, 'zh'), en: minutesOn(state, day, 'en') }));
}

export function monthDays(today: number): number[] {
  const date = dateOfDay(today);
  const first = today - date.getDate() + 1;
  const length = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return Array.from({ length }, (_, i) => first + i);
}

/** Last eight weeks of study minutes, oldest first. */
export function weeklyTrend(state: AppState, today: number, weeks = 8) {
  return Array.from({ length: weeks }, (_, i) => {
    const days = weekDays(today - 7 * (weeks - 1 - i));
    const sum = (lang: Lang) => days.reduce((total, day) => total + minutesOn(state, day, lang), 0);
    return { start: days[0]!, zh: sum('zh'), en: sum('en') };
  });
}

/** How often each tone was produced as intended, by the pitch measurement. */
export function toneAccuracy(state: AppState): Record<1 | 2 | 3 | 4, { tries: number; share: number | null }> {
  const of = (tone: 1 | 2 | 3 | 4) => {
    const tries = state.tones.filter((item) => item.expected === tone).slice(-20);
    const right = tries.filter((item) => item.detected === tone).length;
    return { tries: tries.length, share: tries.length === 0 ? null : right / tries.length };
  };
  return { 1: of(1), 2: of(2), 3: of(3), 4: of(4) };
}

export function monthUsage(state: AppState, today: number) {
  const month = new Set(monthDays(today));
  const used = state.usage.filter((item) => month.has(item.day));
  return {
    messagesToday: state.usage.filter((item) => item.day === today && item.kind === 'tutor').length,
    tokens: used.reduce((sum, item) => sum + item.inputTokens + item.outputTokens, 0),
    seconds: used.reduce((sum, item) => sum + item.seconds, 0),
    usd: used.reduce((sum, item) => sum + item.usd, 0),
  };
}
