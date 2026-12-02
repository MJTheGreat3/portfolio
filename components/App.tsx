'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { SectionId } from '@/lib/sections';
import { createAudio, type Audio } from '@/lib/audio';
import { Dock } from './Dock';

const DeskScene = dynamic(() => import('./scene/DeskScene').then((m) => m.DeskScene), { ssr: false });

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
      <DeskScene phase="idle" pushIn={false} onPushDone={() => {}} onHotspot={() => {}} onCrtClick={() => {}} />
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
