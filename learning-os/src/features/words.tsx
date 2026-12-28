import { router } from 'expo-router';
import { View } from 'react-native';
import { findWord, wordId, type EnglishEntry } from '../content/library';
import * as act from '../core/actions';
import { isDifficult, isForgotten, isMastered, type StoredCard } from '../core/srs';
import type { Word } from '../core/types';
import { Badge, Button, Card, IconButton, Row, Txt } from '../ui/kit';
import { useApp } from '../ui/store';
import { color, font, size, space } from '../ui/theme';
import { Meaning, PhraseView } from '../ui/zh';

export function CardStatus({ card }: { card?: StoredCard }) {
  const { t } = useApp();
  if (!card) return null;
  if (isMastered(card)) return <Badge status="done" label={t('Đã thuộc', 'Mastered')} />;
  if (isForgotten(card)) return <Badge status="current" label={t('Vừa quên', 'Forgotten')} />;
  if (isDifficult(card)) return <Badge status="current" label={t('Từ khó', 'Difficult')} />;
  return <Badge status="open" label={t('Đang học', 'Learning')} />;
}

function Favorite({ id }: { id: string }) {
  const { state, update, t } = useApp();
  const isOn = state.favorites.includes(id);
  return <IconButton icon="star" ink={isOn ? color.orange : color.muted} fill={isOn ? color.orangeBright : 'none'} label={isOn ? t('Bỏ yêu thích', 'Remove favourite') : t('Yêu thích', 'Favourite')} onPress={() => update((s) => act.toggleFavorite(s, id, Date.now()))} />;
}

export function WordCard({ word, detail }: { word: Word; detail?: boolean }) {
  const { state, say, t } = useApp();
  const id = wordId(word);
  const example = word.example ?? findWord(id)?.example;
  return (
    <Card>
      <Row wrap={false} gap={space.m} style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Txt lang="zh-CN" style={{ fontFamily: font.zh, fontSize: size.h1, lineHeight: 52, color: color.navy }}>{word.text}</Txt>
          {state.settings.showPinyin && <Txt s="lead" w="medium" c={color.orange}>{word.reading}</Txt>}
          <Meaning vi={word.vi} en={word.en} />
        </View>
        <IconButton icon="play" label={`${t('Nghe', 'Listen')}: ${word.text}`} onPress={() => say(word.text)} />
        <Favorite id={id} />
      </Row>
      {word.note && state.settings.explain === 'vi' && <Txt s="small" c={color.muted}>{word.note}</Txt>}
      <CardStatus card={state.cards[id]} />
      {detail && example && <PhraseView item={example} />}
      {detail && <Button small kind="secondary" icon="pen" label={t('Tập viết chữ', 'Practise writing')} onPress={() => router.navigate({ pathname: '/chinese/write', params: { text: word.text } })} />}
    </Card>
  );
}

export function EnglishCard({ entry }: { entry: Pick<EnglishEntry, 'id' | 'text' | 'vi' | 'example' | 'exampleVi' | 'zh'> }) {
  const { state, say, t } = useApp();
  return (
    <Card>
      <Row wrap={false} gap={space.m} style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt lang="en" s="lead" w="bold" c={color.navy}>{entry.text}</Txt>
          <Txt lang="vi">{entry.vi}</Txt>
          {entry.zh && <Txt lang="zh-CN" s="small" c={color.muted}>{entry.zh.text} · {entry.zh.reading}</Txt>}
        </View>
        <IconButton icon="play" label={`${t('Nghe', 'Listen')}: ${entry.text}`} onPress={() => say(entry.text, 'en')} />
        <Favorite id={entry.id} />
      </Row>
      <View><Txt s="small" lang="en">{entry.example}</Txt><Txt s="small" lang="vi" c={color.muted}>{entry.exampleVi}</Txt></View>
      <CardStatus card={state.cards[entry.id]} />
    </Card>
  );
}
