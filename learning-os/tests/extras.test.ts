import { describe, expect, test } from 'vitest';
import { studyCalendar } from '../src/core/calendar';
import { DISPLAY_MODES, visibleParts } from '../src/core/display';
import { DEFAULT_SETTINGS } from '../src/core/state';
import { evenPoints, matchStroke, toScreen, type Point } from '../src/core/strokes';
import { analyzeTone, contourLevels, toneTemplate } from '../src/core/tone';

describe('calendar file', () => {
  const file = studyCalendar({ ...DEFAULT_SETTINGS, dailyMinutes: 45, reminder: { enabled: true, hour: 6, minute: 5 } }, new Date(2026, 11, 28), 'Học Hoa, Anh');
  test('repeats daily at the chosen time for the chosen length', () => {
    expect(file).toContain('DTSTART:20261228T060500');
    expect(file).toContain('DURATION:PT45M');
    expect(file).toContain('RRULE:FREQ=DAILY');
  });
  test('escapes commas and ends every line with CRLF', () => {
    expect(file).toContain('SUMMARY:Học Hoa\\, Anh');
    expect(file.split('\r\n').at(-1)).toBe('');
    expect(file.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/);
  });
});

describe('display modes', () => {
  test('there are six', () => expect(new Set(DISPLAY_MODES.map(({ id }) => id)).size).toBe(6));
  test.each([['all', true, true], ['zh-vi', true, false], ['zh-en', false, true], ['zh', false, false], ['hidden', false, false]] as const)('%s shows Vietnamese %s and English %s', (mode, vi, en) => {
    expect(visibleParts(mode)).toMatchObject({ vi, en });
  });
  test('hidden translations appear after a tap', () => {
    expect(visibleParts('hidden').canReveal).toBe(true);
    expect(visibleParts('hidden', true)).toMatchObject({ vi: true, en: true, canReveal: false });
  });
});

describe('strokes', () => {
  const line: Point[] = [[200, 500], [800, 500]];
  test('accepts a slightly shaky stroke', () => expect(matchStroke([[230, 520], [500, 470], [780, 510]], line)).toBe('ok'));
  test('notices the wrong direction', () => expect(matchStroke([[800, 500], [200, 500]], line)).toBe('reversed'));
  test('rejects a stroke elsewhere, and a dot', () => {
    expect(matchStroke([[200, 950], [800, 950]], line)).toBe('wrong');
    expect(matchStroke([[200, 500]], line)).toBe('wrong');
  });
  test('spaces points evenly and survives a path without length', () => {
    expect(evenPoints([[0, 0], [10, 0]], 3)).toEqual([[0, 0], [5, 0], [10, 0]]);
    expect(evenPoints([[4, 4], [4, 4]], 2)).toEqual([[4, 4], [4, 4]]);
  });
  test('turns the y axis over', () => expect(toScreen([10, 900])).toEqual([10, 0]));
});

describe('tone drawing', () => {
  test('model tones stay on the five-level scale', () => {
    for (const tone of [1, 2, 3, 4] as const) for (const level of toneTemplate(tone)) { expect(level).toBeGreaterThanOrEqual(1); expect(level).toBeLessThanOrEqual(5); }
  });
  test('a measured falling voice is drawn over the falling model', () => {
    const rate = 16_000;
    let phase = 0;
    const samples = Float32Array.from({ length: rate * 0.5 }, (_, i) => { phase += (2 * Math.PI * (260 - (120 * i) / (rate * 0.5))) / rate; return 0.4 * Math.sin(phase); });
    const { contour } = analyzeTone(samples, rate);
    const drawn = contourLevels(contour!, 4);
    expect(drawn[0]).toBeGreaterThan(4);
    expect(drawn.at(-1)).toBeLessThan(2);
  });
});
