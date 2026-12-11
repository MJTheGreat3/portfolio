import { afterEach, describe, expect, test, vi } from 'vitest';
import { reduce, type IntroPhase } from '@/lib/intro';
import { safeGet, safeSet } from '@/lib/storage';

describe('reduce', () => {
  test('click from idle boots', () => expect(reduce('idle', 'click')).toBe('booting'));
  test('ticks walk the sequence to done, waiting on the dive at the face', () => {
    expect(reduce('booting', 'tick')).toBe('face');
    expect(reduce('face', 'tick')).toBe('face');
    expect(reduce('face', 'dive')).toBe('expanding');
    expect(reduce('expanding', 'tick')).toBe('building');
    expect(reduce('building', 'tick')).toBe('done');
  });
  test.each<IntroPhase>(['idle', 'booting'])('a dive finished during %s still lands on the page', (p) =>
    expect(reduce(p, 'dive')).toBe('expanding'));
  test('a late dive after the page is built is ignored', () => expect(reduce('done', 'dive')).toBe('done'));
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

describe('storage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  test('safeGet returns null and safeSet does not throw when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    expect(safeGet('x')).toBeNull();
    expect(() => safeSet('x', '1')).not.toThrow();
  });
});
