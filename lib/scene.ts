import { palette } from './tokens';

// Desk top in world units, centred on the origin, top surface at y = 0.
export const DESK = { w: 4, d: 1.4, h: 0.08 } as const;

// The pale yellow lamp is lighting only, never a UI colour (spec section 4).
export const LAMP_LIGHT = '#FFE7B0';

export const sceneColours = {
  desk: palette.wood,
  phosphor: palette.red,
  wall: palette.black,
  lamp: LAMP_LIGHT,
  windowFrame: palette.black,
  accent: palette.orange,
  metal: palette.ash,
} as const;

export const CAMERA = { start: [0, 1.15, 4.4] as [number, number, number], fov: 34 };
export const CRT_SCREEN = [0, 0.62, 0.36] as [number, number, number];
