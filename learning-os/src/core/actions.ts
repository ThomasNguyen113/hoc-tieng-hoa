import type { AppState, Conversation, ScoreRecord, Settings, StepResult, StudySession, ToneAttempt, UsageRecord } from './state';
import { newCard, reviewCard, type Grade, type RecallMode } from './srs';
import type { Lang, Skill } from './types';

const KEEP_SCORES = 2000;
const KEEP_TONES = 1000;
const KEEP_CONVERSATIONS = 100;

export function changeSettings(state: AppState, change: Partial<Settings>, now: number): AppState {
  return { ...state, settings: { ...state.settings, ...change }, settingsAt: now };
}

/** Saves the best score of a step. A measured result always replaces a self-rated one. */
export function recordStep(state: AppState, lessonId: string, step: string, result: StepResult): AppState {
  const steps = state.steps[lessonId] ?? {};
  const before = steps[step];
  const keepsOld = before !== undefined && before.score >= result.score && !(before.selfRated && !result.selfRated);
  return keepsOld ? state : { ...state, steps: { ...state.steps, [lessonId]: { ...steps, [step]: result } } };
}

export function addCards(state: AppState, ids: string[], lang: Lang, now: Date): AppState {
  const fresh = Object.fromEntries(ids.filter((id) => !(id in state.cards)).map((id) => [id, newCard(lang, now)]));
  return { ...state, cards: { ...state.cards, ...fresh } };
}

export function recordReview(state: AppState, id: string, grade: Grade, mode: RecallMode, now: Date): AppState {
  const card = state.cards[id];
  return card ? { ...state, cards: { ...state.cards, [id]: reviewCard(card, grade, mode, now) } } : state;
}

export function recordScore(state: AppState, score: ScoreRecord): AppState {
  return { ...state, scores: [...state.scores, score].slice(-KEEP_SCORES) };
}

export function recordTone(state: AppState, tone: ToneAttempt): AppState {
  return { ...state, tones: [...state.tones, tone].slice(-KEEP_TONES) };
}

/** Adds study time. Seconds in the same activity on the same day go into one entry. */
export function addStudyTime(state: AppState, entry: { day: number; at: number; lang: Lang; skill: Skill; seconds: number; device: string }): AppState {
  const { device, seconds, ...rest } = entry;
  const id = `${rest.day}-${rest.lang}-${rest.skill}-${device}`;
  const existing = state.sessions.find((session) => session.id === id);
  const updated: StudySession = { ...rest, id, seconds: (existing?.seconds ?? 0) + seconds };
  return { ...state, sessions: [...state.sessions.filter((session) => session.id !== id), updated] };
}

export function toggleFavorite(state: AppState, id: string, now: number): AppState {
  const favorites = state.favorites.includes(id) ? state.favorites.filter((item) => item !== id) : [...state.favorites, id];
  return { ...state, favorites, changed: { ...state.changed, [`fav:${id}`]: now } };
}

export function saveConversation(state: AppState, conversation: Conversation): AppState {
  if (!state.settings.keepConversations) return state;
  const others = state.conversations.filter((item) => item.id !== conversation.id);
  return { ...state, conversations: [conversation, ...others].slice(0, KEEP_CONVERSATIONS) };
}

export function deleteConversations(state: AppState, ids: string[]): AppState {
  return {
    ...state,
    conversations: state.conversations.filter((item) => !ids.includes(item.id)),
    deletedConversations: [...new Set([...state.deletedConversations, ...ids])],
  };
}

export const recordUsage = (state: AppState, usage: UsageRecord): AppState => ({ ...state, usage: [...state.usage, usage] });

export function moveSession(state: AppState, from: number, to: number | null, now: number): AppState {
  const { [from]: _removed, ...rest } = state.moves;
  return { ...state, moves: to === null ? rest : { ...rest, [from]: to }, changed: { ...state.changed, [`move:${from}`]: now } };
}
