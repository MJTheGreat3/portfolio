import type { Outfit } from '../../sections';
import { placeholderSheet } from './placeholder';
import { mattSheet } from './matt';
import type { SpriteSheet } from './types';

export type { SpriteSheet } from './types';
export { STATES, FACES } from './types';

// Real sheets win over the placeholder. To swap in Matt's own art for an outfit, put its SpriteSheet here.
const real: Partial<Record<Outfit, SpriteSheet>> = {
  casual: mattSheet('casual'),
  hoodie: mattSheet('hoodie'),
  basketball: mattSheet('basketball'),
  professional: mattSheet('professional'),
  holiday: mattSheet('holiday'),
};

export const hasRealSheet = (o: Outfit) => o in real;

export function loadSheet(o: Outfit): SpriteSheet {
  return real[o] ?? placeholderSheet(o);
}

export function framesFor(sheet: SpriteSheet, state: string): { name: string; rows: string[] }[] {
  const out: { name: string; rows: string[] }[] = [];
  for (let i = 0; sheet.frames[`${state}-${i}`]; i++) out.push({ name: `${state}-${i}`, rows: sheet.frames[`${state}-${i}`] });
  return out;
}
