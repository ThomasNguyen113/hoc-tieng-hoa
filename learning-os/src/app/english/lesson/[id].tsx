import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { ENGLISH_LESSONS, type EnglishLesson } from '../../../content/en';
import * as act from '../../../core/actions';
import { mixOptions, shuffle, type Question } from '../../../core/exercises';
import { ENGLISH_STEPS, stepScore } from '../../../core/mastery';
import type { Skill } from '../../../core/types';
import { Quiz, ScoreCard } from '../../../features/quiz';
import { SpeakStep } from '../../../features/speak-step';
import { StepTabs, firstOpen } from '../../../features/step-tabs';
import { EnglishCard } from '../../../features/words';
import { Button, Card, Chip, Grid, Txt } from '../../../ui/kit';
import { Screen } from '../../../ui/shell';
import { useApp, useRecord, useStudyTime } from '../../../ui/store';
import { color, font, space } from '../../../ui/theme';

type Step = (typeof ENGLISH_STEPS)[number];
const skillOf = (step: Step, lesson: EnglishLesson): Skill => {
  if (step === 'listen') return 'listening';
  if (step === 'speak') return 'speaking';
  if (step === 'write') return 'writing';
  return lesson.focus === 'business' || !['grammar', 'vocabulary', 'reading', 'pronunciation'].includes(lesson.focus) ? 'vocabulary' : lesson.focus as Skill;
};

function learnQuiz(lesson: EnglishLesson): Question[] {
  const practice = lesson.practice.map((item, i) => mixOptions({ kind: 'choice', id: `p${i}`, prompt: { vi: item.question, en: item.question }, options: item.options.map((label) => ({ label })), answer: item.answer, why: item.why }));
  const meaning = lesson.expressions.map((item, i): Question => {
    const options = shuffle([item, ...shuffle(lesson.expressions.filter((other) => other.vi !== item.vi)).slice(0, 3)]);
    return { kind: 'choice', id: `m${i}`, prompt: { vi: 'Chọn cách nói tiếng Anh', en: 'Pick the English expression' }, hint: { label: item.vi }, options: options.map((other) => ({ label: other.en })), answer: options.indexOf(item) };
  });
  // Business expressions double as Chinese practice.
  const chinese = lesson.expressions.filter((item) => item.zh).slice(0, 2);
  const bridge = chinese.length < 2 ? [] : chinese.map((item, i): Question => ({ kind: 'choice', id: `z${i}`, prompt: { vi: 'Câu này trong tiếng Hoa là gì?', en: 'What is this in Chinese?' }, hint: { label: item.en }, options: chinese.map((other) => ({ ...other.zh! })), answer: i }));
  return [...practice, ...meaning, ...bridge];
}
const listenQuiz = ({ listening }: EnglishLesson): Question[] => [mixOptions({
  kind: 'choice', id: 'l0', audio: listening.script, prompt: { vi: listening.question, en: listening.question }, options: listening.options.map((label) => ({ label })), answer: listening.answer, why: { vi: listening.script, en: listening.script },
})];

function WriteStep({ lesson, onDone }: { lesson: EnglishLesson; onDone: (result: { score: number; selfRated: boolean }) => void }) {
  const { t, b } = useApp();
  const [text, setText] = useState('');
  const [isShown, setShown] = useState(false);
  const [ticked, setTicked] = useState<string[]>([]);
  const { task, model, checklist } = lesson.write;
  return (
    <View style={{ gap: space.l }}>
      <Txt heading={2} s="lead" w="medium">{b(task)}</Txt>
      <TextInput multiline value={text} onChangeText={setText} aria-label={t('Bài viết', 'Your text')}
        style={{ minHeight: 170, borderWidth: 1.5, borderColor: color.navy, borderRadius: 8, padding: space.m, fontSize: 17, lineHeight: 26, fontFamily: font.regular, backgroundColor: color.white, color: color.text, textAlignVertical: 'top' }} />
      {!isShown && <Button label={t('Xem bài mẫu và tự soát', 'Compare with the model')} disabled={text.trim().length < 20} onPress={() => setShown(true)} />}
      {isShown && (
        <>
          <Card><Txt w="bold">{t('Bài mẫu', 'Model')}</Txt><Txt lang="en">{model}</Txt></Card>
          <Txt w="bold">{t('Đánh dấu những điều bài bạn đã có:', 'Tick what your text has:')}</Txt>
          {checklist.map((item) => <Chip key={item} icon={ticked.includes(item) ? 'check' : undefined} label={item} on={ticked.includes(item)} onPress={() => setTicked(ticked.includes(item) ? ticked.filter((other) => other !== item) : [...ticked, item])} />)}
          <Button label={t('Xong', 'Done')} onPress={() => onDone({ score: Math.round((ticked.length / checklist.length) * 100), selfRated: true })} />
        </>
      )}
    </View>
  );
}

export default function EnglishLessonPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, update, t, b } = useApp();
  const record = useRecord();
  const lesson = ENGLISH_LESSONS.find((item) => item.id === id);
  const [step, setStep] = useState<Step>(() => firstOpen((item) => stepScore(state, id, item), ENGLISH_STEPS) as Step);
  const [mode, setMode] = useState<'learn' | 'work' | 'done'>('learn');
  const [result, setResult] = useState<{ score: number; selfRated?: boolean }>({ score: 0 });
  const questions = useMemo(() => (!lesson ? [] : step === 'learn' ? learnQuiz(lesson) : step === 'listen' ? listenQuiz(lesson) : []), [lesson, step, mode]);
  useStudyTime('en', lesson ? skillOf(step, lesson) : 'vocabulary');
  if (!lesson) return <Redirect href="/english" />;

  const go = (to: string) => { setStep(to as Step); setMode(to === 'learn' ? 'learn' : 'work'); };
  const finish = (outcome: { score: number; selfRated?: boolean }) => {
    record({ id: lesson.id, step, lang: 'en', skill: skillOf(step, lesson), ...outcome });
    if (step === 'learn') update((s) => act.addCards(s, lesson.expressions.map((item) => item.id), 'en', new Date()));
    setResult(outcome);
    setMode('done');
  };
  const following = ENGLISH_STEPS[ENGLISH_STEPS.indexOf(step) + 1];
  return (
    <Screen title={b(lesson.title)} back="/english" step={`${step}-${mode}`}>
      <StepTabs id={lesson.id} steps={ENGLISH_STEPS} at={step} onPick={go} />
      {mode === 'learn' && step === 'learn' && (
        <>
          <Txt>{b(lesson.explain)}</Txt>
          <Grid>{lesson.expressions.map((item) => <EnglishCard key={item.id} entry={{ ...item, text: item.en }} />)}</Grid>
        </>
      )}
      {mode === 'learn' && <Button full icon="next" label={t('Làm bài tập', 'Start the exercise')} onPress={() => setMode('work')} />}
      {mode === 'work' && (step === 'learn' || step === 'listen') && <Quiz key={step} lang="en" questions={questions} onDone={finish} />}
      {mode === 'work' && step === 'speak' && <SpeakStep items={lesson.speak} lang="en" onDone={finish} />}
      {mode === 'work' && step === 'write' && <WriteStep lesson={lesson} onDone={finish} />}
      {mode === 'done' && <ScoreCard {...result} onRetry={() => setMode('work')} nextLabel={following ? t('Bước tiếp theo', 'Next step') : t('Về lộ trình', 'Back to the path')} onNext={() => (following ? go(following) : router.replace('/english'))} />}
    </Screen>
  );
}
