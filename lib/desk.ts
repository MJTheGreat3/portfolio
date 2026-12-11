// The desk photo (public/desk/wide.webp) and where things sit on it, in photo pixels.
export const PHOTO = { w: 2688, h: 1512, src: '/desk/wide.webp' } as const;

export type Rect = { x: number; y: number; w: number; h: number };

// The CRT glass: the live boot screen and mascot face are drawn here.
export const SCREEN: Rect = { x: 1044, y: 504, w: 600, h: 452 };
// The alarm clock's display on the window sill, just inside its rim, corner by corner (TL, TR, BR, BL).
// It is turned and tipped back slightly, so live digits are warped onto this quad. CLOCK is the bounding
// box where the digit canvas sits; clock-shade.png (same box, 2x) carries the photo's shading across the display.
export const CLOCK_QUAD: [number, number][] = [[516, 833], [702, 822], [708, 880], [519, 895]];
export const CLOCK_SHADE = '/desk/clock-shade.png';
export const CLOCK: Rect = { x: 515, y: 821, w: 194, h: 74 };
// The digit canvas (2x the box) and the display quad in that canvas's pixels.
export const CLOCK_CANVAS = { w: CLOCK.w * 2, h: CLOCK.h * 2 };
export const clockQuad = (): [number, number][] =>
  CLOCK_QUAD.map(([x, y]) => [((x - CLOCK.x) / CLOCK.w) * CLOCK_CANVAS.w, ((y - CLOCK.y) / CLOCK.h) * CLOCK_CANVAS.h]);
// A sharper upscale of the monitor area (public/desk/close.webp), faded in as the camera dives.
export const CLOSE: Rect & { src: string } = { x: 900, y: 380, w: 890, h: 700, src: '/desk/close.webp' };

// The lamp bulb: the loading screen's light spreads out from here.
export const LAMP: [number, number] = [2035, 464];

// Where a photo pixel lands on screen when the photo covers a vw x vh viewport, centred, scaled up by zoom.
export function photoToScreen(px: number, py: number, vw: number, vh: number, zoom = 1): [number, number] {
  const w = Math.max(vw, (vh * PHOTO.w) / PHOTO.h) * zoom;
  const h = (w * PHOTO.h) / PHOTO.w;
  return [vw / 2 + (px / PHOTO.w - 0.5) * w, vh / 2 + (py / PHOTO.h - 0.5) * h];
}

export const pct = (r: Rect) => ({
  left: `${(r.x / PHOTO.w) * 100}%`,
  top: `${(r.y / PHOTO.h) * 100}%`,
  width: `${(r.w / PHOTO.w) * 100}%`,
  height: `${(r.h / PHOTO.h) * 100}%`,
});

// World units for the 3D view: the photo is a 16 x 9 plane centred on the origin.
export const PLANE = { w: 16, h: 9 } as const;
export const toWorld = (r: Rect) => ({
  x: ((r.x + r.w / 2) / PHOTO.w - 0.5) * PLANE.w,
  y: (0.5 - (r.y + r.h / 2) / PHOTO.h) * PLANE.h,
  w: (r.w / PHOTO.w) * PLANE.w,
  h: (r.h / PHOTO.h) * PLANE.h,
});
