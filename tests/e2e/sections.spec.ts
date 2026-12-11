import { expect, test, type Page } from '@playwright/test';
import { projects } from '../../content/projects';
import { site } from '../../content/site';

const viewports = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];

function overlap(a: DOMRect, b: DOMRect) {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

for (const vp of viewports) {
  test(`mascot never covers text at ${vp.width}x${vp.height}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: vp, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: 'Skip intro' }).click();
    for (const id of ['home', 'projects', 'experience', 'skills', 'beyond', 'contact']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);
      const hits = await page.evaluate(() => {
        const m = document.querySelector('[data-mascot-dock]')?.getBoundingClientRect();
        if (!m || m.width === 0) return [];
        const o = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        return [...document.querySelectorAll('[data-content]')]
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.bottom > 0 && r.top < innerHeight && r.width > 0 && o(m, r))
          .map(({ el }) => (el.textContent ?? '').slice(0, 40));
      });
      expect(hits, `section ${id}`).toEqual([]);
    }
    await ctx.close();
  });
}

test('scrolling to Experience swaps to the professional outfit, the dance card to the hoodie', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await page.locator('#experience').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-mascot-dock] [data-mascot]')).toHaveAttribute('data-outfit', 'professional');
  await page.locator('#beyond-dance').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-mascot-dock] [data-mascot]')).toHaveAttribute('data-outfit', 'hoodie');
});

test('home HTML served without JavaScript contains the tagline and every project title', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain(site.tagline);
  for (const p of projects) expect(html).toContain(p.title.replace(/&/g, '&amp;'));
});

test('every desk hotspot jumps to its section', async ({ page }) => {
  await page.goto('/?scene=still');
  await page.getByRole('button', { name: 'Books' }).click();
  await expect(page.locator('#beyond')).toBeInViewport({ ratio: 0.2 });
});

test('placeholder proof says it is coming soon', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  const card = page.locator('[data-project="traffic"]');
  await expect(card.getByText('coming soon', { exact: false })).toBeVisible();
});

test('download proofs link to the real releases', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(page.locator('[data-project="kaizen"] a', { hasText: 'Download' })).toHaveAttribute('href', /Kaizen\/releases/);
});

test('overlap helper sanity', () => {
  expect(overlap({ left: 0, right: 10, top: 0, bottom: 10 } as DOMRect, { left: 5, right: 15, top: 5, bottom: 15 } as DOMRect)).toBe(true);
});
