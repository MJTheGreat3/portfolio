export type TierInput = {
  width: number;
  reducedMotion: boolean;
  webgl: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  fps?: number;
};

export type Tier = 'full' | 'still';

// Any one weak signal selects the still scene (spec section 12).
export function detectTier(i: TierInput): Tier {
  if (i.reducedMotion || !i.webgl || i.width < 600) return 'still';
  if (i.deviceMemory !== undefined && i.deviceMemory < 4) return 'still';
  if (i.hardwareConcurrency !== undefined && i.hardwareConcurrency < 4) return 'still';
  if (i.fps !== undefined && i.fps < 40) return 'still';
  return 'full';
}

export function probeFps(ms = 500): Promise<number> {
  return new Promise((resolve) => {
    let frames = 0;
    const start = performance.now();
    const step = (t: number) => {
      frames++;
      if (t - start < ms) requestAnimationFrame(step);
      else resolve((frames * 1000) / (t - start));
    };
    requestAnimationFrame(step);
  });
}

export function readTierInput(): Omit<TierInput, 'fps'> {
  const nav = navigator as Navigator & { deviceMemory?: number };
  let webgl = false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    webgl = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // release the probe context
  } catch {
    webgl = false;
  }
  return {
    width: window.innerWidth,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    webgl,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
  };
}
