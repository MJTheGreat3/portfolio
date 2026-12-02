import type { Outfit } from '../../sections';
import { placeholderSheet } from './placeholder';
import type { SpriteSheet } from './types';

export type { SpriteSheet } from './types';
export { STATES, FACES } from './types';

// Real sheets (Task 9) register here and win over the placeholder.
const real: Partial<Record<Outfit, SpriteSheet>> = {};

export function loadSheet(o: Outfit): SpriteSheet {
  return real[o] ?? placeholderSheet(o);
}

export function framesFor(sheet: SpriteSheet, state: string): string[][] {
  const out: string[][] = [];
  for (let i = 0; sheet.frames[`${state}-${i}`]; i++) out.push(sheet.frames[`${state}-${i}`]);
  return out;
}
