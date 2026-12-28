import * as Speech from 'expo-speech';
import type { Lang } from '../core/types';
import { LOCALE, RATE, SpeechError, type Heard, type Listening, type Recording, type Speed } from './speech-types';

/**
 * Phone version. The system voice works in Expo Go. Speech recognition and pitch measurement need extra native modules
 * and a development build, so they are reported as unavailable and the learner rates themself instead.
 */
export const canRecognize = false;
export const canRecord = false;

export function speak(text: string, lang: Lang, speed: Speed): Promise<void> {
  Speech.stop();
  return new Promise((resolve, reject) => {
    Speech.speak(text, {
      language: LOCALE[lang], rate: RATE[speed], onDone: () => resolve(), onStopped: () => resolve(),
      onError: () => reject(new SpeechError('playback')),
    });
  });
}

export const stopAudio = (): void => { void Speech.stop(); };

export async function hasVoice(lang: Lang): Promise<boolean> {
  const voices = await Speech.getAvailableVoicesAsync();
  return voices.some((voice) => voice.language.toLowerCase().startsWith(lang));
}

export function recognize(_lang: Lang): Listening<Heard> {
  return { result: Promise.reject(new SpeechError('unsupported')), stop: () => undefined };
}

export async function startRecording(): Promise<Listening<Recording>> {
  throw new SpeechError('unsupported');
}

export const playRecording = async (_url: string): Promise<void> => { throw new SpeechError('unsupported'); };
