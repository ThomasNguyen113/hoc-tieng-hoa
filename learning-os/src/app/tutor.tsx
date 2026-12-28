import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { SCENARIOS } from '../content/business';
import { HSK1_LESSONS } from '../content/zh';
import { findWord } from '../content/library';
import * as act from '../core/actions';
import { monthUsage, toneAccuracy } from '../core/analytics';
import { chineseLevel, isLessonPassed } from '../core/mastery';
import { isDifficult, isForgotten } from '../core/srs';
import type { AppState, ChatTurn, Conversation } from '../core/state';
import type { Bi } from '../core/types';
import type { TutorMode, TutorProfile, TutorReply } from '../../supabase/functions/_shared/contract';
import { askTutor, currentUser, isCloudReady } from '../services/cloud';
import { canRecognize, recognize } from '../services/speech';
import { messageOf, type Heard, type Listening } from '../services/speech-types';
import { Button, Card, Chip, IconButton, Notice, Row, Txt } from '../ui/kit';
import { Screen } from '../ui/shell';
import { useApp, useStudyTime } from '../ui/store';
import { color, font, space } from '../ui/theme';

const MODES: { id: TutorMode; label: Bi }[] = [
  { id: 'zh', label: { vi: 'Gia sư tiếng Hoa', en: 'Chinese tutor' } }, { id: 'en', label: { vi: 'Gia sư tiếng Anh', en: 'English tutor' } },
  { id: 'tri', label: { vi: 'Ba ngôn ngữ', en: 'Trilingual' } },
];
const PROBLEMS: Record<string, Bi> = {
  limit: { vi: 'Bạn đã dùng hết số lượt hôm nay. Ngày mai lại trò chuyện tiếp nhé.', en: 'Today’s message limit is reached. Come back tomorrow.' },
  'sign-in': { vi: 'Hãy đăng nhập trong Cài đặt để dùng gia sư AI.', en: 'Sign in under Settings to use the AI tutor.' },
  unavailable: { vi: 'Gia sư chưa trả lời được. Hãy thử lại sau ít phút.', en: 'The tutor could not answer. Please try again in a few minutes.' },
};

/** The structured memory given to the tutor: level and measured weak points, never the whole history. */
function profileOf(state: AppState): TutorProfile {
  const tones = toneAccuracy(state);
  return {
    level: chineseLevel(state), english: state.placement?.overall ?? 'unknown', explain: state.settings.explain,
    weakTones: ([1, 2, 3, 4] as const).filter((tone) => (tones[tone].share ?? 1) < 0.8),
    difficultWords: Object.entries(state.cards).filter(([, card]) => isDifficult(card) || isForgotten(card)).slice(0, 15).map(([id]) => findWord(id)?.text ?? '').filter(Boolean),
    recentLessons: HSK1_LESSONS.filter((lesson) => isLessonPassed(state, lesson.id)).slice(-3).map((lesson) => lesson.titleEn),
  };
}

function Bubble({ turn, correction }: { turn: ChatTurn; correction?: TutorReply['correction'] }) {
  const { say, t, state } = useApp();
  const isTutor = turn.from === 'tutor';
  const isChinese = /\p{Script=Han}/u.test(turn.text);
  return (
    <View style={[styles.bubble, isTutor ? styles.tutor : styles.learner]}>
      <Row wrap={false} style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Txt lang={isChinese ? 'zh-CN' : undefined} s={isChinese ? 'lead' : 'body'} c={isTutor ? color.text : color.white}>{turn.text}</Txt>
          {turn.reading && state.settings.showPinyin ? <Txt s="small" c={color.muted}>{turn.reading}</Txt> : null}
          {turn.vi ? <Txt s="small">{turn.vi}</Txt> : null}
          {turn.en ? <Txt s="small" c={color.muted}>{turn.en}</Txt> : null}
        </View>
        {isTutor && <IconButton icon="play" label={t('Nghe', 'Listen')} onPress={() => say(turn.text, isChinese ? 'zh' : 'en')} />}
      </Row>
      {correction && <View style={styles.fix}><Txt s="small" w="bold">{correction.better}</Txt><Txt s="small">{correction.why}</Txt></View>}
    </View>
  );
}

function Chat({ mode }: { mode: TutorMode }) {
  const { state, update, t, b, today, say } = useApp();
  const [chat, setChat] = useState<Conversation>(() => ({ id: `c-${Date.now()}`, at: Date.now(), mode, turns: [] }));
  const [fixes, setFixes] = useState<Record<number, TutorReply['correction']>>({});
  const [text, setText] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'listening'>('idle');
  const [problem, setProblem] = useState<Bi | null>(null);
  const isBusy = useRef(false);
  const live = useRef<Listening<Heard> | null>(null);
  const used = monthUsage(state, today);
  const spokenLang = mode === 'en' ? 'en' : 'zh';
  useStudyTime(spokenLang, 'speaking');

  const send = async (message: string) => {
    if (!message.trim() || isBusy.current) return;
    if (used.messagesToday >= state.settings.aiDailyMessages) { setProblem(PROBLEMS.limit!); return; }
    isBusy.current = true;
    setStatus('sending');
    setProblem(null);
    const turns: ChatTurn[] = [...chat.turns, { from: 'learner', text: message.trim() }];
    try {
      const { reply, usage } = await askTutor({ mode, message: message.trim(), history: chat.turns.map(({ from, text: said }) => ({ from, text: said })).slice(-20), profile: profileOf(state) });
      const next = { ...chat, turns: [...turns, { from: 'tutor' as const, text: reply.text, reading: reply.reading, vi: reply.vi, en: reply.en }] };
      setChat(next);
      setFixes({ ...fixes, [turns.length - 1]: reply.correction });
      setText('');
      update((s) => act.recordUsage(act.saveConversation(s, next), { day: today, kind: 'tutor', inputTokens: usage.inputTokens, outputTokens: usage.outputTokens, seconds: 0, usd: usage.usd }));
      say(reply.text, /\p{Script=Han}/u.test(reply.text) ? 'zh' : 'en');
    } catch (error) {
      setProblem(PROBLEMS[error instanceof Error ? error.message : ''] ?? PROBLEMS.unavailable!);
    } finally { isBusy.current = false; setStatus('idle'); }
  };
  const listen = async () => {
    setStatus('listening');
    try {
      live.current = recognize(spokenLang);
      setText((await live.current.result).text);
    } catch (error) { setProblem(messageOf(error)); } finally { setStatus('idle'); }
  };
  return (
    <View style={{ gap: space.m }}>
      {chat.turns.length === 0 && <Txt c={color.muted}>{t('Nói hoặc gõ một câu để bắt đầu. Bạn có thể trộn ba ngôn ngữ.', 'Say or type something to begin. You can mix languages.')}</Txt>}
      {chat.turns.map((turn, i) => <Bubble key={i} turn={turn} correction={fixes[i]} />)}
      {problem && <Notice tone="bad">{b(problem)}</Notice>}
      <Row wrap={false}>
        {canRecognize && <IconButton icon={status === 'listening' ? 'stop' : 'mic'} active={status === 'listening'} label={status === 'listening' ? t('Dừng', 'Stop') : t('Nói', 'Speak')} onPress={() => (status === 'listening' ? live.current?.stop() : void listen())} />}
        <TextInput value={text} onChangeText={setText} maxLength={1000} onSubmitEditing={() => void send(text)} aria-label={t('Tin nhắn', 'Message')} style={styles.input} />
        <Button small label={status === 'sending' ? t('Đang gửi…', 'Sending…') : t('Gửi', 'Send')} disabled={status !== 'idle' || !text.trim()} onPress={() => void send(text)} />
      </Row>
      <Txt s="tiny" c={color.muted}>{t(`Hôm nay ${used.messagesToday}/${state.settings.aiDailyMessages} lượt. Tháng này ${used.tokens} token, khoảng ${used.usd.toFixed(3)} USD.`, `Today ${used.messagesToday}/${state.settings.aiDailyMessages}. This month ${used.tokens} tokens, about ${used.usd.toFixed(3)} USD.`)}</Txt>
    </View>
  );
}

function History() {
  const { state, update, t, b } = useApp();
  const [open, setOpen] = useState<string | null>(null);
  if (state.conversations.length === 0) return null;
  const titleOf = (item: Conversation) => { const scenario = SCENARIOS.find(({ id }) => id === item.scenarioId); return scenario ? b(scenario.title) : item.turns[0]?.text ?? ''; };
  return (
    <Card>
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Hội thoại đã lưu', 'Saved conversations')}</Txt>
      {state.conversations.slice(0, 20).map((item) => (
        <View key={item.id} style={styles.saved}>
          <Row><Txt style={{ flex: 1, minWidth: 160 }}>{new Date(item.at).toLocaleDateString('vi-VN')} · {titleOf(item)}</Txt>
            <Button small kind="ghost" label={open === item.id ? t('Đóng', 'Close') : t('Xem', 'Open')} onPress={() => setOpen(open === item.id ? null : item.id)} />
            <Button small kind="ghost" label={t('Xóa', 'Delete')} onPress={() => update((s) => act.deleteConversations(s, [item.id]))} /></Row>
          {open === item.id && item.turns.map((turn, i) => <Bubble key={i} turn={turn} />)}
        </View>
      ))}
    </Card>
  );
}

export default function Tutor() {
  const { t, b } = useApp();
  const [mode, setMode] = useState<TutorMode>('zh');
  const [isSignedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => { currentUser().then((user) => setSignedIn(user !== null)).catch(() => setSignedIn(false)); }, []);
  const isReady = isCloudReady && isSignedIn === true;
  return (
    <Screen title={t('Gia sư AI', 'AI Tutor')} lead={t('Trò chuyện, sửa lỗi và đóng vai theo trình độ của bạn.', 'Talk, get corrections and role-play at your level.')}>
      {isReady ? <><Row>{MODES.map((item) => <Chip key={item.id} label={b(item.label)} on={mode === item.id} onPress={() => setMode(item.id)} />)}</Row><Chat key={mode} mode={mode} /></> : (
        <Card tone="orange">
          <Txt w="bold">{isCloudReady ? t('Cần đăng nhập', 'Sign in needed') : t('Gia sư AI chưa được bật', 'The AI tutor is not switched on yet')}</Txt>
          <Txt>{isCloudReady ? t('Đăng nhập trong Cài đặt để trò chuyện với gia sư.', 'Sign in under Settings to talk to the tutor.')
            : t('Trò chuyện tự do cần một máy chủ và khóa dịch vụ AI có trả phí. Trong lúc chờ, bạn vẫn luyện nói được với các tình huống đóng vai bên dưới.', 'Free conversation needs a server and a paid AI service key. Meanwhile you can practise speaking with the role-plays below.')}</Txt>
          {isCloudReady && <Button label={t('Mở Cài đặt', 'Open Settings')} onPress={() => router.navigate('/settings')} />}
        </Card>
      )}
      <Card>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Đóng vai có hướng dẫn', 'Guided role-play')}</Txt>
        <Txt c={color.muted}>{t('Dùng được ngay, không cần tài khoản.', 'Works now, no account needed.')}</Txt>
        <Row>{SCENARIOS.map((scenario) => <Chip key={scenario.id} label={b(scenario.title)} on={false} onPress={() => router.navigate(`/business/scenario/${scenario.id}`)} />)}</Row>
      </Card>
      <History />
    </Screen>
  );
}

const styles = StyleSheet.create({
  bubble: { maxWidth: '88%', padding: space.m, borderRadius: 12, gap: space.s },
  tutor: { alignSelf: 'flex-start', backgroundColor: color.white, borderWidth: 1, borderColor: color.line },
  learner: { alignSelf: 'flex-end', backgroundColor: color.navy },
  fix: { backgroundColor: color.orangeTint, borderRadius: 8, padding: space.s },
  input: { flex: 1, minWidth: 0, minHeight: 48, borderWidth: 1.5, borderColor: color.navy, borderRadius: 8, paddingHorizontal: space.m, fontSize: 18, fontFamily: font.zh, backgroundColor: color.white, color: color.text },
  saved: { gap: space.s, borderTopWidth: 1, borderColor: color.line, paddingTop: space.s },
});
