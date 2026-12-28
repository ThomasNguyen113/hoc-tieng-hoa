import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { HSK1_LESSONS } from '../../../content/zh';
import { wordId } from '../../../content/library';
import * as act from '../../../core/actions';
import { listeningQuiz, readingQuiz, vocabQuiz, writingQuiz } from '../../../core/exercises';
import { LESSON_STEPS, isLessonOpen, stepScore } from '../../../core/mastery';
import type { ChineseLesson, Skill } from '../../../core/types';
import { nextStep } from '../../../features/next-step';
import { Quiz, ScoreCard } from '../../../features/quiz';
import { SpeakStep } from '../../../features/speak-step';
import { StepTabs, firstOpen } from '../../../features/step-tabs';
import { WordCard } from '../../../features/words';
import { Button, Card, Grid, Notice, Txt } from '../../../ui/kit';
import { Screen } from '../../../ui/shell';
import { useApp, useRecord, useStudyTime } from '../../../ui/store';
import { color, space } from '../../../ui/theme';
import { DialogueView, PhraseView } from '../../../ui/zh';

type Step = (typeof LESSON_STEPS)[number];
const SKILL: Record<Step, Skill> = { vocab: 'vocabulary', grammar: 'grammar', listen: 'listening', speak: 'speaking', read: 'reading', write: 'writing' };

const lessonPhrases = (lesson: ChineseLesson) => [...lesson.sentences, ...lesson.grammar.flatMap((point) => point.examples)]
  .filter((item, i, all) => all.findIndex((other) => other.text === item.text) === i);

function questionsFor(step: Step, lesson: ChineseLesson) {
  if (step === 'vocab') return vocabQuiz(lesson.vocab, lesson.vocab);
  if (step === 'listen') return listeningQuiz(lesson.vocab, lesson.sentences);
  if (step === 'read') return readingQuiz(lesson.reading.questions);
  const phrases = lessonPhrases(lesson);
  return writingQuiz(step === 'grammar' ? lesson.grammar.flatMap((point) => point.examples) : phrases.slice(0, 5));
}

function Material({ step, lesson }: { step: Step; lesson: ChineseLesson }) {
  const { t, b } = useApp();
  if (step === 'vocab') return <Grid>{lesson.vocab.map((word) => <WordCard key={word.id} word={word} detail />)}</Grid>;
  if (step === 'grammar') {
    return <>{lesson.grammar.map((point) => (
      <Card key={point.title}>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t(point.title, point.titleEn ?? point.title)}</Txt>
        <Txt>{t(point.explain, point.explainEn)}</Txt>
        {point.compareEn && <Notice>{point.compareEn}</Notice>}
        {point.examples.map((item) => <PhraseView key={item.text} item={item} />)}
      </Card>
    ))}</>;
  }
  if (step === 'listen') return <Card><Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Hội thoại', 'Dialogue')}</Txt><DialogueView lines={lesson.dialogue} /></Card>;
  if (step === 'read') {
    return <Card><Txt heading={2} s="h3" w="bold" c={color.navy}>{t(lesson.reading.title, lesson.reading.titleEn)}</Txt>{lesson.reading.lines.map((item) => <PhraseView key={item.text} item={item} />)}</Card>;
  }
  if (step === 'write') return <Txt>{t('Ghép câu rồi tự viết lại bằng chữ Hán hoặc pinyin. Muốn tập từng nét, mở thẻ từ ở bước Từ vựng.', 'Order the words, then write the sentence in characters or pinyin. For strokes, open a word card in Vocabulary.')}</Txt>;
  return lesson.task ? <Card tone="orange"><Txt w="bold">{t('Nhiệm vụ nói', 'Speaking task')}</Txt><Txt>{b(lesson.task)}</Txt></Card> : null;
}

function Exercise({ step, lesson, onDone }: { step: Step; lesson: ChineseLesson; onDone: (result: { score: number; selfRated?: boolean }) => void }) {
  const questions = useMemo(() => (step === 'speak' ? [] : questionsFor(step, lesson)), [step, lesson]);
  return step === 'speak' ? <SpeakStep items={lesson.sentences} lang="zh" onDone={onDone} /> : <Quiz questions={questions} onDone={onDone} />;
}

export default function Lesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, update, t } = useApp();
  const record = useRecord();
  const lesson = HSK1_LESSONS.find((item) => item.id === id);
  const [step, setStep] = useState<Step>(() => firstOpen((item) => stepScore(state, id, item), LESSON_STEPS) as Step);
  const [mode, setMode] = useState<'learn' | 'work' | 'done'>('learn');
  const [result, setResult] = useState<{ score: number; selfRated?: boolean }>({ score: 0 });
  useStudyTime('zh', SKILL[step]);
  if (!lesson || !isLessonOpen(state, lesson.id)) return <Redirect href="/chinese" />;

  const go = (to: string) => { setStep(to as Step); setMode('learn'); };
  const finish = (outcome: { score: number; selfRated?: boolean }) => {
    record({ id: lesson.id, step, lang: 'zh', skill: SKILL[step], ...outcome });
    if (step === 'vocab') update((s) => act.addCards(s, lesson.vocab.map(wordId), 'zh', new Date()));
    setResult(outcome);
    setMode('done');
  };
  const following = LESSON_STEPS[LESSON_STEPS.indexOf(step) + 1];
  return (
    <Screen title={t(lesson.title, lesson.titleEn)} back="/chinese" step={`${step}-${mode}`}>
      <StepTabs id={lesson.id} steps={LESSON_STEPS} at={step} onPick={go} />
      {mode === 'learn' && <View style={{ gap: space.l }}><Material step={step} lesson={lesson} /><Button full icon="next" label={t('Làm bài tập', 'Start the exercise')} onPress={() => setMode('work')} /></View>}
      {mode === 'work' && <Exercise key={step} step={step} lesson={lesson} onDone={finish} />}
      {mode === 'done' && <ScoreCard {...result} onRetry={() => setMode('work')} nextLabel={following ? t('Bước tiếp theo', 'Next step') : t('Tiếp tục lộ trình', 'Continue')}
        onNext={() => (following ? go(following) : router.replace(nextStep(state).href === `/chinese/lesson/${lesson.id}` ? '/chinese' : nextStep(state).href))} />}
    </Screen>
  );
}
