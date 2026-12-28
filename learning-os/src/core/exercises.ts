import type { Sound } from '../content/zh/foundation-types';
import { splitTone, withTone, type Tone } from './pinyin';
import type { Phrase, ReadingQuestion, Token, Word } from './types';

type Random = () => number;
export interface Option { text?: string; reading?: string; label?: string; label2?: string }
export type Question =
  | { kind: 'choice'; id: string; prompt: { vi: string; en: string }; audio?: string; hint?: Option; options: Option[]; answer: number; review?: Phrase | Word; why?: { vi: string; en: string } }
  | { kind: 'arrange'; id: string; prompt: { vi: string; en: string }; hint: { vi: string; en: string }; tokens: Token[]; item: Phrase }
  | { kind: 'type'; id: string; prompt: { vi: string; en: string }; hint?: { vi: string; en: string }; audio?: string; item: Pick<Phrase, 'text' | 'reading' | 'vi' | 'en'>; blank?: { before: string; after: string } };

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  return items.map((item) => ({ item, key: random() })).sort((a, b) => a.key - b.key).map(({ item }) => item);
}

/** Mixes the options of a hand-written question, so the position of the answer gives nothing away. */
export function mixOptions(question: Question, random: Random = Math.random): Question {
  if (question.kind !== 'choice') return question;
  const right = question.options[question.answer]!;
  const options = shuffle(question.options, random);
  return { ...question, options, answer: options.indexOf(right) };
}

const P = {
  zhVi: { vi: 'Từ này nghĩa là gì?', en: 'What does this word mean?' },
  viZh: { vi: 'Chọn từ tiếng Hoa có nghĩa này', en: 'Pick the Chinese word' },
  hearMeaning: { vi: 'Nghe và chọn nghĩa', en: 'Listen and pick the meaning' },
  hearText: { vi: 'Nghe và chọn chữ đúng', en: 'Listen and pick the characters' },
  hearSentence: { vi: 'Nghe và chọn câu bạn vừa nghe', en: 'Listen and pick the sentence you heard' },
  arrange: { vi: 'Ghép thành câu', en: 'Put the words in order' },
  type: { vi: 'Viết câu này (chữ Hán hoặc pinyin)', en: 'Write this sentence (characters or pinyin)' },
  dictation: { vi: 'Nghe và chép lại (chữ Hán hoặc pinyin)', en: 'Dictation (characters or pinyin)' },
  missing: { vi: 'Nghe và điền từ còn thiếu', en: 'Listen and fill in the missing word' },
  tone: { vi: 'Bạn nghe thấy thanh mấy?', en: 'Which tone do you hear?' },
  pair: { vi: 'Bạn nghe thấy âm nào?', en: 'Which one do you hear?' },
};

/** Mixes one right answer with distractors that are neither the same sound nor the same meaning. */
function choose<T extends { text: string; reading: string; vi: string; en: string }>(item: T, pool: readonly T[], random: Random, count = 4) {
  const wrong = shuffle(pool.filter((other) => other.reading !== item.reading && other.vi !== item.vi && other.en !== item.en), random)
    .filter((other, i, all) => all.findIndex((same) => same.vi === other.vi || same.reading === other.reading) === i);
  const options = shuffle([item, ...wrong.slice(0, count - 1)], random);
  return { options, answer: options.indexOf(item) };
}

const face = (item: { text: string; reading: string }): Option => ({ text: item.text, reading: item.reading });
const meaning = (item: { vi: string; en: string }): Option => ({ label: item.vi, label2: item.en });

/** All directions between Chinese, Vietnamese and English. */
export function vocabQuiz(words: readonly Word[], pool: readonly Word[], random: Random = Math.random): Question[] {
  return shuffle(words, random).map((word, i) => {
    const { options, answer } = choose(word, pool, random);
    const base = { kind: 'choice' as const, id: `v-${word.id}`, answer, review: word };
    switch (i % 4) {
      case 0: return { ...base, prompt: P.zhVi, hint: face(word), options: options.map((item) => ({ label: item.vi })) };
      case 1: return { ...base, prompt: P.viZh, hint: { label: word.vi }, options: options.map(face) };
      case 2: return { ...base, prompt: P.zhVi, hint: face(word), options: options.map((item) => ({ label: item.en })) };
      default: return { ...base, prompt: P.viZh, hint: { label: word.en }, options: options.map(face) };
    }
  });
}

const typedWord = (item: Phrase) => item.tokens.filter((token) => token.reading);

export function listeningQuiz(words: readonly Word[], sentences: readonly Phrase[], random: Random = Math.random): Question[] {
  const wordItems = shuffle(words, random).slice(0, 6).map((word, i): Question => {
    const { options, answer } = choose(word, words, random);
    const isText = i % 2 === 1;
    return { kind: 'choice', id: `lw-${word.id}`, prompt: isText ? P.hearText : P.hearMeaning, audio: word.text, options: options.map(isText ? face : meaning), answer, review: word };
  });
  const sentenceItems = shuffle(sentences, random).slice(0, 4).map((item, i): Question => {
    const { options, answer } = choose(item, sentences, random);
    return { kind: 'choice', id: `ls-${i}`, prompt: P.hearSentence, audio: item.text, options: options.map(face), answer, review: item };
  });
  const missing = shuffle(sentences.filter((item) => typedWord(item).length >= 3), random).slice(0, 2).map((item, i): Question => {
    const target = shuffle(typedWord(item), random)[0]!;
    const at = item.tokens.indexOf(target);
    const text = (tokens: Token[]) => tokens.map((token) => token.text).join('');
    return {
      kind: 'type', id: `lm-${i}`, prompt: P.missing, audio: item.text, hint: { vi: item.vi, en: item.en },
      item: { text: target.text, reading: target.reading!, vi: item.vi, en: item.en },
      blank: { before: text(item.tokens.slice(0, at)), after: text(item.tokens.slice(at + 1)) },
    };
  });
  const shortest = [...sentences].sort((a, b) => a.text.length - b.text.length).slice(0, 2);
  const dictation = shortest.map((item, i): Question => ({ kind: 'type', id: `ld-${i}`, prompt: P.dictation, audio: item.text, item }));
  return [...wordItems, ...sentenceItems, ...missing, ...dictation];
}

export function writingQuiz(sentences: readonly Phrase[], random: Random = Math.random): Question[] {
  const arrange = sentences.filter((item) => typedWord(item).length >= 3).map((item, i): Question => ({
    kind: 'arrange', id: `wa-${i}`, prompt: P.arrange, hint: { vi: item.vi, en: item.en }, tokens: shuffle(typedWord(item), random), item,
  }));
  const type = sentences.map((item, i): Question => ({ kind: 'type', id: `wt-${i}`, prompt: P.type, hint: { vi: item.vi, en: item.en }, item }));
  return [...arrange, ...type];
}

export function readingQuiz(questions: readonly ReadingQuestion[], random: Random = Math.random): Question[] {
  return questions.map((item, i) => mixOptions({
    kind: 'choice', id: `r-${i}`, prompt: { vi: item.question, en: item.questionEn }, answer: item.answer,
    options: item.options.map((option) => (option.text ? { text: option.text, reading: option.reading } : { label: option.vi, label2: option.en })),
  }, random));
}

const isPlainTone = (tone: Tone): tone is 1 | 2 | 3 | 4 => tone !== 5;

/** "Which tone?" for single syllables; the four choices show the same syllable in every tone. */
export function toneQuiz(sounds: readonly Sound[], count: number, random: Random = Math.random): Question[] {
  const single = sounds.filter((sound) => [...sound.hanzi].length === 1 && isPlainTone(splitTone(sound.pinyin).tone));
  const rounds = Array.from({ length: Math.ceil(count / Math.max(1, single.length)) }, () => shuffle(single, random)).flat();
  return rounds.slice(0, count).map((sound, i) => {
    const { base, tone } = splitTone(sound.pinyin);
    return {
      kind: 'choice', id: `t-${i}-${sound.hanzi}`, prompt: P.tone, audio: sound.hanzi, answer: tone - 1,
      options: ([1, 2, 3, 4] as const).map((item) => ({ label: `Thanh ${item}`, label2: withTone(base, item) })),
      why: { vi: `${sound.hanzi} ${sound.pinyin}: ${sound.vi}`, en: `${sound.hanzi} ${sound.pinyin}: ${sound.en}` },
    };
  });
}

export function pairQuiz(pairs: readonly [Sound, Sound][], count: number, random: Random = Math.random): Question[] {
  const audible = pairs.filter(([a, b]) => a.hanzi !== b.hanzi);
  const rounds = Array.from({ length: Math.ceil(count / Math.max(1, audible.length)) }, () => shuffle(audible, random)).flat();
  return rounds.slice(0, count).map((pair, i) => {
    const answer = random() < 0.5 ? 0 : 1;
    const heard = pair[answer];
    return {
      kind: 'choice', id: `p-${i}-${heard.hanzi}`, prompt: P.pair, audio: heard.hanzi, answer,
      options: pair.map((sound) => ({ label: sound.pinyin })),
      why: { vi: `${heard.hanzi} ${heard.pinyin}: ${heard.vi}`, en: `${heard.hanzi} ${heard.pinyin}: ${heard.en}` },
    };
  });
}

export interface QuizSession { queue: Question[]; total: number; firstTry: number; missed: string[] }

/** A wrong answer sends the question to the back of the queue; only first tries count for the score. */
export const startQuiz = (questions: Question[]): QuizSession => ({ queue: questions, total: questions.length, firstTry: 0, missed: [] });

export function answerQuiz(session: QuizSession, isCorrect: boolean): QuizSession {
  const [current, ...rest] = session.queue;
  if (!current) return session;
  const isRetry = session.missed.includes(current.id);
  return {
    ...session,
    queue: isCorrect ? rest : [...rest, current],
    firstTry: session.firstTry + (isCorrect && !isRetry ? 1 : 0),
    missed: isCorrect || isRetry ? session.missed : [...session.missed, current.id],
  };
}

export const quizScore = ({ total, firstTry }: Pick<QuizSession, 'total' | 'firstTry'>): number => (total === 0 ? 0 : Math.round((firstTry / total) * 100));
