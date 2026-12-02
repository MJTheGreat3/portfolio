'use client';
import { useState, type ReactNode } from 'react';
import { hotspots } from '@/lib/hotspots';
import { palette } from '@/lib/tokens';

function Mat({ color, hot, rough = 0.6, metal = 0 }: { color: string; hot: boolean; rough?: number; metal?: number }) {
  return <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={palette.orange} emissiveIntensity={hot ? 0.35 : 0} />;
}

// Small code-built objects for each interest (spec 3.5). Every one is clickable and glows on hover.
const objects: Record<string, (hot: boolean) => ReactNode> = {
  gym: (hot) => (
    <group rotation={[0, 0.5, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.05, 0]}><cylinderGeometry args={[0.012, 0.012, 0.34]} /><Mat color={palette.ash} hot={hot} metal={0.8} rough={0.3} /></mesh>
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} rotation={[0, 0, Math.PI / 2]} position={[x, 0.05, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.06, 18]} /><Mat color={palette.black} hot={hot} /></mesh>
      ))}
    </group>
  ),
  sports: (hot) => (
    <mesh position={[0, 0.1, 0]} castShadow><sphereGeometry args={[0.1, 24, 16]} /><Mat color={palette.orange} hot={hot} rough={0.85} /></mesh>
  ),
  music: (hot) => (
    <group>
      <mesh position={[0, 0.006, 0]}><cylinderGeometry args={[0.16, 0.16, 0.012, 32]} /><Mat color={palette.black} hot={hot} rough={0.35} /></mesh>
      <mesh position={[0, 0.013, 0]}><cylinderGeometry args={[0.05, 0.05, 0.002, 24]} /><Mat color={palette.red} hot={hot} /></mesh>
      <mesh position={[0.02, 0.09, 0]} rotation={[Math.PI / 2, 0.3, 0]}><torusGeometry args={[0.09, 0.012, 8, 24, Math.PI]} /><Mat color={palette.black} hot={hot} /></mesh>
    </group>
  ),
  dance: (hot) => (
    <group rotation={[0, -0.4, 0]}>
      {[-0.05, 0.05].map((x) => (
        <mesh key={x} position={[x, 0.03, 0]} castShadow><boxGeometry args={[0.07, 0.06, 0.2]} /><Mat color={palette.ash} hot={hot} /></mesh>
      ))}
      <mesh position={[0, 0.002, 0]}><boxGeometry args={[0.18, 0.004, 0.21]} /><Mat color={palette.red} hot={hot} /></mesh>
    </group>
  ),
  travel: (hot) => (
    <group rotation={[0, 0.3, 0]}>
      <mesh position={[0, 0.05, 0]} castShadow><boxGeometry args={[0.17, 0.1, 0.08]} /><Mat color={palette.black} hot={hot} /></mesh>
      <mesh position={[0, 0.05, 0.055]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.04, 20]} /><Mat color={palette.ash} hot={hot} metal={0.6} rough={0.3} /></mesh>
    </group>
  ),
  books: (hot) => (
    <group rotation={[0, 0.2, 0]}>
      {[palette.red, palette.orange, palette.ash].map((c, i) => (
        <mesh key={c} position={[0, 0.025 + i * 0.05, 0]} rotation={[0, i * 0.15, 0]} castShadow><boxGeometry args={[0.26, 0.045, 0.18]} /><Mat color={c} hot={hot} rough={0.9} /></mesh>
      ))}
    </group>
  ),
};

export function Hotspots({ onHotspot }: { onHotspot(id: string): void }) {
  const [hot, setHot] = useState<string | null>(null);
  return (
    <>
      {hotspots.map((h) => (
        <group
          key={h.id}
          position={h.pos3d}
          onPointerOver={(e) => { e.stopPropagation(); setHot(h.id); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHot(null); document.body.style.cursor = ''; }}
          onClick={(e) => { e.stopPropagation(); onHotspot(h.id); }}
        >
          {objects[h.id](hot === h.id)}
        </group>
      ))}
    </>
  );
}
