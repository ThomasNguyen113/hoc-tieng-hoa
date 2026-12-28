import type { Tone } from './pinyin';

const FRAME_SECONDS = 0.04;
const HOP_SECONDS = 0.01;
const MIN_HZ = 70;
const MAX_HZ = 450;
const YIN_THRESHOLD = 0.18;
const SILENCE_RATIO = 0.12;
const MIN_VOICED_FRAMES = 9;
const CONTOUR_POINTS = 12;
const SEMITONES_PER_LEVEL = 2.4;
const SHAPE_TOLERANCE = 2.1;
const LEVEL_WEIGHT = 0.35;

/** Chao tone letters (1 low – 5 high), including the short "half third" heard in connected speech. */
const TEMPLATES: { tone: Exclude<Tone, 5>; levels: number[] }[] = [
  { tone: 1, levels: [5, 5, 5] },
  { tone: 2, levels: [3, 3.6, 5] },
  { tone: 3, levels: [2, 1, 1, 3.6] },
  { tone: 3, levels: [2.2, 1.4, 1] },
  { tone: 4, levels: [5, 3.4, 1] },
];

export interface ToneResult {
  status: 'ok' | 'too-short' | 'too-quiet';
  /** Most likely tone. */
  detected?: Exclude<Tone, 5>;
  /** Likelihood of each tone, 0–1, adding up to 1. */
  likelihood?: Record<1 | 2 | 3 | 4, number>;
  /** Voice contour in semitones around its own mean, for drawing. */
  contour?: number[];
  medianHz?: number;
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!;

function rms(samples: Float32Array, from: number, size: number): number {
  let sum = 0;
  for (let i = from; i < from + size; i += 1) sum += samples[i]! ** 2;
  return Math.sqrt(sum / size);
}

/** YIN fundamental-frequency estimate for one frame; null when the frame is not voiced. */
export function framePitch(samples: Float32Array, from: number, size: number, rate: number): number | null {
  const minLag = Math.floor(rate / MAX_HZ);
  const maxLag = Math.min(Math.ceil(rate / MIN_HZ), Math.floor(size / 2));
  const window = size - maxLag;
  const normalized = new Float32Array(maxLag + 1);
  let running = 0;
  for (let lag = 1; lag <= maxLag; lag += 1) {
    let diff = 0;
    for (let i = from; i < from + window; i += 1) diff += (samples[i]! - samples[i + lag]!) ** 2;
    running += diff;
    normalized[lag] = running === 0 ? 1 : (diff * lag) / running;
  }
  for (let lag = Math.max(minLag, 2); lag < maxLag; lag += 1) {
    if (normalized[lag]! >= YIN_THRESHOLD) continue;
    while (lag + 1 < maxLag && normalized[lag + 1]! < normalized[lag]!) lag += 1;
    const [left, mid, right] = [normalized[lag - 1]!, normalized[lag]!, normalized[lag + 1]!];
    const bend = left - 2 * mid + right;
    return rate / (lag + (bend === 0 ? 0 : (left - right) / (2 * bend)));
  }
  return null;
}

/** Keeps memory and time small: speech pitch needs far less than 44.1 kHz. */
function downsample(samples: Float32Array, rate: number): { samples: Float32Array; rate: number } {
  const factor = Math.max(1, Math.floor(rate / 11000));
  if (factor === 1) return { samples, rate };
  const result = new Float32Array(Math.floor(samples.length / factor));
  for (let i = 0; i < result.length; i += 1) {
    let sum = 0;
    for (let j = 0; j < factor; j += 1) sum += samples[i * factor + j]!;
    result[i] = sum / factor;
  }
  return { samples: result, rate: rate / factor };
}

/** The longest stretch of voiced frames, in Hz. One-frame gaps and octave jumps are repaired. */
function voicedStretch(input: Float32Array, inputRate: number): { hz: number[]; peak: number } {
  const { samples, rate } = downsample(input, inputRate);
  const size = Math.floor(rate * FRAME_SECONDS);
  const hop = Math.floor(rate * HOP_SECONDS);
  const starts = Array.from({ length: Math.max(0, Math.floor((samples.length - size) / hop)) }, (_, i) => i * hop);
  const loudness = starts.map((start) => rms(samples, start, size));
  const peak = loudness.reduce((max, value) => Math.max(max, value), 0);
  const pitches = starts.map((start, i) => (
    loudness[i]! < peak * SILENCE_RATIO ? null : framePitch(samples, start, size, rate)));
  const runs = pitches.reduce<number[][]>((all, hz, i) => {
    const current = all[all.length - 1]!;
    if (hz !== null) return [...all.slice(0, -1), [...current, hz]];
    const isGap = current.length > 0 && pitches[i + 1] != null;
    return isGap ? all : [...all, []];
  }, [[]]);
  const longest = runs.reduce((best, run) => (run.length > best.length ? run : best), []);
  if (longest.length === 0) return { hz: [], peak };
  const centre = median(longest);
  const repaired = longest.map((hz) => (hz > centre * 1.8 ? hz / 2 : hz < centre * 0.55 ? hz * 2 : hz));
  return { hz: repaired, peak };
}

export function resample(values: number[], points: number): number[] {
  return Array.from({ length: points }, (_, i) => {
    const at = (i * (values.length - 1)) / (points - 1);
    const low = Math.floor(at);
    const high = Math.min(low + 1, values.length - 1);
    return values[low]! + (values[high]! - values[low]!) * (at - low);
  });
}

const semitones = (hz: number, reference: number) => 12 * Math.log2(hz / reference);

/** The model tone on the 1–5 scale, for drawing. */
export function toneTemplate(tone: Exclude<Tone, 5>): number[] {
  return resample(TEMPLATES.find((template) => template.tone === tone)!.levels, CONTOUR_POINTS);
}

/** The learner's contour on the same scale, laid over the model so that the two SHAPES can be compared. Height is not shown. */
export function contourLevels(contour: number[], tone: Exclude<Tone, 5>): number[] {
  const offset = mean(toneTemplate(tone)) - mean(contour) / SEMITONES_PER_LEVEL;
  return contour.map((value) => Math.min(5, Math.max(1, value / SEMITONES_PER_LEVEL + offset)));
}

/**
 * Compares the pitch movement of ONE recorded syllable with the four Mandarin tones.
 * It measures pitch only: it says nothing about whether the consonant or vowel is right.
 * `speakerHz` (the learner's usual pitch) lets it tell a high level tone from a low one.
 */
export function analyzeTone(samples: Float32Array, rate: number, speakerHz?: number): ToneResult {
  const { hz, peak } = voicedStretch(samples, rate);
  if (peak < 0.004) return { status: 'too-quiet' };
  if (hz.length < MIN_VOICED_FRAMES) return { status: 'too-short' };
  // The first and last frames carry consonant and creak noise, not tone.
  const trimmed = hz.slice(1, -1);
  const medianHz = median(trimmed);
  const contour = resample(trimmed.map((value) => semitones(value, medianHz)), CONTOUR_POINTS);
  const centre = mean(contour);
  const shape = contour.map((value) => value - centre);
  const height = speakerHz ? semitones(medianHz, speakerHz) + centre : null;

  const distances = TEMPLATES.map(({ tone, levels }) => {
    const template = resample(levels, CONTOUR_POINTS).map((level) => (level - 3) * SEMITONES_PER_LEVEL);
    const templateCentre = mean(template);
    const shapeError = Math.sqrt(mean(shape.map((value, i) => (value - (template[i]! - templateCentre)) ** 2)));
    const levelError = height === null ? 0 : Math.abs(height - templateCentre) * LEVEL_WEIGHT;
    return { tone, distance: shapeError + levelError };
  });
  const weightOf = (tone: number) => Math.max(...distances
    .filter((item) => item.tone === tone)
    .map((item) => Math.exp(-((item.distance / SHAPE_TOLERANCE) ** 2))));
  const weights = ([1, 2, 3, 4] as const).map((tone) => ({ tone, weight: weightOf(tone) + 1e-6 }));
  const total = weights.reduce((sum, item) => sum + item.weight, 0);
  const best = weights.reduce((top, item) => (item.weight > top.weight ? item : top));
  return {
    status: 'ok',
    detected: best.tone,
    likelihood: Object.fromEntries(weights.map(({ tone, weight }) => [tone, weight / total])) as Record<1 | 2 | 3 | 4, number>,
    contour: shape,
    medianHz,
  };
}
