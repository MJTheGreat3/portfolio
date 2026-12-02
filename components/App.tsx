'use client';
import { useEffect, useRef, useState } from 'react';
import type { SectionId } from '@/lib/sections';
import { createAudio, type Audio } from '@/lib/audio';
import { hotspots } from '@/lib/hotspots';
import { Dock } from './Dock';
import { SceneGate } from './scene/SceneGate';

export function App() {
  const [active, setActive] = useState<SectionId>('home');
  const [muted, setMuted] = useState(false);
  const audio = useRef<Audio | null>(null);

  useEffect(() => {
    audio.current = createAudio();
    setMuted(audio.current.muted());
  }, []);

  return (
    <>
      <SceneGate
        phase="idle"
        pushIn={false}
        onPushDone={() => {}}
        onHotspot={(id) => {
          const h = hotspots.find((x) => x.id === id);
          if (h) setActive(h.section);
        }}
        onCrtClick={() => {}}
      />
      <Dock
        active={active}
        onSelect={(id) => {
          setActive(id);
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
        onReplay={() => {}}
      />
    </>
  );
}
