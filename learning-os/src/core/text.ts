import type { Phrase, Token } from './types';

/** Lower case, no punctuation, single spaces. */
export function normalizeText(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/['’]/g, '').replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim();
}

const compact = (value: string) => normalizeText(value).replace(/ /g, '');
const stripMarks = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '');

function editDistance<T>(a: T[], b: T[]): number {
  const first = Array.from({ length: b.length + 1 }, (_, i) => i);
  return a.reduce((previous, itemA, i) => {
    const row = [i + 1];
    b.forEach((itemB, j) => {
      row.push(Math.min(row[j]! + 1, previous[j + 1]! + 1, previous[j]! + (itemA === itemB ? 0 : 1)));
    });
    return row;
  }, first)[b.length]!;
}

const DIGITS = [...'零一二三四五六七八九'];
const UNITS = ['', '十', '百', '千'];

/** Speech recognisers write numbers as digits: 25 → 二十五, 180 → 一百八十. Long or zero-led runs are read digit by digit. */
function spellNumber(digits: string): string {
  if (digits.length > 4 || digits.startsWith('0')) return [...digits].map((digit) => DIGITS[Number(digit)]).join('');
  const spelled = [...digits].map((digit, i) => {
    const unit = UNITS[digits.length - 1 - i]!;
    return digit === '0' ? '零' : DIGITS[Number(digit)] + unit;
  }).join('').replace(/零+/g, '零').replace(/零$/, '');
  return digits.length === 2 && digits.startsWith('1') ? spelled.slice(1) : spelled;
}

/** Reduces spellings that sound the same, which no recogniser can tell apart, to one form. */
export const asSpoken = (value: string): string => compact(value)
  .replace(/\d+/g, spellNumber).replace(/[她它]/g, '他').replace(/幺/g, '一').replace(/两/g, '二');

/** Similarity 0–1: by character for Chinese, by word for English. */
export function similarity(target: string, heard: string, lang: 'zh' | 'en' = 'zh'): number {
  const split = (value: string) => (lang === 'zh' ? [...asSpoken(value)] : normalizeText(value).split(' ').filter(Boolean));
  const [a, b] = [split(target), split(heard)];
  const longest = Math.max(a.length, b.length);
  return longest === 0 ? 0 : 1 - editDistance(a, b) / longest;
}

/** Marks each word of the model sentence as heard or not. */
export function matchTokens(tokens: Token[], heard: string): { token: Token; isHeard: boolean }[] {
  let rest = asSpoken(heard);
  return tokens.filter((token) => token.reading).map((token) => {
    const needle = asSpoken(token.text);
    const isHeard = needle !== '' && rest.includes(needle);
    if (isHeard) rest = rest.replace(needle, '|');
    return { token, isHeard };
  });
}

/** English sentence as tokens, for the same word-by-word feedback. */
export function matchWords(sentence: string, heard: string): { token: Token; isHeard: boolean }[] {
  const pool = normalizeText(heard).split(' ');
  return sentence.split(/\s+/).map((word) => {
    const at = pool.indexOf(normalizeText(word));
    if (at >= 0) pool.splice(at, 1);
    return { token: { text: word }, isHeard: at >= 0 };
  });
}

const plainPinyin = (value: string) => compact(stripMarks(value)).replace(/[1-5]/g, '').replace(/v/g, 'u');

/** Accepts characters, pinyin with or without marks, or numbered pinyin. */
export function isTypedCorrect(input: string, sentence: Pick<Phrase, 'text' | 'reading'>): boolean {
  const typed = compact(input);
  return typed !== '' && (typed === compact(sentence.text) || plainPinyin(input) === plainPinyin(sentence.reading));
}

export function isEnglishCorrect(input: string, model: string): boolean {
  const expand = (value: string) => normalizeText(value.replace(/’/g, "'")
    .replace(/\bcan't\b/gi, 'cannot').replace(/n't\b/gi, ' not').replace(/'re\b/gi, ' are')
    .replace(/'m\b/gi, ' am').replace(/'ll\b/gi, ' will').replace(/'ve\b/gi, ' have')).replace(/can not/g, 'cannot');
  return normalizeText(input) !== '' && expand(input) === expand(model);
}
