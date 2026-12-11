import type { Outfit } from '../../sections';
import type { SpriteSheet } from './types';

// Matt's mascot, drawn from his photos: voluminous wavy quiff, trimmed full beard, aviators, silver chain, watch.
// Low resolution on purpose (32x52): a stylised character, not a likeness that could be traced back to a photo.
const W = 32;
const H = 52;
const HX = 8; // head left
const HY = 1; // head top

// 16 x 18 head with eyes, brows and ears. Mouth is left to the face overlay.
const HEAD = [
  '....kkkhkkkkhk..',
  '..kkkkhkkkhkkkk.',
  '.kkkhkkkhkkkhkkk',
  '.kkkkkhkkkkkkkk.',
  '.kkssssssskkkkk.',
  '.kssssssssssssk.',
  '.sskkksssskkkss.',
  'SsssiessssiesssS',
  'SsssiisSSsiisssS',
  '.ssssssSSssssss.',
  '..sssssSSsssss..',
  '..sbbbbbbbbbbs..',
  '..bbbbbbbbbbbb..',
  '...bbbbbbbbbb...',
  '....bbbbbbbb....',
  '.....bbbbbb.....',
  '......bbbb......',
  '.....ssssss.....',
];

// Pompadour crest that sits one row above the head.
const HAIR_TOP = ['......kkkkhkk...'];

// Aviators, pasted over the eyes only for the outfits that wear them.
const GLASSES = [
  '.GGGGGGGGGGGGGG.',
  '.GLgggG..GLgggG.',
  '.GggggG..GggggG.',
  '..GGGG....GGGG..',
];

type Grid = string[][];
const blank = (): Grid => Array.from({ length: H }, () => Array(W).fill('.'));
function rect(g: Grid, x: number, y: number, w: number, h: number, ch: string) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (j >= 0 && j < H && i >= 0 && i < W) g[j][i] = ch;
}
function paste(g: Grid, rows: string[], ox: number, oy: number) {
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') rect(g, ox + x, oy + y, 1, 1, ch); }));
}

// stride: 1 lifts the left foot, -1 the right, mid-step
type Pose = { dy: number; headDy: number; armsUp: number; legsTuck: boolean; swayL: number; swayR: number; lean: number; stride: number };
const P = (o: Partial<Pose> = {}): Pose => ({ dy: 0, headDy: 0, armsUp: 0, legsTuck: false, swayL: 0, swayR: 0, lean: 0, stride: 0, ...o });

type Look = {
  colours: Record<string, string>;
  longSleeves: boolean;
  bareLegs: boolean;
  sunglasses: boolean;
  torso(g: Grid, y: number): void;
  extras?(g: Grid, y: number, hy: number): void;
};

const looks: Record<Outfit, Look> = {
  casual: {
    colours: { t: '#262a33', T: '#1c1f27', v: '#7d5bc4', o: '#F58200', p: '#2d3646', f: '#e9e5dc', w: '#c9b48a' },
    longSleeves: false,
    bareLegs: false,
    sunglasses: false,
    torso(g, y) {
      // purple wing print with a small orange word, like his favourite tee (no licensed logo)
      rect(g, 10, y + 22, 3, 1, 'v'); rect(g, 19, y + 22, 3, 1, 'v');
      rect(g, 11, y + 23, 3, 1, 'v'); rect(g, 18, y + 23, 3, 1, 'v');
      rect(g, 12, y + 24, 8, 1, 'v');
      rect(g, 13, y + 25, 6, 1, 'o');
    },
  },
  hoodie: {
    colours: { t: '#3b2f55', T: '#2c2342', d: '#ACBDBA', p: '#16181e', f: '#e9e5dc', w: '#c9b48a' },
    longSleeves: true,
    bareLegs: false,
    sunglasses: false,
    torso(g, y) {
      rect(g, 10, y + 17, 12, 2, 'T'); // hood folded round the neck
      rect(g, 14, y + 19, 1, 4, 'd'); rect(g, 17, y + 19, 1, 4, 'd'); // drawstrings
      rect(g, 11, y + 26, 10, 1, 'T'); rect(g, 11, y + 26, 1, 4, 'T'); rect(g, 20, y + 26, 1, 4, 'T'); // pocket
    },
  },
  basketball: {
    colours: { t: '#552583', T: '#3f1b62', x: '#FDB927', p: '#552583', f: '#f2efe8', w: '#c9b48a' },
    longSleeves: false,
    bareLegs: true,
    sunglasses: false,
    torso(g, y) {
      rect(g, 8, y + 17, 2, 12, 'x'); rect(g, 22, y + 17, 2, 12, 'x'); // armholes
      rect(g, 12, y + 17, 8, 1, 'x'); // collar
      for (const x of [13, 17]) paste(g, ['xxx', '..x', '..x', '.x.', '.x.'], x, y + 21); // number 77
    },
    extras(g, y, hy) {
      rect(g, 10, y + 31, 1, 6, 'x'); rect(g, 21, y + 31, 1, 6, 'x'); // shorts stripe
    },
  },
  professional: {
    colours: { t: '#22365f', T: '#18284a', n: '#0d0f14', p: '#1b2742', f: '#2a1a10', w: '#d7dde0', W: '#ffffff' },
    longSleeves: true,
    bareLegs: false,
    sunglasses: true,
    torso(g, y) {
      rect(g, 13, y + 17, 6, 12, 'n'); // dark shirt
      rect(g, 12, y + 17, 1, 7, 'T'); rect(g, 19, y + 17, 1, 7, 'T'); // lapels
      rect(g, 11, y + 18, 1, 4, 'T'); rect(g, 20, y + 18, 1, 4, 'T');
      rect(g, 20, y + 23, 2, 1, 'T'); // pocket
    },
  },
  holiday: {
    colours: { t: '#ece3d2', T: '#d6cbb6', y: '#3a3530', p: '#e8705e', f: '#7A542E', w: '#c9b48a' },
    longSleeves: false,
    bareLegs: true,
    sunglasses: true,
    torso(g, y) {
      // palm print
      for (const [x, j] of [[10, 21], [14, 24], [19, 20], [11, 27], [18, 27], [21, 24]]) {
        rect(g, x, y + j, 1, 2, 'y'); rect(g, x - 1, y + j - 1, 1, 1, 'y'); rect(g, x + 1, y + j - 1, 1, 1, 'y');
      }
      rect(g, 15, y + 17, 2, 3, 's'); // open collar
    },
  },
};

const base = { k: '#15100c', h: '#4a3a2e', s: '#7a4a2e', S: '#5e3822', b: '#1d140e', g: '#141a26', G: '#59626b', L: '#7f8fa3', i: '#120c09', c: '#cfd6da', m: '#8a4636', e: '#efe7da' };

function frame(o: Outfit, p: Pose): string[] {
  const L = looks[o];
  const g = blank();
  const y = p.dy;
  const hy = HY + y + p.headDy;
  // torso
  rect(g, 8, y + 17, 16, 13, 't');
  rect(g, 22, y + 18, 2, 11, 'T');
  // chain
  rect(g, 12, y + 17, 1, 2, 'c'); rect(g, 19, y + 17, 1, 2, 'c'); rect(g, 13, y + 19, 6, 1, 'c');
  L.torso(g, y);
  // arms: sleeve then forearm
  const ay = y + 17 - p.armsUp * 7;
  const sleeve = L.longSleeves ? 11 : 5;
  for (const [x, sway] of [[5, p.swayL], [24, p.swayR]] as const) {
    rect(g, x + sway, ay, 3, 13, 's');
    rect(g, x + sway, ay, 3, sleeve, 't');
  }
  rect(g, 24 + p.swayR, ay + 10, 3, 2, 'w'); // watch on the left wrist (his right in the photos)
  if (o === 'professional') rect(g, 25 + p.swayR, ay + 10, 1, 1, 'W'); // steel glint
  // legs
  const legH = p.legsTuck ? 9 : 14;
  const lh = legH - (p.stride > 0 ? 2 : 0);
  const rh = legH - (p.stride < 0 ? 2 : 0);
  rect(g, 10, y + 30, 5, lh, 'p');
  rect(g, 17, y + 30, 5, rh, 'p');
  if (L.bareLegs) { rect(g, 10, y + 37, 5, lh - 7, 's'); rect(g, 17, y + 37, 5, rh - 7, 's'); }
  rect(g, 9, y + 30 + lh, 6, 2, 'f');
  rect(g, 17, y + 30 + rh, 6, 2, 'f');
  // head last so the beard sits over the collar
  paste(g, HAIR_TOP, HX + p.lean, hy - 1);
  paste(g, HEAD, HX + p.lean, hy);
  if (L.sunglasses) paste(g, GLASSES, HX + p.lean, hy + 6);
  L.extras?.(g, y, hy);
  return g.map((r) => r.join(''));
}

// Matt approved mouths A (none), B (thin line), C (teeth) and E (smirk); D (open grin) is out.
const FACES = {
  neutral: ['........', '........'],
  happy: ['........', '..eeee..'],
  surprised: ['........', '..mmmm..'],
  thinking: ['......m.', '..mmmm..'],
};

const poses: Record<string, Pose> = {
  'idle-0': P(), 'idle-1': P({ dy: 1 }),
  'look-0': P({ lean: 1 }), 'look-1': P({ lean: -1 }),
  'nod-0': P({ headDy: 1 }), 'nod-1': P(),
  'shrug-0': P({ armsUp: 1, headDy: 1 }),
  'dance-0': P({ armsUp: 1, swayL: -1 }), 'dance-1': P({ dy: 1, swayR: 1, lean: 1 }),
  'dance-2': P({ armsUp: 1, swayR: 1 }), 'dance-3': P({ dy: 1, swayL: -1, lean: -1 }),
  'hop-0': P({ legsTuck: true, dy: -3 }), 'hop-1': P({ dy: 1 }),
  'walk-0': P({ stride: 1, swayL: 1, swayR: 1 }), 'walk-1': P({ dy: -1 }),
  'walk-2': P({ stride: -1, swayL: -1, swayR: -1 }), 'walk-3': P({ dy: -1 }),
};

export function mattSheet(o: Outfit): SpriteSheet {
  const frames: Record<string, string[]> = {};
  const faceOffsets: Record<string, [number, number]> = {};
  for (const [name, p] of Object.entries(poses)) {
    frames[name] = frame(o, p);
    faceOffsets[name] = [p.lean, p.dy + p.headDy];
  }
  return {
    w: W,
    h: H,
    fps: 6,
    faceAt: [HX + 4, HY + 12],
    faceOffsets,
    palette: { ...base, ...looks[o].colours },
    frames,
    faces: FACES,
  };
}
