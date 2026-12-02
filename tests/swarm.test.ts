import { describe, expect, test } from 'vitest';
import { planSwarm, type Slot } from '@/lib/swarm';

const slots: Slot[] = [
  { id: 'title', x: 100, y: 80, w: 400, h: 120 },
  { id: 'tagline', x: 100, y: 220, w: 300, h: 40 },
  { id: 'best', x: 100, y: 280, w: 360, h: 60 },
  { id: 'proof', x: 100, y: 360, w: 500, h: 90 },
  { id: 'cta', x: 100, y: 470, w: 260, h: 48 },
];
const viewport = { w: 1440, h: 900 };

describe('planSwarm', () => {
  test('targets every slot', () => {
    const paths = planSwarm(slots, 30, 7, viewport);
    expect(new Set(paths.map((p) => p.slotId))).toEqual(new Set(slots.map((s) => s.id)));
  });

  test('every cursor ends inside its slot', () => {
    for (const p of planSwarm(slots, 30, 7, viewport)) {
      const s = slots.find((x) => x.id === p.slotId)!;
      expect(p.to[0]).toBeGreaterThanOrEqual(s.x);
      expect(p.to[0]).toBeLessThanOrEqual(s.x + s.w);
      expect(p.to[1]).toBeGreaterThanOrEqual(s.y);
      expect(p.to[1]).toBeLessThanOrEqual(s.y + s.h);
    }
  });

  test('cursors start off the edges of the viewport', () => {
    for (const p of planSwarm(slots, 30, 7, viewport)) {
      const [x, y] = p.from;
      expect(x < 0 || y < 0 || x > viewport.w || y > viewport.h).toBe(true);
    }
  });

  test('count is capped at 40 on narrow viewports', () => {
    expect(planSwarm(slots, 200, 1, { w: 390, h: 844 })).toHaveLength(40);
  });

  test('count is capped at 120 on wide viewports', () => {
    expect(planSwarm(slots, 500, 1, viewport)).toHaveLength(120);
  });

  test('is deterministic for a seed', () => {
    expect(planSwarm(slots, 30, 42, viewport)).toEqual(planSwarm(slots, 30, 42, viewport));
    expect(planSwarm(slots, 30, 42, viewport)).not.toEqual(planSwarm(slots, 30, 43, viewport));
  });

  test('slots are built top to bottom: earlier slots get earlier delays', () => {
    const paths = planSwarm(slots, 30, 7, viewport);
    const first = (id: string) => Math.min(...paths.filter((p) => p.slotId === id).map((p) => p.delayMs));
    expect(first('title')).toBeLessThan(first('cta'));
  });

  test('no slots gives no cursors', () => expect(planSwarm([], 30, 1, viewport)).toEqual([]));
});
