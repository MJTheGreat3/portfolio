import type { SectionId, Sub } from './sections';

export type Hotspot = {
  id: string;
  label: string;
  section: SectionId;
  sub?: Sub;
  pos3d: [number, number, number];
  stillPct: [number, number];
};

// Six desk objects (spec 3.5). pos3d is on the desk top (y = 0); stillPct is the same object on the still image.
export const hotspots: Hotspot[] = [
  { id: 'gym', label: 'Gym', section: 'beyond', sub: 'gym', pos3d: [-1.6, 0, 0.35], stillPct: [11, 71] },
  { id: 'sports', label: 'Basketball', section: 'beyond', sub: 'sports', pos3d: [-1.15, 0, -0.2], stillPct: [25, 64] },
  { id: 'music', label: 'Music', section: 'beyond', pos3d: [1.05, 0, 0.3], stillPct: [75.5, 72] },
  { id: 'dance', label: 'Dance', section: 'beyond', sub: 'dance', pos3d: [1.55, 0, -0.15], stillPct: [84, 67] },
  { id: 'travel', label: 'Travel', section: 'beyond', sub: 'travel', pos3d: [-0.75, 0, 0.45], stillPct: [31, 72] },
  { id: 'books', label: 'Books', section: 'beyond', pos3d: [1.25, 0, -0.55], stillPct: [75, 63] },
];
