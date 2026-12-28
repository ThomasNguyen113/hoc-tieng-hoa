import type { Lang } from '../core/types';
import { Chip, Row } from '../ui/kit';
import { useApp } from '../ui/store';

export function LangSwitch({ lang, onPick }: { lang: Lang; onPick: (lang: Lang) => void }) {
  const { t } = useApp();
  return <Row><Chip label={t('Tiếng Hoa', 'Chinese')} on={lang === 'zh'} onPress={() => onPick('zh')} /><Chip label={t('Tiếng Anh', 'English')} on={lang === 'en'} onPress={() => onPick('en')} /></Row>;
}
