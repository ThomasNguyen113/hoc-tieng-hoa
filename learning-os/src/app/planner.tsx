import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as act from '../core/actions';
import { monthDays } from '../core/analytics';
import { studyCalendar } from '../core/calendar';
import { dateOfDay, weekday } from '../core/day';
import { minutesOn, recovery, targetFor, weekDays } from '../core/planner';
import type { Settings } from '../core/state';
import type { Skill } from '../core/types';
import { SKILL_TITLES } from '../features/areas';
import { planFor } from '../features/plan';
import { saveFile } from '../services/files';
import { reminderKind, setReminder } from '../services/reminder';
import { Button, Card, Chip, IconButton, Meter, Notice, Row, Txt, interaction } from '../ui/kit';
import { Screen } from '../ui/shell';
import { Stepper } from '../ui/stepper';
import { useApp } from '../ui/store';
import { color, space } from '../ui/theme';

const VIEWS = [{ id: 'day', vi: 'Ngày', en: 'Day' }, { id: 'week', vi: 'Tuần', en: 'Week' }, { id: 'month', vi: 'Tháng', en: 'Month' }] as const;
const WEEK_NAMES = { vi: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] };

function DayDetail({ day }: { day: number }) {
  const { state, update, t, today } = useApp();
  const minutes = Math.round(minutesOn(state, day));
  const target = targetFor(state, day);
  const movedTo = state.moves[day];
  const isMissed = day < today && minutes < target / 2 && movedTo === undefined;
  const move = (to: number | null) => update((s) => act.moveSession(s, day, to, Date.now()));
  return (
    <Card>
      <Txt heading={2} s="lead" w="bold" c={color.navy}>{dateOfDay(day).toLocaleDateString(state.settings.explain === 'vi' ? 'vi-VN' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</Txt>
      <Meter value={minutes / target} label={t('Phút đã học', 'Minutes studied')} ink={minutes >= target ? color.green : color.orangeBright} />
      <Txt>{t(`Đã học ${minutes} trên ${target} phút`, `${minutes} of ${target} minutes`)}{minutes > 0 ? ` (${t('Hoa', 'ZH')} ${Math.round(minutesOn(state, day, 'zh'))}, ${t('Anh', 'EN')} ${Math.round(minutesOn(state, day, 'en'))})` : ''}</Txt>
      {movedTo !== undefined && <Row><Txt>{t(`Đã dời sang ${dateOfDay(movedTo).toLocaleDateString('vi-VN')}`, `Moved to ${dateOfDay(movedTo).toLocaleDateString('en-GB')}`)}</Txt><Button small kind="ghost" label={t('Bỏ dời', 'Undo')} onPress={() => move(null)} /></Row>}
      {(isMissed || day >= today) && movedTo === undefined && <Row><Txt>{isMissed ? t('Buổi này chưa học đủ. Dời sang:', 'Not finished. Move it to:') : t('Bận hôm đó? Dời sang:', 'Busy that day? Move it to:')}</Txt>
        {[1, 2, 3].map((after) => { const to = Math.max(day, today) + after; return <Chip key={to} label={dateOfDay(to).toLocaleDateString(state.settings.explain === 'vi' ? 'vi-VN' : 'en-GB', { weekday: 'short', day: 'numeric' })} on={false} onPress={() => move(to)} />; })}</Row>}
    </Card>
  );
}

function DayCell({ day, isPicked, onPick }: { day: number; isPicked: boolean; onPick: () => void }) {
  const { state, t, today } = useApp();
  const share = minutesOn(state, day) / targetFor(state, day);
  const fill = share >= 1 ? color.green : share > 0 ? color.orangeTint : color.white;
  const ink = share >= 1 ? color.white : color.text;
  return (
    <Pressable role="button" aria-pressed={isPicked} aria-label={`${dateOfDay(day).toLocaleDateString('vi-VN')}, ${Math.round(share * 100)}% ${t('mục tiêu', 'of target')}`} onPress={onPick}
      style={(s) => [styles.cell, { backgroundColor: fill }, day === today && styles.today, isPicked && styles.picked, interaction(s)]}>
      <Txt s="small" w={day === today ? 'bold' : 'regular'} c={ink}>{dateOfDay(day).getDate()}</Txt>
    </Pressable>
  );
}

function ReminderCard() {
  const { state, update, t } = useApp();
  const [problem, setProblem] = useState(false);
  const { reminder } = state.settings;
  const save = async (next: Settings['reminder']) => {
    const isSet = await setReminder(next.enabled ? { ...next, title: t('Đến giờ học rồi', 'Time to study'), body: t('Bài hôm nay đang chờ bạn.', 'Today’s lesson is waiting.') } : null).catch(() => false);
    setProblem(!isSet);
    update((s) => act.changeSettings(s, { reminder: { ...next, enabled: next.enabled && isSet } }, Date.now()));
  };
  return (
    <Card>
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Nhắc học', 'Reminder')}</Txt>
      <Stepper label={t('Giờ', 'Hour')} value={reminder.hour} unit="h" step={1} min={0} max={23} onChange={(hour) => void save({ ...reminder, hour })} />
      <Stepper label={t('Phút', 'Minute')} value={reminder.minute} unit="" step={5} min={0} max={55} onChange={(minute) => void save({ ...reminder, minute })} />
      <Row>
        <Chip label={reminder.enabled ? t('Đang bật', 'On') : t('Bật thông báo', 'Turn on')} on={reminder.enabled} onPress={() => void save({ ...reminder, enabled: !reminder.enabled })} />
        <Button small kind="secondary" icon="calendar" label={t('Tải lịch hằng ngày', 'Get a calendar file')} onPress={() => void saveFile('lich-hoc.ics', 'text/calendar', studyCalendar(state.settings, new Date(), t('Học tiếng Hoa và tiếng Anh', 'Study Chinese and English')))} />
      </Row>
      {problem && <Notice tone="bad">{t('Thiết bị chưa cho phép gửi thông báo.', 'Notifications are not allowed on this device.')}</Notice>}
      {reminderKind === 'open-page' && <Txt s="small" c={color.muted}>{t('Trên web, thông báo chỉ hiện khi trang đang mở. Để chắc chắn được nhắc, hãy tải tệp lịch và mở bằng ứng dụng lịch của điện thoại.', 'On the web, notifications appear only while the page is open. For a dependable reminder, open the calendar file in your phone calendar.')}</Txt>}
    </Card>
  );
}

export default function Planner() {
  const { state, update, t, b, today } = useApp();
  const [view, setView] = useState<string>('week');
  const [picked, setPicked] = useState(today);
  const { settings } = state;
  const set = (change: Partial<Settings>) => update((s) => act.changeSettings(s, change, Date.now()));
  const back = recovery(state, today);
  const names = WEEK_NAMES[settings.explain];
  const month = monthDays(picked);
  const chinese = Math.round((settings.dailyMinutes * settings.chineseShare) / 100);
  const sum = (days: number[]) => Math.round(days.reduce((total, day) => total + minutesOn(state, day), 0));
  const jump = view === 'month' ? 30 : view === 'week' ? 7 : 1;
  const toggle = (skill: Skill) => {
    const skills = settings.skills.includes(skill) ? settings.skills.filter((item) => item !== skill) : [...settings.skills, skill];
    if (skills.length > 0) set({ skills });
  };
  const goals: [string, number, number][] = [[t('Tuần này', 'This week'), sum(weekDays(today)), settings.weeklyMinutes], [t('Tháng này', 'This month'), sum(monthDays(today)), settings.monthlyMinutes]];
  return (
    <Screen title={t('Lịch học', 'Study Planner')}>
      {back.missedMinutes > 0 && <Card tone="orange"><Txt w="bold">{t(`Tuần qua còn ${back.missedDays.length} buổi chưa đủ`, `${back.missedDays.length} sessions were short last week`)}</Txt><Txt>{t(`Nếu muốn bù, thêm ${back.extraPerDay} phút mỗi ngày trong ${back.days} ngày. Không bù cũng không sao, lộ trình vẫn tiếp tục.`, `To catch up, add ${back.extraPerDay} minutes a day for ${back.days} days. Skipping it is fine too; the path simply goes on.`)}</Txt></Card>}
      <Row>{VIEWS.map((item) => <Chip key={item.id} label={t(item.vi, item.en)} on={view === item.id} onPress={() => setView(item.id)} />)}
        <IconButton icon="back" label={t('Trước đó', 'Earlier')} onPress={() => setPicked(picked - jump)} /><IconButton icon="next" label={t('Sau đó', 'Later')} onPress={() => setPicked(picked + jump)} />
        {picked !== today && <Button small kind="ghost" label={t('Hôm nay', 'Today')} onPress={() => setPicked(today)} />}</Row>
      {view !== 'day' && (
        <View style={{ gap: space.xs }}>
          <Txt w="bold">{t(`Tháng ${dateOfDay(picked).getMonth() + 1}, ${dateOfDay(picked).getFullYear()}`, dateOfDay(picked).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }))}</Txt>
          <View style={styles.week}>{names.map((name) => <Txt key={name} s="tiny" center c={color.muted} style={styles.col}>{name}</Txt>)}</View>
          <View style={styles.week}>
            {view === 'month' && Array.from({ length: weekday(month[0]!) }, (_, i) => <View key={`x${i}`} style={styles.col} />)}
            {(view === 'month' ? month : weekDays(picked)).map((day) => <View key={day} style={styles.col}><DayCell day={day} isPicked={day === picked} onPick={() => setPicked(day)} /></View>)}
          </View>
        </View>
      )}
      <DayDetail day={picked} />
      <Card>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Mục tiêu', 'Goals')}</Txt>
        {goals.map(([label, done, target]) => <View key={label} style={{ gap: 4 }}><Txt>{label}: {done}/{target} {t('phút', 'min')}</Txt><Meter value={done / target} label={label} ink={done >= target ? color.green : color.orangeBright} /></View>)}
        <Stepper label={t('Mục tiêu tuần', 'Weekly target')} value={settings.weeklyMinutes} unit="" step={30} min={30} max={2000} onChange={(weeklyMinutes) => set({ weeklyMinutes })} />
        <Stepper label={t('Mục tiêu tháng', 'Monthly target')} value={settings.monthlyMinutes} unit="" step={60} min={60} max={9000} onChange={(monthlyMinutes) => set({ monthlyMinutes })} />
      </Card>
      <Card>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Chia thời gian mỗi ngày', 'Daily time')}</Txt>
        <Stepper label={t('Tổng mỗi ngày', 'Total per day')} value={settings.dailyMinutes} unit={t('phút', 'min')} step={5} min={10} max={240} onChange={(dailyMinutes) => set({ dailyMinutes })} />
        <Stepper label={t(`Tiếng Hoa (tiếng Anh ${settings.dailyMinutes - chinese} phút)`, `Chinese (English ${settings.dailyMinutes - chinese} min)`)} value={settings.chineseShare} unit="%" step={5} min={0} max={100} onChange={(chineseShare) => set({ chineseShare })} />
        <Txt w="bold">{t('Kỹ năng muốn luyện', 'Skills to practise')}</Txt>
        <Row>{(Object.keys(SKILL_TITLES) as Skill[]).map((skill) => <Chip key={skill} label={b(SKILL_TITLES[skill])} on={settings.skills.includes(skill)} onPress={() => toggle(skill)} />)}</Row>
        {planFor(state).map((block) => <Txt key={block.id} s="small">{block.minutes} {t('phút', 'min')} · {block.lang === 'zh' ? t('Hoa', 'ZH') : t('Anh', 'EN')} · {b(block.label)}</Txt>)}
      </Card>
      <ReminderCard />
    </Screen>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', flexWrap: 'wrap' },
  col: { width: `${100 / 7}%`, padding: 2 },
  cell: { minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 6, borderWidth: 1, borderColor: color.line },
  today: { borderColor: color.orange, borderWidth: 2 },
  picked: { borderColor: color.navy, borderWidth: 2 },
});
