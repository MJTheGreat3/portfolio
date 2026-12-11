'use client';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { detectTier, probeFps, readTierInput, type Tier } from '@/lib/device';
import type { IntroPhase } from '@/lib/intro';
import { StillScene } from './StillScene';
import { SceneBoundary } from './SceneBoundary';

const DeskScene = dynamic(() => import('./DeskScene').then((m) => m.DeskScene), { ssr: false });

type Props = {
  phase: IntroPhase;
  autoDive: boolean;
  interactive: boolean;
  onReady?(): void;
  onScrub(): void;
  onDived(): void;
  onCrtClick(): void;
  onTier?(t: Tier): void;
};

// Picks the 3D desk or its still image. `?scene=3d` or `?scene=still` overrides detection.
export function SceneGate(props: Props) {
  const [tier, setTier] = useState<Tier | null>(null);
  const [readyTier, setReadyTier] = useState<Tier | null>(null);
  const { onTier, onReady } = props;

  useEffect(() => {
    let alive = true;
    const forced = new URLSearchParams(location.search).get('scene');
    const decide = async () => {
      if (forced === '3d' || forced === 'still') return forced === '3d' ? 'full' : 'still';
      const input = readTierInput();
      if (detectTier(input) === 'still') return 'still';
      return detectTier({ ...input, fps: await probeFps(400) });
    };
    void decide().then((t) => alive && setTier(t));
    const lost = () => setTier('still');
    window.addEventListener('matt:webgl-lost', lost);
    return () => {
      alive = false;
      window.removeEventListener('matt:webgl-lost', lost);
    };
  }, []);

  useEffect(() => {
    if (tier) onTier?.(tier);
  }, [tier, onTier]);

  // Ready only when the scene actually chosen for this device has drawn everything.
  useEffect(() => {
    if (tier && readyTier === tier) onReady?.();
  }, [tier, readyTier, onReady]);
  const stillReady = useCallback(() => setReadyTier('still'), []);
  const fullReady = useCallback(() => setReadyTier('full'), []);

  // Until the tier is known, and whenever it is 'still', show the still image: fast first paint everywhere.
  const still = <StillScene phase={props.phase} onCrtClick={props.onCrtClick} onReady={stillReady} />;
  if (tier !== 'full') return still;
  return (
    <SceneBoundary fallback={still} onError={() => setTier('still')}>
      <DeskScene {...props} onReady={fullReady} />
    </SceneBoundary>
  );
}
