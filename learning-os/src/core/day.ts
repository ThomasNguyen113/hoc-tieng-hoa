const DAY_MS = 86_400_000;

/** Local calendar day as a whole number, so a session at 23:50 stays on its own day. */
export function dayOf(date: Date): number {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / DAY_MS);
}

export const dateOfDay = (day: number): Date => new Date(day * DAY_MS + new Date(day * DAY_MS).getTimezoneOffset() * 60_000 + DAY_MS / 2);

/** Monday = 0 … Sunday = 6. Day 0 (1 January 1970) was a Thursday. */
export const weekday = (day: number): number => (((day + 3) % 7) + 7) % 7;
