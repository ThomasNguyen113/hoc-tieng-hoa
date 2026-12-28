import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { TextInput } from 'react-native';
import { BUSINESS_COURSES } from '../content/business';
import { CHINESE_WORDS, ENGLISH_ENTRIES } from '../content/library';
import { cardCounts } from '../core/analytics';
import { isDifficult, isForgotten, isMastered } from '../core/srs';
import { normalizeText } from '../core/text';
import type { Lang } from '../core/types';
import { LangSwitch } from '../features/lang-switch';
import { EnglishCard, WordCard } from '../features/words';
import { Button, Chip, Grid, Row, Txt } from '../ui/kit';
import { Screen } from '../ui/shell';
import { useApp, useStudyTime } from '../ui/store';
import { color, font, space } from '../ui/theme';

const PAGE = 24;
const FILTERS = [
  { id: 'all', vi: 'Tất cả', en: 'All' }, { id: 'learning', vi: 'Đang học', en: 'Learning' }, { id: 'hard', vi: 'Từ khó, vừa quên', en: 'Difficult, forgotten' },
  { id: 'favorites', vi: 'Yêu thích', en: 'Favourites' }, { id: 'mastered', vi: 'Đã thuộc', en: 'Mastered' }, { id: 'hsk1', vi: 'HSK 1', en: 'HSK 1' },
] as const;
const plain = (value: string) => normalizeText(value).normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/ /g, '');

export default function Vocabulary() {
  const { state, t, b } = useApp();
  const [lang, setLang] = useState<Lang>('zh');
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [count, setCount] = useState(PAGE);
  useStudyTime(lang, 'vocabulary');
  const matches = (id: string, hsk?: number | null, category?: string) => {
    const card = state.cards[id];
    if (filter === 'all') return true;
    if (filter === 'favorites') return state.favorites.includes(id);
    if (filter === 'hsk1') return hsk === 1;
    if (filter === 'learning') return card !== undefined && !isMastered(card);
    if (filter === 'hard') return card !== undefined && (isDifficult(card) || isForgotten(card));
    if (filter === 'mastered') return card !== undefined && isMastered(card);
    return category === filter;
  };
  const query = plain(search);
  const words = useMemo(() => CHINESE_WORDS.filter((word) => matches(word.id, word.hsk, word.category) && [word.text, word.reading, word.vi, word.en].some((value) => plain(value).includes(query))), [filter, query, state.cards, state.favorites]);
  const entries = useMemo(() => ENGLISH_ENTRIES.filter((entry) => matches(entry.id) && [entry.text, entry.vi].some((value) => plain(value).includes(query))), [filter, query, state.cards, state.favorites]);
  const total = lang === 'zh' ? words.length : entries.length;
  const counts = cardCounts(state, lang, new Date());
  const pick = (id: string) => { setFilter(id); setCount(PAGE); };
  return (
    <Screen title={t('Từ vựng', 'Vocabulary')} lead={t(`${counts.total} từ đang theo dõi, ${counts.due} từ cần ôn, ${counts.mastered} từ đã thuộc.`, `${counts.total} tracked, ${counts.due} due, ${counts.mastered} mastered.`)}>
      <LangSwitch lang={lang} onPick={(next) => { setLang(next); pick('all'); }} />
      <Row gap={space.m}>
        <Button label={t('Ôn từ đến hạn', 'Review due words')} onPress={() => router.navigate({ pathname: '/review', params: { lang } })} />
        <Button kind="secondary" label={t('Ôn từ khó', 'Review difficult')} onPress={() => router.navigate({ pathname: '/review', params: { lang, set: 'hard' } })} />
      </Row>
      <TextInput value={search} onChangeText={(value) => { setSearch(value); setCount(PAGE); }} aria-label={t('Tìm từ', 'Search')} placeholder={t('Tìm bằng chữ Hán, pinyin, tiếng Việt, tiếng Anh', 'Search characters, pinyin, Vietnamese or English')} placeholderTextColor={color.muted}
        style={{ minHeight: 52, borderWidth: 1.5, borderColor: color.navy, borderRadius: 8, paddingHorizontal: space.m, fontSize: 17, fontFamily: font.regular, backgroundColor: color.white, color: color.text }} />
      <Row>
        {FILTERS.filter((item) => lang === 'zh' || item.id !== 'hsk1').map((item) => <Chip key={item.id} label={t(item.vi, item.en)} on={filter === item.id} onPress={() => pick(item.id)} />)}
        {lang === 'zh' && BUSINESS_COURSES.map((course) => <Chip key={course.id} label={b(course.title)} on={filter === course.id} onPress={() => pick(course.id)} />)}
      </Row>
      <Txt s="small" c={color.muted} live>{t(`${total} từ`, `${total} words`)}</Txt>
      <Grid>{lang === 'zh' ? words.slice(0, count).map((word) => <WordCard key={word.id} word={word} detail />) : entries.slice(0, count).map((entry) => <EnglishCard key={entry.id} entry={entry} />)}</Grid>
      {count < total && <Button kind="secondary" label={t('Xem thêm', 'Show more')} onPress={() => setCount(count + PAGE)} />}
    </Screen>
  );
}
