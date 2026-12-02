import { expect, test } from '@playwright/test';

test('reduced motion uses the still scene', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('[data-scene="still"]')).toBeVisible();
  await expect(page.locator('[data-scene="3d"]')).toHaveCount(0);
  await ctx.close();
});

test('a phone viewport uses the still scene', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('[data-scene="still"]')).toBeVisible();
  await ctx.close();
});

test('losing the WebGL context switches to the still scene without a reload', async ({ page }) => {
  await page.goto('/?scene=3d');
  await expect(page.locator('[data-scene="3d"]')).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('matt:webgl-lost')));
  await expect(page.locator('[data-scene="still"]')).toBeVisible();
});

test('still hotspots are reachable by Tab and Enter activates them', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  const books = page.getByRole('button', { name: 'Books' });
  for (let i = 0; i < 12 && !(await books.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(books).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Beyond Code' })).toHaveAttribute('aria-current', 'true');
  await ctx.close();
});
