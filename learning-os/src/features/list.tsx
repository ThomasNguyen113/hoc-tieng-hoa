import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Badge, Txt, type Status } from '../ui/kit';
import { LinkBox } from '../ui/link-box';
import { useApp } from '../ui/store';
import { color, font, space } from '../ui/theme';

/** One line of a course: number or character, title, state. Locked lines say why they are locked. */
export function CourseRow({ mark, title, detail, status, href, isZh }: { mark: string; title: string; detail?: string; status: Status; href: Href; isZh?: boolean }) {
  const { t } = useApp();
  const label = { done: t('Đã đạt', 'Passed'), open: t('Đang mở', 'Open'), locked: t('Chưa mở', 'Locked'), current: t('Học tiếp', 'Next') }[status];
  const body = (
    <>
      <View style={[styles.mark, status === 'done' && styles.markDone, status === 'current' && styles.markCurrent]}>
        <Txt lang={isZh ? 'zh-CN' : undefined} w="bold" s={isZh ? 'h3' : 'body'} c={status === 'done' || status === 'current' ? color.white : color.navy} style={isZh ? { fontFamily: font.zh } : undefined}>{mark}</Txt>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt w="medium" c={status === 'locked' ? color.muted : color.text}>{title}</Txt>
        {detail && <Txt s="small" c={color.muted}>{detail}</Txt>}
      </View>
      <Badge status={status} label={label} />
    </>
  );
  if (status === 'locked') return <View aria-disabled style={[styles.row, styles.locked]}>{body}</View>;
  return <LinkBox href={href} style={styles.row}>{body}</LinkBox>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.m, backgroundColor: color.white, borderRadius: 8, borderWidth: 1, borderColor: color.line },
  locked: { backgroundColor: 'transparent' },
  mark: { width: 44, height: 44, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: color.navyTint },
  markDone: { backgroundColor: color.green },
  markCurrent: { backgroundColor: color.orange },
});
