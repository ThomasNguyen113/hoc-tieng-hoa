import type { DialogueLine, Phrase, Token } from './types';

const PUNCTUATION = /^[\p{P}\p{S}]+$/u;
const LATIN_PUNCTUATION: Record<string, string> = {
  '，': ',', '。': '.', '？': '?', '！': '!', '、': ',', '：': ':', '；': ';',
};

/** "我们/wǒmen 开会/kāihuì 。" → tokens. Everything except punctuation must carry pinyin. */
export function parseTokens(notation: string): Token[] {
  return notation.trim().split(/\s+/).map((part) => {
    if (PUNCTUATION.test(part)) return { text: part };
    const [text, reading, extra] = part.split('/');
    if (!text || !reading || extra !== undefined) throw new Error(`Bad notation "${part}" in "${notation}"`);
    return { text, reading: reading.replace(/_/g, ' ') };
  });
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

function joinReading(tokens: Token[]): string {
  const joined = tokens.reduce((line, token) => {
    if (token.reading) return line === '' ? token.reading : `${line} ${token.reading}`;
    return line + [...token.text].map((mark) => LATIN_PUNCTUATION[mark] ?? mark).join('');
  }, '');
  return joined.replace(/(^|[.?!]\s*)(\p{L})/gu, (match) => match.toUpperCase());
}

export function phrase(notation: string, vi: string, en: string): Phrase {
  const tokens = parseTokens(notation);
  return { text: tokens.map((token) => token.text).join(''), reading: joinReading(tokens), vi, en, tokens };
}

export function line(speaker: string, notation: string, vi: string, en: string): DialogueLine {
  const [text, reading] = speaker.split('/');
  return { ...phrase(notation, vi, en), speaker: { text: text!, reading: capitalize(reading ?? '') } };
}
