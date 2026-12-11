import { describe, expect, test } from 'vitest';
import { BUBBLE_H, dockSdf, lensMap, outline, roundBox, sectionProgress, smoothUnion } from '@/lib/liquid';

const shape = (len: number, y = 200) => ({ w: 300, h: 400, panelW: 60, radius: 24, bubble: { y, len } });

describe('liquid glass dock', () => {
  test('a rounded box is negative inside, zero on the edge, positive outside', () => {
    const box = roundBox(30, 200, 30, 200, 24);
    expect(box(30, 200)).toBeLessThan(0);
    expect(box(0, 200)).toBeCloseTo(0);
    expect(box(-5, 200)).toBeCloseTo(5);
  });

  test('a smooth union adds a fillet where two shapes meet', () => {
    const a = roundBox(0, 0, 10, 10, 0);
    const b = roundBox(25, 0, 10, 10, 0);
    expect(smoothUnion(a, b, 12)(12.5, 0)).toBeLessThan(Math.min(a(12.5, 0), b(12.5, 0)));
  });

  test('closed, the dock is just the panel', () => {
    const sdf = dockSdf(shape(0));
    expect(sdf(239, 200)).toBeGreaterThan(0); // just left of the panel
    expect(sdf(270, 200)).toBeLessThan(0);
  });

  test('open, the bubble reaches out at its own height and nowhere else', () => {
    const sdf = dockSdf(shape(120, 100));
    expect(sdf(140, 100)).toBeLessThan(0); // inside the bubble
    expect(sdf(140, 300)).toBeGreaterThan(0); // same distance out, other height
    expect(sdf(110, 100)).toBeGreaterThan(0); // past its tip
  });

  test('the bubble joins the panel with a fillet, not a sharp corner', () => {
    const sdf = dockSdf(shape(120, 200));
    // just outside the pill's top edge, right at the panel: filled in by the fillet
    expect(sdf(238, 200 - BUBBLE_H / 2 - 3)).toBeLessThan(0);
  });

  test('the outline is a closed path around the shape', () => {
    const d = outline(dockSdf(shape(120)), 270, 200, 400, 90);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d.match(/L/g)).toHaveLength(89);
  });

  test('the lens leaves the middle alone and bends only the rim', () => {
    const sdf = dockSdf(shape(0));
    const map = lensMap(300, 400, sdf, 16);
    const at = (x: number, y: number) => [map[(y * 300 + x) * 4], map[(y * 300 + x) * 4 + 1]];
    expect(at(270, 200)).toEqual([128, 128]);
    const [rx] = at(241, 200); // near the left edge, light is pulled from the right (inward)
    expect(rx).toBeGreaterThan(128);
    expect(at(100, 200)).toEqual([128, 128]); // outside the glass
  });
});

describe('selection bead follows the scroll', () => {
  const tops = [0, 1000, 2000, 3000];
  const at = (y: number) => sectionProgress(tops, y, 800, 2900);
  test('rests on a section while it fills the middle of the screen', () => {
    expect(at(0)).toBe(0);
    expect(at(1100)).toBe(1); // section 1 spans the middle
  });
  test('glides between sections as their boundary crosses the middle, never backwards', () => {
    let last = -1;
    for (let y = 0; y <= 2900; y += 10) {
      const f = at(y);
      expect(f).toBeGreaterThanOrEqual(last - 1e-9);
      last = f;
    }
    // the boundary at 1000 sits on the middle of the screen (600 + 400): halfway between the two icons
    expect(at(600)).toBeGreaterThan(0.4);
    expect(at(600)).toBeLessThan(0.6);
  });
  test('reaches the last section at the bottom even if it is too short to centre', () => {
    expect(at(2900)).toBe(3);
  });
});
