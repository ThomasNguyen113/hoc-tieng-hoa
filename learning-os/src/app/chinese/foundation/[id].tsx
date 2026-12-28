import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { FOUNDATION, type FoundationModule, type Section, type Sound } from '../../../content/zh';
import { mixOptions, pairQuiz, shuffle, toneQuiz, type Question } from '../../../core/exercises';
import { isModuleOpen } from '../../../core/mastery';
import { splitTone } from '../../../core/pinyin';
import { nextStep } from '../../../features/next-step';
import { Quiz, ScoreCard } from '../../../features/quiz';
import { ToneChart } from '../../../features/tone-lab';
import { Button, Card, Grid, IconButton, Row, Txt } from '../../../ui/kit';
import { Screen } from '../../../ui/shell';
import { useApp, useRecord, useStudyTime } from '../../../ui/store';
import { color, font, size, space } from '../../../ui/theme';
import { PhraseView } from '../../../ui/zh';

function SoundTile({ sound, big }: { sound: Sound; big?: boolean }) {
  const { say, t } = useApp();
  return (
    <Row wrap={false} gap={space.m} style={{ alignItems: 'flex-start' }}>
      <IconButton icon="play" label={`${t('Nghe', 'Listen')} ${sound.pinyin}`} onPress={() => say(sound.hanzi, 'zh', 'slow')} />
      <View style={{ flex: 1 }}>
        <Txt s={big ? 'h2' : 'h3'} w="bold" c={color.navy}>{sound.pinyin}</Txt>
        <Txt s="small"><Txt s="small" lang="zh-CN" style={{ fontFamily: font.zh }}>{sound.hanzi}</Txt> · {t(sound.vi, sound.en)}</Txt>
        {sound.tip && <Txt s="small" c={color.muted}>{t(sound.tip.vi, sound.tip.en)}</Txt>}
      </View>
    </Row>
  );
}

function SectionView({ section }: { section: Section }) {
  const { b, say, t } = useApp();
  const heading = <Txt heading={2} s="h3" w="bold" c={color.navy}>{b(section.heading)}</Txt>;
  const note = section.kind !== 'text' && section.note && <Txt c={color.muted}>{b(section.note)}</Txt>;
  if (section.kind === 'text') return <View style={{ gap: space.s }}>{heading}<Txt>{b(section.body)}</Txt></View>;
  return (
    <Card>
      {heading}{note}
      {section.kind === 'sounds' && <Grid min={220}>{section.sounds.map((sound) => <SoundTile key={sound.hanzi + sound.pinyin} sound={sound} />)}</Grid>}
      {section.kind === 'pairs' && section.pairs.map(([left, right]) => (
        <Grid key={left.pinyin + right.pinyin} min={200}>{[<SoundTile key="l" sound={left} />, <SoundTile key="r" sound={right} />]}</Grid>
      ))}
      {section.kind === 'phrases' && section.phrases.map((item) => <PhraseView key={item.text} item={item} />)}
      {section.kind === 'characters' && section.characters.map((item) => (
        <Row key={item.hanzi} wrap={false} gap={space.m}>
          <Txt lang="zh-CN" style={{ fontFamily: font.zh, fontSize: size.h1, lineHeight: 52, width: 56 }}>{item.hanzi}</Txt>
          <View style={{ flex: 1 }}><Txt w="medium">{item.pinyin} · {t(item.vi, item.en)}</Txt><Txt s="small" c={color.muted}>{b(item.hint)}</Txt></View>
          <IconButton icon="play" label={`${t('Nghe', 'Listen')} ${item.pinyin}`} onPress={() => say(item.hanzi)} />
          <IconButton icon="pen" label={t('Tập viết', 'Write')} onPress={() => router.navigate({ pathname: '/chinese/write', params: { text: item.hanzi } })} />
        </Row>
      ))}
    </Card>
  );
}

const GENERATED = 6;
function checkQuestions(module: FoundationModule): Question[] {
  const fixed = module.check.map((item, i) => mixOptions({
    kind: 'choice', id: `c-${i}`, prompt: item.prompt, answer: item.answer, options: item.options.map((label) => ({ label })), why: item.why,
    ...(item.audio ? { audio: item.audio } : {}),
  }));
  const sounds = [...(module.say ?? []), ...module.sections.flatMap((section) => (section.kind === 'sounds' ? section.sounds : []))];
  const pairs = module.sections.flatMap((section) => (section.kind === 'pairs' ? section.pairs : []));
  const drill = module.drill === 'pairs' ? pairQuiz(pairs, GENERATED) : module.drill ? toneQuiz(sounds, GENERATED) : [];
  return [...shuffle<Question>(fixed), ...drill];
}

export default function Foundation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, t, b } = useApp();
  const record = useRecord();
  const [mode, setMode] = useState<'learn' | 'check' | 'done'>('learn');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const module = FOUNDATION.find((item) => item.id === id);
  const questions = useMemo(() => (module ? checkQuestions(module) : []), [module, round]);
  useStudyTime('zh', 'pronunciation');
  if (!module || !isModuleOpen(state, module.id)) return <Redirect href="/chinese" />;
  const tones = module.id === 'f02' ? ([1, 2, 3, 4] as const) : [];
  const retry = () => { setRound(round + 1); setMode('check'); };
  return (
    <Screen title={b(module.title)} lead={b(module.goal)} back="/chinese" step={mode}>
      {mode === 'learn' && (
        <>
          {tones.length > 0 && <Grid min={240}>{tones.map((tone) => <Card key={tone}><Txt w="bold">{t(`Thanh ${tone}`, `Tone ${tone}`)}</Txt><ToneChart tone={tone} label={t(`Đường thanh ${tone}`, `Tone ${tone} contour`)} /></Card>)}</Grid>}
          {module.sections.map((section, i) => <SectionView key={i} section={section} />)}
          {module.say?.some((sound) => splitTone(sound.pinyin).tone !== 5) && (
            <Button kind="secondary" icon="mic" label={t('Nói thử và đo đường giọng', 'Say it and see your pitch')} onPress={() => router.navigate({ pathname: '/chinese/sound/[check]', params: { check: 'practice', module: module.id } })} />
          )}
          <Button full icon="next" label={t('Kiểm tra phần này', 'Check this part')} onPress={() => setMode('check')} />
        </>
      )}
      {mode === 'check' && (
        <Quiz key={round} questions={questions} onDone={(result) => {
          setScore(result.score);
          setMode('done');
          record({ id: module.id, step: 'check', lang: 'zh', skill: 'pronunciation', score: result.score });
        }} />
      )}
      {mode === 'done' && <ScoreCard score={score} onRetry={retry} nextLabel={t('Phần tiếp theo', 'Next part')} onNext={() => router.replace(score >= 80 ? nextStep(state).href : '/chinese')} />}
    </Screen>
  );
}
