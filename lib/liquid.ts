// Liquid glass shapes as signed distance fields (negative inside). The dock is a rounded panel smoothly
// unioned with a label bubble, so the bubble grows out of the panel's edge like one drop of glass.

export type Sdf = (x: number, y: number) => number;

/** Rounded box centred at (cx, cy) with half size (hx, hy) and corner radius r. */
export function roundBox(cx: number, cy: number, hx: number, hy: number, r: number): Sdf {
  return (x, y) => {
    const qx = Math.abs(x - cx) - hx + r;
    const qy = Math.abs(y - cy) - hy + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };
}

/** Polynomial smooth minimum: k is the width of the fillet where the shapes meet (0 gives a hard union). */
export function smoothUnion(a: Sdf, b: Sdf, k: number): Sdf {
  if (k <= 0) return (x, y) => Math.min(a(x, y), b(x, y));
  return (x, y) => {
    const da = a(x, y);
    const db = b(x, y);
    const h = Math.max(k - Math.abs(da - db), 0) / k;
    return Math.min(da, db) - (h * h * k) / 4;
  };
}

export type DockShape = {
  w: number; // layer width: the panel plus room on its left for the bubble
  h: number; // layer height (the panel's height)
  panelW: number;
  radius: number;
  bubble: { y: number; len: number; squash?: number }; // centre line, reach out of the panel, and 0..1 thinning while it stretches fast
};

export const BUBBLE_H = 36;
const FILLET = 24; // a wide, soft neck so the bubble reads as a drop pulled out of the panel

/** The dock outline: panel on the right of the layer, bubble reaching left at height bubble.y. */
export function dockSdf({ w, h, panelW, radius, bubble }: DockShape): Sdf {
  const left = w - panelW;
  const panel = roundBox(left + panelW / 2, h / 2, panelW / 2, h / 2, radius);
  if (bubble.len < 0.5) return panel;
  const grow = Math.min(1, bubble.len / 32); // a small bump first, a full pill once it has room
  const bh = BUBBLE_H * (0.55 + 0.45 * grow) * (1 - 0.22 * (bubble.squash ?? 0));
  const x0 = left - bubble.len;
  const x1 = left + radius; // the pill starts inside the panel so the two are one body
  const pill = roundBox((x0 + x1) / 2, bubble.y, (x1 - x0) / 2, bh / 2, bh / 2);
  return smoothUnion(panel, pill, FILLET * grow);
}

/**
 * Outline of a shape that is star-shaped around (ox, oy), as an SVG path in layer pixels.
 * Each ray is bisected to the zero crossing, so the outline is exact to a tenth of a pixel.
 */
export function outline(sdf: Sdf, ox: number, oy: number, reach: number, rays = 540): string {
  let d = '';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    let lo = 0;
    let hi = reach;
    for (let k = 0; k < 18; k++) {
      const mid = (lo + hi) / 2;
      if (sdf(ox + dx * mid, oy + dy * mid) < 0) lo = mid;
      else hi = mid;
    }
    const x = (ox + dx * lo).toFixed(1);
    const y = (oy + dy * lo).toFixed(1);
    d += `${i ? 'L' : 'M'}${x} ${y}`;
  }
  return `${d}Z`;
}

/**
 * Refraction map for any shape: across a rim of `rim` px inside the outline, the backdrop is sampled from
 * further in, strongest at the edge, so it bends around the glass. Red carries x, green y, 128 means no shift.
 */
export function lensMap(w: number, h: number, sdf: Sdf, rim: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      out[i] = 128;
      out[i + 1] = 128;
      out[i + 2] = 128;
      out[i + 3] = 255;
      const px = x + 0.5;
      const py = y + 0.5;
      const d = sdf(px, py);
      if (d > 0 || -d >= rim) continue;
      const gx = sdf(px + 0.5, py) - sdf(px - 0.5, py);
      const gy = sdf(px, py + 0.5) - sdf(px, py - 0.5);
      const len = Math.hypot(gx, gy) || 1;
      const t = 1 - -d / rim;
      const mag = t * t; // convex profile: gentle inside, steep at the edge
      out[i] = 128 - (gx / len) * mag * 127;
      out[i + 1] = 128 - (gy / len) * mag * 127;
    }
  }
  return out;
}

const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Where the dock's selection bead sits, as a fractional section index, for a page scrolled to scrollY.
 * It rests on a section while that section fills the middle of the screen and glides to the next one as
 * their boundary crosses the middle, so it moves exactly as fast as the page does. tops are the sections'
 * page offsets; near the very bottom it settles on the last section even if that one is too short to centre.
 */
export function sectionProgress(tops: number[], scrollY: number, viewH: number, maxScroll: number): number {
  const mid = scrollY + viewH / 2;
  let f = 0;
  for (let i = 1; i < tops.length; i++) f += ease(tops[i] - viewH * 0.25, tops[i] + viewH * 0.25, mid);
  const tail = ease(maxScroll - viewH * 0.4, maxScroll, scrollY);
  return f + (tops.length - 1 - f) * tail;
}
