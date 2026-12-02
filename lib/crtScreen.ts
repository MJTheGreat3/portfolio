import type { IntroPhase } from './intro';
import { loadSheet } from './mascot/sprites';
import { palette } from './tokens';

const BOOT = ['MATT-OS BIOS v1.0', 'memory check ........ ok', 'loading ideas ....... ok', 'loading coffee ...... ok', 'booting matt_'];

// Head crop of the casual sprite (x 8..24, y 1..19), drawn as red phosphor.
function drawFace(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, blink: boolean) {
  const s = loadSheet('casual');
  const rows = s.frames['idle-0'].slice(1, 19).map((r) => r.slice(8, 24));
  const face = s.faces.happy;
  const ox = cx - (16 * scale) / 2;
  const oy = cy - (18 * scale) / 2;
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
  };
  const px = (x: number, y: number, ch: string) => {
    if (ch === '.') return;
    const l = Math.min(1, 0.35 + lum(s.palette[ch]) * 1.6);
    ctx.globalAlpha = l;
    ctx.fillStyle = palette.red;
    ctx.fillRect(ox + x * scale, oy + y * scale, scale - 1, scale - 1);
  };
  rows.forEach((r, y) => [...r].forEach((ch, x) => px(x, y, ch)));
  if (!blink) face.forEach((r, y) => [...r].forEach((ch, x) => px(x + 4, y + 11, ch)));
  ctx.globalAlpha = 1;
}

// Draws the CRT's red-phosphor screen for the current intro phase. t is seconds since the phase began.
export function drawCrtScreen(ctx: CanvasRenderingContext2D, w: number, h: number, phase: IntroPhase, t: number) {
  ctx.fillStyle = palette.black;
  ctx.fillRect(0, 0, w, h);
  ctx.font = `${Math.round(h / 14)}px ui-monospace, Menlo, monospace`;
  ctx.fillStyle = palette.red;
  ctx.shadowColor = palette.red;
  ctx.shadowBlur = 8;
  const lh = h / 11;
  if (phase === 'idle') {
    ctx.fillText('> click to start', w * 0.1, h * 0.5);
    if (Math.floor(t * 2) % 2 === 0) ctx.fillRect(w * 0.1 + ctx.measureText('> click to start ').width, h * 0.5 - lh * 0.7, lh * 0.5, lh * 0.8);
  } else if (phase === 'booting') {
    const n = Math.min(BOOT.length, Math.floor(t * 4) + 1);
    BOOT.slice(0, n).forEach((line, i) => ctx.fillText(line, w * 0.08, h * 0.18 + i * lh));
  } else {
    drawFace(ctx, w / 2, h / 2, Math.floor(h / 22), Math.floor(t * 0.6) % 5 === 4);
  }
  ctx.shadowBlur = 0;
  // scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
}
