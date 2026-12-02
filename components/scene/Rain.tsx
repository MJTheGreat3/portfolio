'use client';
import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type Drop = { x: number; y: number; v: number; len: number };

// Rain drawn onto the window's own texture, so it can never spill outside the glass.
export function useRainyWindow(base: HTMLCanvasElement, count = 160): THREE.CanvasTexture {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = base.width;
    c.height = base.height;
    return c;
  }, [base]);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [canvas]);
  const drops = useMemo<Drop[]>(
    () => Array.from({ length: count }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, v: 380 + Math.random() * 260, len: 10 + Math.random() * 16 })),
    [count, canvas],
  );

  useFrame((_, dt) => {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.drawImage(base, 0, 0);
    x.strokeStyle = 'rgba(200,214,240,0.7)';
    x.lineWidth = 1.6;
    x.beginPath();
    for (const d of drops) {
      d.y += d.v * dt;
      d.x += d.v * dt * 0.12;
      if (d.y > canvas.height) { d.y = -d.len; d.x = Math.random() * canvas.width; }
      x.moveTo(d.x, d.y);
      x.lineTo(d.x - d.len * 0.12, d.y - d.len);
    }
    x.stroke();
    texture.needsUpdate = true;
  });

  return texture;
}
