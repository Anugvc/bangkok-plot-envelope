import { devices, expect, test, type Page } from '@playwright/test';
import { PRESETS } from '../../src/app/presets';

// Red-team pass (06 §7): fast dragging, rapid toggles, a 390 px screen, a slow network, drawing.

type MapWin = { __map?: { loaded(): boolean; isMoving(): boolean; project(p: [number, number]): { x: number; y: number } } };

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}
async function ready(page: Page) {
  await page.waitForFunction(() => (window as unknown as MapWin).__map?.loaded() === true, null, { timeout: 60_000 });
}
async function settle(page: Page) {
  await page.waitForFunction(() => !(window as unknown as MapWin).__map?.isMoving(), null, { timeout: 10_000 });
  await page.waitForTimeout(300);
}
async function screenOf(page: Page, ll: [number, number]) {
  const box = (await page.getByTestId('map').boundingBox())!;
  const p = await page.evaluate((x) => (window as unknown as MapWin).__map!.project(x), ll);
  return { x: box.x + p.x, y: box.y + p.y };
}

test('fast dragging keeps the numbers live and throws nothing', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('./');
  await ready(page);
  await page.getByRole('button', { name: /^P1/ }).click();
  await settle(page);
  const v = await screenOf(page, PRESETS[0].plot[2]);
  await page.mouse.move(v.x, v.y);
  await page.mouse.down();
  for (let i = 0; i < 25; i++) await page.mouse.move(v.x + (i % 2 ? 60 : -40), v.y + (i % 3) * 15, { steps: 2 });
  await page.mouse.move(v.x + 20, v.y + 10, { steps: 2 });
  await page.mouse.up();
  await expect(page.getByTestId('site-area')).toContainText('m²');
  await expect(page.getByRole('tab')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('rapid preset, type, tab and switch changes end in a consistent state', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('./');
  await ready(page);
  for (const id of ['P1', 'P2', 'P3', 'P4', 'P2', 'P1', 'P4']) await page.getByRole('button', { name: new RegExp(`^${id}`) }).click();
  await expect(page.getByTestId('site-area')).toContainText('2,000 m²'); // P4
  for (let i = 0; i < 4; i++) {
    await page.getByTestId('building-type').click();
    await page.getByRole('option', { name: i % 2 ? /Office/ : /Condominium/ }).click();
    await page.getByRole('tab', { name: i % 2 ? /Low-rise/ : /High-rise/ }).click();
  }
  await page.getByRole('button', { name: /Assumption switches/ }).click();
  const switches = page.getByTestId('toggles').getByRole('switch');
  const n = await switches.count();
  for (let i = 0; i < n; i++) await switches.nth(i).click();
  for (let i = 0; i < n; i++) await switches.nth(i).click();
  await expect(page.getByTestId('design-D1')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a 390 px screen shows the bottom sheet without horizontal overflow', async ({ browser }) => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = collectErrors(page);
  await page.goto('./');
  await ready(page);
  await page.getByRole('button', { name: 'P1 · Sukhumvit frontage' }).click();
  await expect(page.getByRole('tab')).toHaveCount(2);
  await expect(page.getByTestId('design-D1')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole('button', { name: 'Site', exact: true }).click();
  await expect(page.getByTestId('edges')).toBeVisible();
  expect(errors).toEqual([]);
  await ctx.close();
});

test('a slow network shows a loading state, then the app', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: (1.5 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await page.goto('./');
  await expect(page.getByText('Loading data…')).toBeVisible();
  await ready(page);
  await page.getByRole('button', { name: /^P3/ }).click();
  await expect(page.getByRole('tab', { name: /High-rise/ })).toContainText('NOT PERMITTED');
});

test('drawing a new plot by clicking types its road edge from the register', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('./');
  await ready(page);
  await page.getByRole('button', { name: /^P1/ }).click(); // fly to Sukhumvit
  await settle(page);
  await page.getByRole('button', { name: /Reset/ }).click();
  await page.getByRole('button', { name: /^P1/ }).click();
  await settle(page);
  // Redraw P1's outline by hand, slightly inset, then close on the first point.
  const pts = await Promise.all(PRESETS[0].plot.map((ll) => screenOf(page, ll)));
  await page.getByRole('button', { name: /Draw new plot/ }).click();
  for (const p of pts) { await page.mouse.click(p.x, p.y); await page.waitForTimeout(120); }
  await page.mouse.click(pts[0].x, pts[0].y);
  await expect(page.getByTestId('edges')).toContainText('ถนนสุขุมวิท');
  await expect(page.getByRole('tab')).toHaveCount(2);
  expect(errors).toEqual([]);
});
