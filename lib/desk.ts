// The desk photo (public/desk/wide.webp) and where things sit on it, in photo pixels.
export const PHOTO = { w: 2688, h: 1512, src: '/desk/wide.webp' } as const;

export type Rect = { x: number; y: number; w: number; h: number };

// The CRT glass: the live boot screen and mascot face are drawn here.
export const SCREEN: Rect = { x: 1044, y: 504, w: 600, h: 452 };
// The alarm clock's blank display on the window sill: live digits are drawn here.
export const CLOCK: Rect = { x: 522, y: 828, w: 184, h: 60 };
// A sharper upscale of the monitor area (public/desk/close.webp), faded in as the camera dives.
export const CLOSE: Rect & { src: string } = { x: 900, y: 380, w: 890, h: 700, src: '/desk/close.webp' };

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
