'use client';
import { useEffect, useRef, useState } from 'react';
import { drawClock } from '@/lib/clock';
import { CLOCK, CLOCK_CANVAS, LAMP, clockQuad, photoToScreen } from '@/lib/desk';
import styles from './intro.module.css';

const REVEAL_MS = 2200;
const POWER_CUT = new Date(2000, 0, 1, 12, 0, 0); // a clock that lost power reads 12:00

// Lamp switch-on loading screen: a dark room with a warming bulb and a clock blinking 12:00 until the scene is
// ready, then the lamp light spreads out and reveals the whole desk at once.
export function Loader({ ready, zoom, onGone }: { ready: boolean; zoom: number; onGone(): void }) {
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const size = () => setView({ w: innerWidth, h: innerHeight });
    size();
    addEventListener('resize', size);
    return () => removeEventListener('resize', size);
  }, []);

  useEffect(() => {
    const ctx = clock.current?.getContext('2d');
    if (ctx) drawClock(ctx, CLOCK_CANVAS.w, CLOCK_CANVAS.h, POWER_CUT, clockQuad());
  }, [view]);

  const [lx, ly] = photoToScreen(LAMP[0], LAMP[1], view.w, view.h, zoom);
  const [cx, cy] = photoToScreen(CLOCK.x, CLOCK.y, view.w, view.h, zoom);
  const [cx2, cy2] = photoToScreen(CLOCK.x + CLOCK.w, CLOCK.y + CLOCK.h, view.w, view.h, zoom);

  // Once ready, grow the light pool from the bulb until it covers the farthest corner.
  useEffect(() => {
    const el = root.current;
    if (!ready || !el || !view.w) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const far = Math.max(Math.hypot(lx, ly), Math.hypot(view.w - lx, ly), Math.hypot(lx, view.h - ly), Math.hypot(view.w - lx, view.h - ly));
    const clockAt = Math.hypot((cx + cx2) / 2 - lx, (cy + cy2) / 2 - ly);
    el.dataset.state = 'reveal';
    if (reduce) {
      el.style.setProperty('--r', `${far * 1.8}px`);
      const id = window.setTimeout(onGone, 250);
      return () => window.clearTimeout(id);
    }
    let elapsed = 0;
    let last = performance.now();
    let raf = 0;
    const frame = () => {
      // advance by at most 50 ms a frame, so a stalled main thread pauses the reveal instead of skipping it
      const now = performance.now();
      elapsed += Math.min(50, now - last);
      last = now;
      const t = Math.min(1, elapsed / REVEAL_MS);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease in-out: the bulb catches, the light spreads, then settles
      const r = e * far * 1.8;
      el.style.setProperty('--r', `${r}px`);
      // the 12:00 goes as the first light touches the clock, before the real time underneath shows through
      if (clock.current) clock.current.style.opacity = r > clockAt ? '0' : '1';
      if (t < 1) raf = requestAnimationFrame(frame);
      else onGone();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [ready, view, lx, ly, cx, cy, cx2, cy2, onGone]);

  return (
    <div
      ref={root}
      className={styles.loader}
      data-intro
      data-loader
      data-state="dark"
      role="status"
      aria-label={ready ? 'Loaded' : 'Loading the desk'}
      style={{ '--lx': `${lx}px`, '--ly': `${ly}px` } as React.CSSProperties}
    >
      <div className={styles.bulb} aria-hidden="true" />
      <canvas
        ref={clock}
        className={styles.loaderClock}
        width={CLOCK_CANVAS.w}
        height={CLOCK_CANVAS.h}
        style={{ left: cx, top: cy, width: cx2 - cx, height: cy2 - cy }}
        aria-hidden="true"
      />
    </div>
  );
}
