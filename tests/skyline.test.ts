import { expect, test } from 'vitest';
import { groundAt, skyline } from '@/lib/skyline';

// 4 x 4 image: column 0 inked from row 1, column 1 empty, column 2 from row 3, column 3 from row 0
const img = new Uint8ClampedArray(4 * 4 * 4);
const ink = (x: number, y: number) => { img[(y * 4 + x) * 4 + 3] = 255; };
[[0, 1], [0, 2], [2, 3], [3, 0], [3, 2]].forEach(([x, y]) => ink(x, y));

test('finds the first inked row in each column', () => {
  expect([...skyline(img, 4, 4)]).toEqual([1, 4, 3, 0]);
});

test('feet over a gap stand on the higher neighbour, not in the gap', () => {
  const top = skyline(img, 4, 4);
  expect(groundAt(top, 1, 1)).toBe(4); // a point over the gap falls through
  expect(groundAt(top, 0, 2)).toBe(1); // a span across it does not
  expect(groundAt(top, -5, 99)).toBe(0); // clamps to the image
});
