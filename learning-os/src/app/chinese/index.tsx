import { View } from 'react-native';
import { router } from 'expo-router';
import { CONTENT } from '../../content/meta';
import { FOUNDATION, HSK1_LESSONS } from '../../content/zh';
import { SOUND_TITLES } from '../../features/next-step';
import { CourseRow } from '../../features/list';
import { SOUND_CHECKS, isFoundationPassed, isLessonOpen, isLessonPassed, isModuleOpen, isModulePassed, isSoundPassed, nextChinese } from '../../core/mastery';
import { Button, Notice, Row, Txt, type Status } from '../../ui/kit';
import { Screen } from '../../ui/shell';
import { useApp } from '../../ui/store';
import { color, space } from '../../ui/theme';

export default function Chinese() {
  const { state, t, b } = useApp();
  const next = nextChinese(state);
  const statusOf = (id: string, isPassed: boolean, isOpen: boolean): Status => {
    if (isPassed) return 'done';
    if ('id' in next && next.id === id) return 'current';
    return isOpen ? 'open' : 'locked';
  };
  const isReady = isFoundationPassed(state);
  return (
    <Screen title={t('Tiếng Hoa', 'Chinese')} lead={t('Phát âm chắc trước, rồi mới vào HSK. Mỗi phần mở khi phần trước đạt 80%.', 'Solid pronunciation first, then HSK. Each part opens when the one before reaches 80%.')}>
      <Row>
        <Button small kind="secondary" icon="mic" label={t('Phòng luyện thanh', 'Tone lab')} onPress={() => router.navigate('/chinese/sound/tones-say')} />
        <Button small kind="secondary" icon="pen" label={t('Tập viết chữ', 'Handwriting')} onPress={() => router.navigate('/chinese/write')} />
        <Button small kind="secondary" icon="book" label={t('Ôn từ', 'Review')} onPress={() => router.navigate('/review')} />
      </Row>
      <View style={{ gap: space.s }}>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Nhập môn (Level 0)', 'Level 0 foundation')}</Txt>
        {FOUNDATION.map((module, i) => (
          <CourseRow key={module.id} mark={String(i + 1)} title={b(module.title)} detail={b(module.goal)} href={`/chinese/foundation/${module.id}`}
            status={statusOf(module.id, isModulePassed(state, module.id), isModuleOpen(state, module.id))} />
        ))}
        {SOUND_CHECKS.map((check) => (
          <CourseRow key={check} mark="声" isZh title={b(SOUND_TITLES[check])} detail={t('Bắt buộc trước HSK 1', 'Required before HSK 1')} href={`/chinese/sound/${check}`}
            status={statusOf(check, isSoundPassed(state, check), true)} />
        ))}
      </View>
      <View style={{ gap: space.s }}>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('HSK 1, phần mở đầu', 'HSK 1, opening part')}</Txt>
        {!isReady && !state.settings.unlockAll && <Notice>{t('Hoàn thành nhập môn và ba bài kiểm tra phát âm để mở HSK 1.', 'Finish Level 0 and the three sound checks to open HSK 1.')}</Notice>}
        {HSK1_LESSONS.map((lesson, i) => (
          <CourseRow key={lesson.id} mark={String(i + 1)} title={t(lesson.title, lesson.titleEn)} detail={lesson.vocab.slice(0, 5).map((word) => word.text).join(' · ')}
            href={`/chinese/lesson/${lesson.id}`} status={statusOf(lesson.id, isLessonPassed(state, lesson.id), isLessonOpen(state, lesson.id))} />
        ))}
      </View>
      <View style={{ gap: space.s }}>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Các cấp sau', 'Later levels')}</Txt>
        <Txt c={color.muted}>{t(`${CONTENT.planned.join(', ')}: chưa biên soạn nội dung.`, `${CONTENT.planned.join(', ')}: content not written yet.`)}</Txt>
      </View>
    </Screen>
  );
}
