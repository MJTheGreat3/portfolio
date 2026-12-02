import { describe, expect, test } from 'vitest';
import { detectTier, type TierInput } from '@/lib/device';

const desktop: TierInput = { width: 1440, reducedMotion: false, webgl: true, deviceMemory: 8, hardwareConcurrency: 8, fps: 60 };

describe('detectTier', () => {
  test('capable desktop is full', () => expect(detectTier(desktop)).toBe('full'));
  test('reduced motion forces still', () => expect(detectTier({ ...desktop, reducedMotion: true })).toBe('still'));
  test('no webgl forces still', () => expect(detectTier({ ...desktop, webgl: false })).toBe('still'));
  test('fps under 40 forces still', () => expect(detectTier({ ...desktop, fps: 30 })).toBe('still'));
  test('phone width forces still', () => expect(detectTier({ ...desktop, width: 390 })).toBe('still'));
  test('low memory forces still', () => expect(detectTier({ ...desktop, deviceMemory: 2 })).toBe('still'));
  test('few cores force still', () => expect(detectTier({ ...desktop, hardwareConcurrency: 2 })).toBe('still'));
  test('missing optional hints do not force still', () =>
    expect(detectTier({ width: 1280, reducedMotion: false, webgl: true })).toBe('full'));
});
