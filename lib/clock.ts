import { palette } from './tokens';

// Seven-segment map: a top, b top-right, c bottom-right, d bottom, e bottom-left, f top-left, g middle.
export const SEGMENTS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', ' ': '',
};

// A 12-hour bedside clock: no leading zero on the hour.
export function clockDigits(d: Date): string {
  const h = d.getHours() % 12 || 12;
  return `${h < 10 ? ' ' : ''}${h}${String(d.getMinutes()).padStart(2, '0')}`;
}

type Pt = [number, number];

// Projective map from the unit square onto a quad (TL, TR, BR, BL), so flat digits follow the display's perspective.
export function squareToQuad([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: Pt[]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const h = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  return (u: number, v: number): Pt => {
    const w = g * u + h * v + 1;
    return [(a * u + b * v + x0) / w, (d * u + e * v + y0) / w];
  };
}

// Red LED digits with faint unlit segments, warped onto `quad` (canvas pixels) on a transparent canvas.
export function drawClock(ctx: CanvasRenderingContext2D, w: number, h: number, now: Date, quad: Pt[]) {
  ctx.clearRect(0, 0, w, h);
  const map = squareToQuad(quad);
  // Lay the digits out in a flat 300 x 100 face, then map each segment's corners through the perspective.
  const FW = 300, FH = 100;
  const dh = FH * 0.6, dw = dh * 0.52, t = dw * 0.17, gap = dw * 0.32, colon = dw * 0.45;
  const top = (FH - dh) / 2;
  const quadAt = (x: number, y: number, qw: number, qh: number) => {
    ctx.beginPath();
    for (const [px, py] of [[x, y], [x + qw, y], [x + qw, y + qh], [x, y + qh]]) {
      const [mx, my] = map(px / FW, py / FH);
      ctx.lineTo(mx, my);
    }
    ctx.fill();
  };
  const half = dh / 2;
  const seg: Record<string, (x: number) => void> = {
    a: (x) => quadAt(x + t, top, dw - 2 * t, t),
    g: (x) => quadAt(x + t, top + half - t / 2, dw - 2 * t, t),
    d: (x) => quadAt(x + t, top + dh - t, dw - 2 * t, t),
    f: (x) => quadAt(x, top + t, t, half - 1.5 * t),
    b: (x) => quadAt(x + dw - t, top + t, t, half - 1.5 * t),
    e: (x) => quadAt(x, top + half + t / 2, t, half - 1.5 * t),
    c: (x) => quadAt(x + dw - t, top + half + t / 2, t, half - 1.5 * t),
  };

  const digits = clockDigits(now);
  let x = (FW - (dw * 4 + gap * 3 + colon)) / 2;
  ctx.shadowColor = palette.red;
  for (let i = 0; i < 4; i++) {
    const lit = SEGMENTS[digits[i]];
    for (const s of 'abcdefg') {
      const on = lit.includes(s);
      ctx.fillStyle = on ? 'rgba(246,56,77,0.8)' : 'rgba(246,56,77,0.06)';
      ctx.shadowBlur = on ? h * 0.03 : 0;
      seg[s](x);
    }
    x += dw + (i === 1 ? colon + gap : gap);
    if (i === 1 && now.getSeconds() % 2 === 0) {
      ctx.fillStyle = 'rgba(246,56,77,0.8)';
      ctx.shadowBlur = h * 0.03;
      const cx = x - gap - colon / 2 - t / 2;
      quadAt(cx, top + dh * 0.28, t, t);
      quadAt(cx, top + dh * 0.66, t, t);
    }
  }
  ctx.shadowBlur = 0;
}
