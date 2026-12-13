import { expect, test } from '@playwright/test';

// M1 smoke test (06 §7). WP0 version: the page loads and the map canvas renders without console errors.
// WP5 extends it: preset P1 shows two design cards.
test('page loads with a map and no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await expect(page.getByTestId('map').locator('canvas')).toBeVisible();
  await page.waitForFunction(() => (window as unknown as { __map?: { loaded(): boolean } }).__map?.loaded() === true, null, { timeout: 30_000 });
  expect(errors).toEqual([]);
});
