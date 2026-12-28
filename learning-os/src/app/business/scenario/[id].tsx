import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import { SCENARIOS, type Scenario } from '../../../content/business';
import * as act from '../../../core/actions';
import { businessTier } from '../../../core/mastery';
import { checkTurn, scenarioReport, type TurnFeedback } from '../../../core/scenario';
import type { Bi } from '../../../core/types';
import { canRecognize, recognize, stopAudio } from '../../../services/speech';
import { messageOf, type Heard, type Listening } from '../../../services/speech-types';
import { ScoreCard } from '../../../features/quiz';
import { Button, Card, IconButton, Meter, Notice, Row, Txt } from '../../../ui/kit';
import { Screen } from '../../../ui/shell';
import { useApp, useRecord, useStudyTime } from '../../../ui/store';
import { color, font, space } from '../../../ui/theme';
import { PhraseView } from '../../../ui/zh';

function Report({ scenario, feedback }: { scenario: Scenario; feedback: TurnFeedback[] }) {
  const { t, b } = useApp();
  const report = scenarioReport(scenario.turns, feedback);
  return (
    <Card>
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Nhận xét', 'Feedback')}</Txt>
      <Txt>{t(`Bạn đã nói được ${report.ideasCovered} trên ${report.ideasTotal} ý cần nói.`, `You expressed ${report.ideasCovered} of ${report.ideasTotal} required ideas.`)}</Txt>
      {report.wordsUsed.length > 0 && <Txt>{t('Từ bạn đã dùng: ', 'Words you used: ')}<Txt lang="zh-CN">{report.wordsUsed.join('、')}</Txt></Txt>}
      {report.weakTurns.length > 0 && <Txt w="bold">{t('Cách nói tốt hơn', 'Better ways to say it')}</Txt>}
      {report.weakTurns.map((i) => (
        <View key={i} style={{ gap: space.xs, borderTopWidth: 1, borderColor: color.line, paddingTop: space.m }}>
          <Txt s="small" c={color.muted}>{b(scenario.turns[i]!.goal)}</Txt>
          <Txt s="small">{t('Bạn nói: ', 'You said: ')}<Txt s="small" lang="zh-CN">{feedback[i]!.said}</Txt></Txt>
          <PhraseView item={scenario.turns[i]!.model} />
        </View>
      ))}
      <Button small kind="secondary" label={t('Học lại khóa liên quan', 'Open the related course')} onPress={() => router.navigate(`/business/${scenario.course}`)} />
      <Txt s="small" c={color.muted}>{t('Phần này so ý chính và độ gần với câu mẫu. Nó chưa chấm ngữ pháp tự do và thanh điệu; việc đó cần gia sư AI.', 'This checks key ideas and closeness to a model sentence. Free grammar and tones are not graded here; that needs the AI tutor.')}</Txt>
    </Card>
  );
}

export default function ScenarioPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, update, t, b, say } = useApp();
  const record = useRecord();
  const scenario = SCENARIOS.find((item) => item.id === id);
  const [at, setAt] = useState(-1);
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState<TurnFeedback[]>([]);
  const [isActive, setActive] = useState(false);
  const [error, setError] = useState<Bi | null>(null);
  const [showsHelp, setHelp] = useState(false);
  const live = useRef<Listening<Heard> | null>(null);
  const turn = at >= 0 ? scenario?.turns[at] : undefined;
  const current = feedback[at];
  useStudyTime('zh', 'speaking');
  useEffect(() => stopAudio, []);
  useEffect(() => { if (turn) say(turn.partner.text); }, [turn, say]);
  if (!scenario || businessTier(state) === 0) return <Redirect href="/business" />;

  const listen = async () => {
    setError(null);
    setActive(true);
    try {
      live.current = recognize('zh');
      setText((await live.current.result).text);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setActive(false);
    }
  };
  const answer = () => setFeedback([...feedback.slice(0, at), checkTurn(turn!, text)]);
  const next = () => {
    setText('');
    setHelp(false);
    setAt(at + 1);
    if (at + 1 < scenario.turns.length) return;
    record({ id: `scenario-${scenario.id}`, step: 'play', lang: 'zh', skill: 'speaking', score: scenarioReport(scenario.turns, feedback).score });
    const now = Date.now();
    update((s) => act.saveConversation(s, {
      id: `s-${now}`, at: now, mode: 'scenario', scenarioId: scenario.id,
      turns: scenario.turns.flatMap((item, i) => [
        { from: 'tutor' as const, text: item.partner.text, reading: item.partner.reading, vi: item.partner.vi, en: item.partner.en },
        { from: 'learner' as const, text: feedback[i]!.said }]),
    }));
  };
  const isOver = at >= scenario.turns.length;
  const restart = () => { setFeedback([]); setAt(0); setText(''); };
  return (
    <Screen title={b(scenario.title)} back="/business" step={at}>
      {at === -1 && (
        <Card>
          <Txt w="bold">{t('Vai của bạn', 'Your role')}</Txt><Txt>{b(scenario.role)}</Txt>
          <Txt w="bold">{t('Bối cảnh', 'Setting')}</Txt><Txt>{b(scenario.setting)}</Txt>
          <Button label={t('Bắt đầu', 'Start')} icon="next" onPress={() => setAt(0)} />
        </Card>
      )}
      {turn && (
        <>
          <Meter value={at / scenario.turns.length} label={t('Tiến độ', 'Progress')} />
          <Card><Txt s="small" w="bold" c={color.orange} lang="zh-CN">{turn.partner.speaker.text}</Txt><PhraseView item={turn.partner} /></Card>
          <Card tone="orange"><Txt w="bold">{t('Bạn cần nói', 'What to say')}</Txt><Txt>{b(turn.goal)}</Txt></Card>
          {!current && (
            <>
              <Row wrap={false} gap={space.m}>
                {canRecognize && <IconButton big icon={isActive ? 'stop' : 'mic'} active={isActive} label={isActive ? t('Dừng', 'Stop') : t('Nói', 'Speak')} onPress={() => (isActive ? live.current?.stop() : void listen())} />}
                <TextInput value={text} onChangeText={setText} aria-label={t('Câu trả lời', 'Your reply')} placeholder={t('Nói hoặc gõ chữ Hán', 'Speak or type characters')} placeholderTextColor={color.muted}
                  style={{ flex: 1, minWidth: 0, minHeight: 56, borderWidth: 1.5, borderColor: color.navy, borderRadius: 8, paddingHorizontal: space.m, fontSize: 20, fontFamily: font.zh, backgroundColor: color.white, color: color.text }} />
              </Row>
              {error && <Notice tone="bad">{b(error)}</Notice>}
              <Row gap={space.m}>
                <Button label={t('Trả lời', 'Reply')} disabled={!text.trim() || isActive} onPress={answer} />
                <Button kind="secondary" label={t('Xem gợi ý', 'Show a hint')} onPress={() => setHelp(true)} />
              </Row>
              {showsHelp && <Card><PhraseView item={turn.model} /></Card>}
            </>
          )}
          {current && (
            <Card tone={current.missing.length === 0 ? 'green' : 'orange'}>
              <Txt lang="zh-CN" s="lead">{current.said}</Txt>
              {current.covered.length > 0 && <Txt live>{t('Đã nói được: ', 'Expressed: ')}{current.covered.map(b).join(', ')}</Txt>}
              {current.missing.length > 0 && <Txt live w="bold">{t('Còn thiếu: ', 'Missing: ')}{current.missing.map(b).join(', ')}</Txt>}
              <PhraseView item={turn.model} />
              <Row gap={space.m}>
                <Button label={t('Tiếp tục', 'Continue')} icon="next" onPress={next} />
                <Button kind="secondary" label={t('Nói lại', 'Try again')} onPress={() => { setFeedback(feedback.slice(0, at)); setText(''); }} />
              </Row>
            </Card>
          )}
        </>
      )}
      {isOver && <><ScoreCard score={scenarioReport(scenario.turns, feedback).score} onRetry={restart} nextLabel={t('Chọn tình huống khác', 'Another scenario')} onNext={() => router.replace('/business')} /><Report scenario={scenario} feedback={feedback} /></>}
    </Screen>
  );
}
