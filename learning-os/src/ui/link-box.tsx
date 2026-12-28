import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { interaction } from './kit';

/** `Link asChild` cannot pass on a style that depends on hover and focus, so the look is given here as `box`. */
const Box = ({ box, ...props }: PressableProps & { box: StyleProp<ViewStyle> }) => <Pressable {...props} role="link" style={(state) => [box, interaction(state)]} />;

export function LinkBox({ href, style, current, children }: { href: Href; style: StyleProp<ViewStyle>; current?: boolean; children: ReactNode }) {
  return <Link href={href} asChild><Box box={style} aria-current={current ? 'page' : undefined}>{children}</Box></Link>;
}
