/** What the app and the server agree on for the tutor. No imports, so both sides can use the file. */
export type TutorMode = 'zh' | 'en' | 'tri';
export interface TutorTurn { from: 'learner' | 'tutor'; text: string }
export interface TutorProfile {
  level: string; english: string; explain: 'vi' | 'en';
  weakTones: number[]; difficultWords: string[]; recentLessons: string[];
}
export interface TutorRequest { mode: TutorMode; message: string; history: TutorTurn[]; profile: TutorProfile; topic?: string }
export interface TutorWord { text: string; reading: string; vi: string; en: string }
export interface TutorReply {
  text: string; reading: string; vi: string; en: string;
  correction: { said: string; better: string; why: string } | null;
  words: TutorWord[];
}
export interface TutorUsage { inputTokens: number; outputTokens: number; usd: number; left: number }

export const LIMITS = { message: 1000, turn: 2000, turns: 20, history: 8000, list: 20, item: 80 };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown, max: number): string => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const texts = (value: unknown): string[] => (Array.isArray(value) ? value.slice(0, LIMITS.list).map((item) => text(item, LIMITS.item)).filter(Boolean) : []);

/** The newest turns that fit in the allowance, so a long history cannot make a call dearer than what was booked. */
const newest = (turns: TutorTurn[]): TutorTurn[] => turns.filter((_, i) => (
  turns.slice(i).reduce((sum, turn) => sum + turn.text.length, 0) <= LIMITS.history));

/** Checks a request on the server; returns null when it cannot be used. */
export function parseRequest(input: unknown): TutorRequest | null {
  if (!isRecord(input) || !['zh', 'en', 'tri'].includes(String(input.mode))) return null;
  if (typeof input.message !== 'string' || input.message.length > LIMITS.message) return null;
  const message = input.message.trim();
  if (!message) return null;
  const profile = isRecord(input.profile) ? input.profile : {};
  const history = (Array.isArray(input.history) ? input.history : []).slice(-LIMITS.turns)
    .filter((turn): turn is Record<string, unknown> => isRecord(turn) && (turn.from === 'learner' || turn.from === 'tutor'))
    .map((turn) => ({ from: turn.from as TutorTurn['from'], text: text(turn.text, LIMITS.turn) }))
    .filter((turn) => turn.text !== '');
  return {
    mode: input.mode as TutorMode, message, history: newest(history), topic: text(input.topic, LIMITS.item) || undefined,
    profile: {
      level: text(profile.level, LIMITS.item) || 'Level 0', english: text(profile.english, 4) || 'unknown',
      explain: profile.explain === 'en' ? 'en' : 'vi',
      weakTones: Array.isArray(profile.weakTones) ? profile.weakTones.filter((tone): tone is number => [1, 2, 3, 4].includes(tone as number)) : [],
      difficultWords: texts(profile.difficultWords), recentLessons: texts(profile.recentLessons),
    },
  };
}

/** Checks a model answer, on the server and again in the app. */
export function parseReply(input: unknown): TutorReply | null {
  if (!isRecord(input) || typeof input.text !== 'string' || !input.text.trim()) return null;
  const correction = isRecord(input.correction) && text(input.correction.better, LIMITS.turn) !== ''
    ? { said: text(input.correction.said, LIMITS.turn), better: text(input.correction.better, LIMITS.turn), why: text(input.correction.why, LIMITS.turn) } : null;
  const words = (Array.isArray(input.words) ? input.words : []).filter(isRecord).slice(0, 5)
    .map((word) => ({ text: text(word.text, 40), reading: text(word.reading, 80), vi: text(word.vi, 200), en: text(word.en, 200) }))
    .filter((word) => word.text && word.vi);
  return { text: text(input.text, LIMITS.turn), reading: text(input.reading, LIMITS.turn), vi: text(input.vi, LIMITS.turn), en: text(input.en, LIMITS.turn), correction, words };
}

const string = { type: 'string' };
const object = (properties: Record<string, unknown>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
export const REPLY_SCHEMA = object({
  text: string, reading: string, vi: string, en: string,
  correction: { anyOf: [object({ said: string, better: string, why: string }), { type: 'null' }] },
  words: { type: 'array', items: object({ text: string, reading: string, vi: string, en: string }) },
});
