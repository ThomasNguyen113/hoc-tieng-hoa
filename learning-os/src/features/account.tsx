import { useEffect, useState } from 'react';
import { TextInput } from 'react-native';
import { confirmCode, currentUser, deleteCloudData, isCloudReady, sendCode, signOut, syncState } from '../services/cloud';
import { Button, Card, Notice, Row, Txt } from '../ui/kit';
import { mergeStates } from '../core/merge';
import { useApp } from '../ui/store';
import { color, space } from '../ui/theme';

const input = { minHeight: 52, borderWidth: 1.5, borderColor: color.navy, borderRadius: 8, paddingHorizontal: space.m, fontSize: 17, backgroundColor: color.white, color: color.text };

export function Account() {
  const { state, update, t } = useApp();
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [isSent, setSent] = useState(false);
  const [message, setMessage] = useState<{ text: string; isBad: boolean } | null>(null);
  const [isSure, setSure] = useState(false);
  useEffect(() => { currentUser().then(setUser).catch(() => setUser(null)); }, []);

  const run = (work: () => Promise<void>, done: string) => {
    setMessage(null);
    work().then(() => setMessage({ text: done, isBad: false }), (error: unknown) => setMessage({ text: error instanceof Error && error.message === 'other-account' ? t('Máy này đang giữ tiến độ của một tài khoản khác nên chưa đồng bộ. Mỗi người hãy dùng một hồ sơ trình duyệt riêng.', 'This device holds another account’s progress, so nothing was synced. Use a separate browser profile for each person.') : t('Chưa làm được. Hãy kiểm tra mạng và thử lại.', 'That did not work. Check the connection and try again.'), isBad: true }));
  };
  const sync = async () => { const joined = await syncState(state); update((current) => mergeStates(current, joined)); };
  return (
    <Card>
      <Txt heading={2} s="h3" w="bold" c={color.navy}>{t('Tài khoản và đồng bộ', 'Account and sync')}</Txt>
      {!isCloudReady && <Txt>{t('Chưa bật. Tiến độ đang lưu trên máy này; dùng sao lưu bên dưới để chuyển sang máy khác.', 'Not switched on. Progress is kept on this device; use the backup below to move it.')}</Txt>}
      {isCloudReady && !user && (
        <>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" aria-label="Email" placeholder="Email" placeholderTextColor={color.muted} style={input} />
          {isSent && <TextInput value={code} onChangeText={setCode} autoComplete="one-time-code" keyboardType="number-pad" aria-label={t('Mã trong email', 'Code from the email')} placeholder={t('Mã trong email', 'Code from the email')} placeholderTextColor={color.muted} style={input} />}
          {!isSent ? <Button label={t('Gửi mã đăng nhập', 'Send a sign-in code')} disabled={!email.includes('@')} onPress={() => run(async () => { await sendCode(email.trim()); setSent(true); }, t('Đã gửi mã vào email.', 'The code was sent.'))} />
            : <Button label={t('Đăng nhập', 'Sign in')} disabled={code.trim().length < 6} onPress={() => run(async () => { await confirmCode(email.trim(), code.trim()); setUser(await currentUser()); }, t('Đã đăng nhập.', 'Signed in.'))} />}
        </>
      )}
      {user && (
        <>
          <Txt>{user.email}</Txt>
          <Row gap={space.m}>
            <Button label={t('Đồng bộ ngay', 'Sync now')} onPress={() => run(sync, t('Đã đồng bộ.', 'Synced.'))} />
            <Button kind="secondary" label={t('Đăng xuất', 'Sign out')} onPress={() => run(async () => { await signOut(); setUser(null); }, t('Đã đăng xuất.', 'Signed out.'))} />
          </Row>
          {!isSure ? <Button small kind="ghost" label={t('Xóa dữ liệu trên máy chủ', 'Delete server data')} onPress={() => setSure(true)} />
            : <Row><Txt>{t('Xóa vĩnh viễn bản trên máy chủ?', 'Permanently delete the server copy?')}</Txt><Button small label={t('Xóa', 'Delete')} onPress={() => run(async () => { await deleteCloudData(); setSure(false); }, t('Đã xóa bản trên máy chủ.', 'Server copy deleted.'))} /><Button small kind="secondary" label={t('Giữ lại', 'Keep')} onPress={() => setSure(false)} /></Row>}
        </>
      )}
      {message && <Notice tone={message.isBad ? 'bad' : 'good'}>{message.text}</Notice>}
    </Card>
  );
}
