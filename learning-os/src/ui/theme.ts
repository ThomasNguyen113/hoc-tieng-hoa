import { Platform } from 'react-native';

/** Deep navy carries structure, warm orange marks the one thing to do next, green means "proven". */
export const color = {
  navy: '#0E2240', navySoft: '#1E3B66', navyTint: '#E6ECF5',
  orange: '#B94A06', orangeBright: '#F28A2E', orangeTint: '#FDEFE1',
  green: '#1B6E46', greenTint: '#E2F2EA',
  red: '#A32222', redTint: '#FBE9E7',
  white: '#FFFFFF', paper: '#F3F5F8', line: '#D8DFE8', text: '#13233B', muted: '#53637A', onNavyMuted: '#B9C7DC',
};
/** One colour per tone, used everywhere tones are drawn. */
export const toneColor: Record<1 | 2 | 3 | 4, string> = { 1: '#1F5FA8', 2: '#1B6E46', 3: '#B94A06', 4: '#A32222' };

export const space = { xs: 4, s: 8, m: 12, l: 20, xl: 32, xxl: 52 };
export const radius = { s: 6, m: 12, pill: 999 };
export const font = {
  regular: 'BeVietnamPro_400Regular', medium: 'BeVietnamPro_500Medium', bold: 'BeVietnamPro_700Bold', heavy: 'BeVietnamPro_800ExtraBold',
  zh: Platform.select({ web: '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif', default: undefined }),
};
export const size = { tiny: 13, small: 15, body: 17, lead: 20, h3: 22, h2: 28, h1: 38, hanzi: 30, giant: 72 };
export const WIDE = 960;
