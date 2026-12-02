'use client';
import { useEffect, useState } from 'react';
import { Orb } from '@yogesharc/thinking-orbs';

type Props = { state?: 'working' | 'reasoning' | 'searching'; size?: number; label: string };

// Wraps the MIT-licensed thinking-orbs component; reduced motion holds it on one frame.
export function ThinkingOrb({ state = 'working', size = 28, label }: Props) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  return (
    <span data-paused={paused} style={{ color: 'var(--orange)', display: 'inline-flex' }}>
      <Orb state={state} size={size} paused={paused} label={label} />
    </span>
  );
}
