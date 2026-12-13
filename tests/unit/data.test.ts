// WP1: the shipped data files satisfy their schemas, and the presets are well formed and tell
// the stories in research/06 §1.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildingsFile, roadsFile, siteInput, transitFile, zonesFile } from '@/engine/schema';
import { DEFAULT_BONUSES, DEFAULT_TOGGLES, YIELD } from '@/engine/defaults';
import { PRESETS } from '@/app/presets';
import { autoEdges } from '@/app/geo';

const read = (name: string) => JSON.parse(fs.readFileSync(`public/data/${name}.geojson`, 'utf8'));

describe('shipped data (WP1)', () => {
  it.each([
    ['zones', zonesFile],
    ['transit', transitFile],
    ['roads', roadsFile],
    ['buildings', buildingsFile],
    ['context', buildingsFile],
  ] as const)('%s.geojson passes its schema', (name, schema) => {
    const r = schema.safeParse(read(name));
    expect(r.success, r.success ? '' : JSON.stringify(r.error.issues.slice(0, 3))).toBe(true);
  });

  it('พ.5 subzones carry the Gazette FAR 10 / OSR 3%', () => {
    const p5 = read('zones').features.filter((f: { properties: { code: string } }) => f.properties.code === 'พ.5');
    expect(p5.length).toBeGreaterThan(0);
    for (const f of p5) expect([f.properties.far, f.properties.osr, f.properties.verified]).toEqual([10, 3, true]);
  });
});

describe('presets (WP1)', () => {
  it('has P1–P4', () => expect(PRESETS.map((p) => p.id)).toEqual(['P1', 'P2', 'P3', 'P4']));

  it.each(PRESETS.map((p) => [p.id, p] as const))('%s is a valid SiteInput with a road on edge 0', (_id, p) => {
    const input = { plot: p.plot, edges: p.edges, buildingType: p.buildingType, ...YIELD[p.buildingType], toggles: DEFAULT_TOGGLES, bonuses: DEFAULT_BONUSES };
    expect(siteInput.safeParse(input).success).toBe(true);
    expect(p.edges[0].type).toBe('road');
  });

  it('preset roads have the widths the stories need (P1 30 m, P2 11 m, P3 8 m, P4 12 m)', () => {
    expect(PRESETS.map((p) => p.edges[0].road?.rowNow)).toEqual([30, 11, 8, 12]);
  });

  it('auto edge detection finds the same road and width on each preset front edge', () => {
    const roads = read('roads');
    for (const p of PRESETS) {
      const e = autoEdges(p.plot, roads);
      expect(e[0].type).toBe('road');
      expect(e[0].road?.rowNow).toBe(p.edges[0].road?.rowNow);
      expect(e[0].road?.name).toBe(p.edges[0].road?.name);
    }
  });
});
