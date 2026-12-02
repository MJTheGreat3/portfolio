import { safeGet, safeSet } from './storage';

export type IntroPhase = 'idle' | 'booting' | 'face' | 'expanding' | 'building' | 'done';
export type IntroEvent = 'click' | 'tick' | 'skip' | 'replay';

const next: Partial<Record<IntroPhase, IntroPhase>> = {
  booting: 'face',
  face: 'expanding',
  expanding: 'building',
  building: 'done',
};

export function reduce(p: IntroPhase, e: IntroEvent): IntroPhase {
  switch (e) {
    case 'skip': return 'done';
    case 'replay': return p === 'done' ? 'booting' : p;
    case 'click': return p === 'idle' ? 'booting' : p;
    case 'tick': return next[p] ?? p;
  }
}

export function initialPhase(visited: boolean): IntroPhase {
  return visited ? 'done' : 'idle';
}

const KEY = 'matt.visited';
export const hasVisited = () => safeGet(KEY) === '1';
export const markVisited = () => safeSet(KEY, '1');
