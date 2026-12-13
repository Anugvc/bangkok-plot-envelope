import { expect, test } from '@playwright/test';

// Run with WebGL switched off: the page must explain what to do, not stay blank.
test('without WebGL the page explains what to do', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByTestId('no-webgl')).toBeVisible();
  await expect(page.getByTestId('no-webgl')).toContainText('hardware acceleration');
});
