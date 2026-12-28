import type { DisplayMode } from './state';
import type { Bi } from './types';

export const DISPLAY_MODES: { id: DisplayMode; label: Bi }[] = [
  { id: 'all', label: { vi: 'Hoa + Anh + Việt', en: 'Chinese + English + Vietnamese' } },
  { id: 'zh-vi', label: { vi: 'Hoa + Việt', en: 'Chinese + Vietnamese' } },
  { id: 'zh-en', label: { vi: 'Hoa + Anh', en: 'Chinese + English' } },
  { id: 'zh', label: { vi: 'Chỉ tiếng Hoa', en: 'Chinese only' } },
  { id: 'english', label: { vi: 'Học qua tiếng Anh', en: 'English learning mode' } },
  { id: 'hidden', label: { vi: 'Ẩn bản dịch, chạm để xem', en: 'Hide translations, tap to show' } },
];

export interface Visible { vi: boolean; en: boolean; englishFirst: boolean; canReveal: boolean }

export function visibleParts(mode: DisplayMode, isRevealed = false): Visible {
  const base = { englishFirst: mode === 'english', canReveal: mode === 'hidden' && !isRevealed };
  if (mode === 'hidden') return { ...base, vi: isRevealed, en: isRevealed };
  return { ...base, vi: mode === 'all' || mode === 'zh-vi', en: mode !== 'zh' && mode !== 'zh-vi' };
}
