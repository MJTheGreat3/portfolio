'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { IntroPhase } from '@/lib/intro';
import { drawCrtScreen } from '@/lib/crtScreen';
import { palette } from '@/lib/tokens';

// Boxy retro CRT on the desk; the screen is a live canvas texture.
export function Crt({ phase, onClick }: { phase: IntroPhase; onClick(): void }) {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 240;
    return c;
  }, []);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    return t;
  }, [canvas]);
  const since = useRef(0);
  useEffect(() => { since.current = 0; }, [phase]);

  useFrame((_, dt) => {
    since.current += dt;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawCrtScreen(ctx, canvas.width, canvas.height, phase, since.current);
    texture.needsUpdate = true;
  });

  const plastic = { color: palette.ash, roughness: 0.75, metalness: 0.05 };
  return (
    <group position={[0, 0, 0]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      {/* body: front bezel plus the deep tube housing behind */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[1.05, 0.86, 0.7]} />
        <meshStandardMaterial {...plastic} />
      </mesh>
      <mesh position={[0, 0.6, -0.5]} castShadow>
        <boxGeometry args={[0.8, 0.66, 0.4]} />
        <meshStandardMaterial {...plastic} color={palette.ash} />
      </mesh>
      {/* recessed bezel */}
      <mesh position={[0, 0.64, 0.352]}>
        <boxGeometry args={[0.86, 0.66, 0.01]} />
        <meshStandardMaterial color={palette.black} roughness={0.9} />
      </mesh>
      {/* screen */}
      <mesh position={[0, 0.64, 0.36]}>
        <planeGeometry args={[0.78, 0.58]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {/* stand and keyboard */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.6, 0.2, 0.5]} />
        <meshStandardMaterial {...plastic} />
      </mesh>
      <mesh position={[0, 0.02, 0.62]} rotation={[-0.05, 0, 0]} castShadow>
        <boxGeometry args={[0.95, 0.04, 0.3]} />
        <meshStandardMaterial {...plastic} />
      </mesh>
      {/* phosphor glow onto the desk */}
      <pointLight position={[0, 0.25, 0.75]} color={palette.red} intensity={0.45} distance={1.4} decay={2} />
    </group>
  );
}
