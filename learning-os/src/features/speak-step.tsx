import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { matchTokens, matchWords, similarity } from '../core/text';
import type { Bi, Lang, Phrase, Token } from '../core/types';
import { canRecognize, canRecord, playRecording, recognize, startRecording, stopAudio } from '../services/speech';
import { messageOf, type Heard, type Listening, type Recording } from '../services/speech-types';
import { Button, Card, IconButton, Meter, Notice, Row, Txt } from '../ui/kit';
import { useApp } from '../ui/store';
import { color, space } from '../ui/theme';
import { PhraseView } from '../ui/zh';

type Item = Phrase | string;
const textOf = (item: Item) => (typeof item === 'string' ? item : item.text);
const GOOD = 80;

interface Attempt { heard?: Heard; parts?: { token: Token; isHeard: boolean }[]; score: number; url?: string }

function Model({ item, attempt }: { item: Item; attempt: Attempt | null }) {
  const { say, t } = useApp();
  if (typeof item !== 'string') return <PhraseView item={item} big heard={attempt?.parts?.map((part) => part.isHeard)} />;
  return (
    <Row wrap={false} gap={space.m}>
      <IconButton icon="play" label={t('Nghe câu mẫu', 'Hear the model')} onPress={() => say(item, 'en')} />
      <Txt s="h3" lang="en" style={{ flex: 1 }}>
        {attempt?.parts ? attempt.parts.map(({ token, isHeard }, i) => <Txt key={i} s="h3" c={isHeard ? color.green : color.red}>{token.text} </Txt>) : item}
      </Txt>
    </Row>
  );
}

function AttemptView({ attempt, lang }: { attempt: Attempt; lang: Lang }) {
  const { t } = useApp();
  if (!attempt.heard) return null;
  const { text, confidence } = attempt.heard;
  return (
    <Card tone={attempt.score >= GOOD ? 'green' : 'orange'}>
      <Txt w="bold" live>{t(`Máy nghe được ${attempt.score}% câu mẫu`, `The recogniser caught ${attempt.score}% of the sentence`)}</Txt>
      <Txt lang={lang === 'zh' ? 'zh-CN' : 'en'}>“{text}”</Txt>
      {confidence !== null && <Txt s="small" c={color.muted}>{t(`Độ chắc chắn của máy về chữ nghe được: ${Math.round(confidence * 100)}%`, `Recogniser certainty about the words: ${Math.round(confidence * 100)}%`)}</Txt>}
      <Txt s="small" c={color.muted}>
        {lang === 'zh' ? t('Đây là độ khớp từ, không phải điểm thanh điệu. Muốn đo thanh điệu, dùng phòng luyện thanh.', 'This is word match, not a tone score. Use the tone lab to measure tones.')
          : t('Đây là độ khớp từ, không phải điểm phát âm từng âm.', 'This is word match, not a sound-by-sound pronunciation score.')}
      </Txt>
    </Card>
  );
}

/** Say each sentence. With recognition the words are compared; without it the learner records, listens and rates. */
export function SpeakStep({ items, lang, onDone }: { items: Item[]; lang: Lang; onDone: (result: { score: number; selfRated: boolean }) => void }) {
  const { t, b, state } = useApp();
  const [at, setAt] = useState(0);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [isActive, setActive] = useState(false);
  const [error, setError] = useState<Bi | null>(null);
  const [selfRated, setSelfRated] = useState(!canRecognize);
  const live = useRef<Listening<Heard> | Listening<Recording> | null>(null);
  const isGone = useRef(false);
  useEffect(() => { isGone.current = false; return () => { isGone.current = true; stopAudio(); }; }, []);
  const item = items[at]!;

  const run = async (work: () => Promise<Attempt>) => {
    setError(null);
    setAttempt(null);
    setActive(true);
    try {
      const result = await work();
      if (!isGone.current) setAttempt(result);
    } catch (problem) {
      if (!isGone.current) setError(messageOf(problem));
    } finally {
      if (!isGone.current) setActive(false);
    }
  };
  const listen = () => run(async () => {
    const listening = recognize(lang);
    live.current = listening;
    const heard = await listening.result;
    const parts = typeof item === 'string' ? matchWords(item, heard.text) : matchTokens(item.tokens, heard.text);
    return { heard, parts, score: Math.round(similarity(textOf(item), heard.text, lang) * 100) };
  });
  const record = () => run(async () => {
    const listening = await startRecording();
    live.current = listening;
    return { url: (await listening.result).url, score: 0 };
  });
  const next = (score: number) => {
    stopAudio();
    const all = [...scores, score];
    if (at + 1 === items.length) { onDone({ score: Math.round(all.reduce((sum, value) => sum + value, 0) / all.length), selfRated }); return; }
    setScores(all);
    setAt(at + 1);
    setAttempt(null);
    setError(null);
  };

  return (
    <View style={{ gap: space.l }}>
      <Meter value={at / items.length} label={t('Tiến độ', 'Progress')} />
      <Txt s="small" c={color.muted}>{t(`Câu ${at + 1} trên ${items.length}`, `Sentence ${at + 1} of ${items.length}`)}</Txt>
      <Card><Model item={item} attempt={attempt} /></Card>
      <Row gap={space.m}>
        {!selfRated && <IconButton big icon={isActive ? 'stop' : 'mic'} active={isActive} label={isActive ? t('Dừng', 'Stop') : t('Bấm để nói', 'Tap to speak')} onPress={() => (isActive ? live.current?.stop() : void listen())} />}
        {selfRated && canRecord && <IconButton big icon={isActive ? 'stop' : 'mic'} active={isActive} label={isActive ? t('Dừng ghi', 'Stop recording') : t('Ghi âm', 'Record')} onPress={() => (isActive ? live.current?.stop() : void record())} />}
        <Txt style={{ flex: 1, minWidth: 180 }}>
          {isActive ? t('Đang nghe… nói xong bấm nút vuông.', 'Listening… tap the square when done.')
            : selfRated ? t('Nghe mẫu, nói theo thành tiếng, rồi tự chấm.', 'Listen, say it aloud, then rate yourself.') : t('Nghe mẫu, rồi bấm micro và nói.', 'Listen to the model, then tap the microphone and speak.')}
        </Txt>
      </Row>
      {error && <Notice tone="bad">{b(error)}</Notice>}
      {attempt && <AttemptView attempt={attempt} lang={lang} />}
      {attempt?.url && (
        <Row gap={space.m}>
          <Button kind="secondary" icon="play" label={t('Nghe lại giọng mình', 'Play my recording')} onPress={() => { playRecording(attempt.url!).catch((problem: unknown) => setError(messageOf(problem))); }} />
        </Row>
      )}
      {!selfRated && attempt && <Button full icon="next" label={t('Câu tiếp theo', 'Next sentence')} onPress={() => next(attempt.score)} />}
      {selfRated && !isActive && (
        <Card tone="flat">
          <Txt w="bold">{t('Bạn nói giống mẫu đến đâu?', 'How close were you?')}</Txt>
          <Row gap={space.m}>
            <Button kind="secondary" label={t('Chưa giống', 'Not close')} onPress={() => next(40)} />
            <Button kind="secondary" label={t('Gần giống', 'Close')} onPress={() => next(80)} />
            <Button kind="secondary" label={t('Rất giống', 'Very close')} onPress={() => next(100)} />
          </Row>
        </Card>
      )}
      {canRecognize && !selfRated && !isActive && (
        <Button small kind="ghost" label={t('Micro không dùng được? Chuyển sang tự chấm', 'Microphone not working? Rate yourself instead')} onPress={() => setSelfRated(true)} />
      )}
      {canRecognize && !selfRated && state.settings.explain === 'vi' && <Txt s="tiny" c={color.muted}>Nhận dạng giọng nói do trình duyệt cung cấp; Chrome và Edge gửi âm thanh lên máy chủ của họ để nhận dạng.</Txt>}
      {canRecognize && !selfRated && state.settings.explain === 'en' && <Txt s="tiny" c={color.muted}>Speech recognition is provided by the browser; Chrome and Edge send the audio to their own servers.</Txt>}
    </View>
  );
}
