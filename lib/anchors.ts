import type { SectionId } from './sections';

export type Anchor = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'centre';
export type Box = { x: number; y: number; w: number; h: number };

// Predefined per-section anchors, not runtime collision detection (spec section 12).
const bySection: Record<SectionId, Anchor> = {
  home: 'centre',
  projects: 'bottom-left',
  experience: 'top-left',
  skills: 'bottom-left',
  beyond: 'bottom-left',
  contact: 'top-left',
};

export function anchorFor(id: SectionId): Anchor {
  return bySection[id];
}

const MARGIN = 16;
// Keeps clear of the right-edge dock.
const DOCK = 72;

export function anchorBox(a: Anchor, vw: number, vh: number, size: number): Box {
  const w = size;
  const h = size;
  const left = MARGIN;
  const right = Math.max(MARGIN, vw - DOCK - w);
  const top = MARGIN;
  const bottom = Math.max(MARGIN, vh - MARGIN - h);
  switch (a) {
    case 'top-left': return { x: left, y: top, w, h };
    case 'top-right': return { x: right, y: top, w, h };
    case 'bottom-left': return { x: left, y: bottom, w, h };
    case 'bottom-right': return { x: right, y: bottom, w, h };
    case 'centre': return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
  }
}
