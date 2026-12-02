export type Slot = { id: string; x: number; y: number; w: number; h: number };
export type CursorPath = { slotId: string; from: [number, number]; via: [number, number]; to: [number, number]; delayMs: number };

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Plans the cursor swarm: every slot gets cursors, slots higher on the page are built first.
export function planSwarm(slots: Slot[], count: number, seed: number, viewport: { w: number; h: number }): CursorPath[] {
  if (!slots.length) return [];
  const n = Math.min(count, viewport.w < 600 ? 40 : 120);
  const r = rng(seed);
  const order = [...slots].sort((a, b) => a.y - b.y || a.x - b.x);
  const step = 2600 / order.length;
  return Array.from({ length: n }, (_, i) => {
    const rank = i % order.length;
    const s = order[rank];
    const edge = Math.floor(r() * 4);
    const along = r();
    const from: [number, number] =
      edge === 0 ? [along * viewport.w, -30] : edge === 1 ? [viewport.w + 30, along * viewport.h] : edge === 2 ? [along * viewport.w, viewport.h + 30] : [-30, along * viewport.h];
    const to: [number, number] = [s.x + r() * s.w, s.y + r() * s.h];
    const via: [number, number] = [(from[0] + to[0]) / 2 + (r() - 0.5) * 240, (from[1] + to[1]) / 2 + (r() - 0.5) * 240];
    return { slotId: s.id, from, via, to, delayMs: Math.round(rank * step + r() * step * 0.8) };
  });
}
