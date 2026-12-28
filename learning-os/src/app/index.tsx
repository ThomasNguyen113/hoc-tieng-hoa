import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { nextStep } from '../features/next-step';
import { planFor } from '../features/plan';
import { cardCounts, streak } from '../core/analytics';
import { chineseLevel, courseProgress, isFoundationPassed } from '../core/mastery';
import { blockMinutes, minutesOn, targetFor, type Block } from '../core/planner';
import type { AppState } from '../core/state';
import { Icon } from '../ui/icons';
import { Button, Card, Grid, Meter, Row, Txt } from '../ui/kit';
import { Screen } from '../ui/shell';
import { useApp } from '../ui/store';
import { color, space } from '../ui/theme';

function blockHref(block: Block, state: AppState): Href {
  if (block.lang === 'en') return state.placement ? '/english' : '/english/placement';
  if (block.id === 'zh-sound') return isFoundationPassed(state) ? '/review' : nextStep(state).href;
  if (block.id === 'zh-speak') return isFoundationPassed(state) ? '/business' : '/chinese/sound/tones-say';
  return nextStep(state).href;
}

function PlanRow({ block }: { block: Block }) {
  const { state, b, t, today } = useApp();
  const done = Math.floor(blockMinutes(state, block, today));
  const isDone = done >= block.minutes;
  return (
    <Row wrap={false} gap={space.m} style={styles.planRow}>
      <View style={[styles.dot, { backgroundColor: isDone ? color.green : block.lang === 'zh' ? color.orange : color.navySoft }]}>
        {isDone ? <Icon name="check" size={18} color={color.white} /> : <Txt s="tiny" w="bold" c={color.white}>{block.minutes}</Txt>}
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Txt w="medium">{b(block.label)}</Txt>
        <Meter value={done / block.minutes} label={b(block.label)} ink={isDone ? color.green : color.orangeBright} />
        <Txt s="tiny" c={color.muted}>{t(`${done} trên ${block.minutes} phút`, `${done} of ${block.minutes} min`)}</Txt>
      </View>
      <Button small kind="secondary" label={t('Học', 'Start')} hint={b(block.label)} onPress={() => router.navigate(blockHref(block, state))} />
    </Row>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return <View style={{ minWidth: 92 }}><Txt s="h2" w="heavy" c={color.white}>{value}</Txt><Txt s="small" c={color.onNavyMuted}>{label}</Txt></View>;
}

function LanguageCard({ lang }: { lang: 'zh' | 'en' }) {
  const { state, t } = useApp();
  const now = new Date();
  const counts = cardCounts(state, lang, now);
  const progress = courseProgress(state);
  const course = lang === 'zh' ? (isFoundationPassed(state) ? progress.hsk1 : progress.foundation) : progress.english;
  const level = lang === 'zh' ? chineseLevel(state) : state.placement ? `CEFR ${state.placement.overall}` : t('Chưa kiểm tra trình độ', 'Not placed yet');
  return (
    <Card>
      <Txt heading={2} s="lead" w="bold" c={color.navy}>{lang === 'zh' ? t('Tiếng Hoa', 'Chinese') : t('Tiếng Anh', 'English')}</Txt>
      <Txt s="h3" w="heavy" c={color.orange}>{level}</Txt>
      <Meter value={course.done / course.total} label={t('Bài đã đạt', 'Lessons passed')} ink={color.green} />
      <Txt s="small" c={color.muted}>{t(`${course.done} trên ${course.total} bài đã đạt · ${counts.mastered} từ đã thuộc · ${counts.due} từ cần ôn`, `${course.done} of ${course.total} lessons passed · ${counts.mastered} words mastered · ${counts.due} due`)}</Txt>
      <Button small kind="secondary" label={t('Mở', 'Open')} onPress={() => router.navigate(lang === 'zh' ? '/chinese' : '/english')} />
    </Card>
  );
}

export default function Dashboard() {
  const { state, t, b, today } = useApp();
  const next = nextStep(state);
  const minutes = Math.floor(minutesOn(state, today));
  const target = targetFor(state, today);
  const due = cardCounts(state, 'zh', new Date()).due + cardCounts(state, 'en', new Date()).due;
  return (
    <Screen title={t('Hôm nay', 'Today')}>
      <Card tone="navy" style={{ gap: space.l }}>
        <View style={{ gap: space.xs }}>
          <Txt s="small" w="medium" c={color.orangeBright}>{t('Việc tiếp theo', 'Next step')}</Txt>
          <Txt heading={2} s="h2" w="heavy" c={color.white}>{b(next.title)}</Txt>
          <Txt c={color.onNavyMuted}>{b(next.detail)}</Txt>
        </View>
        <Row gap={space.m}>
          <Button label={t('Học ngay', 'Start now')} icon="next" onPress={() => router.navigate(next.href)} />
          {due > 0 && <Button kind="secondary" onNavy label={t(`Ôn ${due} từ`, `Review ${due} words`)} onPress={() => router.navigate('/review')} />}
        </Row>
        <View style={{ gap: space.s }}>
          <Meter value={minutes / target} label={t('Mục tiêu hôm nay', 'Today’s target')} track={color.navySoft} />
          <Row gap={space.xl}>
            <Figure value={`${minutes}/${target}`} label={t('phút hôm nay', 'minutes today')} />
            <Figure value={String(streak(state, today))} label={t('ngày liên tiếp', 'day streak')} />
          </Row>
        </View>
      </Card>
      <Card>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t(`Kế hoạch ${state.settings.dailyMinutes} phút`, `Your ${state.settings.dailyMinutes}-minute plan`)}</Txt>
        {planFor(state).map((block) => <PlanRow key={block.id} block={block} />)}
      </Card>
      <Grid>{[<LanguageCard key="zh" lang="zh" />, <LanguageCard key="en" lang="en" />]}</Grid>
    </Screen>
  );
}

const styles = StyleSheet.create({
  planRow: { paddingVertical: space.s, borderTopWidth: 1, borderColor: color.line },
  dot: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
