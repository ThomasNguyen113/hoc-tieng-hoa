import { View } from 'react-native';
import { cardCounts, skillScore, streak, toneAccuracy, totalMinutes, weekMinutes, weeklyTrend } from '../core/analytics';
import { dateOfDay } from '../core/day';
import { chineseLevel, courseProgress } from '../core/mastery';
import type { Lang, Skill } from '../core/types';
import { SKILL_TITLES } from '../features/areas';
import { TONE_ADVICE } from '../features/tone-lab';
import { SERIES, StudyBars } from '../ui/bars';
import { Card, Grid, Meter, Row, Txt } from '../ui/kit';
import { Screen } from '../ui/shell';
import { useApp } from '../ui/store';
import { color, space } from '../ui/theme';

const NAMES = { vi: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] };
const DAY_MS = 86_400_000;

function LanguageReport({ lang }: { lang: Lang }) {
  const { state, t, b } = useApp();
  const now = new Date();
  const counts = cardCounts(state, lang, now);
  const soon = Object.values(state.cards).filter((card) => card.lang === lang && new Date(card.due).getTime() <= now.getTime() + 7 * DAY_MS).length;
  const progress = courseProgress(state);
  const courses: [string, { done: number; total: number }][] = lang === 'zh'
    ? [[t('Nhập môn', 'Level 0'), progress.foundation], ['HSK 1', progress.hsk1], [t('Công việc', 'Business'), progress.business]] : [[t('Bài học', 'Lessons'), progress.english]];
  return (
    <Card>
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{lang === 'zh' ? t('Tiếng Hoa', 'Chinese') : t('Tiếng Anh', 'English')}</Txt>
      <Txt w="heavy" s="lead" c={color.orange}>{lang === 'zh' ? chineseLevel(state) : state.placement ? `CEFR ${state.placement.overall}` : t('Chưa kiểm tra trình độ', 'Not placed yet')}</Txt>
      <Txt s="small">{t(`${(totalMinutes(state, lang) / 60).toFixed(1)} giờ đã học`, `${(totalMinutes(state, lang) / 60).toFixed(1)} hours studied`)}</Txt>
      <Txt s="small">{t(`${counts.mastered} từ đã thuộc trên ${counts.total} từ đang học`, `${counts.mastered} of ${counts.total} words mastered`)}</Txt>
      <Txt s="small">{t(`${counts.due} từ cần ôn hôm nay, ${soon} từ trong 7 ngày tới`, `${counts.due} due today, ${soon} within 7 days`)}</Txt>
      {courses.map(([name, { done, total }]) => <View key={name}><Txt s="small">{name}: {done}/{total}</Txt><Meter value={done / total} label={name} ink={color.green} /></View>)}
      <Txt w="bold">{t('Kỹ năng, điểm các bài gần đây', 'Skills, recent results')}</Txt>
      {(Object.keys(SKILL_TITLES) as Skill[]).map((skill) => {
        const score = skillScore(state, lang, skill);
        const isWeak = score !== null && score < 80;
        return (
          <View key={skill}>
            <Txt s="small">{b(SKILL_TITLES[skill])}: {score === null ? t('chưa có kết quả đo', 'not measured yet') : `${score}%`}{isWeak ? t(' (cần luyện thêm)', ' (needs work)') : ''}</Txt>
            {score !== null && <Meter value={score / 100} label={b(SKILL_TITLES[skill])} ink={SERIES[lang]} />}
          </View>
        );
      })}
    </Card>
  );
}

export default function Analytics() {
  const { state, t, b, today } = useApp();
  const locale = state.settings.explain === 'vi' ? 'vi-VN' : 'en-GB';
  const date = (day: number) => dateOfDay(day).toLocaleDateString(locale, { day: 'numeric', month: 'numeric' });
  const week = weekMinutes(state, today).map((item, i) => ({ ...item, label: NAMES[state.settings.explain][i]!, full: `${NAMES[state.settings.explain][i]} ${date(item.day)}` }));
  const trend = weeklyTrend(state, today).map((item) => ({ ...item, label: date(item.start), full: `${t('Tuần từ', 'Week of')} ${date(item.start)}` }));
  const tones = toneAccuracy(state);
  return (
    <Screen title={t('Thống kê', 'Analytics')} lead={t(`${(totalMinutes(state) / 60).toFixed(1)} giờ học tổng cộng, ${streak(state, today)} ngày liên tiếp. Trình độ hai ngôn ngữ luôn được tính riêng.`, `${(totalMinutes(state) / 60).toFixed(1)} hours in total, ${streak(state, today)}-day streak. The two languages are always measured apart.`)}>
      <Card><Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Tuần này', 'This week')}</Txt><StudyBars items={week} target={state.settings.dailyMinutes} /></Card>
      <Card><Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Tám tuần gần đây', 'Last eight weeks')}</Txt><StudyBars items={trend} target={state.settings.weeklyMinutes} /></Card>
      <Grid min={300}>{[<LanguageReport key="zh" lang="zh" />, <LanguageReport key="en" lang="en" />]}</Grid>
      <Card>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Thanh điệu bạn nói', 'Your spoken tones')}</Txt>
        {([1, 2, 3, 4] as const).map((tone) => {
          const { tries, share } = tones[tone];
          return (
            <View key={tone}>
              <Row><Txt s="small" w="medium">{t(`Thanh ${tone}`, `Tone ${tone}`)}: {share === null ? t('chưa đo', 'not measured') : t(`${Math.round(share * 100)}% đúng trong ${tries} lần gần nhất`, `${Math.round(share * 100)}% right in the last ${tries}`)}</Txt></Row>
              {share !== null && <Meter value={share} label={t(`Thanh ${tone}`, `Tone ${tone}`)} ink={SERIES.zh} />}
              {share !== null && share < 0.8 && <Txt s="small" c={color.muted}>{b(TONE_ADVICE[tone])}</Txt>}
            </View>
          );
        })}
        <Txt s="small" c={color.muted} style={{ marginTop: space.s }}>{t('Đo bằng cao độ của từng âm tiết trong phòng luyện thanh. Kết quả tự chấm không tính vào đây.', 'Measured from the pitch of single syllables in the tone lab. Self-ratings are not counted.')}</Txt>
      </Card>
    </Screen>
  );
}
