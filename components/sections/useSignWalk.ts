'use client';
import { useEffect, useRef, type RefObject } from 'react';
import type { MascotState } from '@/lib/mascot/machine';
import { groundAt, skyline } from '@/lib/skyline';

const FEET_Y = 46 / 52; // where the soles sit in the sprite canvas
const SPEED = 80; // walking pace, px/s
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const gone = new Error('mascot gone');

/**
 * Now and then the home mascot hops up onto the neon sign, walks along the tops of the letters to the first one,
 * strolls back and hops down. Each letter stutters as he steps onto it. Desktop only; never under reduced motion.
 */
export function useSignWalk(
  on: boolean,
  sign: RefObject<HTMLElement | null>,
  mascot: RefObject<HTMLElement | null>,
  text: string,
  size: number,
  onPose: (s: MascotState) => void,
  onStep: (i: number) => void,
) {
  const cb = useRef({ onPose, onStep });
  cb.current = { onPose, onStep };

  useEffect(() => {
    const box = sign.current;
    const wrap = mascot.current;
    const svg = box?.querySelector('svg');
    if (!on || !svg || !wrap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let dead = false;
    let raf = 0;
    let timer = 0;
    const pos = { dx: 0, dy: 0, dir: 1 };
    const apply = () => { wrap.style.transform = pos.dx || pos.dy ? `translate(${pos.dx}px, ${pos.dy}px) scaleX(${pos.dir})` : ''; };
    const reset = () => { pos.dx = pos.dy = 0; pos.dir = 1; apply(); };
    const wait = (ms: number) => new Promise<void>((r) => { timer = window.setTimeout(r, ms); });
    const tween = (ms: number, canvas: Element, f: (k: number) => void) =>
      new Promise<void>((res, rej) => {
        const t0 = performance.now();
        const step = (now: number) => {
          if (dead) return;
          if (!canvas.isConnected) return rej(gone); // scrolled away: the mascot left for another section
          const k = Math.min(1, (now - t0) / ms);
          f(k);
          if (k < 1) raf = requestAnimationFrame(step);
          else res();
        };
        raf = requestAnimationFrame(step);
      });

    const run = async () => {
      await document.fonts.ready;
      // Trace the sign's top edge once, in viewBox units, from the same font the SVG draws with.
      const vb = svg.viewBox.baseVal;
      const c = document.createElement('canvas');
      c.width = Math.ceil(vb.width);
      c.height = Math.ceil(vb.height);
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.font = `700 ${size}px ${getComputedStyle(svg.querySelector('text')!).fontFamily}`;
      const total = ctx.measureText(text).width;
      const left = vb.width / 2 - total / 2;
      ctx.lineWidth = size / 9; // the lit tube: the casing beyond it is near black, so standing on it looks like floating
      ctx.lineJoin = 'round';
      ctx.fillText(text, left, size);
      ctx.strokeText(text, left, size);
      const top = skyline(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
      const edges = [...text].map((_, i) => left + ctx.measureText(text.slice(0, i)).width).concat(left + total);
      const mid = (i: number) => (edges[i] + edges[i + 1]) / 2;
      const letterAt = (vx: number) => Math.max(0, edges.findLastIndex((e) => e <= vx));
      const last = text.length - 1;
      const peak = Math.min(...top); // the tallest letter's top

      await wait(4000);
      while (!dead) {
        const canvas = wrap.querySelector('canvas');
        if (!canvas || document.hidden || matchMedia('(max-width: 900px)').matches) { await wait(3000); continue; }
        const geo = () => {
          const r = svg.getBoundingClientRect();
          const m = canvas.getBoundingClientRect();
          const s = r.width / vb.width;
          return { r, s, x: m.left - pos.dx + m.width / 2, y: m.top - pos.dy + m.height * FEET_Y, half: (m.width * 0.22) / s, h: m.height };
        };
        // where (dx, dy) puts his feet on the sign at viewBox x
        const onSign = (vx: number, g: ReturnType<typeof geo>) => ({
          dx: g.r.left + vx * g.s - g.x,
          dy: g.r.top + groundAt(top, vx - g.half, vx + g.half) * g.s - g.y,
        });
        let g = geo();
        if (g.r.top + peak * g.s < g.h * FEET_Y + 8) { await wait(3000); continue; } // no headroom above the sign to stand up in
        try {
          const to = onSign(mid(last), g);
          pos.dir = -1;
          cb.current.onPose('hop');
          await tween(520, canvas, (k) => { pos.dx = lerp(0, to.dx, k); pos.dy = lerp(0, to.dy, k) - Math.sin(Math.PI * k) * 60; apply(); });
          cb.current.onStep(last);
          cb.current.onPose('walk');
          for (const [a, b] of [[mid(last), mid(0)], [mid(0), mid(last)]]) {
            pos.dir = Math.sign(b - a);
            let cur = letterAt(a);
            await tween((Math.abs(b - a) * g.s * 1000) / SPEED, canvas, (k) => {
              g = geo();
              const vx = lerp(a, b, k);
              const t = onSign(vx, g);
              pos.dx = t.dx;
              pos.dy += (t.dy - pos.dy) * 0.2; // steps up and down between letters instead of teleporting
              apply();
              const i = letterAt(vx);
              if (i !== cur) cb.current.onStep((cur = i));
            });
            if (b < a) { cb.current.onPose('idle'); await wait(900); cb.current.onPose('walk'); } // a look out from the far end
          }
          pos.dir = 1;
          cb.current.onPose('hop');
          const up = { ...pos };
          await tween(520, canvas, (k) => { pos.dx = up.dx * (1 - k); pos.dy = up.dy * (1 - k) - Math.sin(Math.PI * k) * 40; apply(); });
          reset();
          cb.current.onPose('idle');
          await wait(9000);
        } catch {
          reset();
          await wait(3000);
        }
      }
    };
    void run();
    return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(timer); reset(); };
  }, [on, sign, mascot, text, size]);
}
