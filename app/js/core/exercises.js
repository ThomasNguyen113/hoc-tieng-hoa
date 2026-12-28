const OPTION_COUNT = 4;
const MIN_ARRANGE_TOKENS = 3;
const WORDS_TO_HEAR = 6;

export function shuffle(items, random = Math.random) {
  return items
    .map((item) => ({ item, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map(({ item }) => item);
}

/** Bỏ lựa chọn đọc giống hệt hoặc trùng nghĩa với đáp án, vì khi đó có hai câu đúng. */
function choice({ prompt, item, pool, face, random }) {
  const wrong = pool.filter((other) => other.reading !== item.reading && other.vi !== item.vi);
  const options = shuffle([item, ...shuffle(wrong, random).slice(0, OPTION_COUNT - 1)], random);
  return { kind: 'choice', prompt, options, answer: item, face, item };
}

const PROMPTS = {
  word: ['Từ nào có nghĩa này?', 'Which word has this meaning?'],
  hearWord: ['Nghe và chọn nghĩa đúng', 'Listen and pick the meaning'],
  hearSentence: ['Nghe và chọn câu bạn vừa nghe', 'Listen and pick the sentence you heard'],
  arrange: ['Ghép thành câu có nghĩa', 'Put the words in order'],
  type: ['Viết câu này', 'Write this sentence'],
};

/** Kiểm tra nhanh sau khi xem thẻ từ: thấy nghĩa, chọn từ. */
export function buildVocabQuiz(lesson, random = Math.random) {
  return shuffle(lesson.vocab, random).map((item) => ({
    ...choice({ prompt: PROMPTS.word, item, pool: lesson.vocab, face: 'foreign', random }),
    hint: item,
  }));
}

/** Nghe từ rồi chọn nghĩa; nghe câu rồi chọn câu đã nghe. */
export function buildListening(lesson, random = Math.random) {
  const words = shuffle(lesson.vocab, random).slice(0, WORDS_TO_HEAR).map((item) => ({
    ...choice({ prompt: PROMPTS.hearWord, item, pool: lesson.vocab, face: 'meaning', random }),
    audio: item.text,
  }));
  const sentences = shuffle(lesson.sentences, random).map((item) => ({
    ...choice({ prompt: PROMPTS.hearSentence, item, pool: lesson.sentences, face: 'foreign', random }),
    audio: item.text,
  }));
  return [...words, ...sentences];
}

export function buildReading(lesson) {
  return lesson.reading.questions.map(({ question, questionEn, options, answer }) => ({
    kind: 'choice',
    prompt: [question, questionEn],
    options,
    answer: options[answer],
    face: options[answer].text ? 'foreign' : 'meaning',
  }));
}

/** Câu dài thì ghép từ trước, sau đó tự gõ. */
export function buildWriting(lesson, random = Math.random) {
  const arrange = lesson.sentences
    .filter((item) => item.tokens.length >= MIN_ARRANGE_TOKENS)
    .map((item) => ({
      kind: 'arrange', prompt: PROMPTS.arrange, hint: item, tokens: shuffle(item.tokens, random), item,
    }));
  const type = lesson.sentences.map((item) => ({
    kind: 'type', prompt: PROMPTS.type, hint: item, item,
  }));
  return [...arrange, ...type];
}

/** Hàng đợi câu hỏi: làm sai thì câu đó quay lại cuối hàng, điểm tính ở lần đầu. */
export function startSession(questions) {
  return { queue: questions, total: questions.length, firstTry: 0, missed: [] };
}

export function answerSession(session, isCorrect) {
  const [current, ...rest] = session.queue;
  const isRetry = session.missed.includes(current);
  return {
    ...session,
    queue: isCorrect ? rest : [...rest, current],
    firstTry: session.firstTry + (isCorrect && !isRetry ? 1 : 0),
    missed: isCorrect || isRetry ? session.missed : [...session.missed, current],
  };
}

export function sessionScore({ total, firstTry }) {
  return total === 0 ? 100 : Math.round((firstTry / total) * 100);
}
