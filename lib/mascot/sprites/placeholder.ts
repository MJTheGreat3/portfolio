import type { Outfit } from '../../sections';
import type { SpriteSheet } from './types';

// Placeholder character built from rectangles, so the engine works before the real art (Task 9) exists.
const W = 32;
const H = 48;

type Grid = string[][];
const blank = (): Grid => Array.from({ length: H }, () => Array(W).fill('.'));
function rect(g: Grid, x: number, y: number, w: number, h: number, ch: string) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (j >= 0 && j < H && i >= 0 && i < W) g[j][i] = ch;
}
const rows = (g: Grid) => g.map((r) => r.join(''));

const outfitColours: Record<Outfit, { top: string; bottom: string; shoes: string; accent: string }> = {
  casual: { top: '#2b2f3a', bottom: '#3a3f4c', shoes: '#d9d4c8', accent: '#8a6bd1' },
  hoodie: { top: '#4b3b6b', bottom: '#23252c', shoes: '#e6e1d6', accent: '#ACBDBA' },
  basketball: { top: '#F58200', bottom: '#F58200', shoes: '#f2efe8', accent: '#06070E' },
  professional: { top: '#24365e', bottom: '#1b2235', shoes: '#1a1410', accent: '#cfd6da' },
  holiday: { top: '#ece3d2', bottom: '#e8705e', shoes: '#7A542E', accent: '#3a3a3a' },
};

type Pose = { dy: number; headDy: number; armsUp: number; legsTuck: boolean; swayL: number; swayR: number };

function body(o: Outfit, p: Pose): string[] {
  const g = blank();
  const y = 2 + p.dy;
  const hy = y + p.headDy;
  // hair quiff, head, beard
  rect(g, 10, hy, 12, 4, 'k');
  rect(g, 9, hy + 1, 2, 3, 'k');
  rect(g, 10, hy + 4, 12, 9, 's');
  rect(g, 10, hy + 10, 12, 4, 'b');
  rect(g, 13, hy + 11, 6, 1, 's');
  // neck and chain
  rect(g, 14, y + 14, 4, 2, 's');
  rect(g, 12, y + 16, 8, 1, 'c');
  // torso
  rect(g, 8, y + 16, 16, 14, 't');
  rect(g, 12, y + 17, 8, 1, 'c');
  if (o === 'professional') rect(g, 14, y + 17, 4, 12, 'n');
  if (o === 'holiday') for (let i = 0; i < 4; i++) rect(g, 10 + i * 4, y + 19 + (i % 2) * 4, 2, 2, 'a');
  if (o === 'basketball') rect(g, 13, y + 20, 6, 5, 'a');
  // arms
  const armY = y + 17 - p.armsUp * 6;
  rect(g, 5 + p.swayL, armY, 3, 12, 't');
  rect(g, 24 + p.swayR, armY, 3, 12, 't');
  rect(g, 5 + p.swayL, armY + 12, 3, 2, 's');
  rect(g, 24 + p.swayR, armY + 12, 3, 2, 's');
  rect(g, 24 + p.swayR, armY + 10, 3, 2, 'w');
  // legs and shoes
  const legH = p.legsTuck ? 8 : 12;
  rect(g, 10, y + 30, 5, legH, 'p');
  rect(g, 17, y + 30, 5, legH, 'p');
  if (o === 'holiday' || o === 'basketball') rect(g, 10, y + 36, 12, legH - 6, 's');
  rect(g, 9, y + 30 + legH, 7, 2, 'f');
  rect(g, 16, y + 30 + legH, 7, 2, 'f');
  return rows(g);
}

const P = (over: Partial<Pose> = {}): Pose => ({ dy: 0, headDy: 0, armsUp: 0, legsTuck: false, swayL: 0, swayR: 0, ...over });

function face(kind: 'neutral' | 'happy' | 'surprised' | 'thinking'): string[] {
  // 12 x 5 overlay on the face: aviators row, then mouth
  const glasses = 'ggggg..ggggg';
  const mouths = { neutral: '....mmmm....', happy: '...m....m...', surprised: '.....mm.....', thinking: '......mmm...' };
  const second = { neutral: '............', happy: '....mmmm....', surprised: '.....mm.....', thinking: '............' };
  return [glasses, 'ggggg..ggggg', '............', mouths[kind], second[kind]];
}

export function placeholderSheet(o: Outfit): SpriteSheet {
  const c = outfitColours[o];
  return {
    w: W,
    h: H,
    fps: 6,
    faceAt: [10, 7],
    palette: {
      k: '#17110d', s: '#8a5a3c', b: '#24180f', c: '#cfd6da', w: o === 'professional' ? '#cfd6da' : '#c9b48a',
      t: c.top, p: c.bottom, f: c.shoes, a: c.accent, n: '#0d0f14', g: '#11151d', m: '#3a1f17',
    },
    frames: {
      'idle-0': body(o, P()),
      'idle-1': body(o, P({ dy: 1 })),
      'look-0': body(o, P()),
      'nod-0': body(o, P({ headDy: 1 })),
      'nod-1': body(o, P()),
      'shrug-0': body(o, P({ armsUp: 1 })),
      'dance-0': body(o, P({ armsUp: 1, swayL: -1 })),
      'dance-1': body(o, P({ dy: 1, swayR: 1 })),
      'dance-2': body(o, P({ armsUp: 1, swayR: 1 })),
      'dance-3': body(o, P({ dy: 1, swayL: -1 })),
      'hop-0': body(o, P({ legsTuck: true, dy: -2 })),
      'hop-1': body(o, P({ dy: 1 })),
      'walk-0': body(o, P({ swayL: 1, swayR: 1 })),
      'walk-1': body(o, P({ dy: 1 })),
    },
    faces: { neutral: face('neutral'), happy: face('happy'), surprised: face('surprised'), thinking: face('thinking') },
  };
}
