/** Kiểm tra nội dung bài học; trả về danh sách lỗi (rỗng nghĩa là hợp lệ). */
const isText = (value) => typeof value === 'string' && value.trim() !== '';
const list = (value) => (Array.isArray(value) ? value : []);
const strip = (value) => value.replace(/[\p{P}\s]/gu, '');

function missing(object, fields, where) {
  return fields.filter((field) => !isText(object?.[field])).map((field) => `${where}: thiếu "${field}"`);
}

function duplicates(ids, where) {
  return ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `${where}: trùng id "${id}"`);
}

export function validateCourse(course) {
  const stages = list(course?.stages);
  const lessons = stages.flatMap((stage) => list(stage.lessons));
  const labels = ['title', 'titleEn', 'goal', 'goalEn'];
  return [
    ...missing(course, ['id', 'name', 'speechLang'], 'course'),
    ...(stages.length ? [] : ['course: chưa có chặng nào']),
    ...stages.flatMap((stage, i) => missing(stage, labels, `chặng ${i + 1}`)),
    ...lessons.flatMap((lesson, i) => missing(lesson, ['id', ...labels], `bài ${i + 1}`)),
    ...duplicates(lessons.map((lesson) => lesson.id), 'course'),
  ];
}

function validateLine(line, where) {
  const tokens = list(line?.tokens);
  const joined = tokens.map((token) => token.text).join('');
  return [
    ...missing(line, ['text', 'reading', 'vi', 'en'], where),
    ...tokens.flatMap((token) => missing(token, ['text', 'reading'], `${where}, từ`)),
    ...(isText(line?.text) && strip(joined) !== strip(line.text) ? [`${where}: "tokens" không ghép lại thành "text"`] : []),
  ];
}

const isOption = (option) => (isText(option?.text) && isText(option.reading))
  || (isText(option?.vi) && isText(option.en));

function validateQuestion(question, i) {
  const where = `câu hỏi ${i + 1}`;
  const options = list(question?.options);
  return [
    ...missing(question, ['question', 'questionEn'], where),
    ...(options.length > 1 && options.every(isOption) ? [] : [`${where}: lựa chọn không hợp lệ`]),
    ...(options[question?.answer] ? [] : [`${where}: đáp án không nằm trong lựa chọn`]),
  ];
}

export function validateLesson(lesson) {
  const parts = ['vocab', 'grammar', 'sentences', 'dialogue'];
  const lines = (items, name) => list(items).flatMap((line, i) => validateLine(line, `${name} ${i + 1}`));
  const reading = lesson?.reading;
  return [
    ...missing(lesson, ['id', 'title', 'titleEn'], 'bài học'),
    ...parts.filter((part) => list(lesson?.[part]).length === 0).map((part) => `bài học: "${part}" trống`),
    ...list(lesson?.vocab).flatMap((w, i) => missing(w, ['id', 'text', 'reading', 'vi', 'en'], `từ ${i + 1}`)),
    ...duplicates(list(lesson?.vocab).map((word) => word.id), 'vocab'),
    ...lines(lesson?.sentences, 'câu'),
    ...lines(lesson?.dialogue, 'hội thoại'),
    ...list(lesson?.dialogue).flatMap((line, i) => missing(line.speaker, ['text', 'reading'], `người nói ${i + 1}`)),
    ...list(lesson?.grammar).flatMap((g, i) => missing(g, ['title', 'explain', 'explainEn'], `ngữ pháp ${i + 1}`)),
    ...list(lesson?.grammar).flatMap((g, i) => lines(g.examples, `ngữ pháp ${i + 1}, ví dụ`)),
    ...missing(reading, ['title', 'titleEn'], 'bài đọc'),
    ...(list(reading?.lines).length ? [] : ['bài đọc: "lines" trống']),
    ...lines(reading?.lines, 'bài đọc, dòng'),
    ...(list(reading?.questions).length ? [] : ['bài đọc: chưa có câu hỏi']),
    ...list(reading?.questions).flatMap(validateQuestion),
  ];
}
