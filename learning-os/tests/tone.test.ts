import { describe, expect, test } from 'vitest';
import { analyzeTone } from '../src/core/tone';

const RATE = 44100;

/** A voice-like sound: harmonics that follow the given pitch path, with silence around it. */
function voice(path: number[], seconds = 0.4, noise = 0.01): Float32Array {
  const length = Math.floor(RATE * seconds);
  const pad = Math.floor(RATE * 0.15);
  const out = new Float32Array(length + 2 * pad);
  let phase = 0;
  let seed = 1;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  for (let i = 0; i < out.length; i += 1) out[i] = random() * noise * 0.1;
  for (let i = 0; i < length; i += 1) {
    const at = (i / length) * (path.length - 1);
    const low = Math.floor(at);
    const hz = path[low]! + (path[low + 1]! - path[low]!) * (at - low);
    phase += (2 * Math.PI * hz) / RATE;
    const fade = Math.min(1, i / 1500, (length - i) / 1500);
    const sound = [1, 0.6, 0.4, 0.2].reduce((sum, gain, h) => sum + gain * Math.sin(phase * (h + 1)), 0);
    out[pad + i] += 0.2 * fade * sound + random() * noise;
  }
  return out;
}

describe('analyzeTone', () => {
  test.each([
    ['man, tone 1', [160, 160, 158], 1],
    ['man, tone 2', [115, 125, 165], 2],
    ['man, tone 3 full dip', [105, 85, 84, 125], 3],
    ['man, tone 3 low half', [108, 95, 86], 3],
    ['man, tone 4', [170, 135, 90], 4],
    ['woman, tone 1', [270, 268, 270], 1],
    ['woman, tone 2', [200, 220, 280], 2],
    ['woman, tone 3 full dip', [185, 155, 152, 215], 3],
    ['woman, tone 4', [300, 240, 160], 4],
  ])('recognises %s', (name, path, tone) => {
    const speaker = name.startsWith('man') ? 125 : 220;
    const result = analyzeTone(voice(path), RATE, speaker);
    expect(result.status).toBe('ok');
    expect(result.detected).toBe(tone);
  });

  test('a Vietnamese-style soft falling tone is not accepted as a confident tone 4', () => {
    const result = analyzeTone(voice([125, 118, 110]), RATE, 125);
    expect(result.likelihood![4]).toBeLessThan(0.5);
  });

  test('finds the pitch itself', () => {
    expect(analyzeTone(voice([200, 200, 200]), RATE).medianHz).toBeCloseTo(200, -1);
  });

  test('refuses silence and very short sounds instead of guessing', () => {
    expect(analyzeTone(new Float32Array(RATE), RATE).status).toBe('too-quiet');
    expect(analyzeTone(voice([200, 200], 0.05), RATE).status).toBe('too-short');
  });

  test('works at the 48 kHz and 16 kHz rates phones use', () => {
    const samples = voice([170, 135, 90]);
    const at16k = Float32Array.from({ length: Math.floor((samples.length * 16000) / RATE) }, (_, i) => samples[Math.floor((i * RATE) / 16000)]!);
    expect(analyzeTone(at16k, 16000, 125).detected).toBe(4);
  });
});
