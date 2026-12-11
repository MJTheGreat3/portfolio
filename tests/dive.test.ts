import { describe, expect, test } from 'vitest';
import { coverDistance, divePose, diveStage, FOV, screenDistance, wheelPixels } from '@/lib/dive';
import { PHOTO, PLANE, SCREEN, photoToScreen, toWorld } from '@/lib/desk';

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

describe('photo to screen', () => {
  test('the photo centre lands on the viewport centre', () => {
    expect(photoToScreen(PHOTO.w / 2, PHOTO.h / 2, 1280, 800)).toEqual([640, 400]);
  });
  test('the photo covers a wide viewport edge to edge', () => {
    const [x0] = photoToScreen(0, PHOTO.h / 2, 2560, 800);
    const [x1] = photoToScreen(PHOTO.w, PHOTO.h / 2, 2560, 800);
    expect([x0, x1]).toEqual([0, 2560]);
  });
  test('zoom scales around the centre', () => {
    const [x] = photoToScreen(0, PHOTO.h / 2, 1600, 900, 2);
    expect(x).toBe(800 - 1600);
  });
});
