export type Tone = 1 | 2 | 3 | 4 | 5;

const MARKS: Record<string, Tone> = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
const MARK_OF: Record<number, string> = { 1: '\u0304', 2: '\u0301', 3: '\u030c', 4: '\u0300' };

export const INITIALS = [
  'zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's',
] as const;

/** Every final as it is spelled in a full syllable. */
const FINALS = new Set([
  'a', 'o', 'e', 'ai', 'ei', 'ao', 'ou', 'an', 'en', 'ang', 'eng', 'ong', 'er', 'i', 'ia', 'ie', 'iao', 'iu',
  'ian', 'in', 'iang', 'ing', 'iong', 'u', 'ua', 'uo', 'uai', 'ui', 'uan', 'un', 'uang', 'ueng', 'ü', 'üe',
  'üan', 'ün', 'ue',
]);
const ZERO_INITIAL = new Set([
  'a', 'o', 'e', 'ai', 'ei', 'ao', 'ou', 'an', 'en', 'ang', 'eng', 'er', 'yi', 'ya', 'yo', 'ye', 'yao', 'you', 'yan', 'yin',
  'yang', 'ying', 'yong', 'wu', 'wa', 'wo', 'wai', 'wei', 'wan', 'wen', 'wang', 'weng', 'yu', 'yue', 'yuan', 'yun',
]);

/** Splits "nǐ" into { base: "ni", tone: 3 }. ü keeps its dots. */
export function splitTone(syllable: string): { base: string; tone: Tone } {
  const parts = [...syllable.normalize('NFD')];
  const mark = parts.find((part) => part in MARKS);
  const base = parts.filter((part) => !(part in MARKS)).join('').normalize('NFC').toLowerCase();
  return { base, tone: mark ? MARKS[mark]! : 5 };
}

export function isSyllable(base: string): boolean {
  if (ZERO_INITIAL.has(base)) return true;
  const initial = INITIALS.find((item) => base.startsWith(item));
  return initial !== undefined && FINALS.has(base.slice(initial.length));
}

/** Puts the tone mark on the right vowel: a/e first, then the o of "ou", otherwise the last vowel. */
export function withTone(base: string, tone: Tone): string {
  if (tone === 5) return base;
  const letters = [...base];
  const strong = letters.findIndex((letter) => letter === 'a' || letter === 'e');
  const ou = base.indexOf('ou');
  const last = letters.reduce((found, letter, i) => ('iouü'.includes(letter) ? i : found), -1);
  const at = strong >= 0 ? strong : ou >= 0 ? ou : last;
  return letters.map((letter, i) => (i === at ? (letter + MARK_OF[tone]).normalize('NFC') : letter)).join('');
}

/** Splits a written word ("gōngzuò", "nǚ'ér") into syllables; null when it is not valid pinyin. */
export function syllables(word: string): string[] | null {
  const chars = [...word.toLowerCase().normalize('NFC')].filter((char) => !/\s/.test(char));
  const search = (from: number): string[] | null => {
    if (from === chars.length) return [];
    if (["'", '’', '-'].includes(chars[from]!)) return search(from + 1);
    // Longest first, but a consonant that can open the next syllable belongs to that syllable.
    const lengths = [6, 5, 4, 3, 2, 1].filter((size) => from + size <= chars.length);
    const options = lengths.flatMap((size) => {
      const part = chars.slice(from, from + size).join('');
      if (!isSyllable(splitTone(part).base)) return [];
      const rest = search(from + size);
      return rest ? [[part, ...rest]] : [];
    });
    return options.find((option) => !option.slice(1).some(startsWithVowel)) ?? options[0] ?? null;
  };
  return search(0);
}

const startsWithVowel = (syllable: string) => /^[aoe]/.test(splitTone(syllable).base);

/** The tones actually spoken once third-tone sandhi is applied (written tones stay unchanged). */
export function spokenTones(tones: Tone[]): Tone[] {
  return tones.map((tone, i) => (tone === 3 && tones[i + 1] === 3 ? 2 : tone));
}
