export type IntroPhase = 'idle' | 'booting' | 'face' | 'expanding' | 'building' | 'done';
export type IntroEvent = 'click' | 'tick' | 'skip' | 'replay' | 'dive';

// 'face' has no timed next step: the CRT dive (scrolled, or played after a click) ends it.
const next: Partial<Record<IntroPhase, IntroPhase>> = {
  booting: 'face',
  expanding: 'building',
  building: 'done',
};

export function reduce(p: IntroPhase, e: IntroEvent): IntroPhase {
  switch (e) {
    case 'skip': return 'done';
    case 'replay': return p === 'done' ? 'booting' : p;
    case 'click': return p === 'idle' ? 'booting' : p;
    case 'tick': return next[p] ?? p;
    case 'dive': return p === 'idle' || p === 'booting' || p === 'face' ? 'expanding' : p;
  }
}
