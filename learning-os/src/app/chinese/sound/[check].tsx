import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FOUNDATION, type Sound } from '../../../content/zh';
import { pairQuiz, shuffle, toneQuiz } from '../../../core/exercises';
import { SOUND_CHECKS, type SoundCheck } from '../../../core/mastery';
import { splitTone } from '../../../core/pinyin';
import { SOUND_TITLES, nextStep } from '../../../features/next-step';
import { Quiz, ScoreCard } from '../../../features/quiz';
import { ToneLab } from '../../../features/tone-lab';
import { Screen } from '../../../ui/shell';
import { useApp, useRecord, useStudyTime } from '../../../ui/store';

const single = (sound: Sound) => [...sound.hanzi].length === 1 && splitTone(sound.pinyin).tone !== 5;
const ALL_SOUNDS = FOUNDATION.flatMap((module) => module.say ?? []).filter(single)
  .filter((sound, i, all) => all.findIndex((other) => other.hanzi === sound.hanzi) === i);
const ALL_PAIRS = FOUNDATION.flatMap((module) => module.sections.flatMap((section) => (section.kind === 'pairs' ? section.pairs : [])));
const PER_TONE = 2;

/** Two syllables of each tone, in random order, so that no tone can be skipped. */
const mixedTones = () => shuffle([1, 2, 3, 4].flatMap((tone) => shuffle(ALL_SOUNDS.filter((sound) => splitTone(sound.pinyin).tone === tone)).slice(0, PER_TONE)));

export default function SoundPage() {
  const { check, module: moduleId } = useLocalSearchParams<{ check: string; module?: string }>();
  const { state, t, b } = useApp();
  const record = useRecord();
  const [result, setResult] = useState<{ score: number; selfRated?: boolean } | null>(null);
  const [round, setRound] = useState(0);
  const isPractice = check === 'practice';
  const module = FOUNDATION.find((item) => item.id === moduleId);
  const questions = useMemo(() => (check === 'tones-hear' ? toneQuiz(ALL_SOUNDS, 16) : check === 'pairs-hear' ? pairQuiz(ALL_PAIRS, 14) : []), [check, round]);
  const sounds = useMemo(() => (isPractice ? (module?.say ?? []).filter(single) : mixedTones()), [isPractice, module, round]);
  useStudyTime('zh', 'pronunciation');
  if (!isPractice && !SOUND_CHECKS.includes(check as SoundCheck)) return <Redirect href="/chinese" />;

  const finish = (outcome: { score: number; selfRated?: boolean }) => {
    setResult(outcome);
    if (!isPractice) record({ id: 'sound', step: check, lang: 'zh', skill: check === 'tones-say' ? 'pronunciation' : 'listening', ...outcome });
  };
  const back = isPractice && module ? `/chinese/foundation/${module.id}` as const : '/chinese';
  const title = isPractice ? t('Luyện nói từng âm', 'Practise single sounds') : b(SOUND_TITLES[check as SoundCheck]);
  return (
    <Screen title={title} back={back} step={result ? 'done' : `r${round}`}
      lead={check === 'tones-say' ? t('Tám âm, mỗi thanh hai lần. Cần đúng 80%.', 'Eight sounds, each tone twice. 80% to pass.') : undefined}>
      {!result && questions.length > 0 && <Quiz key={round} questions={questions} onDone={finish} />}
      {!result && questions.length === 0 && sounds.length > 0 && <ToneLab key={round} sounds={sounds} onDone={finish} />}
      {result && <ScoreCard {...result} onRetry={() => { setResult(null); setRound(round + 1); }} nextLabel={isPractice ? t('Trở lại bài', 'Back to the lesson') : t('Tiếp theo', 'Next')}
        onNext={() => router.replace(isPractice || result.score < 80 ? back : nextStep(state).href)} />}
    </Screen>
  );
}
