import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

test('/cv.pdf is served and the Contact download link points to it', async ({ page, request }) => {
  const res = await request.get('/cv.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(page.locator('#contact a', { hasText: 'Download CV' })).toHaveAttribute('href', '/cv.pdf');
});

test('axe finds no serious or critical violations on the built page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await page.waitForTimeout(800);
  // the tagline's tube flickers on; check it once it holds steady
  await page.locator('#home [data-slot="tagline"] span').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`);
  expect(bad).toEqual([]);
});

test('axe finds no serious or critical violations on the first screen', async ({ page }) => {
  await page.goto('/?scene=still');
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`);
  expect(bad).toEqual([]);
});

test('every image is either decorative or labelled', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  const unlabelled = await page.evaluate(() =>
    [...document.querySelectorAll('img, svg[role="img"], canvas')]
      .filter((el) => el.getAttribute('aria-hidden') !== 'true' && !el.getAttribute('alt') && !el.getAttribute('aria-label') && !el.closest('[aria-hidden="true"], button[aria-label]'))
      .map((el) => el.outerHTML.slice(0, 80)),
  );
  expect(unlabelled).toEqual([]);
});

test('Olive Wood is never used as a text colour in any stylesheet', () => {
  const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.css') ? [p] : [];
  });
  const root = join(__dirname, '..', '..');
  const hits = [...walk(join(root, 'app')), ...walk(join(root, 'components'))].flatMap((f) =>
    readFileSync(f, 'utf8').split('\n').filter((l) => /(^|[^-])color:\s*var\(--wood\)/.test(l)).map((l) => `${f}: ${l.trim()}`),
  );
  expect(hits).toEqual([]);
});
