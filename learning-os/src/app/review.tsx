import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { findEntry, findWord } from '../content/library';
import * as act from '../core/actions';
import { isDifficult, isDue, isForgotten, nextMode, type Grade, type RecallMode } from '../core/srs';
import { isEnglishCorrect, isTypedCorrect, similarity } from '../core/text';
import type { Bi, Lang } from '../core/types';
import { LangSwitch } from '../features/lang-switch';
import { EnglishCard, WordCard } from '../features/words';
import { canRecognize, recognize } from '../services/speech';
import { messageOf } from '../services/speech-types';
import { Button, Card, IconButton, Meter, Notice, Row, Txt } from '../ui/kit';
import { Screen } from '../ui/shell';
import { useApp, useStudyTime } from '../ui/store';
import { color, font, space } from '../ui/theme';

const SESSION_SIZE = 20;
const SAID_WELL = 0.8;
const MODE_TITLE: Record<RecallMode, Bi> = {
  meaning: { vi: 'Nhớ nghĩa', en: 'Recall the meaning' }, listen: { vi: 'Nghe và nhớ nghĩa', en: 'Listen and recall' },
  produce: { vi: 'Viết lại từ', en: 'Write the word' }, speak: { vi: 'Nói từ này', en: 'Say the word' },
};
const GRADES: { grade: Grade; label: Bi }[] = [
  { grade: 'again', label: { vi: 'Quên', en: 'Forgot' } }, { grade: 'hard', label: { vi: 'Khó', en: 'Hard' } },
  { grade: 'good', label: { vi: 'Nhớ', en: 'Good' } }, { grade: 'easy', label: { vi: 'Dễ', en: 'Easy' } },
];
interface Item { id: string; mode: RecallMode }

function itemOf(id: string) {
  const word = findWord(id);
  const entry = findEntry(id);
  return word ? { text: word.text, reading: word.reading, vi: word.vi, en: word.en } : entry ? { text: entry.text, reading: '', vi: entry.vi, en: entry.zh?.text ?? '' } : null;
}

function ReviewCard({ item, lang, onGrade }: { item: Item; lang: Lang; onGrade: (grade: Grade) => void }) {
  const { t, b, say, state } = useApp();
  const [isOpen, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [error, setError] = useState<Bi | null>(null);
  const [isActive, setActive] = useState(false);
  const data = itemOf(item.id)!;
  const reveal = (isRight: boolean | null) => { setVerdict(isRight); setOpen(true); };
  const check = () => reveal(lang === 'zh' ? isTypedCorrect(typed, data) : isEnglishCorrect(typed, data.text));
  const listen = async () => {
    setError(null);
    setActive(true);
    try {
      const heard = await recognize(lang).result;
      reveal(similarity(data.text, heard.text, lang) >= SAID_WELL);
    } catch (problem) { setError(messageOf(problem)); } finally { setActive(false); }
  };
  const word = findWord(item.id);
  const entry = findEntry(item.id);
  const offered = verdict === false ? GRADES.slice(0, 2) : GRADES;
  return (
    <View style={{ gap: space.l }}>
      <Txt w="medium" c={color.orange}>{b(MODE_TITLE[item.mode])}</Txt>
      {!isOpen && (
        <Card>
          {item.mode === 'meaning' && <><Txt lang={lang === 'zh' ? 'zh-CN' : 'en'} style={{ fontFamily: lang === 'zh' ? font.zh : font.bold, fontSize: lang === 'zh' ? 56 : 28, lineHeight: lang === 'zh' ? 76 : 38 }}>{data.text}</Txt>{lang === 'zh' && state.settings.showPinyin && <Txt c={color.muted}>{data.reading}</Txt>}</>}
          {item.mode === 'listen' && <IconButton big icon="play" label={t('Nghe', 'Listen')} onPress={() => say(data.text, lang)} />}
          {(item.mode === 'produce' || item.mode === 'speak') && <><Txt s="h3" w="bold">{data.vi}</Txt>{data.en !== '' && <Txt c={color.muted}>{data.en}</Txt>}</>}
          {item.mode === 'produce' && <TextInput value={typed} onChangeText={setTyped} onSubmitEditing={check} autoCapitalize="none" autoCorrect={false} aria-label={t('Câu trả lời', 'Your answer')} placeholder={lang === 'zh' ? t('Chữ Hán hoặc pinyin', 'Characters or pinyin') : ''} placeholderTextColor={color.muted} style={{ minHeight: 54, borderWidth: 1.5, borderColor: color.navy, borderRadius: 8, paddingHorizontal: space.m, fontSize: 20, color: color.text }} />}
          {error && <Notice tone="bad">{b(error)}</Notice>}
          <Row gap={space.m}>
            {item.mode === 'speak' && canRecognize && <IconButton big icon="mic" active={isActive} label={t('Nói', 'Speak')} onPress={() => void listen()} />}
            {item.mode === 'produce' ? <Button label={t('Kiểm tra', 'Check')} disabled={!typed.trim()} onPress={check} /> : <Button kind={item.mode === 'speak' && canRecognize ? 'secondary' : 'primary'} label={t('Xem đáp án', 'Show the answer')} onPress={() => reveal(null)} />}
          </Row>
        </Card>
      )}
      {isOpen && (
        <>
          {verdict !== null && <Notice tone={verdict ? 'good' : 'bad'}>{verdict ? t('Đúng rồi.', 'Correct.') : t('Chưa đúng. Xem lại từ này nhé.', 'Not quite. Look at it once more.')}</Notice>}
          {word && <WordCard word={word} detail />}
          {entry && <EnglishCard entry={entry} />}
          <Txt w="bold">{t('Bạn nhớ từ này thế nào?', 'How well did you remember it?')}</Txt>
          <Row gap={space.m}>{offered.map(({ grade, label }) => <Button key={grade} kind="secondary" label={b(label)} onPress={() => onGrade(grade)} />)}</Row>
        </>
      )}
    </View>
  );
}

export default function Review() {
  const params = useLocalSearchParams<{ lang?: string; set?: string }>();
  const { state, update, t, today } = useApp();
  const [lang, setLang] = useState<Lang>(params.lang === 'en' ? 'en' : 'zh');
  const [round, setRound] = useState(0);
  const build = (forLang: Lang): Item[] => {
    const now = new Date();
    return Object.entries(state.cards)
      .filter(([id, card]) => card.lang === forLang && itemOf(id) !== null && (params.set === 'hard' ? isDifficult(card) || isForgotten(card) : params.set === 'favorites' ? state.favorites.includes(id) : isDue(card, now)))
      .sort(([, a], [, b]) => a.due.localeCompare(b.due)).slice(0, SESSION_SIZE).map(([id, card]) => ({ id, mode: nextMode(card) }));
  };
  // The list is fixed when the session starts, so grading does not reshuffle it.
  const start = useMemo(() => build(lang), [lang, round, params.set]);
  const [progress, setProgress] = useState<{ key: string; queue: Item[]; total: number; seen: string[] } | null>(null);
  const key = `${lang}${round}${params.set ?? ''}`;
  const session = progress?.key === key ? progress : { key, queue: start, total: start.length, seen: [] };
  const [item] = session.queue;
  useStudyTime(lang, 'vocabulary');

  const grade = (value: Grade) => {
    if (!item) return;
    // A word missed today returns in this session, but only its first answer moves the schedule.
    if (!session.seen.includes(item.id)) {
      update((s) => act.recordScore(act.recordReview(s, item.id, value, item.mode, new Date()), {
        day: today, at: Date.now(), lang, skill: item.mode === 'listen' ? 'listening' : item.mode === 'speak' ? 'speaking' : 'vocabulary', score: value === 'again' ? 0 : value === 'hard' ? 60 : 100, source: `review:${item.id}` }));
    }
    const rest = session.queue.slice(1);
    setProgress({ ...session, queue: value === 'again' ? [...rest, item] : rest, seen: [...session.seen, item.id] });
  };
  return (
    <Screen title={t('Ôn tập', 'Review')} back="/vocabulary" step={session.seen.length}>
      <LangSwitch lang={lang} onPick={setLang} />
      {item && <><Meter value={(session.total - session.queue.length) / session.total} label={t('Tiến độ', 'Progress')} /><ReviewCard key={`${item.id}${session.seen.length}`} item={item} lang={lang} onGrade={grade} /></>}
      {!item && (
        <Card tone={session.total > 0 ? 'green' : 'plain'}>
          <Txt w="bold">{session.total > 0 ? t(`Đã ôn xong ${session.total} từ.`, `${session.total} words reviewed.`) : t('Hiện không có từ nào cần ôn.', 'Nothing to review right now.')}</Txt>
          <Txt>{t('Từ mới được thêm vào đây khi bạn làm xong bước Từ vựng của một bài.', 'New words arrive here when you finish the Vocabulary step of a lesson.')}</Txt>
          <Row gap={space.m}><Button label={t('Về trang chính', 'Back to today')} onPress={() => router.navigate('/')} /><Button kind="secondary" label={t('Kiểm tra lại danh sách', 'Check again')} onPress={() => setRound(round + 1)} /></Row>
        </Card>
      )}
    </Screen>
  );
}
