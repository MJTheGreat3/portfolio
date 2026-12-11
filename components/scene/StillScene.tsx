'use client';
import { useEffect, useRef } from 'react';
import type { IntroPhase } from '@/lib/intro';
import { hotspots } from '@/lib/hotspots';
import { drawCrtScreen } from '@/lib/crtScreen';
import { drawClock } from '@/lib/clock';
import { CLOCK, CLOCK_CANVAS, SCREEN, clockQuad, pct } from '@/lib/desk';
import styles from './scene.module.css';

type Props = { phase?: IntroPhase; onHotspot(id: string): void; onCrtClick(): void };

// The desk photo with the live CRT screen and clock drawn over it, and the same hotspots as real buttons.
export function StillScene({ phase = 'idle', onHotspot, onCrtClick }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = clock.current?.getContext('2d');
    if (!ctx) return;
    const tick = () => drawClock(ctx, CLOCK_CANVAS.w, CLOCK_CANVAS.h, new Date(), clockQuad());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      drawCrtScreen(ctx, 320, 240, phase, (now - start) / 1000);
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  return (
    <div className={styles.scene} data-scene="still">
      <div className={styles.stillStage}>
        <canvas ref={clock} className={styles.stillClock} style={pct(CLOCK)} width={CLOCK_CANVAS.w} height={CLOCK_CANVAS.h} aria-hidden="true" />
        <button type="button" className={styles.stillCrt} style={pct(SCREEN)} onClick={onCrtClick} aria-label="Start: turn on the computer">
          <canvas ref={ref} width={320} height={240} />
        </button>
        {hotspots.flatMap((h) =>
          h.rects.map((r, j) => (
            <button
              key={`${h.id}-${j}`}
              type="button"
              className={styles.stillHotspot}
              style={pct(r)}
              aria-label={h.label}
              // the second jersey or book pile is a mouse target only; assistive tech gets one button per object
              tabIndex={j === 0 ? 0 : -1}
              aria-hidden={j > 0 || undefined}
              onClick={() => onHotspot(h.id)}
            />
          )),
        )}
      </div>
      <div className={styles.vignette} aria-hidden="true" />
    </div>
  );
}
