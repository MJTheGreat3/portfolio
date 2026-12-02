'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SectionId } from '@/lib/sections';
import { createAudio, type Audio } from '@/lib/audio';
import { hotspots } from '@/lib/hotspots';
import { hasVisited, markVisited, reduce, type IntroEvent, type IntroPhase } from '@/lib/intro';
import { planSwarm, type CursorPath, type Slot } from '@/lib/swarm';
import { faceFor } from '@/lib/mascot/machine';
import { Dock } from './Dock';
import { Mascot } from './Mascot';
import { SceneGate } from './scene/SceneGate';
import { Swarm } from './intro/Swarm';
import { Home, HOME_SLOTS } from './sections/Home';
import intro from './intro/intro.module.css';

// How long each timed intro phase lasts before the next tick (ms).
const HOLD: Partial<Record<IntroPhase, number>> = { booting: 1500, face: 1400, expanding: 1800 };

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
  const audio = useRef<Audio | null>(null);

  const send = useCallback((e: IntroEvent) => setPhase((p) => reduce(p, e)), []);

  useEffect(() => {
    audio.current = createAudio();
    setMuted(audio.current.muted());
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (hasVisited()) setPhase('done');
  }, []);

  // Timed phases. A 3D push-in may finish 'expanding' early through onPushDone.
  useEffect(() => {
    const ms = HOLD[phase];
    if (!ms) return;
    const id = window.setTimeout(() => send('tick'), ms);
    return () => window.clearTimeout(id);
  }, [phase, send]);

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
      markVisited();
    }
    if (phase === 'booting') scrollTo({ top: 0 });
  }, [phase, send]);

  const start = () => {
    if (phase !== 'idle') return;
    audio.current?.unlock();
    audio.current?.play('crtOn');
    if (reduced.current) send('skip');
    else send('click');
  };

  const skip = () => send('skip');

  const goTo = (id: SectionId) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: reduced.current ? 'auto' : 'smooth' });
  };

  const showScene = phase === 'idle' || phase === 'booting' || phase === 'face' || phase === 'expanding';
  const showPage = phase === 'expanding' || phase === 'building' || phase === 'done';
  const mascotSize = useMemo(() => (showPage ? 260 : 0), [showPage]);

  return (
    <>
      {showScene && (
        <div className={intro.sceneLayer} data-intro data-phase={phase} data-fading={phase === 'expanding'}>
          <SceneGate
            phase={phase}
            pushIn={phase === 'expanding'}
            onPushDone={() => send('tick')}
            onHotspot={(id) => {
              const h = hotspots.find((x) => x.id === id);
              send('skip');
              if (h) requestAnimationFrame(() => goTo(h.section));
            }}
            onCrtClick={start}
          />
        </div>
      )}

      {phase !== 'done' && (
        <div className={intro.controls} data-intro>
          <button type="button" onClick={skip}>Skip intro</button>
        </div>
      )}

      <main data-page style={{ visibility: showPage ? 'visible' : 'hidden' }}>
        <Home
          revealed={phase === 'done' ? 'all' : revealed}
          mascot={mascotSize ? <Mascot outfit="casual" state={phase === 'building' ? 'look' : 'idle'} face={faceFor[phase === 'building' ? 'look' : 'nod']} size={mascotSize} /> : null}
        />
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
          onReplay={() => send('replay')}
        />
      )}
    </>
  );
}
