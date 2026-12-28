import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { OPEN_TASKS, PLACEMENT_ITEMS } from '../../content/en';
import { AREAS, nextItem, placementLength, placementResult, type PlacementAnswer } from '../../core/placement';
import { shuffle } from '../../core/exercises';
import { AREA_TITLES } from '../../features/areas';
import { SpeakStep } from '../../features/speak-step';
import { Button, Card, Meter, Notice, Row, Txt, interaction } from '../../ui/kit';
import { Screen } from '../../ui/shell';
import { useApp, useStudyTime } from '../../ui/store';
import { color, font, space } from '../../ui/theme';

type Stage = 'test' | 'say' | 'write' | 'result';

export default function Placement() {
  const { t, b, say, update, today } = useApp();
  const [stage, setStage] = useState<Stage>('test');
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [spoken, setSpoken] = useState<{ score: number; selfRated: boolean } | null>(null);
  const [writing, setWriting] = useState('');
  useStudyTime('en', 'grammar');
  const item = nextItem(PLACEMENT_ITEMS, answers);
  // Mixed for display, so the position of an answer gives nothing away.
  const order = useMemo(() => shuffle((item?.options ?? []).map((_, i) => i)), [item]);
  const result = placementResult(answers);

  const answer = (picked: number) => {
    const all = [...answers, { itemId: item!.id, area: item!.area, level: item!.level, isCorrect: picked === item!.answer }];
    setAnswers(all);
    if (!nextItem(PLACEMENT_ITEMS, all)) {
      // Saved right away, so leaving before the open tasks does not lose the test.
      update((state) => ({ ...state, placement: { day: today, ...placementResult(all) } }));
      setStage('say');
    }
  };
  const finish = () => {
    const speaking = spoken ? `${spoken.score}% ${spoken.selfRated ? '(self-rated)' : '(word match)'}` : undefined;
    update((state) => ({ ...state, placement: { day: today, ...result, ...(speaking ? { speaking } : {}), ...(writing.trim() ? { writing: writing.trim() } : {}) } }));
    setStage('result');
  };
  return (
    <Screen title={t('Kiểm tra trình độ tiếng Anh', 'English placement')} back="/english" step={`${stage}${answers.length}`}>
      {stage === 'test' && item && (
        <>
          <Meter value={answers.length / placementLength} label={t('Tiến độ', 'Progress')} />
          <Txt s="small" c={color.muted}>{b(AREA_TITLES[item.area])} · {t(`câu ${answers.length + 1} trên ${placementLength}`, `question ${answers.length + 1} of ${placementLength}`)}</Txt>
          {item.passage && <Card><Txt lang="en">{item.passage}</Txt></Card>}
          {item.audio && <Button kind="secondary" icon="play" label={t('Nghe đoạn này', 'Play the recording')} onPress={() => say(item.audio!, 'en', 'natural')} />}
          <Txt heading={2} s="lead" w="medium" lang="en">{item.question}</Txt>
          {order.map((i) => (
            <Pressable key={item.options[i]} role="button" onPress={() => answer(i)} style={(state) => [styles.option, interaction(state)]}><Txt lang="en">{item.options[i]}</Txt></Pressable>
          ))}
          <Button small kind="ghost" label={t('Tôi không biết', 'I do not know')} onPress={() => answer(-1)} />
        </>
      )}
      {stage === 'say' && (
        <>
          <Txt>{t('Đọc to ba câu sau. Phần này chỉ đo máy nghe được bao nhiêu từ.', 'Read three sentences aloud. This only measures how many words are recognised.')}</Txt>
          <SpeakStep items={OPEN_TASKS.pronunciation} lang="en" onDone={(outcome) => { setSpoken(outcome); setStage('write'); }} />
          <Button small kind="ghost" label={t('Bỏ qua phần nói', 'Skip speaking')} onPress={() => setStage('write')} />
        </>
      )}
      {stage === 'write' && (
        <>
          <Txt heading={2} s="lead" w="medium">{t(OPEN_TASKS.writing.vi, OPEN_TASKS.writing.en)}</Txt>
          <TextInput multiline value={writing} onChangeText={setWriting} aria-label={t('Bài viết', 'Your text')} style={styles.text} />
          <Notice>{t('Ứng dụng lưu bài này nhưng chưa tự chấm được trình độ viết. Gia sư AI hoặc giáo viên sẽ chấm chính xác hơn.', 'The app keeps this text but does not grade writing by itself. The AI tutor or a teacher can.')}</Notice>
          <Button full label={writing.trim() ? t('Lưu và xem kết quả', 'Save and see the result') : t('Bỏ qua, xem kết quả', 'Skip and see the result')} onPress={finish} />
        </>
      )}
      {stage === 'result' && (
        <Card>
          <Txt s="h1" w="heavy" c={color.orange}>{result.overall}</Txt>
          <Row gap={space.l}>{AREAS.map((area) => <View key={area}><Txt s="small" c={color.muted}>{b(AREA_TITLES[area])}</Txt><Txt w="bold">{result.areas[area]}</Txt></View>)}</Row>
          <Txt s="small" c={color.muted}>{t('Đây là ước lượng từ 20 câu, không phải chứng chỉ. Nói và viết chưa nằm trong mức này.', 'This is an estimate from 20 questions, not a certificate. Speaking and writing are not included in the level.')}</Txt>
          <Button label={t('Xem lộ trình', 'See my path')} onPress={() => router.replace('/english')} />
        </Card>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  option: { minHeight: 54, justifyContent: 'center', paddingHorizontal: space.l, paddingVertical: space.s, borderRadius: 8, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.white },
  text: { minHeight: 180, borderWidth: 1.5, borderColor: color.navy, borderRadius: 8, padding: space.m, fontSize: 17, lineHeight: 26, fontFamily: font.regular, backgroundColor: color.white, color: color.text, textAlignVertical: 'top' },
});
