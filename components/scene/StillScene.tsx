'use client';
import { useEffect, useRef } from 'react';
import type { IntroPhase } from '@/lib/intro';
import { drawCrtScreen } from '@/lib/crtScreen';
import { drawClock } from '@/lib/clock';
import { CLOCK, CLOCK_CANVAS, CLOCK_SHADE, PHOTO, SCREEN, clockQuad, pct } from '@/lib/desk';
import styles from './scene.module.css';

type Props = { phase?: IntroPhase; onCrtClick(): void; onReady?(): void };

// The desk photo with the live CRT screen and clock drawn over it.
export function StillScene({ phase = 'idle', onCrtClick, onReady }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef<HTMLCanvasElement>(null);

  // Ready once the photo and the clock's shading are decoded (a failed image still lets the page go on).
  useEffect(() => {
    let alive = true;
    const decode = (src: string) => Object.assign(new Image(), { src }).decode();
    void Promise.allSettled([decode(PHOTO.src), decode(CLOCK_SHADE)]).then(() => alive && onReady?.());
    return () => { alive = false; };
  }, [onReady]);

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
      </div>
      <div className={styles.vignette} aria-hidden="true" />
    </div>
  );
}
