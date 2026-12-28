import { View } from 'react-native';
import { BUSINESS_COURSES, SCENARIOS } from '../../content/business';
import { BUSINESS_STEPS, businessTier, isLessonPassed, stepScore } from '../../core/mastery';
import { CourseRow } from '../../features/list';
import { Notice, Txt } from '../../ui/kit';
import { Screen } from '../../ui/shell';
import { useApp } from '../../ui/store';
import { color, space } from '../../ui/theme';

export default function Business() {
  const { state, t, b } = useApp();
  const tier = businessTier(state);
  return (
    <Screen title={t('Tiếng Hoa công việc', 'Business Chinese')} lead={t('Bảy khóa cho sản xuất, chất lượng và xuất khẩu, cùng mười tình huống đóng vai.', 'Seven courses for manufacturing, quality and export, plus ten role-plays.')}>
      {tier === 0 && <Notice>{t('Từ chuyên ngành mở dần: xong nửa phần nhập môn để học nhóm từ cơ bản. Muốn xem trước, bật “Mở khóa tất cả” trong Cài đặt.', 'Professional words open step by step: finish half of Level 0 for the basic set. To look ahead, turn on “Unlock everything” in Settings.')}</Notice>}
      <View style={{ gap: space.s }}>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Khóa học', 'Courses')}</Txt>
        {BUSINESS_COURSES.map((course) => (
          <CourseRow key={course.id} mark={course.titleZh.text[0]!} isZh title={b(course.title)} detail={b(course.goal)} href={`/business/${course.id}`}
            status={tier === 0 ? 'locked' : isLessonPassed(state, `biz-${course.id}`, BUSINESS_STEPS) ? 'done' : 'open'} />
        ))}
      </View>
      <View style={{ gap: space.s }}>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Đóng vai tình huống', 'Role-play')}</Txt>
        {SCENARIOS.map((scenario) => {
          const best = stepScore(state, `scenario-${scenario.id}`, 'play');
          return <CourseRow key={scenario.id} mark="谈" isZh title={b(scenario.title)} detail={best === null ? b(scenario.setting) : t(`Điểm cao nhất ${best}%`, `Best score ${best}%`)} href={`/business/scenario/${scenario.id}`} status={tier === 0 ? 'locked' : (best ?? 0) >= 80 ? 'done' : 'open'} />;
        })}
      </View>
    </Screen>
  );
}
