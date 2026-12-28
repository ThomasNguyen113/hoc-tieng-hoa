import type { Bi, Lang } from '../core/types';

export type Speed = 'slow' | 'normal' | 'natural';
export const RATE: Record<Speed, number> = { slow: 0.55, normal: 0.8, natural: 1 };
export const LOCALE: Record<Lang, string> = { zh: 'zh-CN', en: 'en-US' };

export interface Recording { url: string; samples: Float32Array; rate: number }
export interface Listening<T> { result: Promise<T>; stop: () => void }
export interface Heard { text: string; /** The recogniser's own certainty in the words, not a pronunciation score. */ confidence: number | null }

const MESSAGES: Record<string, Bi> = {
  'not-allowed': { vi: 'Ứng dụng chưa được phép dùng micro. Hãy mở quyền micro cho trang này rồi thử lại.', en: 'The microphone is not allowed yet. Allow it for this page and try again.' },
  'no-speech': { vi: 'Chưa nghe thấy tiếng. Hãy nói gần micro hơn.', en: 'No speech heard. Move closer to the microphone.' },
  'audio-capture': { vi: 'Không tìm thấy micro trên máy.', en: 'No microphone found.' },
  network: { vi: 'Nhận dạng giọng nói cần có mạng. Bạn vẫn có thể ghi âm và tự nghe lại.', en: 'Speech recognition needs a connection. You can still record and listen back.' },
  'language-not-supported': { vi: 'Trình duyệt này chưa nhận dạng được ngôn ngữ này. Hãy ghi âm và tự nghe lại.', en: 'This browser cannot recognise this language. Record and listen back instead.' },
  unsupported: { vi: 'Thiết bị này chưa hỗ trợ phần này.', en: 'This device does not support this yet.' },
  playback: { vi: 'Không phát được giọng đọc. Hãy kiểm tra mạng hoặc cài thêm giọng tiếng Hoa cho máy.', en: 'Could not play the voice. Check your connection or install a Chinese voice.' },
  aborted: { vi: 'Đã dừng.', en: 'Stopped.' },
};
const UNKNOWN: Bi = { vi: 'Chưa nghe được. Hãy thử lại.', en: 'That did not work. Please try again.' };

export class SpeechError extends Error {
  readonly bi: Bi;
  constructor(readonly code: string) {
    super(code);
    this.bi = MESSAGES[code] ?? UNKNOWN;
  }
}
export const messageOf = (error: unknown): Bi => (error instanceof SpeechError ? error.bi : UNKNOWN);
