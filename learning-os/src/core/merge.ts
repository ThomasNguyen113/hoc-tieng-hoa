import type { AppState, StepResult } from './state';
import type { StoredCard } from './srs';

const union = <T>(a: T[], b: T[], key: (item: T) => string, pick: (x: T, y: T) => T = (x) => x): T[] => {
  const merged = new Map(a.map((item) => [key(item), item]));
  b.forEach((item) => {
    const existing = merged.get(key(item));
    merged.set(key(item), existing === undefined ? item : pick(existing, item));
  });
  return [...merged.values()];
};

/** Only real entries: a key such as "toString" must not find what every object inherits. */
const own = <T>(record: Record<string, T>, id: string): T | undefined => (Object.hasOwn(record, id) ? record[id] : undefined);

const mergeRecords = <T>(a: Record<string, T>, b: Record<string, T>, pick: (x: T, y: T) => T): Record<string, T> => (
  Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((id) => {
    const [x, y] = [own(a, id), own(b, id)];
    return [id, x === undefined ? y! : y === undefined ? x : pick(x, y)];
  })));

const betterStep = (x: StepResult, y: StepResult) => {
  if (Boolean(x.selfRated) !== Boolean(y.selfRated)) return x.selfRated ? y : x;
  return y.score > x.score ? y : x;
};
const laterCard = (x: StoredCard, y: StoredCard): StoredCard => {
  const newer = (y.last_review ?? '') > (x.last_review ?? '') ? y : x;
  return { ...newer, modes: [...new Set([...x.modes, ...y.modes])] };
};
const byTime = <T extends { at: number }>(items: T[]) => [...items].sort((x, y) => x.at - y.at);

/** Joins two sets that also allow removal: for each entry the side that changed it last decides; unknown times keep it. */
function mergeRemovable<T>(kind: string, a: AppState, b: AppState, of: (state: AppState) => Record<string, T>): Record<string, T> {
  const [x, y] = [of(a), of(b)];
  const ids = [...new Set([...Object.keys(x), ...Object.keys(y)])].sort();
  return Object.fromEntries(ids.flatMap((id) => {
    const [timeA, timeB] = [own(a.changed, `${kind}:${id}`) ?? 0, own(b.changed, `${kind}:${id}`) ?? 0];
    const value = timeA > timeB ? own(x, id) : timeB > timeA ? own(y, id) : own(x, id) ?? own(y, id);
    return value === undefined ? [] : [[id, value] as const];
  }));
}
const favoritesOf = (state: AppState) => Object.fromEntries(state.favorites.map((id) => [id, true]));

/** Joins the progress of two devices. Nothing learned on either side is lost, and the order does not matter. */
export function mergeStates(a: AppState, b: AppState): AppState {
  const newerSettings = b.settingsAt > a.settingsAt ? b : a;
  const deleted = [...new Set([...a.deletedConversations, ...b.deletedConversations])].sort();
  const latestPlacement = [a.placement, b.placement].filter((item) => item !== null).sort((x, y) => y.day - x.day)[0] ?? null;
  return {
    version: 2,
    settings: newerSettings.settings,
    settingsAt: newerSettings.settingsAt,
    steps: mergeRecords(a.steps, b.steps, (x, y) => mergeRecords(x, y, betterStep)),
    cards: mergeRecords(a.cards, b.cards, laterCard),
    favorites: Object.keys(mergeRemovable('fav', a, b, favoritesOf)),
    sessions: byTime(union(a.sessions, b.sessions, (item) => item.id, (x, y) => (y.seconds > x.seconds ? y : x))),
    scores: byTime(union(a.scores, b.scores, (item) => `${item.at}-${item.lang}-${item.skill}-${item.source}`)),
    tones: byTime(union(a.tones, b.tones, (item) => `${item.at}-${item.hanzi}`)),
    speakerHz: newerSettings.speakerHz ?? a.speakerHz ?? b.speakerHz,
    placement: latestPlacement,
    moves: mergeRemovable('move', a, b, (state) => state.moves),
    changed: mergeRecords(a.changed, b.changed, Math.max),
    conversations: byTime(union(a.conversations, b.conversations, (item) => item.id, (x, y) => (y.turns.length > x.turns.length ? y : x)))
      .filter((item) => !deleted.includes(item.id)).reverse(),
    deletedConversations: deleted,
    usage: union(a.usage, b.usage, (item) => JSON.stringify(item)),
  };
}
