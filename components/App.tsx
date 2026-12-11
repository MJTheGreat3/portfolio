'use client';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { LayoutGroup, MotionConfig, motion } from 'motion/react';
import { outfitFor, type SectionId } from '@/lib/sections';
import { createAudio, type Audio } from '@/lib/audio';
import { reduce, type IntroEvent, type IntroPhase } from '@/lib/intro';
import { planSwarm, type CursorPath, type Slot } from '@/lib/swarm';
import { faceFor, mascotReducer, type MascotState } from '@/lib/mascot/machine';
import { Dock } from './Dock';
import { DotField } from './DotField';
import { Mascot } from './Mascot';
import { SceneGate } from './scene/SceneGate';
import { Home, HOME_SLOTS } from './sections/Home';
import { BeyondCode, Contact, Experience, Projects, Skills } from './sections/Sections';
import { useActiveSection } from './useActiveSection';
import { Loader } from './intro/Loader';
import { OVERSCAN } from '@/lib/dive';
import intro from './intro/intro.module.css';

// The swarm (and anime.js) only runs on a first desktop visit, so it loads on demand.
const Swarm = dynamic(() => import('./intro/Swarm').then((m) => m.Swarm), { ssr: false });

// How long each timed intro phase lasts before the next tick (ms).
const HOLD: Partial<Record<IntroPhase, number>> = { booting: 1500, expanding: 600 };
// After a click, how long the mascot face shows before the dive plays itself (ms).
const FACE_HOLD = 1400;

function measureSlots(): Slot[] {
  return HOME_SLOTS.flatMap((id) => {
    const el = document.querySelector(`[data-slot="${id}"]`);
    if (!el) return [];
    const r = el.getBoundingClientRect();
    return [{ id, x: r.left, y: r.top, w: Math.max(1, r.width), h: Math.max(1, r.height) }];
  });
}

export function App() {
  const [phase, setPhase] = useState<IntroPhase>('idle');
  const [active, setActive] = useState<SectionId>('home');
  const [muted, setMuted] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [paths, setPaths] = useState<CursorPath[]>([]);
  const reduced = useRef(false);
  const tier = useRef<'full' | 'still'>('full'); // until SceneGate reports; phones report 'still' almost at once
  const audio = useRef<Audio | null>(null);
  const scrubbed = useRef(false); // the visitor is scrolling the dive, so it never plays itself
  const [autoDive, setAutoDive] = useState(false);
  // Loading screen: shown until the chosen scene has drawn everything, then the lamp reveal plays once.
  const [ready, setReady] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);
  const [zoom, setZoom] = useState(1); // the 3D view shows the photo slightly zoomed (overscan); the still does not
  const onReady = useCallback(() => setReady(true), []);
  const onLoaderGone = useCallback(() => setLoaderGone(true), []);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 10000); // never trap a visitor behind a stalled load
    return () => window.clearTimeout(id);
  }, []);

  const send = useCallback((e: IntroEvent) => setPhase((p) => reduce(p, e)), []);

  useEffect(() => {
    audio.current = createAudio();
    setMuted(audio.current.muted());
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Timed phases. 'face' waits for the CRT dive instead.
  useEffect(() => {
    const ms = HOLD[phase];
    if (!ms) return;
    const id = window.setTimeout(() => send('tick'), ms);
    return () => window.clearTimeout(id);
  }, [phase, send]);

  useEffect(() => {
    if (phase !== 'face' || scrubbed.current) return;
    const id = window.setTimeout(() => setAutoDive(true), FACE_HOLD);
    return () => window.clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'building') {
      setRevealed(new Set());
      const planned = planSwarm(measureSlots(), 60, Date.now() % 1000, { w: innerWidth, h: innerHeight });
      setPaths(planned);
      if (!planned.length) send('tick');
    }
    if (phase === 'done') {
      setPaths([]);
      audio.current?.stopAll();
      scrubbed.current = false;
      setAutoDive(false);
    }
    if (phase === 'booting') scrollTo({ top: 0 });
  }, [phase, send]);

  const start = () => {
    if (phase !== 'idle') return;
    audio.current?.unlock();
    audio.current?.play('crtOn');
    // Reduced motion and the still tier (phones, slow devices) get a short fade instead of the full intro (spec 3.7).
    if (reduced.current || tier.current === 'still') send('skip');
    else {
      void import('./intro/Swarm'); // warm the chunk during the boot screen
      send('click');
    }
  };

  const scrub = () => {
    scrubbed.current = true;
    start();
  };

  const skip = () => send('skip');
  const shown = useRef<'full' | 'still' | null>(null); // the tier this scene instance last reported
  const onTier = useCallback((t: 'full' | 'still') => {
    const was = shown.current;
    shown.current = t;
    tier.current = t;
    setZoom(t === 'full' ? OVERSCAN : 1);
    // Lost WebGL mid-intro: the still scene has no dive to finish it, so go straight to the page.
    // Only a real drop from 3D to still (lost WebGL) ends the intro; a scene that starts out still (a phone)
    // must not.
    if (t === 'still' && was === 'full') setPhase((p) => (p === 'booting' || p === 'face' ? 'done' : p));
  }, []);

  // While a dock click scrolls the page, the sections it passes must not move the selection: the bead
  // would race to the target, get pulled back to each section on the way, then go again.
  const heading = useRef<{ id: SectionId; until: number } | null>(null);
  const goTo = (id: SectionId) => {
    heading.current = { id, until: performance.now() + 1500 }; // a timeout too, in case the scroll is interrupted
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: reduced.current ? 'auto' : 'smooth' });
  };

  const seen = useActiveSection(phase === 'done');
  const [mState, setMState] = useState<MascotState>('idle');
  useEffect(() => {
    if (phase !== 'done') return;
    const h = heading.current;
    if (h && (seen.section === h.id || performance.now() > h.until)) heading.current = null;
    if (!heading.current) setActive(seen.section);
    setMState((m) => mascotReducer(m, seen.sub === 'dance' ? 'enterDance' : 'scrollAnchor'));
    if (seen.sub === 'dance') return;
    const id = window.setTimeout(() => setMState((m) => mascotReducer(m, 'idleLong')), 700);
    return () => window.clearTimeout(id);
  }, [seen, phase]);

  // The home mascot taps the sign now and then, but only while home is on screen.
  const onHome = useRef(true);
  onHome.current = seen.section === 'home';
  const tap = useCallback(() => {
    if (!onHome.current) return;
    setMState((m) => mascotReducer(m, 'hoverProject'));
    window.setTimeout(() => setMState((m) => mascotReducer(m, 'idleLong')), 700);
  }, []);
  // The home mascot's eyes follow the pointer; a mutable point, so moving the mouse never re-renders the page.
  const pointer = useRef({ x: NaN, y: NaN });
  useEffect(() => {
    const move = (e: PointerEvent) => { pointer.current.x = e.clientX; pointer.current.y = e.clientY; };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);

  const showScene = phase === 'idle' || phase === 'booting' || phase === 'face' || phase === 'expanding';
  const showPage = phase === 'expanding' || phase === 'building' || phase === 'done';
  const mascotSize = useMemo(() => (showPage ? 260 : 0), [showPage]);
  const hop = (id: SectionId): ReactNode => {
    if (phase !== 'done' || seen.section !== id || id === 'home') return null;
    return (
      <motion.div layoutId="mascot" data-mascot-dock transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
        <Mascot outfit={outfitFor(id, seen.sub)} state={mState} face={faceFor[mState]} size={120} />
      </motion.div>
    );
  };
  const homeMascot = mascotSize && (phase !== 'done' || seen.section === 'home') ? (
    <motion.div layoutId="mascot" data-mascot-dock={phase === 'done' ? '' : undefined}>
      <Mascot outfit="casual" state={phase === 'building' ? 'look' : mState} face={faceFor[phase === 'building' ? 'nod' : mState]} size={mascotSize} lookAt={pointer.current} />
    </motion.div>
  ) : null;

  return (
    <>
      {showScene && (
        <div className={intro.sceneLayer} data-intro data-phase={phase} data-fading={phase === 'expanding'}>
          <SceneGate
            phase={phase}
            autoDive={autoDive}
            interactive={ready}
            onReady={onReady}
            onScrub={scrub}
            onDived={() => send('dive')}
            onCrtClick={start}
            onTier={onTier}
          />
        </div>
      )}

      {showScene && !loaderGone && <Loader ready={ready} zoom={zoom} onGone={onLoaderGone} />}

      {phase !== 'done' && (
        <div className={intro.controls} data-intro>
          <button type="button" onClick={skip}>Skip intro</button>
        </div>
      )}

      <main data-page style={{ visibility: showPage ? 'visible' : 'hidden' }}>
        {showPage && <DotField />}
        <MotionConfig reducedMotion="user">
        <LayoutGroup>
          <Home revealed={phase === 'done' ? 'all' : revealed} mascot={homeMascot} onTap={tap} />
          <Projects mascot={hop('projects')} />
          <Experience mascot={hop('experience')} />
          <Skills mascot={hop('skills')} />
          <BeyondCode mascot={hop('beyond')} />
          <Contact mascot={hop('contact')} />
        </LayoutGroup>
        </MotionConfig>
      </main>

      {phase === 'building' && paths.length > 0 && (
        <Swarm
          paths={paths}
          onSlot={(id) => setRevealed((r) => new Set(r).add(id))}
          onTick={() => audio.current?.play('keyTick')}
          onDone={() => send('tick')}
        />
      )}

      {phase === 'done' && (
        <Dock
          active={active}
          onSelect={(id) => {
            goTo(id);
            audio.current?.unlock(); // a scroll-only intro never unlocked audio: wheel is not a user gesture
            audio.current?.play('glassTap');
          }}
          muted={muted}
          onToggleMute={() => {
            const a = audio.current;
            if (!a) return;
            a.unlock();
            a.setMuted(!a.muted());
            setMuted(a.muted());
          }}
        />
      )}
    </>
  );
}
