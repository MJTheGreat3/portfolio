'use client';
import { useEffect, useRef, useState } from 'react';
import type { SectionId } from '@/lib/sections';
import { createAudio, type Audio } from '@/lib/audio';
import { Dock } from './Dock';

export function App() {
  const [active, setActive] = useState<SectionId>('home');
  const [muted, setMuted] = useState(false);
  const audio = useRef<Audio | null>(null);

  useEffect(() => {
    audio.current = createAudio();
    setMuted(audio.current.muted());
  }, []);

  return (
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
  );
}
