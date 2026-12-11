import { expect, test, type Page } from '@playwright/test';

const built = (page: Page) => page.getByRole('navigation', { name: 'Sections' });
// In the 3D scene the Start button is visually hidden (keyboard access), so click it programmatically.
const start = (page: Page) => ({
  click: async () => { await page.locator('[data-scene="3d"]').waitFor(); await page.getByRole('button', { name: 'Start: turn on the computer' }).first().dispatchEvent('click'); },
  dblclick: async () => { await page.locator('[data-scene="3d"]').waitFor(); const b = page.getByRole('button', { name: 'Start: turn on the computer' }).first(); await b.dispatchEvent('click'); await b.dispatchEvent('click'); },
});

test('first visit shows the desk and an always-visible skip', async ({ page }) => {
  await page.goto('/?scene=still');
  await expect(page.locator('[data-scene]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeVisible();
  await expect(built(page)).toHaveCount(0);
});

test('Skip reaches the built page within 500 ms', async ({ page }) => {
  await page.goto('/?scene=3d');
  await start(page).click();
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(built(page)).toBeVisible({ timeout: 500 });
  await expect(page.getByRole('img', { name: 'Matt' })).toBeVisible();
  await expect(page.locator('[data-swarm]')).toHaveCount(0);
});

test('the full sequence builds the page', async ({ page }) => {
  await page.goto('/?scene=3d');
  await start(page).click();
  await expect(page.locator('[data-swarm]')).toHaveCount(1, { timeout: 20000 });
  await expect(built(page)).toBeVisible({ timeout: 15000 });
});

test('double click does not start two swarms', async ({ page }) => {
  await page.goto('/?scene=3d');
  await start(page).dblclick();
  await expect(page.locator('[data-swarm]')).toHaveCount(1, { timeout: 20000 });
  await expect(page.locator('[data-phase="booting"]')).toHaveCount(0);
});

test('a reload goes back to the desk after a full visit', async ({ page }) => {
  await page.goto('/?scene=still');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(built(page)).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-scene]')).toBeVisible();
  await expect(built(page)).toHaveCount(0);
});

test('a hidden tab during the swarm still completes on return', async ({ page }) => {
  await page.goto('/?scene=3d');
  await start(page).click();
  await expect(page.locator('[data-swarm]')).toHaveCount(1, { timeout: 20000 });
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(built(page)).toBeVisible({ timeout: 15000 });
});

test('reduced motion skips the swarm', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await page.getByRole('button', { name: 'Start: turn on the computer' }).first().click();
  await expect(built(page)).toBeVisible({ timeout: 3000 });
  await expect(page.locator('[data-swarm]')).toHaveCount(0);
  await ctx.close();
});

test('replay intro from the dock goes back to the desk', async ({ page }) => {
  await page.goto('/?scene=still');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await page.getByRole('button', { name: 'Replay intro' }).click();
  await expect(page.locator('[data-scene]')).toBeVisible();
});

const diveAt = (page: Page) => page.locator('[data-scene="3d"]').evaluate((el) => Number((el as HTMLElement).style.getPropertyValue('--dive') || 0));
const scroll = async (page: Page, dy: number, times: number) => {
  for (let i = 0; i < times; i++) { await page.mouse.wheel(0, dy); await page.waitForTimeout(16); }
};

test('scrolling dives through the CRT into the page', async ({ page }) => {
  await page.goto('/?scene=3d');
  await page.locator('[data-scene="3d"]').waitFor();
  await page.locator('[data-loader]').waitFor({ state: 'detached', timeout: 20000 });
  await page.mouse.move(640, 360);
  await scroll(page, 120, 24);
  await expect(page.locator('[data-swarm]')).toHaveCount(1, { timeout: 20000 });
  await expect(built(page)).toBeVisible({ timeout: 15000 });
});

test('scrolling back up reverses the dive', async ({ page }) => {
  await page.goto('/?scene=3d');
  await page.locator('[data-scene="3d"]').waitFor();
  await page.locator('[data-loader]').waitFor({ state: 'detached', timeout: 20000 });
  await page.mouse.move(640, 360);
  await scroll(page, 120, 8);
  await expect.poll(() => diveAt(page)).toBeGreaterThan(0.3);
  await scroll(page, -120, 8);
  await expect.poll(() => diveAt(page)).toBeLessThan(0.05);
  await expect(built(page)).toHaveCount(0);
});

test('a loading screen covers the desk until it has drawn, then the lamp reveals it', async ({ page }) => {
  await page.goto('/?scene=still');
  await expect(page.locator('[data-loader]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeVisible();
  await expect(page.locator('[data-loader]')).toHaveAttribute('data-state', 'reveal', { timeout: 15000 });
  await expect(page.locator('[data-loader]')).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator('[data-scene="still"]')).toBeVisible();
});
