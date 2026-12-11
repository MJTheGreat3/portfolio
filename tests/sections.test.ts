import { describe, expect, test } from 'vitest';
import { sections, outfitFor } from '@/lib/sections';
import { anchorFor, anchorBox, type Anchor } from '@/lib/anchors';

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

