import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Row, Txt, interaction } from './kit';
import { useApp } from './store';
import { color, space } from './theme';

/** Checked for colour-blind separation and contrast on white. */
export const SERIES = { zh: '#D9660F', en: '#2F6DB5' };
const HEIGHT = 150;
export interface BarItem { label: string; full: string; zh: number; en: number }

const Swatch = ({ ink, label }: { ink: string; label: string }) => <Row gap={6} wrap={false}><View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: ink }} /><Txt s="small">{label}</Txt></Row>;

/** Minutes of study, Chinese and English stacked but never merged. Tap or hover a column to read it. */
export function StudyBars({ items, target }: { items: BarItem[]; target?: number }) {
  const { t } = useApp();
  const [picked, setPicked] = useState<number | null>(null);
  const [isTable, setTable] = useState(false);
  const top = Math.max(30, target ?? 0, ...items.map((item) => item.zh + item.en));
  const px = (value: number) => (value / top) * HEIGHT;
  const text = (item: BarItem) => `${item.full}: ${t('tiếng Hoa', 'Chinese')} ${Math.round(item.zh)} ${t('phút', 'min')}, ${t('tiếng Anh', 'English')} ${Math.round(item.en)} ${t('phút', 'min')}`;
  return (
    <View style={{ gap: space.m }}>
      <Row gap={space.l}><Swatch ink={SERIES.zh} label={t('Tiếng Hoa', 'Chinese')} /><Swatch ink={SERIES.en} label={t('Tiếng Anh', 'English')} />{target !== undefined && <Txt s="small" c={color.muted}>{t(`Vạch đứt: mục tiêu ${target} phút`, `Dashed line: ${target} min target`)}</Txt>}</Row>
      {!isTable && (
        <View>
          <View style={styles.plot}>
            {target !== undefined && <View style={[styles.target, { bottom: px(target) }]} />}
            {items.map((item, i) => (
              <Pressable key={item.full} role="button" aria-label={text(item)} onPress={() => setPicked(i)} onHoverIn={() => setPicked(i)} style={(state) => [styles.slot, interaction({ ...state, hovered: false } as typeof state)]}>
                {item.en > 0 && <View style={[styles.bar, styles.end, { height: px(item.en), backgroundColor: SERIES.en, marginBottom: item.zh > 0 ? 2 : 0 }]} />}
                {item.zh > 0 && <View style={[styles.bar, item.en === 0 && styles.end, { height: px(item.zh), backgroundColor: SERIES.zh }]} />}
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: 'row' }}>{items.map((item) => <Txt key={item.full} s="tiny" center c={color.muted} style={{ flex: 1 }}>{item.label}</Txt>)}</View>
          <Txt s="small" live>{picked === null ? t('Chạm vào một cột để xem số phút.', 'Tap a column for its minutes.') : text(items[picked]!)}</Txt>
        </View>
      )}
      {isTable && items.map((item) => <Txt key={item.full} s="small">{text(item)}</Txt>)}
      <Button small kind="ghost" label={isTable ? t('Xem biểu đồ', 'Show chart') : t('Xem dạng bảng', 'Show as a list')} onPress={() => setTable(!isTable)} />
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { height: HEIGHT + 8, flexDirection: 'row', borderBottomWidth: 1, borderColor: color.muted },
  slot: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: '60%', maxWidth: 24 },
  end: { borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  target: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: color.muted },
});
