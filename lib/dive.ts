import { CAMERA, CRT_SCREEN } from './scene';

// Scroll distance (px) that takes the camera from the desk to inside the CRT.
export const DIVE_PX = 2400;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Wheel deltas arrive in pixels, lines or pages depending on the device.
export function wheelPixels(deltaY: number, deltaMode: number) {
  return deltaMode === 1 ? deltaY * 16 : deltaMode === 2 ? deltaY * 800 : deltaY;
}

// Camera distance to the glass at each stage: desk, screen fills the frame, glass, inside.
const KEYS: [number, number][] = [[0, CAMERA.start[2] - CRT_SCREEN[2]], [0.6, 1.05], [0.8, 0.5], [1, 0.16]];

// Interpolated in log space so the push-in feels like a constant-speed dive.
export function screenDistance(p: number) {
  const x = clamp01(p);
  for (let i = 1; i < KEYS.length; i++) {
    const [p0, d0] = KEYS[i - 1];
    const [p1, d1] = KEYS[i];
    if (x <= p1) return d0 * Math.pow(d1 / d0, (x - p0) / (p1 - p0));
  }
  return KEYS[KEYS.length - 1][1];
}

export type Pose = { pos: [number, number, number]; look: [number, number, number]; settle: number };

// Where the camera sits and looks at dive progress p (0 desk, 1 inside the CRT).
export function divePose(p: number): Pose {
  const settle = smoothstep(0, 0.6, p);
  const lerp = (a: number, b: number) => a + (b - a) * settle;
  return {
    pos: [CRT_SCREEN[0], lerp(CAMERA.start[1], CRT_SCREEN[1]), CRT_SCREEN[2] + screenDistance(p)],
    look: [CRT_SCREEN[0], lerp(0.55, CRT_SCREEN[1]), lerp(0, CRT_SCREEN[2])],
    settle,
  };
}

// Post-effect weights: warp bulges the glass and thickens scanlines, inside swaps the scene for the streak field.
export const diveStage = (p: number) => ({ warp: smoothstep(0.45, 0.8, p), inside: smoothstep(0.78, 0.93, p) });
