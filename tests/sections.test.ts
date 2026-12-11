import { describe, expect, test } from 'vitest';
import { sections, outfitFor } from '@/lib/sections';
import { anchorFor, anchorBox, type Anchor } from '@/lib/anchors';
import { hotspots } from '@/lib/hotspots';
import { PHOTO, SCREEN, type Rect } from '@/lib/desk';

describe('sections', () => {
  test('are in spec order', () => {
    expect(sections.map((s) => s.id)).toEqual(['home', 'projects', 'experience', 'skills', 'beyond', 'contact']);
  });

  test('each has a unique dock icon', () => {
    expect(new Set(sections.map((s) => s.icon)).size).toBe(sections.length);
  });
});

describe('outfitFor', () => {
  test('home maps to casual', () => expect(outfitFor('home')).toBe('casual'));
  test('experience and contact map to professional', () => {
    expect(outfitFor('experience')).toBe('professional');
    expect(outfitFor('contact')).toBe('professional');
  });
  test('beyond sub-sections pick their outfit', () => {
    expect(outfitFor('beyond', 'dance')).toBe('hoodie');
    expect(outfitFor('beyond', 'sports')).toBe('basketball');
    expect(outfitFor('beyond', 'gym')).toBe('basketball');
    expect(outfitFor('beyond', 'travel')).toBe('holiday');
  });
  test('hoodie appears only for dance', () => {
    for (const s of sections) expect(outfitFor(s.id)).not.toBe('hoodie');
  });
});

describe('anchors', () => {
  test('home anchor is centre', () => expect(anchorFor('home')).toBe('centre'));

  const anchors: Anchor[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'centre'];
  test.each([
    [390, 844],
    [1440, 900],
  ])('anchorBox stays inside a %ix%i viewport for every anchor', (vw, vh) => {
    for (const a of anchors) {
      const b = anchorBox(a, vw, vh, 96);
      expect(b.x, a).toBeGreaterThanOrEqual(0);
      expect(b.y, a).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w, a).toBeLessThanOrEqual(vw);
      expect(b.y + b.h, a).toBeLessThanOrEqual(vh);
    }
  });
});

describe('hotspots', () => {
  test('there are five with unique ids and valid sections', () => {
    expect(hotspots).toHaveLength(5);
    expect(new Set(hotspots.map((h) => h.id)).size).toBe(5);
    const ids = sections.map((s) => s.id);
    for (const h of hotspots) expect(ids).toContain(h.section);
  });

  test('cover sports, music, dance, travel and books', () => {
    expect(hotspots.map((h) => h.id).sort()).toEqual(['books', 'dance', 'music', 'sports', 'travel']);
  });

  test('every target sits inside the photo and clear of the CRT glass', () => {
    const inside = (r: Rect, o: Rect) => r.x >= o.x && r.y >= o.y && r.x + r.w <= o.x + o.w && r.y + r.h <= o.y + o.h;
    const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    for (const h of hotspots) for (const r of h.rects) {
      expect(inside(r, { x: 0, y: 0, w: PHOTO.w, h: PHOTO.h }), h.id).toBe(true);
      expect(overlaps(r, SCREEN), h.id).toBe(false);
    }
  });
});
