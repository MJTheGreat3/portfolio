'use client';
import { useEffect, useRef } from 'react';
import type { Outfit } from '@/lib/sections';
import type { Face, MascotState } from '@/lib/mascot/machine';
import { framesFor, loadSheet, type SpriteSheet } from '@/lib/mascot/sprites';

type Props = { outfit: Outfit; state: MascotState; face: Face; size: number; lookAt?: { x: number; y: number } };

function draw(ctx: CanvasRenderingContext2D, sheet: SpriteSheet, frame: { name: string; rows: string[] }, face: string[], eyeDx: number) {
  ctx.clearRect(0, 0, sheet.w, sheet.h);
  const paint = (rows: string[], ox: number, oy: number) => {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        ctx.fillStyle = sheet.palette[ch];
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    });
  };
  const [fx, fy] = sheet.faceOffsets?.[frame.name] ?? [0, 0];
  paint(frame.rows, 0, 0);
  paint(face, sheet.faceAt[0] + fx + eyeDx, sheet.faceAt[1] + fy);
}

// Height drives the scale; the canvas stays at sprite resolution and CSS scales it with crisp pixels.
export function Mascot({ outfit, state, face, size, lookAt }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sheet = loadSheet(outfit);
  const look = useRef(lookAt);
  look.current = lookAt;

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const frames = framesFor(sheet, state);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let i = 0;
    const tick = () => {
      const el = ref.current;
      let eyeDx = 0;
      if (el && look.current && Number.isFinite(look.current.x)) {
        const r = el.getBoundingClientRect();
        eyeDx = Math.max(-1, Math.min(1, Math.round((look.current.x - (r.left + r.width / 2)) / 200)));
      }
      draw(ctx, sheet, frames[i % frames.length], sheet.faces[face], eyeDx);
      i++;
    };
    tick();
    if (reduce || frames.length < 2) return;
    const id = window.setInterval(tick, 1000 / (sheet.fps * (state === 'walk' ? 1.5 : 1))); // a walk needs a quicker step
    return () => window.clearInterval(id);
  }, [sheet, state, face]);

  return (
    <canvas
      ref={ref}
      data-mascot
      data-state={state}
      data-outfit={outfit}
      aria-hidden="true"
      width={sheet.w}
      height={sheet.h}
      style={{ height: size, width: (size * sheet.w) / sheet.h, imageRendering: 'pixelated', display: 'block' }}
    />
  );
}
