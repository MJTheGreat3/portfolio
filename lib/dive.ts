import { PLANE, SCREEN, toWorld } from './desk';

// Scroll distance (px) that takes the camera from the desk to inside the CRT.
export const DIVE_PX = 2400;
export const FOV = 34;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Wheel deltas arrive in pixels, lines or pages depending on the device.
export function wheelPixels(deltaY: number, deltaMode: number) {
  return deltaMode === 1 ? deltaY * 16 : deltaMode === 2 ? deltaY * 800 : deltaY;
}

const tanHalf = Math.tan((FOV / 2) * (Math.PI / 180));

// Distance at which the photo covers the viewport, with a little overscan so pointer sway never shows an edge.
export const OVERSCAN = 1.06;
export const coverDistance = (aspect: number, overscan = OVERSCAN) =>
  Math.min(PLANE.h / 2 / tanHalf, PLANE.w / 2 / (tanHalf * aspect)) / overscan;

// Distance at which the CRT glass fills most of the view, bezel still showing.
export function fillDistance(aspect: number) {
  const s = toWorld(SCREEN);
  return Math.max(s.h / 0.85 / 2 / tanHalf, s.w / 0.92 / 2 / (tanHalf * aspect));
}

// Camera distance to the photo at each stage: desk, screen fills the frame, glass, inside.
// Interpolated in log space so the push-in feels like a constant-speed dive.
export function screenDistance(p: number, start: number, fill: number) {
  const keys: [number, number][] = [[0, start], [0.6, fill], [0.8, fill * 0.55], [1, fill * 0.2]];
  const x = clamp01(p);
  for (let i = 1; i < keys.length; i++) {
    const [p0, d0] = keys[i - 1];
    const [p1, d1] = keys[i];
    if (x <= p1) return d0 * Math.pow(d1 / d0, (x - p0) / (p1 - p0));
  }
  return keys[keys.length - 1][1];
}

// Camera position at dive progress p (0 desk, 1 inside the CRT): a straight dolly toward the glass, no rotation.
export function divePose(p: number, aspect: number) {
  const s = toWorld(SCREEN);
  const settle = smoothstep(0, 0.6, p);
  return { x: s.x * settle, y: s.y * settle, z: screenDistance(p, coverDistance(aspect), fillDistance(aspect)), settle };
}

// Post-effect weights: warp bulges the glass and thickens scanlines, inside swaps the scene for the streak field.
export const diveStage = (p: number) => ({ warp: smoothstep(0.45, 0.8, p), inside: smoothstep(0.78, 0.93, p) });
// The sharper close-up photo fades in before its edges could show.
export const closeOpacity = (p: number) => smoothstep(0.2, 0.45, p);
