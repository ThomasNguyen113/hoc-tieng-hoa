import { router } from 'expo-router';
import { View } from 'react-native';
import { ENGLISH_LESSONS, ENGLISH_MODULES } from '../../content/en';
import { ENGLISH_STEPS, isLessonPassed } from '../../core/mastery';
import { AREAS, englishPath } from '../../core/placement';
import { CourseRow } from '../../features/list';
import { AREA_TITLES } from '../../features/areas';
import { Button, Card, Row, Txt } from '../../ui/kit';
import { Screen } from '../../ui/shell';
import { useApp } from '../../ui/store';
import { color, space } from '../../ui/theme';

export default function English() {
  const { state, t, b } = useApp();
  const { placement } = state;
  const path = placement ? englishPath(ENGLISH_LESSONS, placement.areas) : ENGLISH_LESSONS;
  const skipped = ENGLISH_LESSONS.filter((lesson) => !path.includes(lesson));
  const next = path.find((lesson) => !isLessonPassed(state, lesson.id, ENGLISH_STEPS));
  const row = (lesson: (typeof ENGLISH_LESSONS)[number]) => (
    <CourseRow key={lesson.id} mark={lesson.level} title={b(lesson.title)} detail={b(ENGLISH_MODULES[lesson.module - 1]!)} href={`/english/lesson/${lesson.id}`}
      status={isLessonPassed(state, lesson.id, ENGLISH_STEPS) ? 'done' : placement && lesson === next ? 'current' : 'open'} />
  );
  return (
    <Screen title={t('Tiếng Anh', 'English')} lead={t('Nâng cao kỹ năng còn yếu, tập trung vào công việc.', 'Strengthen weak skills, with a focus on work.')}>
      <Card tone={placement ? 'plain' : 'orange'}>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{placement ? t(`Trình độ ước lượng: ${placement.overall}`, `Estimated level: ${placement.overall}`) : t('Kiểm tra trình độ trước', 'Find your level first')}</Txt>
        {placement ? <Row gap={space.l}>{AREAS.map((area) => <View key={area}><Txt s="small" c={color.muted}>{b(AREA_TITLES[area])}</Txt><Txt w="bold">{placement.areas[area]}</Txt></View>)}</Row>
          : <Txt>{t('20 câu, khoảng 15 phút. Ứng dụng xếp lộ trình theo kỹ năng yếu nhất của bạn.', '20 questions, about 15 minutes. The path is then ordered by your weakest skills.')}</Txt>}
        <Button kind={placement ? 'secondary' : 'primary'} label={placement ? t('Kiểm tra lại', 'Take it again') : t('Bắt đầu kiểm tra', 'Start the test')} onPress={() => router.navigate('/english/placement')} />
      </Card>
      <View style={{ gap: space.s }}>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{placement ? t('Lộ trình của bạn', 'Your path') : t('Tất cả bài học', 'All lessons')}</Txt>
        {path.map(row)}
      </View>
      {skipped.length > 0 && <View style={{ gap: space.s }}><Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Dưới trình độ của bạn', 'Below your level')}</Txt>{skipped.map(row)}</View>}
    </Screen>
  );
}
