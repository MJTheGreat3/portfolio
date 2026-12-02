'use client';
import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { IntroPhase } from '@/lib/intro';
import { hotspots } from '@/lib/hotspots';
import { CAMERA, CRT_SCREEN, DESK, LAMP_LIGHT, sceneColours } from '@/lib/scene';
import { palette } from '@/lib/tokens';
import { Crt } from './Crt';
import { useRainyWindow } from './Rain';
import { Hotspots } from './Hotspots';
import styles from './scene.module.css';

type Props = {
  phase: IntroPhase;
  pushIn: boolean;
  onPushDone(): void;
  onHotspot(id: string): void;
  onCrtClick(): void;
};

function skyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#05070f');
  g.addColorStop(1, '#141c33');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    x.globalAlpha = 0.3 + Math.random() * 0.6;
    x.fillStyle = '#dfe6ff';
    x.fillRect(Math.random() * 512, Math.random() * 300, 1.5, 1.5);
  }
  x.globalAlpha = 1;
  x.fillStyle = '#efe9d6';
  x.shadowColor = '#efe9d6';
  x.shadowBlur = 30;
  x.beginPath();
  x.arc(380, 110, 26, 0, Math.PI * 2);
  x.fill();
  x.shadowBlur = 0;
  // city skyline with lit windows
  for (let i = 0; i < 14; i++) {
    const w = 25 + Math.random() * 30;
    const h = 60 + Math.random() * 150;
    const bx = i * 38 - 10;
    x.fillStyle = '#04050a';
    x.fillRect(bx, 512 - h, w, h);
    for (let wy = 512 - h + 8; wy < 505; wy += 12)
      for (let wx = bx + 5; wx < bx + w - 5; wx += 9)
        if (Math.random() < 0.18) { x.fillStyle = Math.random() < 0.5 ? LAMP_LIGHT : '#f2b866'; x.fillRect(wx, wy, 3, 4); }
  }
  return c;
}

function Window() {
  const sky = useMemo(skyTexture, []);
  const tex = useRainyWindow(sky);
  const pos: [number, number, number] = [-2.05, 1.45, -1.15];
  return (
    <group>
      <mesh position={pos}>
        <planeGeometry args={[1.6, 1.5]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* frame and mullions */}
      {[
        [0, 0.78, 1.72, 0.06], [0, -0.78, 1.72, 0.06], [-0.83, 0, 0.06, 1.62], [0.83, 0, 0.06, 1.62], [0, 0, 0.04, 1.5], [0, 0.1, 1.6, 0.04],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[pos[0] + x, pos[1] + y, pos[2] + 0.03]}>
          <boxGeometry args={[w, h, 0.05]} />
          <meshStandardMaterial color={sceneColours.windowFrame} roughness={0.8} />
        </mesh>
      ))}
      {/* cool spill from the window onto the wall and desk */}
      <rectAreaLight position={[pos[0], pos[1], pos[2] + 0.1]} width={1.5} height={1.4} color="#7f93c9" intensity={1.2} />
      <directionalLight position={[-3, 3, -1]} color="#6b7fb8" intensity={0.25} />
    </group>
  );
}

function Lamp() {
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-0.9, 0, 0.45);
    return o;
  }, []);
  return (
    <group position={[1.6, 0, -0.45]}>
      <mesh position={[0, 0.01, 0]} castShadow><cylinderGeometry args={[0.11, 0.13, 0.02, 24]} /><meshStandardMaterial color={palette.black} roughness={0.5} /></mesh>
      <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.012, 0.012, 0.84]} /><meshStandardMaterial color={palette.black} roughness={0.4} metalness={0.6} /></mesh>
      <mesh position={[-0.08, 0.86, 0.05]} rotation={[0.3, 0, 0.6]} castShadow>
        <coneGeometry args={[0.13, 0.18, 24, 1, true]} />
        <meshStandardMaterial color={palette.black} side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
      <mesh position={[-0.1, 0.82, 0.06]}><sphereGeometry args={[0.035, 12, 12]} /><meshBasicMaterial color={LAMP_LIGHT} toneMapped={false} /></mesh>
      <primitive object={target} />
      <spotLight position={[-0.1, 0.82, 0.06]} target={target} color={LAMP_LIGHT} intensity={22} angle={0.85} penumbra={0.7} distance={4} decay={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-0.1, 0.9, 0.1]} color={LAMP_LIGHT} intensity={1.4} distance={3.5} />
    </group>
  );
}

function Props() {
  return (
    <>
      {/* mug */}
      <mesh position={[0.72, 0.07, 0.45]} castShadow><cylinderGeometry args={[0.055, 0.05, 0.14, 24]} /><meshStandardMaterial color={palette.ash} roughness={0.6} /></mesh>
      {/* plant in a wood pot */}
      <group position={[-1.75, 0, -0.45]}>
        <mesh position={[0, 0.07, 0]} castShadow><cylinderGeometry args={[0.08, 0.06, 0.14, 20]} /><meshStandardMaterial color={palette.wood} roughness={0.8} /></mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.cos(i * 1.3) * 0.05, 0.22 + i * 0.015, Math.sin(i * 1.3) * 0.05]} rotation={[Math.cos(i) * 0.6, i, Math.sin(i) * 0.6]} castShadow>
            <coneGeometry args={[0.04, 0.22, 6]} />
            <meshStandardMaterial color={palette.ash} roughness={0.9} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function CameraRig({ pushIn, onPushDone }: { pushIn: boolean; onPushDone(): void }) {
  const { camera, pointer } = useThree();
  const look = useMemo(() => new THREE.Vector3(0, 0.55, 0), []);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const done = useRef(false);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    if (pushIn) {
      goal.set(CRT_SCREEN[0], CRT_SCREEN[1] + 0.02, CRT_SCREEN[2] + 0.42);
      look.lerp(new THREE.Vector3(...CRT_SCREEN), Math.min(1, dt * 3));
      camera.position.lerp(goal, Math.min(1, dt * 2.6));
      if (!done.current && camera.position.distanceTo(goal) < 0.04) {
        done.current = true;
        onPushDone();
      }
    } else {
      done.current = false;
      goal.set(CAMERA.start[0] + pointer.x * 0.18 + Math.sin(t * 0.2) * 0.04, CAMERA.start[1] + pointer.y * 0.08, CAMERA.start[2]);
      camera.position.lerp(goal, Math.min(1, dt * 1.5));
      look.lerp(new THREE.Vector3(0, 0.55, 0), Math.min(1, dt * 2));
    }
    camera.lookAt(look);
  });
  return null;
}

export function DeskScene({ phase, pushIn, onPushDone, onHotspot, onCrtClick }: Props) {
  return (
    <div className={styles.scene} data-scene="3d">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: CAMERA.start, fov: CAMERA.fov }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            window.dispatchEvent(new Event('matt:webgl-lost'));
          });
        }}
      >
        <color attach="background" args={[palette.black]} />
        <fog attach="fog" args={[palette.black, 5, 11]} />
        <ambientLight intensity={0.12} />
        <hemisphereLight args={[LAMP_LIGHT, palette.black, 0.12]} />
        {/* back wall and floor */}
        <mesh position={[0, 1.2, -1.2]} receiveShadow><planeGeometry args={[12, 6]} /><meshStandardMaterial color={sceneColours.wall} roughness={1} /></mesh>
        {/* desk */}
        <mesh position={[0, -DESK.h / 2, 0]} receiveShadow castShadow>
          <boxGeometry args={[DESK.w, DESK.h, DESK.d]} />
          <meshStandardMaterial color={sceneColours.desk} roughness={0.55} />
        </mesh>
        <Window />
        <Lamp />
        <Props />
        <Crt phase={phase} onClick={onCrtClick} />
        <Hotspots onHotspot={onHotspot} />
        <CameraRig pushIn={pushIn} onPushDone={onPushDone} />
      </Canvas>
      <div className={styles.vignette} aria-hidden="true" />
      {/* keyboard and screen-reader access to everything clickable in the 3D scene */}
      <ul className={styles.srOnly} aria-label="Desk">
        <li><button type="button" onClick={onCrtClick}>Start: turn on the computer</button></li>
        {hotspots.map((h) => (
          <li key={h.id}><button type="button" onClick={() => onHotspot(h.id)}>{h.label}</button></li>
        ))}
      </ul>
    </div>
  );
}
