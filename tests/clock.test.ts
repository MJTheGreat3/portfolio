import { describe, expect, test } from 'vitest';
import { clockDigits, SEGMENTS } from '@/lib/clock';

describe('alarm clock', () => {
  test('shows 12-hour time with no leading zero on the hour', () => {
    expect(clockDigits(new Date(2026, 0, 1, 0, 5))).toBe('1205');
    expect(clockDigits(new Date(2026, 0, 1, 9, 30))).toBe(' 930');
    expect(clockDigits(new Date(2026, 0, 1, 23, 59))).toBe('1159');
  });
  test('every character it can show has a segment pattern', () => {
    for (const c of ' 0123456789') expect(SEGMENTS[c]).toBeDefined();
    expect(SEGMENTS['8']).toHaveLength(7);
    expect(SEGMENTS['1']).toBe('bc');
  });
});
