import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { G, Line, Path } from 'react-native-svg';
import { STROKE_BOX, matchStroke, toScreen, type Point } from '../core/strokes';
import { Button, Notice, Row, Txt } from '../ui/kit';
import { useApp } from '../ui/store';
import { color, space } from '../ui/theme';

interface Glyph { strokes: string[]; medians: Point[][] }
const MAX_PAD = 300;
const PAGE_MARGIN = 2 * space.l;
const STEP_MS = 650;
const HINT_AFTER = 2;

const toPath = (points: Point[]) => points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(0)} ${y.toFixed(0)}`).join(' ');

export function useGlyph(char: string): Glyph | null | undefined {
  const [glyph, setGlyph] = useState<Glyph | null | undefined>(undefined);
  useEffect(() => {
    let isCurrent = true;
    setGlyph(undefined);
    import('../content/zh/strokes.json')
      .then((data) => { if (isCurrent) setGlyph(((data.default ?? data) as unknown as Record<string, Glyph>)[char] ?? null); })
      .catch(() => { if (isCurrent) setGlyph(null); });
    return () => { isCurrent = false; };
  }, [char]);
  return glyph;
}

/** The practice square with guide lines used in Chinese schools (米字格). */
const Guides = () => (
  <G stroke={color.line} strokeWidth={4} strokeDasharray="18 14">
    <Line x1={0} y1={0} x2={STROKE_BOX} y2={STROKE_BOX} /><Line x1={STROKE_BOX} y1={0} x2={0} y2={STROKE_BOX} />
    <Line x1={STROKE_BOX / 2} y1={0} x2={STROKE_BOX / 2} y2={STROKE_BOX} /><Line x1={0} y1={STROKE_BOX / 2} x2={STROKE_BOX} y2={STROKE_BOX / 2} />
  </G>
);

export function WritingPad({ char, onDone }: { char: string; onDone?: (score: number) => void }) {
  const { t } = useApp();
  const pad = Math.min(MAX_PAD, useWindowDimensions().width - PAGE_MARGIN);
  const glyph = useGlyph(char);
  const [done, setDone] = useState(0);
  const [shown, setShown] = useState<number | null>(null);
  const [drawn, setDrawn] = useState<Point[]>([]);
  const [mistakes, setMistakes] = useState({ total: 0, here: 0 });
  const [message, setMessage] = useState<'reversed' | 'wrong' | null>(null);
  const points = useRef<Point[]>([]);

  const reset = () => { setDone(0); setShown(null); setDrawn([]); setMistakes({ total: 0, here: 0 }); setMessage(null); };
  useEffect(reset, [char]);
  useEffect(() => {
    if (shown === null || !glyph) return undefined;
    const timer = setTimeout(() => setShown(shown >= glyph.strokes.length ? null : shown + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [shown, glyph]);

  const finish = useRef<(line: Point[]) => void>(() => undefined);
  finish.current = (line) => {
    const median = glyph?.medians[done];
    if (!median || !glyph) return;
    const verdict = matchStroke(line, median.map(toScreen));
    setDrawn([]);
    if (verdict !== 'ok') { setMistakes({ total: mistakes.total + 1, here: mistakes.here + 1 }); setMessage(verdict); return; }
    setMessage(null);
    setMistakes({ ...mistakes, here: 0 });
    setDone(done + 1);
    if (done + 1 === glyph.strokes.length) onDone?.(Math.max(0, Math.round(100 * (1 - mistakes.total / (glyph.strokes.length + mistakes.total)))));
  };
  const pan = useMemo(() => {
    const add = (event: { nativeEvent: { locationX: number; locationY: number } }) => {
      const scale = STROKE_BOX / pad;
      points.current = [...points.current, [event.nativeEvent.locationX * scale, event.nativeEvent.locationY * scale]];
      setDrawn(points.current);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => { points.current = []; add(event); },
      onPanResponderMove: add,
      onPanResponderRelease: () => finish.current(points.current),
    });
  }, [pad]);

  if (glyph === undefined) return <Txt c={color.muted}>{t('Đang tải nét chữ…', 'Loading strokes…')}</Txt>;
  if (glyph === null) return <Notice>{t('Chưa có dữ liệu nét cho chữ này.', 'No stroke data for this character yet.')}</Notice>;
  const total = glyph.strokes.length;
  const isFinished = done === total;
  const solid = shown ?? done;
  const stroke = (i: number, fill: string) => <Path key={`${fill}${i}`} d={glyph.strokes[i]} fill={fill} />;
  return (
    <View style={{ gap: space.m }}>
      <View {...pan.panHandlers} role="img" aria-label={t(`Ô tập viết chữ ${char}`, `Writing square for ${char}`)} style={[styles.pad, { width: pad, height: pad }]}>
        <View style={styles.noPointer}>
          <Svg width={pad} height={pad} viewBox={`0 0 ${STROKE_BOX} ${STROKE_BOX}`}>
            <Guides />
            <G transform="translate(0 900) scale(1 -1)">
              {glyph.strokes.map((_, i) => stroke(i, color.navyTint))}
              {mistakes.here >= HINT_AFTER && !isFinished && stroke(done, color.orangeBright)}
              {glyph.strokes.slice(0, solid).map((_, i) => stroke(i, isFinished ? color.green : color.navy))}
            </G>
            {drawn.length > 1 && <Path d={toPath(drawn)} stroke={color.orange} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          </Svg>
        </View>
      </View>
      <Txt live w="medium">
        {isFinished ? t(`Xong ${total} nét, sai ${mistakes.total} lần.`, `${total} strokes done, ${mistakes.total} mistakes.`)
          : message === 'reversed' ? t('Đúng nét nhưng ngược chiều.', 'Right stroke, wrong direction.')
            : message === 'wrong' ? t(`Chưa đúng nét thứ ${done + 1}.`, `Not stroke ${done + 1} yet.`)
              : t(`Viết nét ${done + 1} trên ${total}`, `Write stroke ${done + 1} of ${total}`)}
      </Txt>
      <Row>
        <Button small kind="secondary" icon="play" label={t('Xem thứ tự nét', 'Show stroke order')} onPress={() => setShown(0)} />
        <Button small kind="secondary" label={t('Viết lại', 'Start over')} onPress={reset} />
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { backgroundColor: color.white, borderWidth: 2, borderColor: color.orange, borderRadius: 4, overflow: 'hidden', touchAction: 'none' } as object,
  noPointer: { pointerEvents: 'none' },
});
