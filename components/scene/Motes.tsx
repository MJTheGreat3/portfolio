'use client';
import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { palette } from '@/lib/tokens';

const COUNT = 260;
const LAMP_LIGHT = '#FFE7B0'; // the photo's lamp colour

function dot() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

// Glowing dust drifting in the lamp light; the dive camera flies through it.
export function Motes() {
  const { geometry, material, seeds } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const tints = [palette.orange, palette.red, LAMP_LIGHT].map((h) => new THREE.Color(h));
    for (let i = 0; i < COUNT; i++) {
      pos.set([(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 8, 0.4 + Math.random() * 9], i * 3);
      tints[i % 3].toArray(col, i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const material = new THREE.PointsMaterial({
      size: 0.05, map: dot(), vertexColors: true, transparent: true, opacity: 0.6,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    return { geometry, material, seeds: Float32Array.from({ length: COUNT }, () => Math.random() * 100) };
  }, []);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const a = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < COUNT; i++) {
      const s = seeds[i];
      let y = a.getY(i) + dt * (0.04 + (s % 1) * 0.05);
      if (y > 4) y = -4;
      a.setXY(i, a.getX(i) + Math.sin(t * 0.3 + s) * dt * 0.03, y);
    }
    a.needsUpdate = true;
  });

  return <points geometry={geometry} material={material} />;
}
