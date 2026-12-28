import Svg, { Path } from 'react-native-svg';

const PATHS = {
  home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  route: 'M6 19a2 2 0 100-4 2 2 0 000 4zM18 9a2 2 0 100-4 2 2 0 000 4zM8 17h7a4 4 0 000-8H9a3 3 0 010-6h7',
  hanzi: 'M3 6h18M12 3v3M6 10h12M12 10v11M12 14c-2 3-4 5-7 6M12 14c2 3 4 5 7 6',
  letters: 'M3 19l5-14 5 14M5 14h6M21 19v-8M21 15a3.2 4 0 11-6.4 0 3.2 4 0 016.4 0',
  chat: 'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5',
  book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
  briefcase: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
  chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
  gear: 'M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  play: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11',
  mic: 'M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3',
  stop: 'M7 7h10v10H7z',
  check: 'M4 12l5 6L20 6',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4',
  star: 'M12 3l2.7 6 6.3.6-4.8 4.3 1.4 6.4L12 17l-5.6 3.3 1.4-6.4L3 9.6 9.3 9z',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  pen: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M5 5l14 14M19 5L5 19',
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, color, fill = 'none' }: { name: IconName; size?: number; color: string; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={PATHS[name]} stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill={fill} />
    </Svg>
  );
}
