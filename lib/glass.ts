// Liquid glass: where the backdrop is sampled from, for each pixel of a rounded rectangle.
// Inside the rim nothing bends; across the rim the sample point pulls inward, strongest at the edge,
// so the backdrop appears to wrap around the glass like light through a thick lens.

/** Offset in -1..1 (x, y) for pixel (x, y) of a w×h rounded rect with corner radius r and rim width rim. */
export function lensOffset(x: number, y: number, w: number, h: number, r: number, rim: number): [number, number] {
  const px = x + 0.5 - w / 2;
  const py = y + 0.5 - h / 2;
  const qx = Math.abs(px) - (w / 2 - r);
  const qy = Math.abs(py) - (h / 2 - r);
  // Signed distance to the outline (negative inside) and the outward normal.
  let dist: number;
  let nx: number;
  let ny: number;
  if (qx > 0 && qy > 0) {
    const len = Math.hypot(qx, qy);
    dist = len - r;
    nx = (qx / len) * Math.sign(px);
    ny = (qy / len) * Math.sign(py);
  } else if (qx > qy) {
    dist = qx - r;
    nx = Math.sign(px);
    ny = 0;
  } else {
    dist = qy - r;
    nx = 0;
    ny = Math.sign(py);
  }
  const depth = -dist;
  if (depth >= rim) return [0, 0];
  const t = 1 - Math.max(depth, 0) / rim;
  const mag = t * t; // convex profile: gentle inside, steep at the edge
  return [-nx * mag + 0, -ny * mag + 0];
}

/** RGBA pixels of the displacement map: red carries x, green carries y, 128 means no shift. */
export function lensMap(w: number, h: number, r: number, rim: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [dx, dy] = lensOffset(x, y, w, h, r, rim);
      const i = (y * w + x) * 4;
      out[i] = 128 + dx * 127;
      out[i + 1] = 128 + dy * 127;
      out[i + 2] = 128;
      out[i + 3] = 255;
    }
  }
  return out;
}
