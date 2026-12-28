import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { BUSINESS_COURSES, type BusinessCourse } from '../../content/business';
import { wordId } from '../../content/library';
import * as act from '../../core/actions';
import { listeningQuiz, readingQuiz, vocabQuiz, writingQuiz } from '../../core/exercises';
import { BUSINESS_STEPS, businessTier, stepScore } from '../../core/mastery';
import type { Skill } from '../../core/types';
import { Quiz, ScoreCard } from '../../features/quiz';
import { SpeakStep } from '../../features/speak-step';
import { StepTabs, firstOpen } from '../../features/step-tabs';
import { WordCard } from '../../features/words';
import { Button, Card, Grid, Notice, Txt } from '../../ui/kit';
import { Screen } from '../../ui/shell';
import { useApp, useRecord, useStudyTime } from '../../ui/store';
import { color, space } from '../../ui/theme';
import { DialogueView, PhraseView } from '../../ui/zh';

type Step = (typeof BUSINESS_STEPS)[number];
const SKILL: Record<Step, Skill> = { vocab: 'vocabulary', listen: 'listening', speak: 'speaking', read: 'reading', write: 'writing' };

function questionsFor(step: Step, course: BusinessCourse, tier: number) {
  const words = course.words.filter((word) => (word.difficulty ?? 1) <= tier);
  const examples = words.flatMap((word) => (word.example ? [word.example] : []));
  if (step === 'vocab') return vocabQuiz(words, course.words);
  if (step === 'listen') return listeningQuiz(words.length >= 4 ? words : course.words, examples.length >= 4 ? examples : course.words.map((word) => word.example!));
  if (step === 'read') return readingQuiz(course.reading.questions.map((item) => ({ question: item.q.vi, questionEn: item.q.en, options: item.options, answer: item.answer })));
  return writingQuiz(course.writing.model);
}

export default function Course() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, update, t, b } = useApp();
  const record = useRecord();
  const course = BUSINESS_COURSES.find((item) => item.id === id);
  const key = `biz-${id}`;
  const [step, setStep] = useState<Step>(() => firstOpen((item) => stepScore(state, key, item), BUSINESS_STEPS) as Step);
  const [mode, setMode] = useState<'learn' | 'work' | 'done'>('learn');
  const [result, setResult] = useState<{ score: number; selfRated?: boolean }>({ score: 0 });
  const tier = businessTier(state);
  const questions = useMemo(() => (course && step !== 'speak' ? questionsFor(step, course, tier) : []), [course, step, tier, mode]);
  useStudyTime('zh', SKILL[step]);
  if (!course || tier === 0) return <Redirect href="/business" />;

  const open = course.words.filter((word) => (word.difficulty ?? 1) <= tier);
  const go = (to: string) => { setStep(to as Step); setMode('learn'); };
  const finish = (outcome: { score: number; selfRated?: boolean }) => {
    record({ id: key, step, lang: 'zh', skill: SKILL[step], ...outcome });
    if (step === 'vocab') update((s) => act.addCards(s, open.map(wordId), 'zh', new Date()));
    setResult(outcome);
    setMode('done');
  };
  const following = BUSINESS_STEPS[BUSINESS_STEPS.indexOf(step) + 1];
  return (
    <Screen title={b(course.title)} lead={`${course.titleZh.text} · ${course.titleZh.reading}`} back="/business" step={`${step}-${mode}`}>
      <StepTabs id={key} steps={BUSINESS_STEPS} at={step} onPick={go} />
      {mode === 'learn' && (
        <View style={{ gap: space.l }}>
          {step === 'vocab' && open.length < course.words.length && <Notice>{t(`${course.words.length - open.length} từ khó hơn sẽ mở khi bạn học thêm bài HSK 1.`, `${course.words.length - open.length} harder words open as you finish more HSK 1 lessons.`)}</Notice>}
          {step === 'vocab' && <Grid>{open.map((word) => <WordCard key={word.id} word={word} detail />)}</Grid>}
          {(step === 'listen' || step === 'speak') && <Card><Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Hội thoại', 'Dialogue')}</Txt><DialogueView lines={course.dialogue} /></Card>}
          {step === 'read' && <Card><Txt heading={2} s="h3" w="bold" c={color.navy}>{b(course.reading.title)}</Txt>{course.reading.lines.map((item) => <PhraseView key={item.text} item={item} />)}</Card>}
          {step === 'write' && <Card><Txt w="bold">{b(course.writing.task)}</Txt>{course.writing.model.map((item) => <PhraseView key={item.text} item={item} />)}</Card>}
          <Button full icon="next" label={t('Làm bài tập', 'Start the exercise')} onPress={() => setMode('work')} />
        </View>
      )}
      {mode === 'work' && step === 'speak' && <SpeakStep items={course.dialogue} lang="zh" onDone={finish} />}
      {mode === 'work' && step !== 'speak' && <Quiz key={step} questions={questions} onDone={finish} />}
      {mode === 'done' && <ScoreCard {...result} onRetry={() => setMode('work')} nextLabel={following ? t('Bước tiếp theo', 'Next step') : t('Đóng vai tình huống', 'Role-play')}
        onNext={() => (following ? go(following) : router.replace(`/business/scenario/${course.scenario}`))} />}
    </Screen>
  );
}
