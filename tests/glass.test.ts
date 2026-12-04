import { describe, expect, test } from 'vitest';
import { lensOffset } from '@/lib/glass';

// A 60x400 dock with 24px corners and a 16px refracting rim.
const at = (x: number, y: number) => lensOffset(x, y, 60, 400, 24, 16);

describe('liquid glass lens map', () => {
  test('the flat middle does not bend light', () => {
    expect(at(30, 200)).toEqual([0, 0]);
  });

  test('the rim samples inward, so the backdrop bends toward the edge', () => {
    expect(at(1, 200)[0]).toBeGreaterThan(0.5);
    expect(at(59, 200)[0]).toBeLessThan(-0.5);
    expect(at(30, 1)[1]).toBeGreaterThan(0.5);
    expect(at(30, 399)[1]).toBeLessThan(-0.5);
  });

  test('bending grows toward the edge', () => {
    expect(at(2, 200)[0]).toBeGreaterThan(at(10, 200)[0]);
  });

  test('offsets stay within -1..1', () => {
    for (const [x, y] of [[0, 0], [3, 3], [59, 399], [0, 200]]) {
      for (const v of at(x, y)) expect(Math.abs(v)).toBeLessThanOrEqual(1);
    }
  });
});
