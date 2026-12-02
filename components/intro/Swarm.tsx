'use client';
import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import type { CursorPath } from '@/lib/swarm';
import styles from './intro.module.css';

type Props = { paths: CursorPath[]; onSlot(id: string): void; onDone(): void; onTick?(): void };

const FLIGHT = 900;

// Cursors fly in from the edges and "build" each slot as they land (spec 3.2).
export function Swarm({ paths, onSlot, onDone, onTick }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const cb = useRef({ onSlot, onDone, onTick });
  cb.current = { onSlot, onDone, onTick };

  useEffect(() => {
    const els = [...(box.current?.children ?? [])] as HTMLElement[];
    const built = new Set<string>();
    const anims = paths.map((p, i) =>
      animate(els[i], {
        x: [{ from: p.from[0], to: p.via[0] }, { to: p.to[0] }],
        y: [{ from: p.from[1], to: p.via[1] }, { to: p.to[1] }],
        opacity: [{ from: 0, to: 1, duration: 150 }, { to: 1 }, { to: 0, duration: 250 }],
        duration: FLIGHT,
        delay: p.delayMs,
        ease: 'inOutQuad',
        onComplete: () => {
          cb.current.onTick?.();
          if (!built.has(p.slotId)) {
            built.add(p.slotId);
            cb.current.onSlot(p.slotId);
          }
        },
      }),
    );
    // Completion is timer-driven, so a hidden tab (paused frames) still finishes.
    const last = Math.max(0, ...paths.map((p) => p.delayMs)) + FLIGHT + 200;
    const done = window.setTimeout(() => cb.current.onDone(), last);
    return () => {
      window.clearTimeout(done);
      anims.forEach((a) => a.cancel());
    };
  }, [paths]);

  return (
    <div ref={box} className={styles.swarm} data-swarm aria-hidden="true">
      {paths.map((p, i) => (
        <svg key={i} className={styles.cursor} width="18" height="22" viewBox="0 0 18 22">
          <path d="M1 1v17l4.5-4.2 3 6.7 3-1.4-3-6.5H15z" fill={i % 3 === 0 ? 'var(--orange)' : 'var(--ash)'} stroke="var(--black)" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
}
