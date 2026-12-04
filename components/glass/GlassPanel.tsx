'use client';
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { lensMap } from '@/lib/glass';
import styles from './glass.module.css';

const RIM = 16;
const SCALE = 44; // largest shift at the rim is half of this, in px

// Only Chromium can run an SVG filter on the backdrop; Safari and Firefox keep the frosted fallback in CSS.
function canRefract() {
  const nav = navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } };
  return !!nav.userAgentData?.brands.some((b) => b.brand === 'Chromium');
}

/** Apple-style liquid glass: the backdrop bends at the rim, with a slight colour split, plus a specular edge. */
export function GlassPanel({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = `lens${useId().replace(/:/g, '')}`;
  const [lens, setLens] = useState<{ w: number; h: number; href: string } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !canRefract()) return;
    let last = '';
    const draw = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      const key = `${w}x${h}x${r}`;
      if (!w || !h || key === last) return;
      last = key;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.putImageData(new ImageData(lensMap(w, h, r, RIM) as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0);
      setLens({ w, h, href: canvas.toDataURL() });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const style: CSSProperties | undefined = lens
    ? { backdropFilter: `url(#${id}) blur(1.5px) saturate(170%) brightness(1.08)` }
    : undefined;
  const channel = (scale: number, row: string, name: string) => (
    <>
      <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" result={`${name}d`} />
      <feColorMatrix in={`${name}d`} type="matrix" values={`${row} 0 0 0 1 0`} result={name} />
    </>
  );

  return (
    <div ref={ref} className={className ? `${styles.glass} ${className}` : styles.glass} data-refract={lens ? '' : undefined} style={style}>
      {lens && (
        <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
          <filter id={id} x="0" y="0" width={lens.w} height={lens.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={lens.href} x="0" y="0" width={lens.w} height={lens.h} preserveAspectRatio="none" result="map" />
            {/* Red bends most and blue least, so the rim shows a faint prism fringe. */}
            {channel(SCALE, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0', 'r')}
            {channel(SCALE * 0.92, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0', 'g')}
            {channel(SCALE * 0.84, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0', 'b')}
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
}
