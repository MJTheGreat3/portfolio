// The page's dot field: a fine grid of dots with slow drifting patches of light, a clear zone in the middle of
// the screen so text stays calm, a few accent dots that glint red where the field is bright, and a soft pool
// around the pointer that brightens the dots and nudges them aside.

export type Field = {
  x: Float32Array;
  y: Float32Array;
  weight: Float32Array; // 0..1: how much of the field shows at this dot (low in the clear zone)
  accent: Uint8Array; // 1 for the few dots that turn red when bright
};

export const REACH = 160; // pointer radius, px
export const PUSH = 6; // how far the pointer nudges a dot, px

/** Lays the grid out for a w x h viewport: dots every `step` px, centred in their cells. */
export function buildField(w: number, h: number, step: number): Field {
  const cols = Math.ceil(w / step) + 1;
  const rows = Math.ceil(h / step) + 1;
  const n = cols * rows;
  const f: Field = { x: new Float32Array(n), y: new Float32Array(n), weight: new Float32Array(n), accent: new Uint8Array(n) };
  // clear zone: an ellipse around the middle of the screen where the field thins out
  const rx = Math.min(560, 0.4 * w);
  const ry = Math.min(320, 0.34 * h);
  let i = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++, i++) {
      const x = c * step + step / 2;
      const y = r * step + step / 2;
      const dx = (x - w / 2) / rx;
      const dy = (y - h / 2) / ry;
      f.x[i] = x;
      f.y[i] = y;
      f.weight[i] = Math.min(1, Math.max(0.12, Math.hypot(dx, dy) - 0.35));
      const hash = Math.sin(12.9898 * c + 78.233 * r) * 43758.5453; // stable per-cell noise
      f.accent[i] = hash - Math.floor(hash) > 0.93 ? 1 : 0;
    }
  }
  return f;
}

/** Ambient brightness 0..1 at normalised position (u, v) and time t (s): two slow waves crossing. */
export function ambient(u: number, v: number, t: number): number {
  const a = 0.5 * Math.sin(7.5 * u + 4.2 * v - 0.42 * t) + 0.5;
  const b = 0.5 * Math.sin(2.6 * u - 3.4 * v + 0.13 * t) + 0.5;
  return a * a * a * (0.35 + 0.65 * b);
}

/** The pointer's pull on a dot at distance (dx, dy) from it, scaled by how present the pointer is (0..1). */
export function pointerPull(dx: number, dy: number, presence: number): { lift: number; nx: number; ny: number } {
  const d = Math.hypot(dx, dy);
  if (presence < 0.01 || d >= REACH) return { lift: 0, nx: 0, ny: 0 };
  const k = (1 - d / REACH) ** 2 * presence;
  return { lift: 0.9 * k, nx: (dx / (d || 1)) * k * PUSH, ny: (dy / (d || 1)) * k * PUSH };
}
