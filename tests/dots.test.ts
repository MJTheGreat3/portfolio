import { describe, expect, test } from 'vitest';
import { ambient, buildField, pointerPull, PUSH, REACH } from '@/lib/dots';

describe('dot field', () => {
  const f = buildField(1440, 900, 16);
  const near = (x: number, y: number) => {
    let best = 0;
    for (let i = 1; i < f.x.length; i++) if (Math.hypot(f.x[i] - x, f.y[i] - y) < Math.hypot(f.x[best] - x, f.y[best] - y)) best = i;
    return best;
  };

  test('covers the viewport on a 16 px grid', () => {
    expect(f.x[0]).toBe(8);
    expect(f.x[1] - f.x[0]).toBe(16);
    expect(Math.max(...f.x)).toBeGreaterThanOrEqual(1440);
    expect(Math.max(...f.y)).toBeGreaterThanOrEqual(900);
  });

  test('thins out in the middle of the screen so text stays calm', () => {
    expect(f.weight[near(720, 450)]).toBeCloseTo(0.12);
    expect(f.weight[near(30, 30)]).toBe(1);
  });

  test('about one dot in fifteen is an accent dot', () => {
    const share = f.accent.reduce((a, b) => a + b, 0) / f.accent.length;
    expect(share).toBeGreaterThan(0.04);
    expect(share).toBeLessThan(0.1);
  });

  test('ambient light stays in 0..1 and drifts over time', () => {
    for (let k = 0; k < 50; k++) {
      const a = ambient(k / 50, 1 - k / 50, k);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThanOrEqual(1);
    }
    expect(ambient(0.3, 0.3, 0)).not.toBeCloseTo(ambient(0.3, 0.3, 5));
  });

  test('the pointer brightens and pushes away nearby dots, and nothing past its reach', () => {
    const close = pointerPull(10, 0, 1);
    expect(close.lift).toBeGreaterThan(0.7);
    expect(close.nx).toBeGreaterThan(0); // pushed away from the pointer
    expect(close.nx).toBeLessThanOrEqual(PUSH);
    expect(pointerPull(REACH + 1, 0, 1).lift).toBe(0);
    expect(pointerPull(10, 0, 0).lift).toBe(0); // pointer gone
  });
});
