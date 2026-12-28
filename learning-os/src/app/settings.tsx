import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { CONTENT } from '../content/meta';
import * as act from '../core/actions';
import { monthUsage } from '../core/analytics';
import { DISPLAY_MODES } from '../core/display';
import { mergeStates } from '../core/merge';
import { parseState, type Settings as Options } from '../core/state';
import { Account } from '../features/account';
import { canPickFile, pickFile, saveFile } from '../services/files';
import { canRecognize, canRecord, hasVoice } from '../services/speech';
import { Button, Card, Chip, Notice, Row, Txt } from '../ui/kit';
import { Screen } from '../ui/shell';
import { useApp } from '../ui/store';
import { color, space } from '../ui/theme';
import { Stepper } from '../ui/stepper';

function DeviceCheck() {
  const { t, say } = useApp();
  const [voices, setVoices] = useState<{ zh: boolean; en: boolean } | null>(null);
  useEffect(() => { Promise.all([hasVoice('zh'), hasVoice('en')]).then(([zh, en]) => setVoices({ zh, en }), () => setVoices({ zh: false, en: false })); }, []);
  const rows: [string, boolean][] = [
    [t('Giọng đọc tiếng Hoa', 'Chinese voice'), voices?.zh ?? false], [t('Giọng đọc tiếng Anh', 'English voice'), voices?.en ?? false],
    [t('Nhận dạng giọng nói', 'Speech recognition'), canRecognize], [t('Ghi âm và đo thanh điệu', 'Recording and tone measurement'), canRecord],
  ];
  return (
    <Card>
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Thiết bị này làm được gì', 'What this device can do')}</Txt>
      {rows.map(([name, isReady]) => <Txt key={name}>{isReady ? '✓' : '✗'} {name}</Txt>)}
      {voices && !voices.zh && <Notice tone="bad">{t('Máy chưa có giọng tiếng Hoa. Trên Windows: Cài đặt, Thời gian và ngôn ngữ, Giọng nói, Thêm giọng nói. Hoặc dùng Microsoft Edge.', 'No Chinese voice found. On Windows add one in Settings, Time & language, Speech, or use Microsoft Edge.')}</Notice>}
      <Button small kind="secondary" icon="play" label={t('Thử giọng tiếng Hoa', 'Test the Chinese voice')} onPress={() => say('你好，欢迎学习中文。')} />
    </Card>
  );
}

function Backup() {
  const { state, update, t } = useApp();
  const [message, setMessage] = useState<{ text: string; isBad: boolean } | null>(null);
  const restore = async () => {
    try {
      const text = await pickFile();
      if (text === null) return;
      const loaded = parseState(text);
      update((current) => mergeStates(current, loaded));
      setMessage({ text: t('Đã gộp bản sao lưu vào tiến độ hiện tại.', 'The backup was joined with your progress.'), isBad: false });
    } catch { setMessage({ text: t('Tệp này không phải bản sao lưu hợp lệ. Tiến độ hiện tại không thay đổi.', 'This is not a valid backup. Your progress was not changed.'), isBad: true }); }
  };
  return (
    <Card>
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Sao lưu', 'Backup')}</Txt>
      <Txt>{t('Tệp sao lưu chứa toàn bộ tiến độ và hội thoại đã lưu. Khi nhập, hai bên được gộp lại, không mất gì.', 'The file holds your progress and saved conversations. Importing joins both; nothing is lost.')}</Txt>
      <Row gap={space.m}>
        <Button kind="secondary" label={t('Tải bản sao lưu', 'Export')} onPress={() => void saveFile('learning-os-backup.json', 'application/json', JSON.stringify(state))} />
        {canPickFile && <Button kind="secondary" label={t('Nhập bản sao lưu', 'Import')} onPress={() => void restore()} />}
      </Row>
      {message && <Notice tone={message.isBad ? 'bad' : 'good'}>{message.text}</Notice>}
    </Card>
  );
}

export default function Settings() {
  const { state, update, t, b, today } = useApp();
  const { settings } = state;
  const set = (change: Partial<Options>) => update((s) => act.changeSettings(s, change, Date.now()));
  const used = monthUsage(state, today);
  const speeds: [Options['speed'], string][] = [['slow', t('Chậm', 'Slow')], ['normal', t('Vừa', 'Normal')], ['natural', t('Tự nhiên', 'Natural')]];
  return (
    <Screen title={t('Cài đặt', 'Settings')}>
      <Card>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Hiển thị', 'Display')}</Txt>
        <Txt w="medium">{t('Ngôn ngữ giải thích', 'Explanations in')}</Txt>
        <Row><Chip label="Tiếng Việt" on={settings.explain === 'vi'} onPress={() => set({ explain: 'vi' })} /><Chip label="English" on={settings.explain === 'en'} onPress={() => set({ explain: 'en' })} /></Row>
        <Txt w="medium">{t('Hiện câu tiếng Hoa cùng với', 'Show Chinese with')}</Txt>
        <Row>{DISPLAY_MODES.map((mode) => <Chip key={mode.id} label={b(mode.label)} on={settings.display === mode.id} onPress={() => set({ display: mode.id })} />)}</Row>
        <Row><Chip icon={settings.showPinyin ? 'check' : undefined} label={t('Hiện pinyin', 'Show pinyin')} on={settings.showPinyin} onPress={() => set({ showPinyin: !settings.showPinyin })} /></Row>
        <Txt w="medium">{t('Tốc độ giọng đọc', 'Voice speed')}</Txt>
        <Row>{speeds.map(([id, label]) => <Chip key={id} label={label} on={settings.speed === id} onPress={() => set({ speed: id })} />)}</Row>
      </Card>
      <Card>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Lộ trình', 'Path')}</Txt>
        <Chip icon={settings.unlockAll ? 'check' : undefined} label={t('Mở khóa tất cả bài', 'Unlock everything')} on={settings.unlockAll} onPress={() => set({ unlockAll: !settings.unlockAll })} />
        <Txt s="small" c={color.muted}>{t('Dùng để xem trước. Việc mở khóa không làm bài nào thành “đã đạt”.', 'For looking ahead. It does not mark any lesson as passed.')}</Txt>
      </Card>
      <DeviceCheck />
      <Card>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Gia sư AI và quyền riêng tư', 'AI tutor and privacy')}</Txt>
        <Stepper label={t('Số lượt AI tối đa mỗi ngày', 'AI messages per day')} value={settings.aiDailyMessages} unit="" step={10} min={0} max={500} onChange={(aiDailyMessages) => set({ aiDailyMessages })} />
        <Txt s="small">{t(`Tháng này: ${used.tokens} token, khoảng ${used.usd.toFixed(3)} USD.`, `This month: ${used.tokens} tokens, about ${used.usd.toFixed(3)} USD.`)}</Txt>
        <Chip icon={settings.keepConversations ? 'check' : undefined} label={t('Lưu hội thoại', 'Keep conversations')} on={settings.keepConversations} onPress={() => set({ keepConversations: !settings.keepConversations })} />
        {state.conversations.length > 0 && <Button small kind="secondary" label={t(`Xóa ${state.conversations.length} hội thoại đã lưu`, `Delete ${state.conversations.length} saved conversations`)} onPress={() => update((s) => act.deleteConversations(s, s.conversations.map((item) => item.id)))} />}
        <Txt s="small" c={color.muted}>{t('Bản ghi âm chỉ nằm trong bộ nhớ tạm của trang và mất khi bạn rời đi. Riêng nhận dạng giọng nói do trình duyệt thực hiện: Chrome và Edge gửi âm thanh lên máy chủ của họ.', 'Recordings stay in the page’s memory and vanish when you leave. Speech recognition is done by the browser: Chrome and Edge send audio to their own servers.')}</Txt>
      </Card>
      <Account />
      <Backup />
      <Card>
        <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Về nội dung', 'About the content')}</Txt>
        <Txt>{t('Phiên bản giáo trình', 'Curriculum version')} {CONTENT.version} ({CONTENT.date})</Txt>
        <Txt s="small">{CONTENT.framework.zh}</Txt><Txt s="small">{CONTENT.framework.en}</Txt>
        <Txt s="small">{b(CONTENT.notes)}</Txt>
        {CONTENT.sources.map((source) => <Button key={source.url} small kind="ghost" label={source.name} onPress={() => void Linking.openURL(source.url)} />)}
      </Card>
    </Screen>
  );
}
