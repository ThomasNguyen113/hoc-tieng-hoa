/** Bỏ hoa/thường, dấu câu và khoảng trắng thừa để so sánh hai câu. */
export function normalizeText(value) {
  return value.normalize('NFKC').toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[\p{P}\p{S}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const compact = (value) => normalizeText(value).replace(/ /g, '');
const stripMarks = (value) => value.normalize('NFD').replace(/\p{M}/gu, '');

function editDistance(a, b) {
  const first = Array.from({ length: b.length + 1 }, (_, i) => i);
  return a.reduce((prev, charA, i) => b.reduce(
    (row, charB, j) => [
      ...row,
      Math.min(row[j] + 1, prev[j + 1] + 1, prev[j] + (charA === charB ? 0 : 1)),
    ],
    [i + 1],
  ), first)[b.length];
}

const DIGITS = [...'零一二三四五六七八九'];

/** Máy nhận dạng hay viết số bằng chữ số: 25 → 二十五; dãy dài như số điện thoại đọc từng số. */
function spellNumber(digits) {
  const [tens, ones] = digits;
  if (digits.length !== 2 || tens === '0') return [...digits].map((d) => DIGITS[d]).join('');
  return `${tens === '1' ? '' : DIGITS[tens]}十${ones === '0' ? '' : DIGITS[ones]}`;
}

/** Đưa về dạng chung những chữ đọc giống nhau mà máy không thể phân biệt. */
const asSpoken = (value) => compact(value)
  .replace(/\d+/g, spellNumber)
  .replace(/[她它]/g, '他')
  .replace(/幺/g, '一');

/** Độ giống nhau từ 0 đến 1. */
export function similarity(target, heard) {
  const a = [...asSpoken(target)];
  const b = [...asSpoken(heard)];
  const longest = Math.max(a.length, b.length);
  return longest === 0 ? 0 : 1 - editDistance(a, b) / longest;
}

/** Từng từ của câu mẫu, kèm việc máy có nghe thấy từ đó hay không. */
export function matchTokens(tokens, heard) {
  return tokens.reduce(({ rest, result }, token) => {
    const needle = asSpoken(token.text);
    const isHeard = rest.includes(needle);
    return {
      rest: isHeard ? rest.replace(needle, '|') : rest,
      result: [...result, { token, isHeard }],
    };
  }, { rest: asSpoken(heard), result: [] }).result;
}

/** Pinyin gõ bằng bàn phím thường: không dấu, có thể kèm số thanh, v thay cho ü. */
const plainPinyin = (value) => compact(stripMarks(value)).replace(/[1-5]/g, '').replace(/v/g, 'u');

/** Câu gõ vào có đúng không: nhận chữ Hán hoặc pinyin. */
export function isTypedCorrect(input, sentence) {
  const typed = compact(input);
  return typed !== ''
    && (typed === compact(sentence.text) || plainPinyin(input) === plainPinyin(sentence.reading));
}
