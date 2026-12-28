import { CEFR, type Area, type Cefr, type EnglishLesson, type PlacementItem } from '../content/en/types';

export const AREAS: Area[] = ['grammar', 'vocabulary', 'listening', 'reading', 'business'];
const ITEMS_PER_AREA = 4;
const START: Cefr = 'B1';

export interface PlacementAnswer { itemId: string; area: Area; level: Cefr; isCorrect: boolean }

const step = (level: Cefr, by: number): Cefr => CEFR[Math.min(CEFR.length - 1, Math.max(1, CEFR.indexOf(level) + by))]!;

/** Picks the next question: one level up after a right answer, one down after a wrong one. */
export function nextItem(items: PlacementItem[], answers: PlacementAnswer[]): PlacementItem | null {
  const area = AREAS.find((candidate) => answers.filter((answer) => answer.area === candidate).length < ITEMS_PER_AREA);
  if (!area) return null;
  const given = answers.filter((answer) => answer.area === area);
  const last = given[given.length - 1];
  const target = last ? step(last.level, last.isCorrect ? 1 : -1) : START;
  const unused = items.filter((item) => item.area === area && !given.some((answer) => answer.itemId === item.id));
  const distance = (item: PlacementItem) => Math.abs(CEFR.indexOf(item.level) - CEFR.indexOf(target));
  return [...unused].sort((a, b) => distance(a) - distance(b))[0] ?? null;
}

export const placementLength = AREAS.length * ITEMS_PER_AREA;

/** The highest level answered right without a contradicting wrong answer at or below it. */
export function areaLevel(answers: PlacementAnswer[]): Cefr {
  const rank = (level: Cefr) => CEFR.indexOf(level);
  const passed = CEFR.filter((level) => {
    const right = answers.filter((answer) => answer.isCorrect && rank(answer.level) >= rank(level)).length;
    const wrong = answers.filter((answer) => !answer.isCorrect && rank(answer.level) <= rank(level)).length;
    return right > 0 && right > wrong;
  });
  return passed[passed.length - 1] ?? 'A1';
}

export function placementResult(answers: PlacementAnswer[]): { areas: Record<Area, Cefr>; overall: Cefr } {
  const areas = Object.fromEntries(AREAS.map((area) => [area, areaLevel(answers.filter((answer) => answer.area === area))])) as Record<Area, Cefr>;
  const ranks = AREAS.map((area) => CEFR.indexOf(areas[area])).sort((a, b) => a - b);
  return { areas, overall: CEFR[ranks[Math.floor(ranks.length / 2)]!]! };
}

/** Which measured area tells most about each kind of lesson. Speaking and writing are not measured by the test. */
const SOURCE: Record<EnglishLesson['focus'], Area> = {
  grammar: 'grammar', vocabulary: 'vocabulary', listening: 'listening', reading: 'reading', business: 'business',
  speaking: 'listening', pronunciation: 'listening', writing: 'grammar',
};

/**
 * Personal order of English lessons: weakest areas first, at the learner's level or the nearest above.
 * Lessons well below the measured level are left out.
 */
export function englishPath(lessons: EnglishLesson[], areas: Record<string, Cefr>): EnglishLesson[] {
  const rank = (level: Cefr) => CEFR.indexOf(level);
  const learner = (lesson: EnglishLesson) => rank(areas[SOURCE[lesson.focus]] ?? 'A2');
  return lessons
    .filter((lesson) => rank(lesson.level) >= Math.min(learner(lesson), rank('B2')))
    .map((lesson, i) => ({ lesson, i }))
    .sort((a, b) => rank(a.lesson.level) - rank(b.lesson.level) || learner(a.lesson) - learner(b.lesson) || a.i - b.i)
    .map(({ lesson }) => lesson);
}
