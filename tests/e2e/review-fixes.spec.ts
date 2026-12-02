import { expect, test } from '@playwright/test';

test('a WebGL context that fails to start falls back to the still scene', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === 'webgl2' || type === 'webgl') return null;
      return (orig as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof orig;
  });
  await page.goto('/?scene=3d');
  await expect(page.locator('[data-scene="still"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeVisible();
});

for (const vp of [{ width: 650, height: 900 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }]) {
  test(`dock never covers text at ${vp.width}x${vp.height}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: vp, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.addInitScript(() => localStorage.setItem('matt.visited', '1'));
    await page.goto('/');
    for (const id of ['home', 'projects', 'experience', 'skills', 'beyond', 'contact']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      const hits = await page.evaluate(() => {
        const d = document.querySelector('nav[aria-label="Sections"]')!.getBoundingClientRect();
        const o = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        return [...document.querySelectorAll('[data-content]')]
          .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && o(d, r); })
          .map((el) => (el.textContent ?? '').slice(0, 30));
      });
      expect(hits, `section ${id}`).toEqual([]);
    }
    await ctx.close();
  });
}

test('replay intro respects reduced motion', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('matt.visited', '1'));
  await page.goto('/');
  await page.getByRole('button', { name: 'Replay intro' }).click();
  await page.waitForTimeout(600);
  await expect(page.locator('[data-swarm]')).toHaveCount(0);
  await expect(page.locator('[data-phase="booting"]')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();
  await ctx.close();
});

test('phones get a short fade instead of the full intro', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto('/');
  await page.getByRole('button', { name: 'Start: turn on the computer' }).first().click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 3000 });
  await expect(page.locator('[data-swarm]')).toHaveCount(0);
  await ctx.close();
});
