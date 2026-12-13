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

test('P2: hotel and retail are selectable and each shows its own gate and metric', async ({ page }) => {
  await open(page, 'P2');
  test.skip(await isStub(page), 'needs the real engine');
  await page.getByTestId('building-type').click();
  await page.getByRole('option', { name: /Hotel/ }).click();
  await expect(page.getByTestId('design-D1')).toContainText('Rooms');
  await expect(page.getByTestId('checks-D1')).toContainText('80 rooms');
  await page.getByTestId('building-type').click();
  await page.getByRole('option', { name: /Retail/ }).click();
  await expect(page.getByTestId('design-D1')).toContainText('Net area');
  await page.getByRole('tab', { name: /High-rise/ }).click();
  await expect(page.getByTestId('checks-D2')).toContainText('ROW ≥ 16 m');
});

test('a self-intersecting plot is refused and marked on the map', async ({ page }) => {
  await open(page, 'P1');
  test.skip(await isStub(page), 'needs the real engine');
  const p1 = PRESETS.find((p) => p.id === 'P1')!;
  // Push corner 2 (front right) across the back edge, so the front edge crosses edge 3–4.
  const [v0, v1, v2, v3] = await Promise.all(p1.plot.map((ll) => screenOf(page, ll)));
  const backMid = { x: (v2.x + v3.x) / 2, y: (v2.y + v3.y) / 2 };
  const frontMid = { x: (v0.x + v1.x) / 2, y: (v0.y + v1.y) / 2 };
  await page.mouse.move(v1.x, v1.y);
  await page.mouse.down();
  await page.mouse.move(backMid.x + (backMid.x - frontMid.x) * 0.5, backMid.y + (backMid.y - frontMid.y) * 0.5, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByTestId('plot-issue')).toBeVisible();
  const marked = await page.evaluate(() => (window as unknown as { __map: { querySourceFeatures(id: string): unknown[] } }).__map.querySourceFeatures('issue').length);
  expect(marked).toBeGreaterThan(0);
});
