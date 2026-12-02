'use client';
import { useEffect, useRef } from 'react';
import type { IntroPhase } from '@/lib/intro';
import { hotspots } from '@/lib/hotspots';
import { drawCrtScreen } from '@/lib/crtScreen';
import styles from './scene.module.css';

type Props = { phase?: IntroPhase; onHotspot(id: string): void; onCrtClick(): void };

// Pre-rendered still of the 3D desk (scripts/capture-still.ts) with the same hotspots as real buttons.
export function StillScene({ phase = 'idle', onHotspot, onCrtClick }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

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
        <button type="button" className={styles.stillCrt} onClick={onCrtClick} aria-label="Start: turn on the computer">
          <canvas ref={ref} width={320} height={240} />
        </button>
        {hotspots.map((h) => (
          <button
            key={h.id}
            type="button"
            className={styles.stillHotspot}
            style={{ left: `${h.stillPct[0]}%`, top: `${h.stillPct[1]}%` }}
            aria-label={h.label}
            onClick={() => onHotspot(h.id)}
          />
        ))}
      </div>
      <div className={styles.vignette} aria-hidden="true" />
    </div>
  );
}
