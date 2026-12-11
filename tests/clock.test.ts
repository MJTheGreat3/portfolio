import { describe, expect, test } from 'vitest';
import { clockDigits, SEGMENTS, squareToQuad } from '@/lib/clock';
import { CLOCK_QUAD } from '@/lib/desk';

describe('alarm clock', () => {
  test('shows 12-hour time with no leading zero on the hour', () => {
    expect(clockDigits(new Date(2026, 0, 1, 0, 5))).toBe('1205');
    expect(clockDigits(new Date(2026, 0, 1, 9, 30))).toBe(' 930');
    expect(clockDigits(new Date(2026, 0, 1, 23, 59))).toBe('1159');
  });
  test('the perspective map lands the face corners on the display corners', () => {
    const map = squareToQuad(CLOCK_QUAD);
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([u, v], i) => {
      const [x, y] = map(u, v);
      expect(x).toBeCloseTo(CLOCK_QUAD[i][0]);
      expect(y).toBeCloseTo(CLOCK_QUAD[i][1]);
    });
  });
  test('every character it can show has a segment pattern', () => {
    for (const c of ' 0123456789') expect(SEGMENTS[c]).toBeDefined();
    expect(SEGMENTS['8']).toHaveLength(7);
    expect(SEGMENTS['1']).toBe('bc');
  });
});
