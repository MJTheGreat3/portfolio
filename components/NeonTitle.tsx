import { useId } from 'react';

// Glass-tube neon (spec section 4): dark casing, glow, a tube tracing the letter outline, bright core, broken into segments.
// Tube runs Tiger Orange to red; the core is ash grey lifted towards white.
export function NeonTitle({ text, size = 96 }: { text: string; size?: number }) {
  const id = useId().replace(/:/g, '');
  const width = Math.ceil(text.length * size * 0.66 + size * 0.4);
  const height = Math.ceil(size * 1.25);
  const t = `t${id}`;
  const g = `g${id}`;
  const b = `b${id}`;
  // Real sign tubing is bent from separate lengths, so the light breaks at short dark gaps along each letter.
  const dash = `${(size * 0.34).toFixed(1)} ${(size * 0.1).toFixed(1)}`;
  return (
    <svg role="img" aria-label={text} viewBox={`0 0 ${width} ${height}`} width="100%" style={{ maxWidth: width, overflow: 'visible' }}>
      <defs>
        <linearGradient id={g} x1="0" x2="1">
          <stop offset="0" stopColor="var(--orange)" />
          <stop offset="1" stopColor="var(--red)" />
        </linearGradient>
        <filter id={b} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={size / 14} />
        </filter>
        <text
          id={t}
          x={width / 2}
          y={size}
          textAnchor="middle"
          fontSize={size}
          fontWeight={700}
          strokeLinejoin="round"
          style={{ fontFamily: 'var(--font-neon)' }}
        >
          {text}
        </text>
      </defs>
      <use href={`#${t}`} fill="var(--black)" stroke="color-mix(in srgb, var(--wood) 70%, var(--black))" strokeWidth={size / 5.5} />
      <use href={`#${t}`} fill="none" stroke="var(--black)" strokeWidth={size / 7} />
      <use href={`#${t}`} fill="none" stroke={`url(#${g})`} strokeWidth={size / 9} strokeDasharray={dash} strokeLinecap="round" filter={`url(#${b})`} opacity={0.75} />
      <use href={`#${t}`} fill="none" stroke={`url(#${g})`} strokeWidth={size / 18} strokeDasharray={dash} strokeLinecap="round" />
      <use href={`#${t}`} fill="none" stroke="color-mix(in srgb, var(--ash) 40%, white)" strokeWidth={size / 55} strokeDasharray={dash} strokeLinecap="round" />
    </svg>
  );
}
