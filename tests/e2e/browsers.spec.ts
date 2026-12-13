import { expect, test } from '@playwright/test';

// Anyone with the link: in each engine the tool either works fully or explains why it cannot.
test('opens: the 3D tool works, or a clear message explains why it cannot', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  const webgl2 = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  test.info().annotations.push({ type: 'webgl2', description: String(webgl2) });
  if (!webgl2) {
    await expect(page.getByTestId('no-webgl')).toBeVisible();
    return;
  }
  await page.waitForFunction(() => (window as unknown as { __map?: { loaded(): boolean } }).__map?.loaded() === true, null, { timeout: 60_000 });
  await page.getByRole('button', { name: /^P1/ }).click();
  await expect(page.getByRole('tab')).toHaveCount(2);
  await expect(page.getByTestId('design-D1')).toBeVisible();
  await expect(page.getByTestId('rules')).toBeVisible();
  await page.getByRole('tab', { name: /High-rise/ }).click();
  await expect(page.getByTestId('design-D2')).toBeVisible();
  expect(errors).toEqual([]);
});
