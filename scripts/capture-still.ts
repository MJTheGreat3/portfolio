// Renders the 3D desk at its resting camera and saves it as the still fallback.
// Usage: pnpm build && pnpm start -p 3100 & ; pnpm dlx tsx scripts/capture-still.ts
import { chromium } from '@playwright/test';

const url = process.env.URL ?? 'http://localhost:3100/?scene=3d';

async function main() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  await page.goto(url);
  await page.waitForSelector('[data-scene="3d"] canvas');
  await page.waitForTimeout(5000); // let the camera settle and the shadows draw
  await page.locator('[data-scene="3d"] canvas').screenshot({ path: 'public/scene-still.jpg', type: 'jpeg', quality: 82 });
  await browser.close();
}

void main();
