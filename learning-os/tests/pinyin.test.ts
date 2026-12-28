import { expect, test } from 'vitest';
import { splitTone, spokenTones, syllables, withTone } from '../src/core/pinyin';
import { phrase } from '../src/core/notation';

test.each([['nǐ', 'ni', 3], ['nǚ', 'nü', 3], ['ma', 'ma', 5], ['Zhì', 'zhi', 4]])('splits %s', (input, base, tone) => {
  expect(splitTone(input)).toEqual({ base, tone });
});

test.each([['hao', 3, 'hǎo'], ['gou', 3, 'gǒu'], ['gui', 4, 'guì'], ['liu', 2, 'liú'], ['nü', 3, 'nǚ'], ['ma', 5, 'ma']])(
  'marks %s tone %i', (base, tone, marked) => expect(withTone(base, tone as 1)).toBe(marked));

test.each([
  ['gōngzuò', ['gōng', 'zuò']], ['zhìliàng', ['zhì', 'liàng']], ["nǚ'ér", ['nǚ', 'ér']],
  ['fāng’àn', ['fāng', 'àn']], ['xiànzài', ['xiàn', 'zài']], ['yīnggāi', ['yīng', 'gāi']], ['jiǎnchá', ['jiǎn', 'chá']],
])('splits %s into syllables', (word, parts) => expect(syllables(word)).toEqual(parts));

test('rejects a misspelled syllable', () => expect(syllables('zhuq')).toBeNull());

test('two third tones: the first is spoken as a second tone', () => {
  expect(spokenTones([3, 3])).toEqual([2, 3]);
  expect(spokenTones([3, 1])).toEqual([3, 1]);
});

test('compact notation builds text and readable pinyin', () => {
  const result = phrase('你/nǐ 好/hǎo ！ 我/wǒ 姓/xìng 阮/Ruǎn 。', '', '');
  expect(result.text).toBe('你好！我姓阮。');
  expect(result.reading).toBe('Nǐ hǎo! Wǒ xìng Ruǎn.');
  expect(() => phrase('你好', '', '')).toThrow(/Bad notation/);
});
