// The contract compiles, the schemas accept a well-formed input and evaluate() returns the right shape.
// Engine fixtures (05 §3, the พ.5 cases, robustness, CRS) are in engine.test.ts.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { evaluate } from '@/engine/evaluate';
import { DEFAULT_BONUSES, DEFAULT_TOGGLES, YIELD } from '@/engine/defaults';
import { siteInput, toggles } from '@/engine/schema';
import type { SiteInput } from '@/engine/types';

const square: SiteInput = {
  plot: [
    [100.5560, 13.7380],
    [100.5565, 13.7380],
    [100.5565, 13.7385],
    [100.5560, 13.7385],
  ],
  edges: [0, 1, 2, 3].map((i) => ({ i, type: 'neighbour' as const })),
  buildingType: 'office',
  ...YIELD.office,
  toggles: DEFAULT_TOGGLES,
  bonuses: DEFAULT_BONUSES,
};

describe('contract', () => {
  it('default toggles satisfy the schema', () => {
    expect(toggles.safeParse(DEFAULT_TOGGLES).success).toBe(true);
  });

  it('SiteInput schema accepts a well-formed input and rejects a mismatched edge list', () => {
    expect(siteInput.safeParse(square).success).toBe(true);
    expect(siteInput.safeParse({ ...square, edges: square.edges.slice(1) }).success).toBe(false);
  });

  it('evaluate() returns two designs and two envelopes', () => {
    const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.geojson`, 'utf8'));
    const out = evaluate(square, { zones: read('zones'), transit: read('transit') });
    expect(out.ok).toBe(true);
    expect(out.designs.map((d) => d.id)).toEqual(['D1', 'D2']);
    expect(out.envelopes.map((e) => e.kind)).toEqual(['lowRise', 'highRise']);
    expect(out.siteArea).toBeGreaterThan(0);
  });
});
