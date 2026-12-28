import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Line, Path, Text as SvgText } from 'react-native-svg';
import type { Sound } from '../content/zh';
import * as act from '../core/actions';
import { dayOf } from '../core/day';
import { splitTone } from '../core/pinyin';
import { analyzeTone, contourLevels, toneTemplate, type ToneResult } from '../core/tone';
import type { Bi } from '../core/types';
import { canRecord, playRecording, startRecording, stopAudio } from '../services/speech';
import { messageOf, type Listening, type Recording } from '../services/speech-types';
import { Button, Card, IconButton, Meter, Notice, Row, Txt } from '../ui/kit';
import { useApp } from '../ui/store';
import { color, font, size, space, toneColor } from '../ui/theme';

type PlainTone = 1 | 2 | 3 | 4;
const [W, H, PAD] = [320, 170, 22];
const LOW_CERTAINTY = 0.45;

export const TONE_ADVICE: Record<PlainTone, Bi> = {
  1: { vi: 'Thanh 1 cao và phẳng: giữ giọng ngang như ngân một nốt cao, đừng hạ cuối.', en: 'Tone 1 is high and flat: hold one high note, do not drop at the end.' },
  2: { vi: 'Thanh 2 đi lên như hỏi “hả?”: bắt đầu ở giữa rồi vút lên.', en: 'Tone 2 rises like asking “what?”: start in the middle and go up.' },
  3: { vi: 'Thanh 3 xuống thấp: hạ giọng xuống đáy, gần dấu hỏi giọng Bắc nhưng trầm hơn.', en: 'Tone 3 goes low: let the voice sink to the bottom.' },
  4: { vi: 'Thanh 4 rơi nhanh từ cao xuống thấp, dứt khoát như ra lệnh.', en: 'Tone 4 falls fast from high to low, like a command.' },
};

const linePath = (levels: number[]) => levels.map((level, i) => {
  const x = PAD + ((W - 2 * PAD) * i) / (levels.length - 1);
  const y = H - PAD - ((H - 2 * PAD) * (level - 1)) / 4;
  return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(' ');

export function ToneChart({ tone, contour, label }: { tone: PlainTone; contour?: number[]; label: string }) {
  const { t } = useApp();
  return (
    <View role="img" aria-label={label}>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {[1, 2, 3, 4, 5].map((level) => {
          const y = H - PAD - ((H - 2 * PAD) * (level - 1)) / 4;
          return <Line key={level} x1={PAD} x2={W - PAD} y1={y} y2={y} stroke={color.line} strokeWidth={1} />;
        })}
        <SvgText fontFamily={font.regular} x={2} y={PAD + 4} fontSize={11} fill={color.muted}>{t('cao', 'high')}</SvgText>
        <SvgText fontFamily={font.regular} x={2} y={H - PAD + 4} fontSize={11} fill={color.muted}>{t('thấp', 'low')}</SvgText>
        <Path d={linePath(toneTemplate(tone))} stroke={toneColor[tone]} strokeWidth={14} strokeOpacity={0.25} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {contour && contour.length > 1 && <Path d={linePath(contourLevels(contour, tone))} stroke={color.navy} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      </Svg>
    </View>
  );
}

function Verdict({ result, expected }: { result: ToneResult; expected: PlainTone }) {
  const { t, b } = useApp();
  if (result.status === 'too-quiet') return <Notice tone="bad">{t('Tiếng quá nhỏ hoặc nhiều tạp âm. Nói to hơn, gần micro hơn.', 'Too quiet or noisy. Speak louder and closer.')}</Notice>;
  if (result.status === 'too-short' || !result.detected || !result.likelihood) return <Notice tone="bad">{t('Chưa đủ dài để đo. Hãy kéo dài âm khoảng nửa giây.', 'Too short to measure. Hold the sound for about half a second.')}</Notice>;
  const isRight = result.detected === expected;
  const isUnsure = result.likelihood[result.detected] < LOW_CERTAINTY;
  return (
    <Card tone={isRight ? 'green' : 'orange'}>
      <Txt w="bold" live c={isRight ? color.green : color.orange}>
        {isRight ? t(`Đúng thanh ${expected}`, `Tone ${expected}: right`) : t(`Nghe giống thanh ${result.detected}, cần thanh ${expected}`, `Sounds like tone ${result.detected}; aim for tone ${expected}`)}
      </Txt>
      {!isRight && <Txt>{b(TONE_ADVICE[expected])}</Txt>}
      {isUnsure && <Txt s="small" c={color.muted}>{t('Lần này đường giọng không rõ, kết quả chỉ để tham khảo.', 'The contour was unclear this time; take the result as a hint.')}</Txt>}
    </Card>
  );
}

interface LabProps { sounds: Sound[]; onDone: (result: { score: number; selfRated: boolean }) => void }

/** Record one syllable, draw the pitch of the voice over the tone it should have. */
export function ToneLab({ sounds, onDone }: LabProps) {
  const { t, b, say, state, update } = useApp();
  const [at, setAt] = useState(0);
  const [result, setResult] = useState<ToneResult | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [isActive, setActive] = useState(false);
  const [error, setError] = useState<Bi | null>(null);
  const [rights, setRights] = useState<boolean[]>([]);
  const [selfRated, setSelfRated] = useState(!canRecord);
  const live = useRef<Listening<Recording> | null>(null);
  const isGone = useRef(false);
  useEffect(() => { isGone.current = false; return () => { isGone.current = true; stopAudio(); }; }, []);
  const sound = sounds[at]!;
  const expected = splitTone(sound.pinyin).tone as PlainTone;

  const save = (measured: ToneResult) => {
    const now = new Date();
    if (measured.status !== 'ok' || !measured.detected || !measured.likelihood) return;
    const { detected, likelihood, medianHz } = measured;
    update((current) => ({
      ...act.recordTone(current, { day: dayOf(now), at: now.getTime(), hanzi: sound.hanzi, expected, detected, match: likelihood[expected] }),
      // A slowly moving average of the learner's own pitch makes high and low tones easier to tell apart.
      speakerHz: medianHz ? (current.speakerHz ? current.speakerHz * 0.8 + medianHz * 0.2 : medianHz) : current.speakerHz,
    }));
  };
  const record = async () => {
    setError(null);
    setResult(null);
    setActive(true);
    try {
      live.current = await startRecording();
      const { samples, rate, url: recorded } = await live.current.result;
      if (isGone.current) return;
      const measured = analyzeTone(samples, rate, state.speakerHz ?? undefined);
      setUrl(recorded);
      setResult(measured);
      save(measured);
    } catch (problem) {
      if (!isGone.current) setError(messageOf(problem));
    } finally {
      if (!isGone.current) setActive(false);
    }
  };
  const next = (isRight: boolean) => {
    stopAudio();
    const all = [...rights, isRight];
    if (all.length === sounds.length) { onDone({ score: Math.round((all.filter(Boolean).length / all.length) * 100), selfRated }); return; }
    setRights(all);
    setAt(at + 1);
    setResult(null);
    setUrl(null);
    setError(null);
  };
  const isMeasured = result?.status === 'ok';
  return (
    <View style={{ gap: space.l }}>
      <Meter value={at / sounds.length} label={t('Tiến độ', 'Progress')} />
      <Card>
        <Row gap={space.l} wrap={false}>
          <Txt lang="zh-CN" style={styles.hanzi}>{sound.hanzi}</Txt>
          <View style={{ flex: 1 }}>
            <Txt s="h2" w="bold" c={toneColor[expected]}>{sound.pinyin}</Txt>
            <Txt c={color.muted}>{t(sound.vi, sound.en)}</Txt>
          </View>
          <IconButton icon="play" label={t('Nghe mẫu', 'Hear the model')} onPress={() => say(sound.hanzi)} />
        </Row>
        <ToneChart tone={expected} contour={result?.contour} label={t(`Đường thanh ${expected}${isMeasured ? ' và đường giọng của bạn' : ''}`, `Tone ${expected}${isMeasured ? ' and your voice' : ''}`)} />
        <Txt s="small" c={color.muted}>{t('Dải màu là thanh mẫu, nét đậm là giọng của bạn. Hãy so hình dáng hai đường.', 'The coloured band is the target; the dark line is your voice.')}</Txt>
      </Card>
      {!selfRated && (
        <Row gap={space.m}>
          <IconButton big icon={isActive ? 'stop' : 'mic'} active={isActive} label={isActive ? t('Dừng', 'Stop') : t('Ghi âm', 'Record')} onPress={() => (isActive ? live.current?.stop() : void record())} />
          <Txt style={{ flex: 1, minWidth: 180 }}>{isActive ? t('Nói một âm, rồi bấm nút vuông.', 'Say the syllable, then tap the square.') : b(TONE_ADVICE[expected])}</Txt>
        </Row>
      )}
      {error && <Notice tone="bad">{b(error)}</Notice>}
      {result && <Verdict result={result} expected={expected} />}
      {!selfRated && result && (
        <Row gap={space.m}>
          {isMeasured && <Button icon="next" label={t('Âm tiếp theo', 'Next sound')} onPress={() => next(result.detected === expected)} />}
          <Button kind="secondary" label={t('Nói lại', 'Say it again')} onPress={() => void record()} />
          {url && <Button kind="secondary" icon="play" label={t('Nghe giọng mình', 'Play mine')} onPress={() => { playRecording(url).catch((problem: unknown) => setError(messageOf(problem))); }} />}
        </Row>
      )}
      {selfRated && (
        <Card tone="flat">
          <Txt>{t('Không dùng được micro nên máy không đo được. Hãy nghe mẫu, nói theo và tự chấm.', 'Without a microphone nothing is measured. Listen, repeat and rate yourself.')}</Txt>
          <Row gap={space.m}>
            <Button kind="secondary" label={t('Chưa giống', 'Not close')} onPress={() => next(false)} />
            <Button kind="secondary" label={t('Giống mẫu', 'Close')} onPress={() => next(true)} />
          </Row>
        </Card>
      )}
      {!selfRated && !isActive && <Button small kind="ghost" label={t('Micro không dùng được? Chuyển sang tự chấm', 'Microphone not working? Rate yourself instead')} onPress={() => setSelfRated(true)} />}
      <Txt s="tiny" c={color.muted}>{t('Máy chỉ đo cao độ của một âm tiết để đoán thanh; không chấm phụ âm và nguyên âm. Âm thanh được xử lý ngay trên máy, không gửi đi đâu.', 'Only the pitch of one syllable is measured to estimate the tone; consonants and vowels are not graded. Audio is processed on this device and never uploaded.')}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({ hanzi: { fontFamily: font.zh, fontSize: size.giant, lineHeight: size.giant * 1.2 } });
