'use client';
import { useId, useRef, useState } from 'react';
import styles from './NeonTitle.module.css';

export type Buzz = { i: number; n: number }; // letter i buzzes; a new n restarts it

// Glass-tube neon (spec section 4): dark casing, glow, a tube tracing the letter outline, bright core, broken into segments.
// Tube runs Tiger Orange to red; the core is ash grey lifted towards white. Each letter is its own tube, so a hover
// (or the mascot tapping it) makes just that letter stutter like a loose electrode.
export function NeonTitle({ text, size = 96, buzz }: { text: string; size?: number; buzz?: Buzz | null }) {
  const id = useId().replace(/:/g, '');
  const width = Math.ceil(text.length * size * 0.66 + size * 0.4);
  const height = Math.ceil(size * 1.2); // down to the bottom of the casing, so whatever stands beside the sign shares its floor
  const g = `g${id}`;
  const b = `b${id}`;
  const [hover, setHover] = useState<Buzz | null>(null);
  const last = useRef(hover);
  last.current = hover;
  const on = [hover, buzz].filter((x): x is Buzz => !!x);

  // Real sign tubing is bent from separate lengths, so the light breaks at short dark gaps along each letter.
  const dash = `${(size * 0.34).toFixed(1)} ${(size * 0.1).toFixed(1)}`;
  const layer = (props: React.SVGProps<SVGTextElement>, lit: boolean) => (
    <text x={width / 2} y={size} textAnchor="middle" fontSize={size} fontWeight={700} strokeLinejoin="round" style={{ fontFamily: 'var(--font-neon)' }} {...props}>
      {[...text].map((ch, i) => {
        const z = lit ? on.find((x) => x.i === i) : undefined;
        return <tspan key={z ? `${i}-${z.n}` : i} data-i={i} className={z ? styles.buzz : undefined}>{ch}</tspan>;
      })}
    </text>
  );
  const over = (e: React.PointerEvent) => {
    const i = Number((e.target as Element).getAttribute('data-i') ?? NaN);
    const h = last.current;
    if (Number.isNaN(i) || (h && h.i === i && performance.now() - h.n < 900)) return; // one stutter per visit
    setHover({ i, n: performance.now() });
  };

  return (
    <svg role="img" aria-label={text} viewBox={`0 0 ${width} ${height}`} width="100%" style={{ maxWidth: width, overflow: 'visible' }} onPointerOver={over}>
      <defs>
        <linearGradient id={g} x1="0" x2="1">
          <stop offset="0" stopColor="var(--orange)" />
          <stop offset="1" stopColor="var(--red)" />
        </linearGradient>
        <filter id={b} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={size / 14} />
        </filter>
      </defs>
      {layer({ fill: 'var(--black)', stroke: 'color-mix(in srgb, var(--wood) 70%, var(--black))', strokeWidth: size / 5.5 }, false)}
      {layer({ fill: 'none', stroke: 'var(--black)', strokeWidth: size / 7 }, false)}
      {layer({ fill: 'none', stroke: `url(#${g})`, strokeWidth: size / 9, strokeDasharray: dash, strokeLinecap: 'round', filter: `url(#${b})`, opacity: 0.75 }, true)}
      {layer({ fill: 'none', stroke: `url(#${g})`, strokeWidth: size / 18, strokeDasharray: dash, strokeLinecap: 'round' }, true)}
      {layer({ fill: 'none', stroke: 'color-mix(in srgb, var(--ash) 40%, white)', strokeWidth: size / 55, strokeDasharray: dash, strokeLinecap: 'round' }, true)}
    </svg>
  );
}
