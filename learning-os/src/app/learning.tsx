import { router } from 'expo-router';
import { CONTENT } from '../content/meta';
import { businessTier, courseProgress, isFoundationPassed } from '../core/mastery';
import { nextStep } from '../features/next-step';
import { CourseRow } from '../features/list';
import { Button, Card, Txt, type Status } from '../ui/kit';
import { Screen } from '../ui/shell';
import { useApp } from '../ui/store';
import { color } from '../ui/theme';

export default function Learning() {
  const { state, t, b } = useApp();
  const next = nextStep(state);
  const progress = courseProgress(state);
  const isReady = isFoundationPassed(state);
  const line = ({ done, total }: { done: number; total: number }) => t(`${done} trên ${total} bài đã đạt`, `${done} of ${total} passed`);
  const status = ({ done, total }: { done: number; total: number }, isOpen: boolean, isNow = false): Status => (done === total ? 'done' : isNow ? 'current' : isOpen ? 'open' : 'locked');
  return (
    <Screen title={t('Lộ trình của tôi', 'My Learning')} lead={t('Mỗi chặng mở khi bạn chứng minh được chặng trước, không theo số giờ học.', 'Each stage opens when you prove the one before, not after a number of hours.')}>
      <Card tone="navy"><Txt s="small" c={color.orangeBright}>{t('Việc tiếp theo', 'Next step')}</Txt><Txt s="h3" w="bold" c={color.white}>{b(next.title)}</Txt><Txt c={color.onNavyMuted}>{b(next.detail)}</Txt><Button label={t('Học ngay', 'Start now')} icon="next" onPress={() => router.navigate(next.href)} /></Card>
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Tiếng Hoa', 'Chinese')}</Txt>
      <CourseRow mark="0" title={t('Nhập môn: phát âm, pinyin, nét chữ', 'Foundation: sounds, pinyin, strokes')} detail={line(progress.foundation)} href="/chinese" status={isReady ? 'done' : 'current'} />
      <CourseRow mark="1" title={t('HSK 1, phần mở đầu', 'HSK 1, opening part')} detail={line(progress.hsk1)} href="/chinese" status={status(progress.hsk1, isReady || state.settings.unlockAll, isReady)} />
      <CourseRow mark="商" isZh title={t('Tiếng Hoa công việc', 'Business Chinese')} detail={line(progress.business)} href="/business" status={status(progress.business, businessTier(state) > 0)} />
      {CONTENT.planned.map((level) => <CourseRow key={level} mark={level.slice(-1)} title={level} detail={t('Chưa biên soạn nội dung', 'Content not written yet')} href="/learning" status="locked" />)}
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Tiếng Anh', 'English')}</Txt>
      <CourseRow mark="?" title={t('Kiểm tra trình độ', 'Placement test')} detail={state.placement ? `CEFR ${state.placement.overall}` : t('20 câu', '20 questions')} href="/english/placement" status={state.placement ? 'done' : 'current'} />
      <CourseRow mark="A" title={t('12 chủ đề theo lộ trình riêng', '12 modules in your own order')} detail={line(progress.english)} href="/english" status={status(progress.english, true)} />
    </Screen>
  );
}
