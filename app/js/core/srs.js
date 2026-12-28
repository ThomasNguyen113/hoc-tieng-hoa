/** Ôn tập giãn cách: nhớ được thì lần ôn sau xa hơn, quên thì quay về đầu. */
const INTERVAL_DAYS = [1, 2, 4, 8, 16, 32, 64];
const DAY_MS = 86_400_000;

/** Số thứ tự ngày theo lịch địa phương. */
export function dayNumber(date) {
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

export function newCard(today) {
  return { box: 0, due: today + INTERVAL_DAYS[0] };
}

export function reviewCard(card, isRemembered, today) {
  const box = isRemembered ? Math.min(card.box + 1, INTERVAL_DAYS.length - 1) : 0;
  return { box, due: today + INTERVAL_DAYS[box] };
}

export function dueIds(cards, today) {
  return Object.entries(cards)
    .filter(([, card]) => card.due <= today)
    .sort(([, a], [, b]) => a.due - b.due)
    .map(([id]) => id);
}
