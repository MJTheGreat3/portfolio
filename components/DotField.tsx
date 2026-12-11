'use client';
import { useEffect, useRef } from 'react';
import { ambient, buildField, pointerPull, type Field } from '@/lib/dots';
import styles from './DotField.module.css';

const BUCKETS = 10; // dots are batched by brightness so each frame is ~20 fills, not thousands

/** The page background: a living dot field that brightens and parts around the pointer. */
export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue('--ash').trim() || '#ACBDBA';
    const accent = css.getPropertyValue('--red').trim() || '#F6384D';
    const fills = [...Array(BUCKETS * 2)].map((_, b) => {
      const level = ((b % BUCKETS) + 0.5) / BUCKETS;
      return b < BUCKETS
        ? `color-mix(in srgb, ${ink} ${Math.round(level * 38)}%, transparent)`
        : `color-mix(in srgb, ${accent} ${Math.round(Math.min(0.9, level * 0.9) * 100)}%, transparent)`;
    });
    const pointer = { x: -9999, y: -9999, presence: 0, target: 0 };
    let field: Field = buildField(1, 1, 16);
    let w = 0;
    let h = 0;
    let t = 0;
    let last = 0;
    let raf = 0;

    const size = () => {
      w = innerWidth;
      h = innerHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      field = buildField(w, h, w < 640 ? 18 : 16);
      draw();
    };

    const batches: number[][] = [...Array(BUCKETS * 2)].map(() => []);
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      pointer.presence += (pointer.target - pointer.presence) * 0.12; // the pool eases in and out
      for (const b of batches) b.length = 0;
      const { x, y, weight, accent: isAccent } = field;
      for (let i = 0; i < x.length; i++) {
        let light = ambient(x[i] / w, y[i] / h, t);
        const pull = pointerPull(x[i] - pointer.x, y[i] - pointer.y, pointer.presence);
        light = Math.min(1, light + pull.lift);
        const alpha = (0.06 + 0.32 * light) * weight[i];
        if (alpha < 0.012) continue;
        const red = isAccent[i] === 1 && light > 0.62;
        const s = 1.5 + 1.3 * light;
        const bucket = Math.min(BUCKETS - 1, Math.floor((alpha / 0.38) * BUCKETS)) + (red ? BUCKETS : 0);
        batches[bucket].push(x[i] + pull.nx - s / 2, y[i] + pull.ny - s / 2, s);
      }
      for (let b = 0; b < batches.length; b++) {
        const list = batches[b];
        if (!list.length) continue;
        ctx.fillStyle = fills[b];
        ctx.beginPath();
        for (let k = 0; k < list.length; k += 3) ctx.roundRect(list[k], list[k + 1], list[k + 2], list[k + 2], list[k + 2] / 2);
        ctx.fill();
      }
    };

    // 25 fps is plenty for a slow field and keeps it cheap; reduced motion gets one still frame.
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 40) return;
      t += Math.min(now - last, 100) / 1000;
      last = now;
      draw();
    };
    const start = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (document.visibilityState === 'visible' && !reduce.matches) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else draw();
    };

    const move = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.target = e.pointerType === 'touch' ? 0 : 1; // no hover on touch
    };
    const leave = (e: PointerEvent) => { if (!e.relatedTarget) pointer.target = 0; };

    size();
    start();
    addEventListener('resize', size);
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerout', leave);
    document.addEventListener('visibilitychange', start);
    reduce.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', size);
      removeEventListener('pointermove', move);
      document.removeEventListener('pointerout', leave);
      document.removeEventListener('visibilitychange', start);
      reduce.removeEventListener('change', start);
    };
  }, []);

  return <canvas ref={ref} className={styles.field} aria-hidden="true" />;
}
