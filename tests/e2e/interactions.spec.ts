import { expect, test, type Page } from '@playwright/test';
import { PRESETS } from '../../src/app/presets';

// M2 E2E suite (06 §7). Tests that need the real engine skip themselves while the stub runs.

type MapWin = { __map?: { loaded(): boolean; isMoving(): boolean; project(p: [number, number]): { x: number; y: number } } };

async function open(page: Page, presetId: string) {
  await page.goto('./');
  await page.waitForFunction(() => (window as unknown as MapWin).__map?.loaded() === true, null, { timeout: 30_000 });
  await page.getByRole('button', { name: new RegExp(`^${presetId}`) }).click();
  await expect(page.getByTestId('site-area')).toContainText('m²');
  await page.waitForFunction(() => !(window as unknown as MapWin).__map?.isMoving(), null, { timeout: 10_000 });
  await page.waitForTimeout(300);
}

async function screenOf(page: Page, lngLat: [number, number]) {
  const box = (await page.getByTestId('map').boundingBox())!;
  const p = await page.evaluate((ll) => (window as unknown as MapWin).__map!.project(ll), lngLat);
  return { x: box.x + p.x, y: box.y + p.y };
}

const isStub = (page: Page) => page.getByText('STUB engine').isVisible();

test('dragging a plot vertex updates the numbers live', async ({ page }) => {
  await open(page, 'P1');
  const before = await page.getByTestId('site-area').textContent();
  const p1 = PRESETS.find((p) => p.id === 'P1')!;
  // Drag the back-right corner (vertex 2) away from the road.
  const v = await screenOf(page, p1.plot[2]);
  const c = await screenOf(page, p1.plot[0]);
  await page.mouse.move(v.x, v.y);
  await page.mouse.down();
  await page.mouse.move(v.x + (v.x - c.x) * 0.3, v.y + (v.y - c.y) * 0.3, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByTestId('site-area')).not.toHaveText(before!);
});

test('P3 (8 m soi) shows the high-rise design as not permitted', async ({ page }) => {
  await open(page, 'P3');
  await expect(page.getByRole('tab', { name: /High-rise/ })).toContainText('NOT PERMITTED');
  await page.getByRole('tab', { name: /High-rise/ }).click();
  await expect(page.getByTestId('checks-D2').locator('li[data-status="FAIL"]').first()).toBeVisible();
});

test('P2: switching office to condominium changes the result (พ.5 use gate)', async ({ page }) => {
  await open(page, 'P2');
  test.skip(await isStub(page), 'needs the real engine');
  const text = async () => `${await page.getByTestId('design-D1').textContent()}|${await page.getByRole('tab', { name: /High-rise/ }).textContent()}`;
  const office = await text();
  await page.getByTestId('building-type').click();
  await page.getByRole('option', { name: /Condominium/ }).click();
  await expect.poll(text).not.toBe(office);
});

test('a self-intersecting plot is refused and marked on the map', async ({ page }) => {
  await open(page, 'P1');
  test.skip(await isStub(page), 'needs the real engine');
  const p1 = PRESETS.find((p) => p.id === 'P1')!;
  // Drag vertex 1 across the opposite edge to make a bow-tie.
  const v1 = await screenOf(page, p1.plot[1]);
  const v3 = await screenOf(page, p1.plot[3]);
  const v0 = await screenOf(page, p1.plot[0]);
  await page.mouse.move(v1.x, v1.y);
  await page.mouse.down();
  await page.mouse.move(v3.x + (v3.x - v0.x) * 0.6, v3.y + (v3.y - v0.y) * 0.6, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByTestId('plot-issue')).toBeVisible();
  const marked = await page.evaluate(() => (window as unknown as { __map: { querySourceFeatures(id: string): unknown[] } }).__map.querySourceFeatures('issue').length);
  expect(marked).toBeGreaterThan(0);
});
