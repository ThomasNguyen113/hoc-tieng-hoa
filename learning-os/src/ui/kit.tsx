import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type DimensionValue, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Icon, type IconName } from './icons';
import { color, font, radius, size, space } from './theme';

type Weight = 'regular' | 'medium' | 'bold' | 'heavy';
interface TxtProps {
  children: ReactNode; s?: keyof typeof size; w?: Weight; c?: string; center?: boolean; heading?: 1 | 2 | 3; live?: boolean;
  lang?: string; style?: StyleProp<TextStyle>;
}

export function Txt({ children, s = 'body', w = 'regular', c = color.text, center, heading, live, lang, style }: TxtProps) {
  const extra = { ...(lang ? { lang } : {}), ...(heading ? { role: 'heading' as const, 'aria-level': heading } : {}) };
  return (
    <Text {...extra} aria-live={live ? 'polite' : undefined}
      style={[{ fontFamily: font[w], fontSize: size[s], lineHeight: Math.round(size[s] * (size[s] > 24 ? 1.25 : 1.5)), color: c }, center && styles.center, style]}>
      {children}
    </Text>
  );
}

interface ButtonProps {
  label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'ghost' | 'navy'; icon?: IconName; disabled?: boolean;
  small?: boolean; full?: boolean; hint?: string; onNavy?: boolean;
}

export function Button({ label, onPress, kind = 'primary', icon, disabled, small, full, hint, onNavy }: ButtonProps) {
  const ink = kind === 'primary' || kind === 'navy' || onNavy ? color.white : color.navy;
  return (
    <Pressable role="button" onPress={onPress} disabled={disabled} aria-disabled={disabled} accessibilityHint={hint}
      style={(state) => [
        styles.button, styles[kind], small && styles.small, full && styles.full, onNavy && kind === 'secondary' && styles.onNavy,
        interaction(state), disabled && styles.disabled]}>
      {icon && <Icon name={icon} size={small ? 18 : 22} color={ink} />}
      <Txt s={small ? 'small' : 'body'} w="bold" c={ink} style={styles.buttonText}>{label}</Txt>
    </Pressable>
  );
}

/** Hover, focus and press look the same on every control. `hovered` and `focused` exist on the web only. */
export function interaction(state: { pressed: boolean }): ViewStyle {
  const { hovered, focused } = state as { hovered?: boolean; focused?: boolean };
  return {
    ...(hovered ? { transform: [{ translateY: -1 }], boxShadow: '0 4px 12px rgba(14,34,64,0.16)' } : {}),
    ...(state.pressed ? { transform: [{ scale: 0.98 }], opacity: 0.9 } : {}),
    ...(focused ? { outlineWidth: 3, outlineStyle: 'solid', outlineColor: color.orangeBright, outlineOffset: 2 } : {}),
  };
}

export function IconButton({ icon, label, onPress, active, ink = color.navy, fill, big }: {
  icon: IconName; label: string; onPress: () => void; active?: boolean; ink?: string; fill?: string; big?: boolean;
}) {
  return (
    <Pressable role="button" aria-label={label} onPress={onPress}
      style={(state) => [styles.iconButton, big && styles.iconBig, active && styles.iconActive, interaction(state)]}>
      <Icon name={icon} size={big ? 34 : 22} color={active ? color.white : ink} fill={fill} />
    </Pressable>
  );
}

export function Card({ children, tone = 'plain', style }: { children: ReactNode; tone?: 'plain' | 'navy' | 'orange' | 'green' | 'flat'; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, styles[`card_${tone}`], style]}>{children}</View>;
}

export const Row = ({ children, gap = space.s, wrap = true, style }: { children: ReactNode; gap?: number; wrap?: boolean; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.row, { gap }, wrap && styles.wrap, style]}>{children}</View>
);

/** Columns that fold into one on narrow screens. */
export const Grid = ({ children, min = 280 }: { children: ReactNode[]; min?: number }) => (
  <View style={styles.grid}>{children.map((child, i) => <View key={i} style={{ flexGrow: 1, flexBasis: min, maxWidth: '100%' }}>{child}</View>)}</View>
);

export function Meter({ value, label, ink = color.orangeBright, track = color.line }: { value: number; label: string; ink?: string; track?: string }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} style={[styles.track, { backgroundColor: track }]}>
      <View style={{ width: `${percent}%` as DimensionValue, height: '100%', backgroundColor: ink, borderRadius: radius.pill }} />
    </View>
  );
}

export function Chip({ label, on, onPress, icon }: { label: string; on: boolean; onPress: () => void; icon?: IconName }) {
  return (
    <Pressable role="button" aria-pressed={on} onPress={onPress} style={(state) => [styles.chip, on && styles.chipOn, interaction(state)]}>
      {icon && <Icon name={icon} size={16} color={on ? color.white : color.navy} />}
      <Txt s="small" w="medium" c={on ? color.white : color.navy}>{label}</Txt>
    </Pressable>
  );
}

export type Status = 'done' | 'open' | 'locked' | 'current';
export function Badge({ status, label }: { status: Status; label: string }) {
  const look = { done: [color.greenTint, color.green], open: [color.navyTint, color.navy], locked: [color.paper, color.muted], current: [color.orangeTint, color.orange] }[status] as [string, string];
  return (
    <View style={[styles.badge, { backgroundColor: look[0] }]}>
      {status === 'done' && <Icon name="check" size={14} color={look[1]} />}
      {status === 'locked' && <Icon name="lock" size={14} color={look[1]} />}
      <Txt s="tiny" w="bold" c={look[1]}>{label}</Txt>
    </View>
  );
}

export function Notice({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'bad' | 'good' }) {
  const [back, ink] = { info: [color.navyTint, color.navy], bad: [color.redTint, color.red], good: [color.greenTint, color.green] }[tone] as [string, string];
  return <View style={[styles.notice, { backgroundColor: back, borderColor: ink }]}><Txt s="small" c={ink} live>{children}</Txt></View>;
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  button: { minHeight: 48, paddingHorizontal: space.l, paddingVertical: space.s, borderRadius: radius.s, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s, alignSelf: 'flex-start', maxWidth: '100%' },
  buttonText: { flexShrink: 1 },
  small: { minHeight: 44, paddingHorizontal: space.m },
  full: { alignSelf: 'stretch' },
  primary: { backgroundColor: color.orange },
  navy: { backgroundColor: color.navy },
  secondary: { backgroundColor: color.white, borderWidth: 1.5, borderColor: color.navy },
  onNavy: { backgroundColor: 'transparent', borderColor: color.onNavyMuted },
  ghost: { backgroundColor: 'transparent', paddingHorizontal: space.s },
  disabled: { opacity: 0.45 },
  iconButton: { width: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: color.navyTint },
  iconBig: { width: 76, height: 76 },
  iconActive: { backgroundColor: color.orange },
  card: { borderRadius: radius.m, padding: space.l, gap: space.m },
  card_plain: { backgroundColor: color.white, borderWidth: 1, borderColor: color.line },
  card_navy: { backgroundColor: color.navy },
  card_orange: { backgroundColor: color.orangeTint },
  card_green: { backgroundColor: color.greenTint },
  card_flat: { backgroundColor: 'transparent', paddingHorizontal: 0 },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexWrap: 'wrap' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  track: { height: 8, borderRadius: radius.pill, overflow: 'hidden', alignSelf: 'stretch' },
  chip: { alignSelf: 'flex-start', flexDirection: 'row', gap: 6, alignItems: 'center', minHeight: 44, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1.5, borderColor: color.navy, backgroundColor: color.white },
  chipOn: { backgroundColor: color.navy },
  badge: { flexDirection: 'row', gap: 5, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  notice: { borderLeftWidth: 4, borderRadius: radius.s, padding: space.m },
});
