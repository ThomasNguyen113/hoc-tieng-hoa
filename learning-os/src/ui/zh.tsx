import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { visibleParts } from '../core/display';
import type { DialogueLine, Phrase, Token } from '../core/types';
import { IconButton, Row, Txt, interaction } from './kit';
import { useApp } from './store';
import { color, font, size, space } from './theme';

/** Characters with pinyin above, word by word. */
export function Ruby({ tokens, big, heard, ink = color.text }: { tokens: Token[]; big?: boolean; heard?: boolean[]; ink?: string }) {
  const { state } = useApp();
  const spoken = tokens.filter((token) => token.reading);
  const hanzi = big ? size.h1 : size.hanzi;
  const inkOf = (token: Token) => {
    if (!heard || !token.reading) return ink;
    return heard[spoken.indexOf(token)] ? color.green : color.red;
  };
  return (
    <View style={styles.ruby}>
      {tokens.map((token, i) => (
        <View key={i} style={styles.token}>
          {state.settings.showPinyin && <Txt s="small" c={token.reading ? (ink === color.text ? color.muted : ink) : 'transparent'} lang="zh-Latn-pinyin">{token.reading ?? ' '}</Txt>}
          <Txt lang="zh-CN" style={{ fontFamily: font.zh, fontSize: hanzi, lineHeight: hanzi * 1.3, color: inkOf(token) }}>{token.text}</Txt>
        </View>
      ))}
    </View>
  );
}

/** Translations according to the chosen display mode. */
export function Meaning({ vi, en, ink = color.text }: { vi: string; en: string; ink?: string }) {
  const { state, t } = useApp();
  const [isRevealed, setRevealed] = useState(false);
  const show = visibleParts(state.settings.display, isRevealed);
  if (show.canReveal) {
    return (
      <Pressable role="button" onPress={() => setRevealed(true)} style={(s) => [styles.reveal, interaction(s)]}>
        <Txt s="small" w="medium" c={color.navySoft}>{t('Chạm để xem nghĩa', 'Tap to see the meaning')}</Txt>
      </Pressable>
    );
  }
  return (
    <View>
      {show.vi && <Txt lang="vi" c={ink}>{vi}</Txt>}
      {show.en && <Txt lang="en" s={show.vi ? 'small' : 'body'} c={show.vi && ink === color.text ? color.muted : ink}>{en}</Txt>}
    </View>
  );
}

export function PhraseView({ item, big, heard }: { item: Phrase; big?: boolean; heard?: boolean[] }) {
  const { state, say, t } = useApp();
  const isEnglishFirst = state.settings.display === 'english';
  return (
    <Row wrap={false} gap={space.m} style={styles.top}>
      <IconButton icon="play" label={`${t('Nghe', 'Listen')}: ${item.text}`} onPress={() => say(item.text)} />
      <View style={styles.grow}>
        {isEnglishFirst && <Txt lang="en" w="medium">{item.en}</Txt>}
        <Ruby tokens={item.tokens} big={big} heard={heard} />
        {!isEnglishFirst && <Meaning vi={item.vi} en={item.en} />}
      </View>
    </Row>
  );
}

export function DialogueView({ lines }: { lines: DialogueLine[] }) {
  const { state } = useApp();
  return (
    <View style={{ gap: space.l }}>
      {lines.map((item, i) => (
        <View key={i} style={{ gap: space.xs }}>
          <Txt s="small" w="bold" c={color.orange} lang="zh-CN">{item.speaker.text}{state.settings.showPinyin ? ` · ${item.speaker.reading}` : ''}</Txt>
          <PhraseView item={item} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ruby: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: 4 },
  token: { alignItems: 'center' },
  top: { alignItems: 'flex-start' },
  grow: { flex: 1, gap: space.xs },
  reveal: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});
