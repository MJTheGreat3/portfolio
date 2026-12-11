'use client';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { sections, type SectionId } from '@/lib/sections';
import { dockSdf, lensMap, outline, sectionProgress, type DockShape } from '@/lib/liquid';
import { Icon } from './Icon';
import styles from './Dock.module.css';

type Props = {
  active: SectionId;
  onSelect(id: SectionId): void;
  muted: boolean;
  onToggleMute(): void;
};

const ROOM = 220; // space left of the panel for the longest label bubble
const RADIUS = 24;
const RIM = 16; // refracting band inside the outline, px
const PAD_X = 14; // label padding inside the bubble
const K = 520; // spring stiffness; damping a little under critical so the glass settles with a soft wobble
const C = 2 * Math.sqrt(K) * 0.72;

// Centre of an icon in the panel's own coordinates (the box the glass is drawn around).
function centre(el: Element, frame: Element): [number, number] {
  const r = el.getBoundingClientRect();
  const f = frame.getBoundingClientRect();
  return [r.left + r.width / 2 - f.left, r.top + r.height / 2 - f.top];
}

// Only Chromium can run an SVG filter on the backdrop; Safari and Firefox keep the frosted glass.
function canRefract() {
  const nav = navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } };
  return !!nav.userAgentData?.brands.some((b) => b.brand === 'Chromium');
}

function Item({ label, icon, onClick, href, current, pressed, onOpen, section }: { label: string; icon: string; onClick?(): void; href?: string; current?: boolean; pressed?: boolean; onOpen(el: HTMLElement, label: string, keyboard?: boolean): void; section?: string }) {
  const props = {
    className: styles.button,
    'aria-label': label,
    onFocus: (e: React.FocusEvent<HTMLElement>) => e.currentTarget.matches(':focus-visible') && onOpen(e.currentTarget.parentElement!, label, true),
  };
  return (
    <li className={styles.item} data-section={section} onPointerEnter={(e) => e.pointerType === 'mouse' && onOpen(e.currentTarget, label)}>
      {href ? (
        <a {...props} href={href} download><Icon name={icon} /></a>
      ) : (
        <button {...props} type="button" aria-current={current ? 'true' : undefined} aria-pressed={pressed} onClick={onClick}>
          <Icon name={icon} />
        </button>
      )}
    </li>
  );
}

/**
 * The section dock as one body of liquid glass. Hovering an icon pulls a label bubble out of the panel's
 * edge: panel and bubble are a single smooth shape, so the bubble carries the same refraction, rim light and
 * shadow, and stretches out and pulls back in with a spring.
 */
export function Dock({ active, onSelect, muted, onToggleMute }: Props) {
  const id = `liquid${useId().replace(/:/g, '')}`;
  const frame = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const ruler = useRef<HTMLSpanElement>(null);
  const paths = useRef<SVGPathElement[]>([]);
  // bead: radius of the glass bead that holds the active (and hovered) icon, just inside its button
  const geo = useRef({ panelW: 0, panelH: 0, room: ROOM, bead: 21 });
  const beadA = useRef<SVGEllipseElement>(null);
  const beadH = useRef<SVGCircleElement>(null);
  // y/len: the label bubble. a*: the bead on the active icon. h*: the bead under the pointer, which merges
  // with the active bead when they are close, like two drops of glass.
  const target = useRef({ y: 0, len: 0, full: 1, ax: 0, ay: 0, hx: 0, hy: 0, hr: 0 });
  const now = useRef({ y: 0, vy: 0, len: 0, vl: 0, ax: 0, ay: 0, vax: 0, vay: 0, hx: 0, hy: 0, vhx: 0, vhy: 0, hr: 0, vhr: 0 });
  const raf = useRef(0);
  const [lens, setLens] = useState<{ href: string; w: number; h: number } | null>(null);
  const refract = useRef(false);

  const shape = useCallback((): DockShape => {
    const { panelW, panelH, room } = geo.current;
    const n = now.current;
    return { w: panelW + room, h: panelH, panelW, radius: RADIUS, bubble: { y: n.y, len: n.len, squash: Math.min(1, Math.abs(n.vl) / 1200) } };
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
    // Beads: the active one stretches along its path while it slides, then settles round.
    const n = now.current;
    const room = geo.current.room;
    const a = beadA.current;
    if (a) {
      const stretch = Math.min(0.45, Math.hypot(n.vax, n.vay) / 1600);
      const vertical = Math.abs(n.vay) >= Math.abs(n.vax);
      a.setAttribute('cx', String(n.ax + room));
      a.setAttribute('cy', String(n.ay));
      const r = geo.current.bead;
      a.setAttribute('rx', String(r * (vertical ? 1 - stretch * 0.35 : 1 + stretch)));
      a.setAttribute('ry', String(r * (vertical ? 1 + stretch : 1 - stretch * 0.35)));
    }
    const h = beadH.current;
    if (h) {
      h.setAttribute('cx', String(n.hx + room));
      h.setAttribute('cy', String(n.hy));
      h.setAttribute('r', String(Math.max(0, n.hr)));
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
      const springs: [keyof typeof n, keyof typeof n, number][] = [
        ['len', 'vl', g.len], ['y', 'vy', g.y], ['ax', 'vax', g.ax], ['ay', 'vay', g.ay],
        ['hx', 'vhx', g.hx], ['hy', 'vhy', g.hy], ['hr', 'vhr', g.hr],
      ];
      const dt = Math.min(0.032, (t - last) / 1000);
      last = t;
      let settled = true;
      for (const [k, v, goal] of springs) {
        if (reduce) {
          n[k] = goal;
          n[v] = 0;
          continue;
        }
        n[v] += (K * (goal - n[k]) - C * n[v]) * dt;
        n[k] += n[v] * dt;
        if (Math.abs(goal - n[k]) > 0.3 || Math.abs(n[v]) > 0.5) settled = false;
      }
      n.len = Math.max(0, n.len);
      draw();
      if (settled) {
        for (const [k, v, goal] of springs) {
          n[k] = goal;
          n[v] = 0;
        }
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
    const [x, y] = centre(el, frame.current!);
    const n = now.current;
    if (n.len < 1) n.y = y; // a fresh bubble starts at the icon; an open one slides
    if (n.hr < 1) Object.assign(n, { hx: x, hy: y }); // a fresh hover bead swells up in place
    target.current = { ...target.current, y, len, full: len, hx: x, hy: y, hr: geo.current.bead };
    run();
  }, [run]);

  const close = useCallback(() => {
    target.current = { ...target.current, len: 0, hr: 0 };
    run();
  }, [run]);

  // The selection bead follows the page itself: it rests on a section's icon while that section is on screen
  // and glides to the next as the page scrolls past their boundary, so a dock click carries it icon by icon at
  // the pace of the scroll instead of racing ahead.
  const follow = useCallback((snap = false) => {
    const el = frame.current;
    if (!el) return;
    const items = sections.map((s) => el.querySelector(`[data-section="${s.id}"]`));
    const tops = sections.map((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? 0) + scrollY);
    if (items.some((i) => !i)) return;
    const f = sectionProgress(tops, scrollY, innerHeight, document.documentElement.scrollHeight - innerHeight);
    const i = Math.min(items.length - 2, Math.floor(f));
    const t = f - i;
    const [x0, y0] = centre(items[i]!, el);
    const [x1, y1] = centre(items[i + 1]!, el);
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    if (snap) Object.assign(now.current, { ax: x, ay: y, vax: 0, vay: 0 });
    target.current = { ...target.current, ax: x, ay: y };
    run();
  }, [run]);

  useEffect(() => {
    let queued = 0;
    const onScroll = () => {
      if (!queued) queued = requestAnimationFrame(() => { queued = 0; follow(); });
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(queued);
    };
  }, [follow]);

  useEffect(() => {
    refract.current = canRefract();
    const el = frame.current;
    if (!el) return;
    const narrow = matchMedia('(max-width: 600px)');
    const measure = () => {
      const room = narrow.matches ? 0 : ROOM; // phones: a bottom bar with no hover, so no bubble
      const btn = el.querySelector('button');
      const bead = btn ? Math.min(btn.offsetWidth, btn.offsetHeight) / 2 - 1 : 21;
      geo.current = { panelW: Math.round(el.offsetWidth), panelH: Math.round(el.offsetHeight), room, bead };
      if (body.current) {
        body.current.style.width = `${geo.current.panelW + room}px`;
        body.current.style.height = `${geo.current.panelH}px`;
      }
      follow(true); // place the bead where the page is, without sliding in from the corner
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
  }, [draw, bake, follow]);

  const s = lens ?? { w: 0, h: 0 };
  // Lightly frosted (what is behind stays recognisable but never sharp enough to compete), then bent at the rim.
  const glassStyle = lens ? { backdropFilter: `url(#${id}) blur(6px) saturate(140%)` } : undefined;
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
            <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
            <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-400" y="-400" width="2000" height="2000">
              <rect x="-400" y="-400" width="2000" height="2000" fill="#fff" />
              <path ref={pathRef(0)} fill="#000" />
            </mask>
          </defs>
          <g mask={`url(#${id}m)`}>
            <path ref={pathRef(1)} className={styles.shadowFar} filter={`url(#${id}s)`} transform="translate(0 8)" />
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
              <radialGradient id={`${id}h`} cx="0.75" cy="0" r="0.9"><stop offset="0" className={styles.sheenStop} /><stop offset="1" style={{ stopOpacity: 0 }} className={styles.sheenStop} /></radialGradient>
              <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" className={styles.rimBright} /><stop offset="1" className={styles.rimSoft} /></linearGradient>
              <linearGradient id={`${id}b`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" className={styles.lowGlow} /><stop offset="0.5" style={{ stopOpacity: 0 }} className={styles.lowGlow} /></linearGradient>
            </defs>
            <path ref={pathRef(3)} fill={`url(#${id}h)`} />
            {/* a soft glow rising from the lower half, like light gathering in the bottom of the glass */}
            <path ref={pathRef(6)} fill={`url(#${id}b)`} />
            <path ref={pathRef(4)} className={styles.glow} />
            <path ref={pathRef(5)} fill="none" stroke={`url(#${id}r)`} strokeWidth="2" />
          </svg>
          {/* Glass beads: blurred and re-thresholded so nearby beads merge into one drop, then lit at the rim. */}
          <svg className={styles.beads}>
            <filter id={`${id}g`} filterUnits="userSpaceOnUse" x="-200" y="-200" width="2000" height="2000" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
              <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -12" result="g" />
              <feComponentTransfer in="g" result="fill"><feFuncA type="linear" slope="0.14" /></feComponentTransfer>
              <feOffset in="g" dx="1.4" dy="1.4" result="gs" />
              <feComposite in="g" in2="gs" operator="out" result="lit" />
              <feFlood floodColor="#e9f1ef" floodOpacity="0.55" />
              <feComposite in2="lit" operator="in" result="litc" />
              <feOffset in="g" dx="-1" dy="-1" result="gs2" />
              <feComposite in="g" in2="gs2" operator="out" result="shade" />
              <feFlood floodColor="#e9f1ef" floodOpacity="0.16" />
              <feComposite in2="shade" operator="in" result="shadec" />
              <feMerge><feMergeNode in="fill" /><feMergeNode in="litc" /><feMergeNode in="shadec" /></feMerge>
            </filter>
            <g filter={`url(#${id}g)`}>
              <ellipse ref={beadA} className={styles.beadActive} />
              <circle ref={beadH} className={styles.beadHover} r="0" />
            </g>
          </svg>
          <span ref={label} className={styles.label} />
        </div>
        </div>
        <span ref={ruler} className={`${styles.label} ${styles.ruler}`} aria-hidden="true" />

        <ul className={styles.list}>
          {sections.map((s) => (
            <Item key={s.id} section={s.id} label={s.label} icon={s.icon} current={s.id === active} onClick={() => onSelect(s.id)} onOpen={open} />
          ))}
          <li className={styles.rule} aria-hidden="true" />
          <Item label="Sound" icon={muted ? 'soundOff' : 'soundOn'} pressed={!muted} onClick={onToggleMute} onOpen={open} />
          <Item label="Download CV" icon="download" href="/cv.pdf" onOpen={open} />
        </ul>
      </div>
    </nav>
  );
}
