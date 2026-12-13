// The "Rules that apply" panel lists this plot's numbers, consistent with the engine.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { evaluate } from '@/engine/evaluate';
import { DEFAULT_TOGGLES, YIELD } from '@/engine/defaults';
import type { BuildingType, SiteInput } from '@/engine/types';
import { PRESETS } from '@/app/presets';
import { rulesFor } from '@/app/rules';

const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.geojson`, 'utf8'));
const data = { zones: read('zones'), transit: read('transit') };
const inputOf = (id: string, bt: BuildingType = 'office'): SiteInput => {
  const p = PRESETS.find((x) => x.id === id)!;
  return { plot: p.plot, edges: p.edges, buildingType: bt, ...YIELD[bt], toggles: DEFAULT_TOGGLES, bonuses: {} };
};
const rules = (id: string, bt: BuildingType = 'office') => {
  const inp = inputOf(id, bt);
  return rulesFor(inp, evaluate(inp, data)).flatMap((g) => g.rules);
};

describe('rules that apply', () => {
  it('P1: FAR 10 on 3,000 m², the 2:1 plane from Sukhumvit (60 m at the edge), setbacks per edge', () => {
    const r = rules('P1');
    const far = Number(/up to ([\d,]+) m²/.exec(r.find((x) => x.id === 'far')!.value)![1].replace(/,/g, ''));
    expect(Math.abs(far - 30_000)).toBeLessThan(10); // 10 × ~3,000 m² (the plot is 2,999.7 m² in UTM)
    expect(r.find((x) => x.id === 'plane')?.value).toContain('≤ 60.0 m at the plot edge');
    expect(r.find((x) => x.id === 'edge-0')?.value).toContain('low-rise 2.00 m · high-rise 8.00 m'); // ล.2 strip
    expect(r.find((x) => x.id === 'edge-1')?.value).toContain('low-rise 3.00 m · high-rise 6.00 m');
    expect(r.find((x) => x.id === 'hr')?.status).toBe('PASS');
  });
  it('P3: the high-rise road rule fails on the 8 m soi', () => {
    expect(rules('P3').find((x) => x.id === 'hr')?.status).toBe('FAIL');
  });
  it('P2: the พ.5 office gate is not met; a condominium is not gated', () => {
    expect(rules('P2').find((x) => x.id === 'use')?.value).toContain('capped at 10,000 m²');
    expect(rules('P2', 'condo').find((x) => x.id === 'use')?.status).toBe('PASS');
  });
  it('every rule names its source', () => {
    for (const p of PRESETS) for (const r of rules(p.id)) expect(r.source.length).toBeGreaterThan(3);
  });
});
