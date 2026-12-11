import { describe, expect, test } from 'vitest';
import { coverDistance, divePose, diveStage, FOV, screenDistance, wheelPixels } from '@/lib/dive';
import { PLANE, SCREEN, toWorld } from '@/lib/desk';

const tanHalf = Math.tan((FOV / 2) * (Math.PI / 180));

describe('CRT dive', () => {
  test.each([16 / 9, 16 / 10, 21 / 9, 4 / 3])('at aspect %f the photo covers the view at the start', (aspect) => {
    const { x, y, z } = divePose(0, aspect);
    expect([x, y]).toEqual([0, 0]);
    expect(2 * z * tanHalf).toBeLessThan(PLANE.h);
    expect(2 * z * tanHalf * aspect).toBeLessThan(PLANE.w);
  });

  test('ends centred on the CRT glass, close in', () => {
    const s = toWorld(SCREEN);
    const end = divePose(1, 16 / 9);
    expect(end.x).toBeCloseTo(s.x);
    expect(end.y).toBeCloseTo(s.y);
    expect(2 * end.z * tanHalf).toBeLessThan(s.h);
  });

  test('the camera only ever moves towards the glass', () => {
    let last = Infinity;
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const d = screenDistance(p, coverDistance(1.6), 2);
      expect(d).toBeLessThan(last);
      last = d;
    }
  });

  test('progress outside 0..1 is clamped', () => {
    expect(screenDistance(-1, 10, 2)).toBe(10);
    expect(screenDistance(2, 10, 2)).toBeCloseTo(0.4);
  });

  test('the streak field is off at the desk and fully on inside', () => {
    expect(diveStage(0)).toEqual({ warp: 0, inside: 0 });
    expect(diveStage(1)).toEqual({ warp: 1, inside: 1 });
  });

  test('line and page wheel deltas become pixels', () => {
    expect(wheelPixels(3, 1)).toBe(48);
    expect(wheelPixels(1, 2)).toBe(800);
    expect(wheelPixels(100, 0)).toBe(100);
  });
});
