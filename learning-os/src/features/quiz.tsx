import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { answerQuiz, quizScore, startQuiz, type Option, type Question } from '../core/exercises';
import { isTypedCorrect } from '../core/text';
import type { Lang, Phrase, Token, Word } from '../core/types';
import { stopAudio } from '../services/speech';
import { Icon } from '../ui/icons';
import { Button, Card, IconButton, Meter, Notice, Row, Txt, interaction } from '../ui/kit';
import { useApp } from '../ui/store';
import { color, font, size, space } from '../ui/theme';
import { Meaning, PhraseView } from '../ui/zh';

function Face({ option, big, ink = color.text }: { option: Option; big?: boolean; ink?: string }) {
  const { state } = useApp();
  return (
    <View style={{ flexShrink: 1 }}>
      {option.text && <Txt lang="zh-CN" style={{ fontFamily: font.zh, fontSize: big ? size.h1 : size.h2, lineHeight: big ? 54 : 40, color: ink }}>{option.text}</Txt>}
      {option.reading && state.settings.showPinyin && <Txt s="small" c={color.muted}>{option.reading}</Txt>}
      {option.label && <Txt w="medium" s={big ? 'lead' : 'body'} c={ink}>{option.label}</Txt>}
      {option.label2 && <Txt s="small" c={color.muted}>{option.label2}</Txt>}
    </View>
  );
}

function AudioBar({ text, lang }: { text: string; lang: Lang }) {
  const { say, t } = useApp();
  useEffect(() => { say(text, lang); }, [text, lang, say]);
  return (
    <Row gap={space.m}>
      <IconButton big icon="play" label={t('Nghe lại', 'Play again')} onPress={() => say(text, lang)} />
      <Button small kind="secondary" label={t('Nghe chậm', 'Slow')} onPress={() => say(text, lang, 'slow')} />
      <Button small kind="secondary" label={t('Tốc độ tự nhiên', 'Natural speed')} onPress={() => say(text, lang, 'natural')} />
    </Row>
  );
}

function Choice({ question, picked, onPick }: { question: Extract<Question, { kind: 'choice' }>; picked: number | null; onPick: (i: number) => void }) {
  const look = (i: number) => {
    if (picked === null) return null;
    if (i === question.answer) return styles.right;
    return i === picked ? styles.wrong : styles.dim;
  };
  return (
    <View style={{ gap: space.s }}>
      {question.options.map((option, i) => (
        <Pressable key={i} role="button" disabled={picked !== null} onPress={() => onPick(i)} style={(s) => [styles.option, look(i), interaction(s)]}>
          <Face option={option} />
          {picked !== null && i === question.answer && <Icon name="check" color={color.green} />}
          {picked === i && i !== question.answer && <Icon name="close" color={color.red} />}
        </Pressable>
      ))}
    </View>
  );
}

function Arrange({ question, onCheck, isLocked }: { question: Extract<Question, { kind: 'arrange' }>; onCheck: (ok: boolean) => void; isLocked: boolean }) {
  const { t, state } = useApp();
  const [order, setOrder] = useState<number[]>([]);
  const words = question.tokens;
  const target = question.item.tokens.filter((token) => token.reading).map((token) => token.text).join('');
  const tile = (token: Token, onPress: () => void, key: string) => (
    <Pressable key={key} role="button" disabled={isLocked} onPress={onPress} style={(s) => [styles.tile, interaction(s)]}>
      <Txt lang="zh-CN" style={styles.tileText}>{token.text}</Txt>
      {state.settings.showPinyin && <Txt s="tiny" c={color.muted}>{token.reading}</Txt>}
    </Pressable>
  );
  return (
    <View style={{ gap: space.m }}>
      <View style={styles.slot} aria-label={t('Câu của bạn', 'Your sentence')}>
        {order.length === 0 && <Txt c={color.muted}>{t('Chạm vào các từ bên dưới theo đúng thứ tự', 'Tap the words below in the right order')}</Txt>}
        {order.map((i) => tile(words[i]!, () => setOrder(order.filter((item) => item !== i)), `a${i}`))}
      </View>
      <Row>{words.map((token, i) => (order.includes(i) ? null : tile(token, () => setOrder([...order, i]), `b${i}`)))}</Row>
      {!isLocked && <Button label={t('Kiểm tra', 'Check')} disabled={order.length !== words.length} onPress={() => onCheck(order.map((i) => words[i]!.text).join('') === target)} />}
    </View>
  );
}

function Typing({ question, onCheck, isLocked }: { question: Extract<Question, { kind: 'type' }>; onCheck: (ok: boolean) => void; isLocked: boolean }) {
  const { t } = useApp();
  const [value, setValue] = useState('');
  const check = () => { if (value.trim() && !isLocked) onCheck(isTypedCorrect(value, question.item)); };
  return (
    <View style={{ gap: space.m }}>
      {question.blank && <Txt lang="zh-CN" style={styles.tileText}>{question.blank.before} ＿＿ {question.blank.after}</Txt>}
      <TextInput value={value} onChangeText={setValue} editable={!isLocked} onSubmitEditing={check} autoCapitalize="none" autoCorrect={false}
        aria-label={t('Câu trả lời', 'Your answer')} placeholder={t('Ví dụ: 你好 hoặc ni hao', 'Example: 你好 or ni hao')} placeholderTextColor={color.muted} style={styles.input} />
      {!isLocked && <Button label={t('Kiểm tra', 'Check')} disabled={!value.trim()} onPress={check} />}
    </View>
  );
}

const isPhrase = (item: Phrase | Word): item is Phrase => 'tokens' in item;

function Feedback({ question, isCorrect }: { question: Question; isCorrect: boolean }) {
  const { t, b } = useApp();
  const why = question.kind === 'choice' ? question.why : undefined;
  const review = question.kind === 'choice' ? question.review : question.item;
  return (
    <Card tone={isCorrect ? 'green' : 'orange'}>
      <Txt w="bold" live c={isCorrect ? color.green : color.orange}>
        {isCorrect ? t('Đúng rồi', 'Correct') : t('Chưa đúng. Câu này sẽ quay lại ở cuối.', 'Not yet. This one will come back at the end.')}
      </Txt>
      {why && <Txt>{b(why)}</Txt>}
      {review && (isPhrase(review as Phrase) ? <PhraseView item={review as Phrase} /> : (
        <View><Face option={{ text: review.text, reading: review.reading }} /><Meaning vi={review.vi} en={review.en} /></View>
      ))}
    </Card>
  );
}

export interface QuizResult { score: number; missed: string[] }

export function Quiz({ questions, lang = 'zh', onDone }: { questions: Question[]; lang?: Lang; onDone: (result: QuizResult) => void }) {
  const { t, b } = useApp();
  const [session, setSession] = useState(() => startQuiz(questions));
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [isCorrect, setCorrect] = useState<boolean | null>(null);
  const question = session.queue[0];
  useEffect(() => stopAudio, []);
  const position = useMemo(() => session.total - session.queue.length, [session]);
  if (!question) return null;

  const next = () => {
    const after = answerQuiz(session, isCorrect === true);
    if (after.queue.length === 0) { onDone({ score: quizScore(after), missed: after.missed }); return; }
    setSession(after);
    setTurn(turn + 1);
    setPicked(null);
    setCorrect(null);
  };
  const hint = question.kind === 'choice' ? question.hint : question.hint && { label: question.hint.vi, label2: question.hint.en };
  return (
    <View style={{ gap: space.l }} key={turn}>
      <View style={{ gap: space.s }}>
        <Meter value={Math.max(0, position) / session.total} label={t('Tiến độ bài tập', 'Exercise progress')} />
        <Txt s="small" c={color.muted}>{t(`Còn ${session.queue.length} câu`, `${session.queue.length} left`)}</Txt>
      </View>
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{b(question.prompt)}</Txt>
      {'audio' in question && question.audio && <AudioBar text={question.audio} lang={lang} />}
      {hint && <Face option={hint} big />}
      {question.kind === 'choice' && <Choice question={question} picked={picked} onPick={(i) => { setPicked(i); setCorrect(i === question.answer); }} />}
      {question.kind === 'arrange' && <Arrange question={question} onCheck={setCorrect} isLocked={isCorrect !== null} />}
      {question.kind === 'type' && <Typing question={question} onCheck={setCorrect} isLocked={isCorrect !== null} />}
      {isCorrect !== null && <Feedback question={question} isCorrect={isCorrect} />}
      {isCorrect !== null && <Button full label={t('Tiếp tục', 'Continue')} icon="next" onPress={next} />}
    </View>
  );
}

export function ScoreCard({ score, onRetry, onNext, nextLabel, selfRated }: { score: number; onRetry: () => void; onNext: () => void; nextLabel: string; selfRated?: boolean }) {
  const { t } = useApp();
  const isPassed = score >= 80;
  return (
    <Card tone={isPassed ? 'green' : 'orange'}>
      <Txt s="h1" w="heavy" c={isPassed ? color.green : color.orange}>{score}%</Txt>
      <Txt w="bold" live>{isPassed ? t('Đạt. Phần này đã được ghi nhận.', 'Passed. This part is recorded.') : t('Chưa đạt 80%. Làm lại một lần nữa nhé, không mất gì cả.', 'Below 80%. Try once more; nothing is lost.')}</Txt>
      {selfRated && <Notice>{t('Kết quả này do bạn tự đánh giá, không phải máy đo.', 'This result is your own rating, not a measurement.')}</Notice>}
      <Row gap={space.m}>
        {isPassed && <Button label={nextLabel} icon="next" onPress={onNext} />}
        <Button kind={isPassed ? 'secondary' : 'primary'} label={t('Làm lại', 'Try again')} onPress={onRetry} />
        {!isPassed && <Button kind="secondary" label={t('Để sau', 'Later')} onPress={onNext} />}
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.m, minHeight: 60, paddingHorizontal: space.l, paddingVertical: space.s, borderRadius: 10, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.white },
  right: { borderColor: color.green, backgroundColor: color.greenTint },
  wrong: { borderColor: color.red, backgroundColor: color.redTint },
  dim: { opacity: 0.6 },
  slot: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s, minHeight: 84, padding: space.m, borderBottomWidth: 2, borderColor: color.navy, alignItems: 'center' },
  tile: { alignItems: 'center', paddingHorizontal: 14, paddingVertical: 6, minWidth: 48, borderRadius: 8, borderWidth: 1.5, borderColor: color.navy, backgroundColor: color.white },
  tileText: { fontFamily: font.zh, fontSize: 24, lineHeight: 34 },
  input: { minHeight: 56, borderWidth: 1.5, borderColor: color.navy, borderRadius: 8, paddingHorizontal: space.m, fontSize: 20, backgroundColor: color.white, color: color.text, fontFamily: font.zh },
});
