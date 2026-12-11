import { describe, expect, test } from 'vitest';
import { divePose, diveStage, screenDistance, wheelPixels } from '@/lib/dive';
import { CAMERA, CRT_SCREEN } from '@/lib/scene';

describe('CRT dive', () => {
  test('starts at the desk camera and ends inside the glass', () => {
    expect(divePose(0).pos).toEqual(CAMERA.start.map((v, i) => (i === 0 ? CRT_SCREEN[0] : v)));
    const end = divePose(1).pos;
    expect(end[2] - CRT_SCREEN[2]).toBeCloseTo(0.16);
    expect(end[1]).toBeCloseTo(CRT_SCREEN[1]);
  });

  test('the camera only ever moves towards the glass', () => {
    let last = Infinity;
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const d = screenDistance(p);
      expect(d).toBeLessThan(last);
      last = d;
    }
  });

  test('progress outside 0..1 is clamped', () => {
    expect(screenDistance(-1)).toBe(screenDistance(0));
    expect(screenDistance(2)).toBe(screenDistance(1));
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
