import { CEFR, type Cefr } from '../content/en/types';
import { newCardAt, type StoredCard } from './srs';
import type { Lang, Skill } from './types';

export type DisplayMode = 'zh-vi' | 'zh-en' | 'all' | 'zh' | 'english' | 'hidden';
export interface Settings {
  dailyMinutes: number;
  /** Share of the day given to Chinese, 0–100. */
  chineseShare: number;
  explain: 'vi' | 'en';
  display: DisplayMode;
  showPinyin: boolean;
  speed: 'slow' | 'normal' | 'natural';
  skills: Skill[];
  weeklyMinutes: number;
  monthlyMinutes: number;
  reminder: { enabled: boolean; hour: number; minute: number };
  keepConversations: boolean;
  aiDailyMessages: number;
  unlockAll: boolean;
}

export interface StepResult { score: number; day: number; selfRated?: boolean }
export interface StudySession { id: string; day: number; at: number; lang: Lang; skill: Skill; seconds: number }
export interface ScoreRecord { day: number; at: number; lang: Lang; skill: Skill; score: number; source: string }
export interface ToneAttempt { day: number; at: number; hanzi: string; expected: 1 | 2 | 3 | 4; detected: 1 | 2 | 3 | 4; match: number }
export interface Placement { day: number; areas: Record<string, Cefr>; overall: Cefr; speaking?: string; writing?: string }
export interface ChatTurn { from: 'learner' | 'tutor'; text: string; reading?: string; vi?: string; en?: string }
export interface Conversation { id: string; at: number; mode: 'zh' | 'en' | 'tri' | 'scenario'; scenarioId?: string; turns: ChatTurn[] }
export interface UsageRecord { day: number; kind: 'tutor' | 'speech'; inputTokens: number; outputTokens: number; seconds: number; usd: number }

export interface AppState {
  version: 2;
  settings: Settings;
  settingsAt: number;
  steps: Record<string, Record<string, StepResult>>;
  cards: Record<string, StoredCard>;
  favorites: string[];
  sessions: StudySession[];
  scores: ScoreRecord[];
  tones: ToneAttempt[];
  /** The learner's usual pitch in Hz, measured in the tone lab. */
  speakerHz: number | null;
  placement: Placement | null;
  /** Study day → the day its missed session was moved to. */
  moves: Record<string, number>;
  /** When a favourite (`fav:id`) or a moved session (`move:day`) last changed, so that removing one also reaches other devices. */
  changed: Record<string, number>;
  conversations: Conversation[];
  deletedConversations: string[];
  usage: UsageRecord[];
}

export const DEFAULT_SETTINGS: Settings = {
  dailyMinutes: 60, chineseShare: 70, explain: 'vi', display: 'all', showPinyin: true, speed: 'normal',
  skills: ['pronunciation', 'vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing'],
  weeklyMinutes: 360, monthlyMinutes: 1500, reminder: { enabled: false, hour: 20, minute: 0 },
  keepConversations: true, aiDailyMessages: 60, unlockAll: false,
};

export const emptyState = (): AppState => ({
  version: 2, settings: DEFAULT_SETTINGS, settingsAt: 0, steps: {}, cards: {}, favorites: [], sessions: [], scores: [], tones: [],
  speakerHz: null, placement: null, moves: {}, changed: {}, conversations: [], deletedConversations: [], usage: [],
});

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null && !Array.isArray(value));
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const clamp = (value: unknown, low: number, high: number, fallback: number) => (
  finite(value) ? Math.min(high, Math.max(low, Math.round(value))) : fallback);
const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T => (
  allowed.includes(value as T) ? value as T : fallback);

export function cleanSettings(value: unknown): Settings {
  const input = isRecord(value) ? value : {};
  const reminder = isRecord(input.reminder) ? input.reminder : {};
  const skills = Array.isArray(input.skills) ? DEFAULT_SETTINGS.skills.filter((skill) => (input.skills as unknown[]).includes(skill)) : [];
  return {
    dailyMinutes: clamp(input.dailyMinutes, 10, 240, 60),
    chineseShare: clamp(input.chineseShare, 0, 100, 70),
    explain: oneOf(input.explain, ['vi', 'en'], 'vi'),
    display: oneOf(input.display, ['zh-vi', 'zh-en', 'all', 'zh', 'english', 'hidden'], 'all'),
    showPinyin: input.showPinyin !== false,
    speed: oneOf(input.speed, ['slow', 'normal', 'natural'], 'normal'),
    skills: skills.length > 0 ? skills : DEFAULT_SETTINGS.skills,
    weeklyMinutes: clamp(input.weeklyMinutes, 10, 2000, 360),
    monthlyMinutes: clamp(input.monthlyMinutes, 30, 9000, 1500),
    reminder: { enabled: reminder.enabled === true, hour: clamp(reminder.hour, 0, 23, 20), minute: clamp(reminder.minute, 0, 59, 0) },
    keepConversations: input.keepConversations !== false,
    aiDailyMessages: clamp(input.aiDailyMessages, 0, 500, 60),
    unlockAll: input.unlockAll === true,
  };
}

const list = <T>(value: unknown, isValid: (item: Record<string, unknown>) => boolean): T[] => (
  Array.isArray(value) ? value.filter((item) => isRecord(item) && isValid(item)) as T[] : []);
const entries = <T>(value: unknown, isValid: (item: unknown) => boolean): Record<string, T> => (
  isRecord(value) ? Object.fromEntries(Object.entries(value).filter(([, item]) => isValid(item))) as Record<string, T> : {});
const isStep = (item: unknown) => isRecord(item) && finite(item.score) && finite(item.day);
const isCard = (item: unknown) => isRecord(item) && typeof item.due === 'string' && !Number.isNaN(Date.parse(item.due))
  && finite(item.stability) && finite(item.difficulty) && finite(item.reps) && finite(item.state) && Array.isArray(item.modes);

const isCefr = (value: unknown): value is Cefr => CEFR.includes(value as Cefr);
const isOptionalText = (value: unknown) => value === undefined || typeof value === 'string';
const isTurn = (item: Record<string, unknown>) => (item.from === 'learner' || item.from === 'tutor') && typeof item.text === 'string'
  && [item.reading, item.vi, item.en].every(isOptionalText);

function cleanPlacement(value: unknown): Placement | null {
  if (!isRecord(value) || !finite(value.day) || !isCefr(value.overall)) return null;
  return {
    day: value.day, overall: value.overall, areas: entries<Cefr>(value.areas, isCefr),
    ...(typeof value.speaking === 'string' ? { speaking: value.speaking } : {}), ...(typeof value.writing === 'string' ? { writing: value.writing } : {}),
  };
}

/** Reads saved data. Damaged entries are dropped one by one so a single bad record never costs the rest. */
export function parseState(json: string): AppState {
  const data: unknown = JSON.parse(json);
  if (!isRecord(data) || data.version !== 2) throw new Error('This is not a Learning OS progress file.');
  const steps = Object.fromEntries(Object.entries(isRecord(data.steps) ? data.steps : {})
    .map(([id, value]) => [id, entries<StepResult>(value, isStep)]));
  return {
    version: 2,
    settings: cleanSettings(data.settings),
    settingsAt: finite(data.settingsAt) ? data.settingsAt : 0,
    steps,
    cards: entries<StoredCard>(data.cards, isCard),
    favorites: Array.isArray(data.favorites) ? data.favorites.filter((id): id is string => typeof id === 'string') : [],
    sessions: list(data.sessions, (item) => typeof item.id === 'string' && finite(item.day) && finite(item.seconds) && finite(item.at)),
    scores: list(data.scores, (item) => finite(item.day) && finite(item.score) && finite(item.at)),
    tones: list(data.tones, (item) => finite(item.day) && finite(item.expected) && finite(item.detected) && finite(item.match)),
    speakerHz: finite(data.speakerHz) ? data.speakerHz : null,
    placement: cleanPlacement(data.placement),
    moves: entries<number>(data.moves, finite),
    changed: entries<number>(data.changed, finite),
    conversations: list<Conversation>(data.conversations, (item) => typeof item.id === 'string' && Array.isArray(item.turns) && finite(item.at))
      .map((item) => ({ ...item, turns: list<ChatTurn>(item.turns, isTurn) })),
    deletedConversations: Array.isArray(data.deletedConversations) ? data.deletedConversations.filter((id): id is string => typeof id === 'string') : [],
    usage: list(data.usage, (item) => finite(item.day) && finite(item.usd)),
  };
}

const LEGACY_STEPS = ['vocab', 'grammar', 'listen', 'speak', 'read', 'write'];
const LEGACY_INTERVALS = [1, 2, 4, 8, 16, 32, 64];

/** Carries progress over from the first version of the app. The old data itself is left untouched. */
export function fromLegacy(json: string, today: number): AppState {
  const data: unknown = JSON.parse(json);
  if (!isRecord(data) || data.version !== 1 || !isRecord(data.courses)) throw new Error('Unknown progress format.');
  const course = Object.values(data.courses).find(isRecord) ?? {};
  const lessons = isRecord(course.lessons) ? course.lessons : {};
  const cards = isRecord(course.cards) ? course.cards : {};
  return {
    ...emptyState(),
    steps: Object.fromEntries(Object.entries(lessons).filter(([, steps]) => isRecord(steps)).map(([id, steps]) => [
      id,
      Object.fromEntries(Object.entries(steps as Record<string, unknown>)
        .flatMap(([step, score]) => (LEGACY_STEPS.includes(step) && finite(score) ? [[step, { score, day: today }] as const] : []))),
    ])),
    cards: Object.fromEntries(Object.entries(cards)
      .filter(([, card]) => isRecord(card) && finite(card.box) && finite(card.due))
      .map(([id, card]) => {
        const { box, due } = card as { box: number; due: number };
        return [id, newCardAt('zh', due, LEGACY_INTERVALS[Math.min(box, LEGACY_INTERVALS.length - 1)] ?? 1, box)];
      })),
    sessions: (Array.isArray(data.days) ? data.days : []).filter(finite).map((day) => ({
      id: `legacy-${day}`, day, at: day * 86_400_000, lang: 'zh' as const, skill: 'vocabulary' as const, seconds: 0,
    })),
  };
}
