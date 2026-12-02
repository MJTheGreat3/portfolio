import { expect, test, type Page } from '@playwright/test';

const built = (page: Page) => page.getByRole('navigation', { name: 'Sections' });
const start = (page: Page) => page.getByRole('button', { name: 'Start: turn on the computer' }).first();

test('first visit shows the desk and an always-visible skip', async ({ page }) => {
  await page.goto('/?scene=still');
  await expect(page.locator('[data-scene]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeVisible();
  await expect(built(page)).toHaveCount(0);
});

test('Skip reaches the built page within 500 ms', async ({ page }) => {
  await page.goto('/?scene=still');
  await start(page).click();
  const t0 = Date.now();
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(built(page)).toBeVisible({ timeout: 500 });
  expect(Date.now() - t0).toBeLessThan(1500);
  await expect(page.getByRole('img', { name: 'Matt' })).toBeVisible();
  await expect(page.locator('[data-swarm]')).toHaveCount(0);
});

test('the full sequence builds the page and remembers the visit', async ({ page }) => {
  await page.goto('/?scene=still');
  await start(page).click();
  await expect(page.locator('[data-swarm]')).toHaveCount(1, { timeout: 8000 });
  await expect(built(page)).toBeVisible({ timeout: 15000 });
  expect(await page.evaluate(() => localStorage.getItem('matt.visited'))).toBe('1');
});

test('double click does not start two swarms', async ({ page }) => {
  await page.goto('/?scene=still');
  await start(page).dblclick();
  await expect(page.locator('[data-swarm]')).toHaveCount(1, { timeout: 8000 });
  await expect(page.locator('[data-phase="booting"]')).toHaveCount(0);
});

test('a second visit lands on the built page', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('matt.visited', '1'));
  await page.goto('/');
  await expect(built(page)).toBeVisible();
  await expect(page.locator('[data-scene]')).toHaveCount(0);
});

test('a hidden tab during the swarm still completes on return', async ({ page }) => {
  await page.goto('/?scene=still');
  await start(page).click();
  await expect(page.locator('[data-swarm]')).toHaveCount(1, { timeout: 8000 });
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
  await start(page).click();
  await expect(built(page)).toBeVisible({ timeout: 3000 });
  await expect(page.locator('[data-swarm]')).toHaveCount(0);
  await ctx.close();
});

test('replay intro from the dock goes back to the desk', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('matt.visited', '1'));
  await page.goto('/?scene=still');
  await page.getByRole('button', { name: 'Replay intro' }).click();
  await expect(page.locator('[data-scene]')).toBeVisible();
});
