import type { Face, MascotState } from '../machine';

// One char per pixel; '.' is transparent, every other char is a key of `palette`.
export type SpriteSheet = {
  w: number;
  h: number;
  palette: Record<string, string>;
  frames: Record<string, string[]>; // `${state}-${n}`
  faces: Record<Face, string[]>; // overlay drawn at faceAt on every frame
  faceAt: [number, number];
  faceOffsets?: Record<string, [number, number]>; // per frame, follows the head as it moves
  fps: number;
};

export const STATES: MascotState[] = ['idle', 'look', 'nod', 'shrug', 'dance', 'hop', 'walk'];
export const FACES: Face[] = ['neutral', 'happy', 'surprised', 'thinking'];
