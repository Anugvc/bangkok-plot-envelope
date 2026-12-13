import { expect, test } from '@playwright/test';

// M1 smoke test (06 §7): the page loads, preset P1 shows both design cards, no console errors.
test('P1 shows the low-rise and high-rise designs without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('./');
  await expect(page.getByTestId('map').locator('canvas')).toBeVisible();
  await page.waitForFunction(() => (window as unknown as { __map?: { loaded(): boolean } }).__map?.loaded() === true, null, { timeout: 30_000 });

  await page.getByRole('button', { name: /^P1/ }).click();
  await expect(page.getByTestId('site-area')).toContainText('m²');
  await expect(page.getByRole('tab')).toHaveCount(2);
  await expect(page.getByTestId('design-D1')).toBeVisible();
  await expect(page.getByTestId('checks-D1').locator('li').first()).toBeVisible();

  await page.getByRole('tab', { name: /High-rise/ }).click();
  await expect(page.getByTestId('design-D2')).toBeVisible();
  await expect(page.getByTestId('checks-D2').locator('li').first()).toBeVisible();

  expect(errors).toEqual([]);
});
