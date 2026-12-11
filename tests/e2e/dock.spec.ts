import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip intro' }).press('Enter'); // keyboard, so later focus() counts as :focus-visible
});

test('hovering an icon reveals its label', async ({ page }) => {
  const dock = page.getByRole('navigation', { name: 'Sections' });
  const label = dock.getByText('Projects', { exact: true });
  await expect(label).toBeHidden();
  await dock.getByRole('button', { name: 'Projects' }).hover();
  await expect(label).toBeVisible();
});

test('Tab reaches every dock control in order', async ({ page }) => {
  await page.getByRole('button', { name: 'Home' }).focus();
  const names = [await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '')];
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press('Tab');
    names.push(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? ''));
  }
  expect(names).toEqual(['Home', 'Projects', 'Experience', 'Skills', 'Beyond Code', 'Contact', 'Sound', 'Replay intro']);
});

test('focus shows the label too', async ({ page }) => {
  const dock = page.getByRole('navigation', { name: 'Sections' });
  await dock.getByRole('button', { name: 'Skills' }).focus();
  await expect(dock.getByText('Skills', { exact: true })).toBeVisible();
});

test('Enter on an icon marks it as the current section', async ({ page }) => {
  const btn = page.getByRole('button', { name: 'Experience' });
  await btn.focus();
  await page.keyboard.press('Enter');
  await expect(btn).toHaveAttribute('aria-current', 'true');
});

test('sound button toggles aria-pressed', async ({ page }) => {
  const btn = page.getByRole('button', { name: 'Sound' });
  const before = await btn.getAttribute('aria-pressed');
  await btn.click();
  await expect(btn).not.toHaveAttribute('aria-pressed', before!);
});

test('clicking a far section moves the selection once, without bouncing through the sections on the way', async ({ page }) => {
  const dock = page.getByRole('navigation', { name: 'Sections' });
  const seen = page.evaluate(
    () =>
      new Promise<string[]>((done) => {
        const names: string[] = [];
        const t0 = performance.now();
        const tick = () => {
          const name = document.querySelector('nav [aria-current="true"]')?.getAttribute('aria-label') ?? '';
          if (names[names.length - 1] !== name) names.push(name);
          if (performance.now() - t0 < 2500) requestAnimationFrame(tick);
          else done(names);
        };
        tick();
      }),
  );
  await dock.getByRole('button', { name: 'Contact' }).click();
  expect(await seen).toEqual(['Home', 'Contact']);
});

test('the selection bead travels with the scroll instead of racing ahead of it', async ({ page }) => {
  const dock = page.getByRole('navigation', { name: 'Sections' });
  await page.waitForTimeout(500);
  const track = page.evaluate(
    () =>
      new Promise<{ s: number; b: number }[]>((done) => {
        const out: { s: number; b: number }[] = [];
        const t0 = performance.now();
        const tick = () => {
          out.push({ s: scrollY, b: Number(document.querySelector('nav ellipse')?.getAttribute('cy') ?? 0) });
          if (performance.now() - t0 < 3000) requestAnimationFrame(tick);
          else done(out);
        };
        tick();
      }),
  );
  await dock.getByRole('button', { name: 'Contact' }).click();
  const frames = await track;
  const s0 = frames[0].s, s1 = frames[frames.length - 1].s;
  const b0 = frames[0].b, b1 = frames[frames.length - 1].b;
  expect(b1).toBeGreaterThan(b0 + 100); // it did travel down the dock
  // never back, beyond the few pixels of spring wobble as it settles on each icon
  for (let i = 1; i < frames.length; i++) expect(frames[i].b).toBeGreaterThanOrEqual(frames[i - 1].b - 4);
  const scrolled = (f: { s: number }) => (f.s - s0) / (s1 - s0);
  const travelled = (f: { b: number }) => (f.b - b0) / (b1 - b0);
  const halfway = frames.find((f) => scrolled(f) >= 0.5)!;
  expect(travelled(halfway)).toBeLessThan(0.9); // not already there while the page is only halfway
  const arrived = frames.findIndex((f) => travelled(f) >= 0.98);
  expect(scrolled(frames[arrived])).toBeGreaterThan(0.85); // arrives as the page does
});
