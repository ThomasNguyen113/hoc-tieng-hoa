import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { FOUNDATION, HSK1_LESSONS } from '../src/content/zh';
import { CHINESE_WORDS } from '../src/content/library';

/** Collects the stroke data of every character taught in the app into one file, loaded only on the writing screen. */
const characters = new Set([
  ...CHINESE_WORDS.flatMap((word) => [...word.text]),
  ...HSK1_LESSONS.flatMap((lesson) => lesson.sentences.flatMap((item) => [...item.text])),
  ...FOUNDATION.flatMap((module) => module.sections.flatMap((section) => (section.kind === 'characters' ? section.characters.map((item) => item.hanzi) : []))),
].filter((char) => /\p{Script=Han}/u.test(char)));

const strokes = Object.fromEntries([...characters].sort().map((char) => {
  const data = JSON.parse(readFileSync(`node_modules/hanzi-writer-data/${char}.json`, 'utf8')) as { strokes: string[]; medians: number[][][] };
  return [char, { strokes: data.strokes, medians: data.medians }];
}));
writeFileSync('src/content/zh/strokes.json', JSON.stringify(strokes));
mkdirSync('public/licenses', { recursive: true });
writeFileSync('public/licenses/hanzi-writer-data.txt', readFileSync('node_modules/hanzi-writer-data/ARPHICPL.TXT', 'utf8'));
process.stdout.write(`${characters.size} characters\n`);
