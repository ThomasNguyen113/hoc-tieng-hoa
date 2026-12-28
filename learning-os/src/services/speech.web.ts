import type { Lang } from '../core/types';
import { LOCALE, RATE, SpeechError, type Heard, type Listening, type Recording, type Speed } from './speech-types';

interface RecognitionEvent { results: { transcript: string; confidence: number }[][] }
interface Recognizer {
  lang: string; interimResults: boolean;
  onresult: (event: RecognitionEvent) => void; onerror: (event: { error: string }) => void; onend: () => void;
  start(): void; stop(): void; abort(): void;
}
type RecognizerClass = new () => Recognizer;

const scope = window as unknown as { SpeechRecognition?: RecognizerClass; webkitSpeechRecognition?: RecognizerClass };
const RecognizerImpl = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
const synth: SpeechSynthesis | undefined = window.speechSynthesis;
const STOPPED_ON_PURPOSE = ['interrupted', 'canceled'];
const VOICE_WAIT_MS = 1500;

export const canRecognize = Boolean(RecognizerImpl);
export const canRecord = Boolean(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);

let release = () => {};
/** Goes up with every stop, so that a microphone granted too late is closed at once. */
let audioSession = 0;

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  const locale = LOCALE[lang].toLowerCase();
  const voices = (synth?.getVoices() ?? []).filter((voice) => voice.lang.replace('_', '-').toLowerCase() === locale);
  return voices.find((voice) => /natural|online|google/i.test(voice.name)) ?? voices[0] ?? null;
}

export async function hasVoice(lang: Lang): Promise<boolean> {
  if (!synth) return false;
  if (synth.getVoices().length === 0) {
    await new Promise<void>((resolve) => {
      synth.addEventListener('voiceschanged', () => resolve(), { once: true });
      setTimeout(resolve, VOICE_WAIT_MS);
    });
  }
  return pickVoice(lang) !== null;
}

function say(text: string, lang: Lang, rate: number, retries: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LOCALE[lang];
    utterance.voice = pickVoice(lang);
    utterance.rate = rate;
    utterance.onend = () => resolve();
    // Online voices fail now and then: try once more before reporting.
    utterance.onerror = ({ error }) => {
      if (STOPPED_ON_PURPOSE.includes(error)) resolve();
      else if (retries > 0) say(text, lang, rate, retries - 1).then(resolve, reject);
      else reject(new SpeechError('playback'));
    };
    synth!.speak(utterance);
  });
}

export function speak(text: string, lang: Lang, speed: Speed): Promise<void> {
  if (!synth) return Promise.reject(new SpeechError('playback'));
  synth.cancel();
  return say(text, lang, RATE[speed], 1);
}

export function stopAudio(): void {
  audioSession += 1;
  synth?.cancel();
  release();
  release = () => {};
}

export function recognize(lang: Lang): Listening<Heard> {
  stopAudio();
  if (!RecognizerImpl) return { result: Promise.reject(new SpeechError('unsupported')), stop: () => undefined };
  const recognizer = new RecognizerImpl();
  recognizer.lang = LOCALE[lang];
  recognizer.interimResults = false;
  const result = new Promise<Heard>((resolve, reject) => {
    recognizer.onresult = (event) => {
      const best = event.results[0]?.[0];
      if (best) resolve({ text: best.transcript, confidence: best.confidence > 0 ? best.confidence : null });
    };
    recognizer.onerror = ({ error }) => reject(new SpeechError(error));
    recognizer.onend = () => reject(new SpeechError('no-speech'));
  });
  recognizer.start();
  release = () => recognizer.abort();
  return { result, stop: () => recognizer.stop() };
}

async function decode(blob: Blob): Promise<Recording> {
  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(await blob.arrayBuffer());
    return { url: URL.createObjectURL(blob), samples: audio.getChannelData(0).slice(), rate: audio.sampleRate };
  } finally {
    await context.close();
  }
}

/** Records on this device only. Nothing is uploaded. */
export async function startRecording(): Promise<Listening<Recording>> {
  stopAudio();
  const session = audioSession;
  let stream: MediaStream;
  try {
    // Automatic gain and noise filters bend the pitch curve, so they are off.
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (error) {
    throw new SpeechError(error instanceof DOMException && error.name === 'NotFoundError' ? 'audio-capture' : 'not-allowed');
  }
  const close = () => stream.getTracks().forEach((track) => track.stop());
  if (session !== audioSession) {
    close();
    throw new SpeechError('aborted');
  }
  const recorder = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  const result = new Promise<Recording>((resolve, reject) => {
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      close();
      decode(new Blob(chunks, { type: recorder.mimeType })).then(resolve, () => reject(new SpeechError('no-speech')));
    };
  });
  const stop = () => { if (recorder.state !== 'inactive') recorder.stop(); };
  release = stop;
  recorder.start();
  return { result, stop };
}

export const playRecording = (url: string): Promise<void> => new Audio(url).play();
