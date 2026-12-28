import { router, usePathname, type Href } from 'expo-router';
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Bi } from '../core/types';
import { stopAudio } from '../services/speech';
import { Icon, type IconName } from './icons';
import { IconButton, Notice, Row, Txt } from './kit';
import { LinkBox } from './link-box';
import { useApp } from './store';
import { WIDE, color, font, space } from './theme';

interface NavItem { href: Href; icon: IconName; label: Bi; short?: Bi }
export const NAV: NavItem[] = [
  { href: '/', icon: 'home', label: { vi: 'Tổng quan', en: 'Dashboard' }, short: { vi: 'Hôm nay', en: 'Today' } },
  { href: '/learning', icon: 'route', label: { vi: 'Lộ trình của tôi', en: 'My Learning' } },
  { href: '/chinese', icon: 'hanzi', label: { vi: 'Tiếng Hoa', en: 'Chinese' } },
  { href: '/english', icon: 'letters', label: { vi: 'Tiếng Anh', en: 'English' } },
  { href: '/tutor', icon: 'chat', label: { vi: 'Gia sư AI', en: 'AI Tutor' } },
  { href: '/vocabulary', icon: 'book', label: { vi: 'Từ vựng', en: 'Vocabulary' } },
  { href: '/business', icon: 'briefcase', label: { vi: 'Tiếng Hoa công việc', en: 'Business Chinese' } },
  { href: '/planner', icon: 'calendar', label: { vi: 'Lịch học', en: 'Study Planner' } },
  { href: '/analytics', icon: 'chart', label: { vi: 'Thống kê', en: 'Analytics' } },
  { href: '/settings', icon: 'gear', label: { vi: 'Cài đặt', en: 'Settings' } },
];
const MORE: NavItem = { href: '/more', icon: 'menu', label: { vi: 'Tất cả', en: 'More' } };
const BOTTOM = [NAV[0]!, NAV[2]!, NAV[5]!, NAV[3]!, MORE];

const isActive = (path: string, href: Href) => (href === '/' ? path === '/' : path.startsWith(String(href)));

function NavLink({ item, side }: { item: NavItem; side: boolean }) {
  const path = usePathname();
  const { b } = useApp();
  const active = isActive(path, item.href);
  const ink = side ? (active ? color.white : color.onNavyMuted) : active ? color.orange : color.muted;
  return (
    <LinkBox href={item.href} current={active} style={[side ? styles.sideLink : styles.tab, side && active && styles.sideActive]}>
      <Icon name={item.icon} size={side ? 20 : 24} color={ink} />
      <Txt s={side ? 'small' : 'tiny'} w={active ? 'bold' : 'medium'} c={ink}>{b(side ? item.label : item.short ?? item.label)}</Txt>
    </LinkBox>
  );
}

function Sidebar() {
  return (
    <View role="navigation" aria-label="Menu" style={styles.side}>
      <Row gap={10} wrap={false} style={{ marginBottom: space.l, paddingHorizontal: space.s }}>
        <Txt lang="zh-CN" style={styles.mark}>语</Txt>
        <Txt w="heavy" s="small" c={color.white} style={{ flex: 1 }}>Chinese{'\n'}Learning OS</Txt>
      </Row>
      {NAV.map((item) => <NavLink key={String(item.href)} item={item} side />)}
    </View>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const isWide = useWindowDimensions().width >= WIDE;
  const insets = useSafeAreaInsets();
  const { touch } = useApp();
  const path = usePathname();
  useEffect(() => stopAudio, [path]);
  return (
    <View style={[styles.shell, isWide && { flexDirection: 'row' }, { paddingTop: insets.top }]} onTouchStart={touch}
      onStartShouldSetResponderCapture={() => { touch(); return false; }}>
      {isWide && <Sidebar />}
      <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
      {!isWide && (
        <View role="navigation" aria-label="Menu" style={[styles.bottom, { paddingBottom: insets.bottom }]}>
          {BOTTOM.map((item) => <NavLink key={String(item.href)} item={item} side={false} />)}
        </View>
      )}
    </View>
  );
}

/** One page: title, optional way back, scrolling content. Scrolls to the top when `step` changes. */
export function Screen({ title, lead, back, children, step }: { title: string; lead?: string; back?: Href; children: ReactNode; step?: string | number }) {
  const { t, b, notice, notify } = useApp();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [step]);
  return (
    <ScrollView ref={scroll} role="main" contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.column}>
        <Row wrap={false} gap={space.m} style={{ alignItems: 'flex-start' }}>
          {back && <IconButton icon="back" label={t('Quay lại', 'Back')} onPress={() => router.navigate(back)} />}
          <View style={{ flex: 1, gap: space.xs }}>
            <Txt heading={1} s="h2" w="heavy" c={color.navy}>{title}</Txt>
            {lead && <Txt c={color.muted}>{lead}</Txt>}
          </View>
        </Row>
        {notice && (
          <Row wrap={false}>
            <View style={{ flex: 1 }}><Notice>{b(notice)}</Notice></View>
            <IconButton icon="close" label={t('Đóng thông báo', 'Dismiss')} onPress={() => notify(null)} />
          </Row>
        )}
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: color.paper },
  side: { width: 232, backgroundColor: color.navy, paddingVertical: space.l, paddingHorizontal: space.m, gap: 2 },
  sideLink: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 44, paddingHorizontal: space.m, borderRadius: 6 },
  sideActive: { backgroundColor: color.navySoft },
  mark: { fontFamily: font.zh, fontSize: 28, lineHeight: 40, width: 42, textAlign: 'center', color: color.white, backgroundColor: color.orange, borderRadius: 6 },
  bottom: { flexDirection: 'row', backgroundColor: color.white, borderTopWidth: 1, borderColor: color.line },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 58, gap: 2 },
  page: { padding: space.l, paddingBottom: space.xxl },
  column: { width: '100%', maxWidth: 860, alignSelf: 'center', gap: space.l },
});
