import type { Rect } from './desk';
import type { SectionId, Sub } from './sections';

export type Hotspot = {
  id: string;
  label: string;
  section: SectionId;
  sub?: Sub;
  rects: Rect[]; // photo pixels; the first is the main target, a second covers a twin (other jersey, open book)
};

// The interest objects in the desk photo (spec 3.5). Later entries sit on top where rects overlap.
export const hotspots: Hotspot[] = [
  { id: 'books', label: 'Books', section: 'beyond', rects: [{ x: 1957, y: 916, w: 328, h: 126 }, { x: 344, y: 1025, w: 639, h: 176 }] },
  { id: 'sports', label: 'Sports', section: 'beyond', sub: 'sports', rects: [{ x: 882, y: 76, w: 361, h: 344 }, { x: 1613, y: 76, w: 285, h: 344 }] },
  { id: 'music', label: 'Music', section: 'beyond', rects: [{ x: 1722, y: 1042, w: 479, h: 151 }] },
  { id: 'dance', label: 'Dance', section: 'beyond', sub: 'dance', rects: [{ x: 1949, y: 554, w: 361, h: 328 }] },
  { id: 'travel', label: 'Travel', section: 'beyond', sub: 'travel', rects: [{ x: 496, y: 1109, w: 294, h: 201 }] },
];
