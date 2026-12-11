// The top edge of a word's ink, column by column: the ground the mascot walks on along the neon sign.

/** For each column of an RGBA image, the first row with solid ink (h where there is none). */
export function skyline(rgba: Uint8ClampedArray, w: number, h: number): Float32Array {
  const top = new Float32Array(w).fill(h);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      if (rgba[(y * w + x) * 4 + 3] > 96) { top[x] = y; break; }
    }
  }
  return top;
}

/** The highest ink under a span, so feet bridge the gaps between letters instead of dropping into them. */
export function groundAt(top: Float32Array, x0: number, x1: number): number {
  let g = Infinity;
  for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(top.length - 1, Math.ceil(x1)); x++) g = Math.min(g, top[x]);
  return g;
}
