import { describe, expect, test } from 'vitest';
import { BUSINESS_COURSES, SCENARIOS } from '../src/content/business';
import { ENGLISH_LESSONS, ENGLISH_MODULES, PLACEMENT_ITEMS } from '../src/content/en';
import { FOUNDATION, HSK1_LESSONS } from '../src/content/zh';
import { CHINESE_WORDS } from '../src/content/library';
import { checkTurn } from '../src/core/scenario';
import { splitTone, syllables, withTone } from '../src/core/pinyin';
import type { Phrase, Token } from '../src/core/types';

const sounds = FOUNDATION.flatMap((module) => [
  ...(module.say ?? []),
  ...module.sections.flatMap((section) => {
    if (section.kind === 'sounds') return section.sounds;
    if (section.kind === 'pairs') return section.pairs.flat();
    return section.kind === 'characters' ? section.characters : [];
  }),
]);
const phrases: Phrase[] = [
  ...FOUNDATION.flatMap((module) => module.sections.flatMap((section) => (section.kind === 'phrases' ? section.phrases : []))),
  ...HSK1_LESSONS.flatMap((lesson) => [...lesson.sentences, ...lesson.dialogue, ...lesson.reading.lines, ...lesson.grammar.flatMap((point) => point.examples)]),
  ...BUSINESS_COURSES.flatMap((course) => [...course.dialogue, ...course.reading.lines, ...course.writing.model, ...course.words.map((word) => word.example!)]),
  ...SCENARIOS.flatMap((scenario) => scenario.turns.flatMap((turn) => [turn.partner, turn.model])),
];
const readings: Token[] = [
  ...phrases.flatMap((item) => item.tokens.filter((token) => token.reading)),
  ...sounds.map((sound) => ({ text: sound.hanzi, reading: sound.pinyin })),
  ...CHINESE_WORDS,
];
/** 儿 at the end of a word is written -r and adds no syllable. */
const spoken = (text: string) => [...text].filter((char, i) => !(char === '儿' && i > 0));

describe('Chinese content', () => {
  test('every reading is valid pinyin with one syllable per character', () => {
    const wrong = readings.filter(({ text, reading }) => {
      const parts = syllables(text.endsWith('儿') ? reading!.replace(/r$/, '') : reading!);
      return parts === null || parts.length !== spoken(text).length;
    }).map(({ text, reading }) => `${text} ${reading}`);
    expect([...new Set(wrong)]).toEqual([]);
  });

  test('tone marks stand on the right vowel', () => {
    const wrong = readings.flatMap(({ text, reading }) => (syllables(text.endsWith('儿') ? reading!.replace(/r$/, '') : reading!) ?? []))
      .filter((part) => { const { base, tone } = splitTone(part); return withTone(base, tone) !== part; });
    expect([...new Set(wrong)]).toEqual([]);
  });

  test('the same word is always read the same way, except where the reading really changes', () => {
    const allowed = new Set(['不', '一', '一百', '东西', '个', '爸', '还', '都']);
    const seen = new Map<string, Set<string>>();
    readings.forEach(({ text, reading }) => {
      seen.set(text, (seen.get(text) ?? new Set()).add(reading!.toLowerCase().replace(/\s/g, '')));
    });
    const mixed = [...seen].filter(([text, set]) => set.size > 1 && !allowed.has(text)).map(([text, set]) => `${text}: ${[...set].join(', ')}`);
    expect(mixed).toEqual([]);
  });

  test('不 and 一 follow the tone-change rules', () => {
    const wrong = phrases.flatMap((item) => item.tokens.flatMap((token, i) => {
      const next = item.tokens[i + 1]?.reading;
      if (!next || !['不', '一'].includes(token.text)) return [];
      if (item.text.includes('听不懂') || /[星第]/.test(item.tokens[i - 1]?.text ?? '')) return [];
      const nextTone = next === 'ge' ? 4 : splitTone(syllables(next)![0]!).tone;
      const expected = nextTone === 4 ? 2 : 4;
      return splitTone(token.reading!).tone === expected ? [] : [`${item.text} (${token.reading} ${next})`];
    }));
    expect(wrong).toEqual([]);
  });

  test('uses simplified characters only and has both translations everywhere', () => {
    const traditional = /[們國學習說話電點鐘產質檢驗報價訂單這個來對開關門車東專業務經縣處發貨運費錢買賣]/;
    expect(phrases.filter((item) => traditional.test(item.text)).map((item) => item.text)).toEqual([]);
    expect(phrases.filter((item) => !item.vi.trim() || !item.en.trim())).toEqual([]);
    expect(sounds.filter((sound) => !sound.vi || !sound.en)).toEqual([]);
  });

  test('word ids are unique', () => {
    expect(new Set(CHINESE_WORDS.map((word) => word.id)).size).toBe(CHINESE_WORDS.length);
    expect(new Set(CHINESE_WORDS.map((word) => word.text)).size).toBe(CHINESE_WORDS.length);
  });

  test('covers what the specification asks for', () => {
    expect(FOUNDATION).toHaveLength(14);
    expect(BUSINESS_COURSES).toHaveLength(7);
    expect(SCENARIOS).toHaveLength(10);
    BUSINESS_COURSES.forEach((course) => {
      expect(course.words.length).toBeGreaterThanOrEqual(12);
      expect(SCENARIOS.some((scenario) => scenario.id === course.scenario)).toBe(true);
    });
  });

  test('each model answer in a scenario covers all of its own ideas', () => {
    const failing = SCENARIOS.flatMap((scenario) => scenario.turns
      .filter((turn) => checkTurn(turn, turn.model.text).score !== 100).map((turn) => `${scenario.id}: ${turn.model.text}`));
    expect(failing).toEqual([]);
  });
});

describe('answers and English content', () => {
  test('every answer index points at an option', () => {
    const items: { options: unknown[]; answer: number }[] = [
      ...FOUNDATION.flatMap((module) => module.check), ...HSK1_LESSONS.flatMap((lesson) => lesson.reading.questions),
      ...BUSINESS_COURSES.flatMap((course) => course.reading.questions), ...PLACEMENT_ITEMS,
      ...ENGLISH_LESSONS.flatMap((lesson) => [lesson.listening, ...lesson.practice]),
    ];
    expect(items.filter((item) => item.options[item.answer] === undefined)).toEqual([]);
    expect(items.filter((item) => new Set(item.options.map((option) => JSON.stringify(option))).size !== item.options.length)).toEqual([]);
  });

  test('twelve English modules, each with a B1 and a B2 lesson', () => {
    expect(ENGLISH_MODULES).toHaveLength(12);
    ENGLISH_MODULES.forEach((_, i) => {
      expect(ENGLISH_LESSONS.filter((lesson) => lesson.module === i + 1).map((lesson) => lesson.level)).toEqual(['B1', 'B2']);
    });
  });

  test('English expression ids are unique', () => {
    const ids = ENGLISH_LESSONS.flatMap((lesson) => lesson.expressions.map((item) => item.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('the placement bank has two items per area and level', () => {
    const groups = new Map<string, number>();
    PLACEMENT_ITEMS.forEach((item) => groups.set(`${item.area}-${item.level}`, (groups.get(`${item.area}-${item.level}`) ?? 0) + 1));
    expect(groups.size).toBe(20);
    expect([...groups.values()].every((count) => count === 2)).toBe(true);
  });
});
