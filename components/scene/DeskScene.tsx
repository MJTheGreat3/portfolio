'use client';
import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { IntroPhase } from '@/lib/intro';
import { CLOCK, CLOCK_CANVAS, CLOCK_SHADE, CLOSE, PHOTO, PLANE, SCREEN, clockQuad, toWorld, type Rect } from '@/lib/desk';
import { DIVE_PX, FOV, clamp01, closeOpacity, divePose, wheelPixels } from '@/lib/dive';
import { drawCrtScreen } from '@/lib/crtScreen';
import { drawClock } from '@/lib/clock';
import { palette } from '@/lib/tokens';
import { DivePass } from './DivePass';
import { Motes } from './Motes';
import styles from './scene.module.css';

type Props = {
  phase: IntroPhase;
  autoDive: boolean;
  interactive: boolean; // false while the loading screen covers the desk
  onReady?(): void;
  onScrub(): void;
  onDived(): void;
  onCrtClick(): void;
};

// White-on-transparent rounded rectangle with soft edges, used as an alpha map.
function softMask(w: number, h: number, radius: number, feather: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  x.filter = `blur(${feather}px)`;
  x.fillStyle = '#fff';
  x.beginPath();
  x.roundRect(feather * 2, feather * 2, w - feather * 4, h - feather * 4, radius);
  x.fill();
  return new THREE.CanvasTexture(c);
}

function Layer({ rect, z, children, onClick }: { rect: Rect; z: number; children: React.ReactNode; onClick?(): void }) {
  const w = toWorld(rect);
  return (
    <mesh position={[w.x, w.y, z]} onClick={onClick && ((e) => { e.stopPropagation(); onClick(); })}>
      <planeGeometry args={[w.w, w.h]} />
      {children}
    </mesh>
  );
}

// The desk photo, plus a sharper upscale of the monitor that fades in as the camera closes in.
function Photo({ dive }: { dive: RefObject<Dive> }) {
  const gl = useThree((s) => s.gl);
  const [wide, close] = useLoader(THREE.TextureLoader, [PHOTO.src, CLOSE.src]);
  const closeMask = useMemo(() => softMask(445, 350, 0, 18), []);
  const closeMat = useRef<THREE.MeshBasicMaterial>(null);
  useMemo(() => {
    for (const t of [wide, close]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = gl.capabilities.getMaxAnisotropy();
    }
  }, [wide, close, gl]);
  useFrame(() => {
    if (closeMat.current) closeMat.current.opacity = closeOpacity(dive.current.p);
  });
  return (
    <>
      <mesh>
        <planeGeometry args={[PLANE.w, PLANE.h]} />
        <meshBasicMaterial map={wide} toneMapped={false} />
      </mesh>
      <Layer rect={CLOSE} z={0.002}>
        <meshBasicMaterial ref={closeMat} map={close} alphaMap={closeMask} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </Layer>
    </>
  );
}

// The live red-phosphor screen laid onto the CRT glass. A little of the photo shows through for the glass.
function Screen({ phase, onClick }: { phase: IntroPhase; onClick(): void }) {
  const canvas = useMemo(() => Object.assign(document.createElement('canvas'), { width: 320, height: 240 }), []);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    return t;
  }, [canvas]);
  const mask = useMemo(() => softMask(300, 226, 16, 2), []);
  const since = useRef(0);
  useEffect(() => { since.current = 0; }, [phase]);
  useFrame((_, dt) => {
    since.current += dt;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawCrtScreen(ctx, canvas.width, canvas.height, phase, since.current);
    texture.needsUpdate = true;
  });
  return (
    <Layer rect={SCREEN} z={0.004} onClick={onClick}>
      <meshBasicMaterial map={texture} alphaMap={mask} transparent opacity={0.9} depthWrite={false} toneMapped={false} />
    </Layer>
  );
}

// Live red LED digits on the alarm clock's blank display, in the visitor's local time.
function Clock() {
  const canvas = useMemo(() => Object.assign(document.createElement('canvas'), { width: CLOCK_CANVAS.w, height: CLOCK_CANVAS.h }), []);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [canvas]);
  const shade = useLoader(THREE.TextureLoader, CLOCK_SHADE); // the photo's shadow across the display dims the digits
  const shown = useRef(-1);
  useFrame(() => {
    const now = new Date();
    if (now.getSeconds() === shown.current) return;
    shown.current = now.getSeconds();
    drawClock(canvas.getContext('2d')!, canvas.width, canvas.height, now, clockQuad());
    texture.needsUpdate = true;
  });
  return (
    <Layer rect={CLOCK} z={0.004}>
      <meshBasicMaterial map={texture} alphaMap={shade} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </Layer>
  );
}

// Mounted inside the same Suspense as the photo and clock: once they have loaded, wait for a few drawn frames.
function Ready({ onReady }: { onReady?(): void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) onReady?.();
  });
  return null;
}

type Dive = { target: number; p: number; done: boolean };

// Eases the dive toward its scroll target (or plays it, after a click) and dollies the camera straight at the glass.
function CameraRig({ dive, autoDive, onDived, ui }: { dive: RefObject<Dive>; autoDive: boolean; onDived(): void; ui: RefObject<HTMLDivElement | null> }) {
  const { camera, pointer, size } = useThree();
  const sway = useMemo(() => new THREE.Vector2(), []);
  useFrame(({ clock }, dt) => {
    const d = dive.current;
    if (autoDive) d.target = Math.min(1, d.target + dt * 0.5);
    d.p += (d.target - d.p) * Math.min(1, dt * 6);
    if (d.target === 1 && d.p > 0.995) d.p = 1;
    const t = clock.elapsedTime;
    const pose = divePose(d.p, size.width / size.height);
    sway.lerp(new THREE.Vector2(pointer.x * 0.2 + Math.sin(t * 0.2) * 0.05, pointer.y * 0.1), Math.min(1, dt * 1.5));
    const k = 1 - pose.settle;
    camera.position.set(pose.x + sway.x * k, pose.y + sway.y * k, pose.z);
    camera.lookAt(pose.x + sway.x * k * 0.6, pose.y + sway.y * k * 0.6, 0);
    ui.current?.style.setProperty('--dive', d.p.toFixed(3));
    if (d.p === 1 && !d.done) {
      d.done = true;
      onDived();
    }
  });
  return null;
}

export function DeskScene({ phase, autoDive, interactive, onScrub, onDived, onCrtClick, onReady }: Props) {
  const dive = useRef<Dive>({ target: 0, p: 0, done: false });
  const ui = useRef<HTMLDivElement>(null);
  const cb = useRef({ onScrub, autoDive, interactive });
  cb.current = { onScrub, autoDive, interactive };

  // Scroll, swipe and arrow keys scrub the dive; the page under the scene must not scroll meanwhile.
  useEffect(() => {
    const nudge = (px: number) => {
      if (!cb.current.interactive || cb.current.autoDive || dive.current.done) return;
      cb.current.onScrub();
      dive.current.target = clamp01(dive.current.target + px / DIVE_PX);
    };
    let touchY = 0;
    const wheel = (e: WheelEvent) => { e.preventDefault(); nudge(wheelPixels(e.deltaY, e.deltaMode)); };
    const touchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; };
    const touchMove = (e: TouchEvent) => {
      e.preventDefault();
      const y = e.touches[0].clientY;
      nudge((touchY - y) * 2.5);
      touchY = y;
    };
    const key = (e: KeyboardEvent) => {
      const step = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      nudge(step * 200);
    };
    addEventListener('wheel', wheel, { passive: false });
    addEventListener('touchstart', touchStart, { passive: true });
    addEventListener('touchmove', touchMove, { passive: false });
    addEventListener('keydown', key);
    return () => {
      removeEventListener('wheel', wheel);
      removeEventListener('touchstart', touchStart);
      removeEventListener('touchmove', touchMove);
      removeEventListener('keydown', key);
    };
  }, []);

  return (
    <div ref={ui} className={styles.scene} data-scene="3d">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 14], fov: FOV, near: 0.05 }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NoToneMapping; // a photo: show its colours as they are
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            window.dispatchEvent(new Event('matt:webgl-lost'));
          });
        }}
      >
        <color attach="background" args={[palette.black]} />
        <Suspense fallback={null}>
          <Photo dive={dive} />
          <Clock />
          <Ready onReady={onReady} />
        </Suspense>
        <Screen phase={phase} onClick={onCrtClick} />
        <Motes />
        <CameraRig dive={dive} autoDive={autoDive} onDived={onDived} ui={ui} />
        <DivePass dive={dive} />
      </Canvas>
      <div className={styles.vignette} aria-hidden="true" />
      <p className={styles.hint} aria-hidden="true">Scroll to dive through the glass</p>
      {/* keyboard and screen-reader access to everything clickable in the 3D scene */}
      <ul className={styles.srOnly} aria-label="Desk">
        <li><button type="button" onClick={onCrtClick}>Start: turn on the computer</button></li>
      </ul>
    </div>
  );
}
