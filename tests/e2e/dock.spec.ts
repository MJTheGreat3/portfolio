import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Repeat visitor: land on the built page, past the intro.
  await page.addInitScript(() => localStorage.setItem('matt.visited', '1'));
  await page.goto('/');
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
