import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { HSK1_LESSONS } from '../../content/zh';
import { WritingPad } from '../../features/writing-pad';
import { Chip, IconButton, Row, Txt } from '../../ui/kit';
import { Screen } from '../../ui/shell';
import { useApp, useStudyTime } from '../../ui/store';
import { color, font, space } from '../../ui/theme';
import * as act from '../../core/actions';

const charsOf = (text: string) => [...new Set([...text].filter((char) => /\p{Script=Han}/u.test(char)))];

export default function Write() {
  const params = useLocalSearchParams<{ text?: string }>();
  const { t, say, update, today } = useApp();
  const [text, setText] = useState(params.text ?? '');
  const chars = charsOf(text || HSK1_LESSONS[0]!.vocab.map((word) => word.text).join(''));
  const [picked, setPicked] = useState<string | null>(null);
  const char = picked && chars.includes(picked) ? picked : chars[0];
  useStudyTime('zh', 'writing');
  return (
    <Screen title={t('Tập viết chữ', 'Handwriting')} lead={t('Xem thứ tự nét, rồi viết đè lên ô bằng ngón tay hoặc chuột.', 'Watch the stroke order, then write in the square with a finger or mouse.')} back="/chinese">
      <TextInput value={text} onChangeText={setText} aria-label={t('Chữ muốn tập', 'Characters to practise')} placeholder={t('Gõ chữ muốn tập, ví dụ 质量', 'Type characters, e.g. 质量')} placeholderTextColor={color.muted}
        style={{ minHeight: 52, borderWidth: 1.5, borderColor: color.navy, borderRadius: 8, paddingHorizontal: space.m, fontSize: 20, fontFamily: font.zh, backgroundColor: color.white, color: color.text }} />
      <Row>{chars.slice(0, 24).map((item) => <Chip key={item} label={item} on={item === char} onPress={() => setPicked(item)} />)}</Row>
      {char ? (
        <View style={{ gap: space.m }}>
          <Row><IconButton icon="play" label={t('Nghe chữ', 'Hear it')} onPress={() => say(char)} /><Txt lang="zh-CN" s="h2">{char}</Txt></Row>
          <WritingPad char={char} onDone={(score) => update((state) => act.recordScore(state, { day: today, at: Date.now(), lang: 'zh', skill: 'writing', score, source: `write:${char}` }))} />
        </View>
      ) : <Txt c={color.muted}>{t('Hãy gõ ít nhất một chữ Hán.', 'Type at least one Chinese character.')}</Txt>}
    </Screen>
  );
}
