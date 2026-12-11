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

function segment(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, h: number, t: number) {
  const half = h / 2;
  const box: Record<string, [number, number, number, number]> = {
    a: [x + t, y, w - 2 * t, t],
    g: [x + t, y + half - t / 2, w - 2 * t, t],
    d: [x + t, y + h - t, w - 2 * t, t],
    f: [x, y + t, t, half - 1.5 * t],
    b: [x + w - t, y + t, t, half - 1.5 * t],
    e: [x, y + half + t / 2, t, half - 1.5 * t],
    c: [x + w - t, y + half + t / 2, t, half - 1.5 * t],
  };
  const [bx, by, bw, bh] = box[s];
  ctx.fillRect(bx, by, bw, bh);
}

// Red LED digits with faint unlit segments, drawn on a transparent canvas sized to the clock display.
export function drawClock(ctx: CanvasRenderingContext2D, w: number, h: number, now: Date) {
  ctx.clearRect(0, 0, w, h);
  const digits = clockDigits(now);
  const dh = h * 0.62;
  const dw = dh * 0.52;
  const t = dw * 0.17;
  const gap = dw * 0.32;
  const colon = dw * 0.45;
  const total = dw * 4 + gap * 3 + colon;
  let x = (w - total) / 2;
  const y = (h - dh) / 2;

  ctx.save();
  ctx.transform(1, 0, -0.08, 1, dh * 0.04, 0); // slight forward lean, like a real LED face
  for (let i = 0; i < 4; i++) {
    const lit = SEGMENTS[digits[i]];
    for (const s of 'abcdefg') {
      const on = lit.includes(s);
      ctx.fillStyle = on ? palette.red : 'rgba(246,56,77,0.07)';
      ctx.shadowColor = palette.red;
      ctx.shadowBlur = on ? t * 1.6 : 0;
      segment(ctx, s, x, y, dw, dh, t);
    }
    x += dw + (i === 1 ? colon + gap : gap);
    if (i === 1 && now.getSeconds() % 2 === 0) {
      ctx.fillStyle = palette.red;
      ctx.shadowBlur = t * 1.6;
      const cx = x - gap - colon / 2 - t / 2;
      ctx.fillRect(cx, y + dh * 0.28, t, t);
      ctx.fillRect(cx, y + dh * 0.66, t, t);
    }
  }
  ctx.restore();
}
