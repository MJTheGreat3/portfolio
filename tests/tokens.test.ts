import { describe, expect, test } from 'vitest';
import { palette } from '@/lib/tokens';
import { contrastRatio } from '@/lib/contrast';

describe('palette', () => {
  test('has exactly the five spec values', () => {
    expect(palette).toEqual({
      black: '#06070E',
      red: '#F6384D',
      ash: '#ACBDBA',
      wood: '#7A542E',
      orange: '#F58200',
    });
  });

  test('ash on black is readable body text', () => {
    expect(contrastRatio(palette.ash, palette.black)).toBeGreaterThanOrEqual(4.5);
  });

  test('red on black is readable', () => {
    expect(contrastRatio(palette.red, palette.black)).toBeGreaterThanOrEqual(4.5);
  });

  test('orange on black is readable', () => {
    expect(contrastRatio(palette.orange, palette.black)).toBeGreaterThanOrEqual(4.5);
  });

  test('wood on black is below text contrast, so wood is never text', () => {
    expect(contrastRatio(palette.wood, palette.black)).toBeLessThan(4.5);
  });
});

describe('contrastRatio', () => {
  test('black on white is 21', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });

  test('is symmetric', () => {
    expect(contrastRatio('#F6384D', '#06070E')).toBeCloseTo(contrastRatio('#06070E', '#F6384D'), 6);
  });
});
