'use client';
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { toWorld } from '@/lib/desk';
import { hotspots } from '@/lib/hotspots';
import { palette } from '@/lib/tokens';

// Click targets over the objects in the photo. Hover lays a soft orange glow over the object.
export function Hotspots({ onHotspot, glow }: { onHotspot(id: string): void; glow: THREE.Texture }) {
  const [hot, setHot] = useState<string | null>(null);
  useEffect(() => () => { document.body.style.cursor = ''; }, []);
  return (
    <>
      {hotspots.flatMap((h, i) =>
        h.rects.map((r, j) => {
          const w = toWorld(r);
          return (
            <mesh
              key={`${h.id}-${j}`}
              position={[w.x, w.y, 0.006 + i * 0.0005]}
              onPointerOver={(e) => { e.stopPropagation(); setHot(h.id); document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { setHot(null); document.body.style.cursor = ''; }}
              onClick={(e) => { e.stopPropagation(); onHotspot(h.id); }}
            >
              <planeGeometry args={[w.w, w.h]} />
              <meshBasicMaterial color={palette.orange} alphaMap={glow} transparent opacity={hot === h.id ? 0.18 : 0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
          );
        }),
      )}
    </>
  );
}
