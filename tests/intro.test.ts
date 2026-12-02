import { afterEach, describe, expect, test, vi } from 'vitest';
import { reduce, initialPhase, hasVisited, markVisited, type IntroPhase } from '@/lib/intro';
import { safeGet, safeSet } from '@/lib/storage';

describe('reduce', () => {
  test('click from idle boots', () => expect(reduce('idle', 'click')).toBe('booting'));
  test('ticks walk the sequence to done', () => {
    let p: IntroPhase = 'booting';
    const seen: IntroPhase[] = [];
    for (let i = 0; i < 4; i++) seen.push((p = reduce(p, 'tick')));
    expect(seen).toEqual(['face', 'expanding', 'building', 'done']);
  });
  test.each<IntroPhase>(['idle', 'booting', 'face', 'expanding', 'building'])('skip from %s gives done', (p) =>
    expect(reduce(p, 'skip')).toBe('done'));
  test('click while building is ignored', () => expect(reduce('building', 'click')).toBe('building'));
  test('tick while idle does nothing', () => expect(reduce('idle', 'tick')).toBe('idle'));
  test('replay from done gives booting', () => expect(reduce('done', 'replay')).toBe('booting'));
  test('done stays done on tick and click', () => {
    expect(reduce('done', 'tick')).toBe('done');
    expect(reduce('done', 'click')).toBe('done');
  });
});

describe('initialPhase', () => {
  test('first visit starts idle', () => expect(initialPhase(false)).toBe('idle'));
  test('repeat visit lands on done', () => expect(initialPhase(true)).toBe('done'));
});

describe('storage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  test('visit memory round-trips', () => {
    expect(hasVisited()).toBe(false);
    markVisited();
    expect(hasVisited()).toBe(true);
  });

  test('safeGet returns null and safeSet does not throw when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    expect(safeGet('x')).toBeNull();
    expect(() => safeSet('x', '1')).not.toThrow();
  });

  test('hasVisited is false when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    expect(hasVisited()).toBe(false);
  });
});
