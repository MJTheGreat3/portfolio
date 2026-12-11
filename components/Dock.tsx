'use client';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { sections, type SectionId } from '@/lib/sections';
import { dockSdf, lensMap, outline, type DockShape } from '@/lib/liquid';
import { Icon } from './Icon';
import styles from './Dock.module.css';

type Props = {
  active: SectionId;
  onSelect(id: SectionId): void;
  muted: boolean;
  onToggleMute(): void;
  onReplay(): void;
};

const ROOM = 220; // space left of the panel for the longest label bubble
const RADIUS = 24;
const RIM = 16; // refracting band inside the outline, px
const PAD_X = 14; // label padding inside the bubble
const K = 520; // spring stiffness; damping a little under critical so the glass settles with a soft wobble
const C = 2 * Math.sqrt(K) * 0.72;

// Only Chromium can run an SVG filter on the backdrop; Safari and Firefox keep the frosted glass.
function canRefract() {
  const nav = navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } };
  return !!nav.userAgentData?.brands.some((b) => b.brand === 'Chromium');
}

function Item({ label, icon, onClick, current, pressed, onOpen }: { label: string; icon: string; onClick(): void; current?: boolean; pressed?: boolean; onOpen(el: HTMLElement, label: string, keyboard?: boolean): void }) {
  return (
    <li className={styles.item} onPointerEnter={(e) => e.pointerType === 'mouse' && onOpen(e.currentTarget, label)}>
      <button
        type="button"
        className={styles.button}
        aria-label={label}
        aria-current={current ? 'true' : undefined}
        aria-pressed={pressed}
        onClick={onClick}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && onOpen(e.currentTarget.parentElement!, label, true)}
      >
        <Icon name={icon} />
      </button>
    </li>
  );
}

/**
 * The section dock as one body of liquid glass. Hovering an icon pulls a label bubble out of the panel's
 * edge: panel and bubble are a single smooth shape, so the bubble carries the same refraction, rim light and
 * shadow, and stretches out and pulls back in with a spring.
 */
export function Dock({ active, onSelect, muted, onToggleMute, onReplay }: Props) {
  const id = `liquid${useId().replace(/:/g, '')}`;
  const frame = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const ruler = useRef<HTMLSpanElement>(null);
  const paths = useRef<SVGPathElement[]>([]);
  const geo = useRef({ panelW: 0, panelH: 0, room: ROOM });
  const target = useRef({ y: 0, len: 0, full: 1 });
  const now = useRef({ y: 0, vy: 0, len: 0, vl: 0 });
  const raf = useRef(0);
  const [lens, setLens] = useState<{ href: string; w: number; h: number } | null>(null);
  const refract = useRef(false);

  const shape = useCallback((): DockShape => {
    const { panelW, panelH, room } = geo.current;
    return { w: panelW + room, h: panelH, panelW, radius: RADIUS, bubble: { y: now.current.y, len: now.current.len } };
  }, []);

  const draw = useCallback(() => {
    const s = shape();
    if (!s.panelW) return;
    const sdf = dockSdf(s);
    const oy = Math.min(Math.max(s.bubble.y || s.h / 2, RADIUS), s.h - RADIUS);
    const d = outline(sdf, s.w - s.panelW / 2, oy, s.w + s.h);
    if (layer.current) layer.current.style.clipPath = `path('${d}')`;
    for (const p of paths.current) p?.setAttribute('d', d);
    const el = label.current;
    if (el) {
      const t = Math.min(1, Math.max(0, (now.current.len / target.current.full - 0.55) / 0.45));
      el.style.opacity = String(t * t);
      el.style.visibility = now.current.len > 1 ? 'visible' : 'hidden';
      el.style.top = `${now.current.y}px`;
      el.style.right = `${s.panelW + PAD_X}px`;
    }
  }, [shape]);

  // Refraction is drawn for the resting shape: once on settle, so the spring itself stays cheap.
  const bake = useCallback(() => {
    if (!refract.current) return;
    const s = shape();
    if (!s.panelW) return;
    const canvas = document.createElement('canvas');
    canvas.width = s.w;
    canvas.height = s.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.putImageData(new ImageData(lensMap(s.w, s.h, dockSdf(s), RIM) as Uint8ClampedArray<ArrayBuffer>, s.w, s.h), 0, 0);
    setLens({ href: canvas.toDataURL(), w: s.w, h: s.h });
  }, [shape]);

  const run = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = performance.now();
    const step = (t: number) => {
      const n = now.current;
      const g = target.current;
      if (reduce) {
        Object.assign(n, { y: g.y, len: g.len, vy: 0, vl: 0 });
      } else {
        const dt = Math.min(0.032, (t - last) / 1000);
        last = t;
        n.vl += (K * (g.len - n.len) - C * n.vl) * dt;
        n.vy += (K * (g.y - n.y) - C * n.vy) * dt;
        n.len = Math.max(0, n.len + n.vl * dt);
        n.y += n.vy * dt;
      }
      draw();
      const settled = Math.abs(g.len - n.len) < 0.3 && Math.abs(n.vl) < 0.5 && Math.abs(g.y - n.y) < 0.3 && Math.abs(n.vy) < 0.5;
      if (settled) {
        Object.assign(n, { y: g.y, len: g.len, vy: 0, vl: 0 });
        draw();
        bake();
      } else raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [draw, bake]);

  const open = useCallback((el: HTMLElement, text: string) => {
    if (!geo.current.room || !ruler.current || !label.current) return;
    ruler.current.textContent = text;
    label.current.textContent = text;
    const len = Math.min(geo.current.room, ruler.current.offsetWidth + PAD_X * 2);
    ruler.current.textContent = ''; // measured; keep the text in one place only
    const y = el.offsetTop + el.offsetHeight / 2;
    if (now.current.len < 1) now.current.y = y; // a fresh bubble starts at the icon; an open one slides
    target.current = { y, len, full: len };
    run();
  }, [run]);

  const close = useCallback(() => {
    target.current = { ...target.current, len: 0 };
    run();
  }, [run]);

  useEffect(() => {
    refract.current = canRefract();
    const el = frame.current;
    if (!el) return;
    const narrow = matchMedia('(max-width: 600px)');
    const measure = () => {
      const room = narrow.matches ? 0 : ROOM; // phones: a bottom bar with no hover, so no bubble
      geo.current = { panelW: Math.round(el.offsetWidth), panelH: Math.round(el.offsetHeight), room };
      if (body.current) {
        body.current.style.width = `${geo.current.panelW + room}px`;
        body.current.style.height = `${geo.current.panelH}px`;
      }
      draw();
      bake();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    narrow.addEventListener('change', measure);
    return () => {
      ro.disconnect();
      narrow.removeEventListener('change', measure);
      cancelAnimationFrame(raf.current);
    };
  }, [draw, bake]);

  const s = lens ?? { w: 0, h: 0 };
  const glassStyle = lens ? { backdropFilter: `url(#${id}) blur(1.5px) saturate(170%) brightness(1.08)` } : undefined;
  const pathRef = (i: number) => (p: SVGPathElement | null) => { if (p) paths.current[i] = p; };
  const channel = (scale: number, row: string, name: string) => (
    <>
      <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" result={`${name}d`} />
      <feColorMatrix in={`${name}d`} type="matrix" values={`${row} 0 0 0 1 0`} result={name} />
    </>
  );

  return (
    <nav
      aria-label="Sections"
      className={styles.dock}
      onPointerLeave={(e) => e.pointerType === 'mouse' && close()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && close()}
    >
      <div ref={frame} className={styles.frame}>
        <div ref={body} className={styles.body} aria-hidden="true">
        {/* Shadow of the whole glass body, drawn only outside it so it never darkens the glass itself. */}
        <svg className={styles.shadow}>
          <defs>
            <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
            <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-400" y="-400" width="2000" height="2000">
              <rect x="-400" y="-400" width="2000" height="2000" fill="#fff" />
              <path ref={pathRef(0)} fill="#000" />
            </mask>
          </defs>
          <g mask={`url(#${id}m)`}>
            <path ref={pathRef(1)} className={styles.shadowFar} filter={`url(#${id}s)`} transform="translate(0 12)" />
            <path ref={pathRef(2)} className={styles.shadowNear} transform="translate(0 2)" />
          </g>
        </svg>

        <div ref={layer} className={styles.glass} data-refract={lens ? '' : undefined} style={glassStyle}>
          {lens && (
            <svg width="0" height="0" style={{ position: 'absolute' }}>
              <filter id={id} x="0" y="0" width={s.w} height={s.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                <feImage href={lens.href} x="0" y="0" width={s.w} height={s.h} preserveAspectRatio="none" result="map" />
                {/* Red bends most and blue least, so the rim shows a faint prism fringe. */}
                {channel(44, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0', 'r')}
                {channel(44 * 0.92, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0', 'g')}
                {channel(44 * 0.84, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0', 'b')}
                <feBlend in="r" in2="g" mode="screen" result="rg" />
                <feBlend in="rg" in2="b" mode="screen" />
              </filter>
            </svg>
          )}
          {/* Sheen and rim light follow the same outline; the layer's clip keeps only their inner half. */}
          <svg className={styles.light}>
            <defs>
              <radialGradient id={`${id}h`} cx="0.75" cy="0" r="0.9"><stop offset="0" className={styles.sheenStop} /><stop offset="1" stopOpacity="0" className={styles.sheenStop} /></radialGradient>
              <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" className={styles.rimBright} /><stop offset="1" className={styles.rimSoft} /></linearGradient>
            </defs>
            <path ref={pathRef(3)} fill={`url(#${id}h)`} />
            <path ref={pathRef(4)} className={styles.glow} />
            <path ref={pathRef(5)} fill="none" stroke={`url(#${id}r)`} strokeWidth="2" />
          </svg>
          <span ref={label} className={styles.label} />
        </div>
        </div>
        <span ref={ruler} className={`${styles.label} ${styles.ruler}`} aria-hidden="true" />

        <ul className={styles.list}>
          {sections.map((s) => (
            <Item key={s.id} label={s.label} icon={s.icon} current={s.id === active} onClick={() => onSelect(s.id)} onOpen={open} />
          ))}
          <li className={styles.rule} aria-hidden="true" />
          <Item label="Sound" icon={muted ? 'soundOff' : 'soundOn'} pressed={!muted} onClick={onToggleMute} onOpen={open} />
          <Item label="Replay intro" icon="replay" onClick={onReplay} onOpen={open} />
        </ul>
      </div>
    </nav>
  );
}
