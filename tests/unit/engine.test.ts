// Engine tests (06 §7): 05 §3 fixtures A, B, D; the พ.5 cases; geometry robustness (#33); CRS.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { FeatureCollection } from 'geojson';
import { evaluate } from '@/engine/evaluate';
import { DEFAULT_BONUSES, DEFAULT_TOGGLES, YIELD } from '@/engine/defaults';
import { toLL, toXY, type XY } from '@/engine/crs';
import { buildSite, insetDistance, splays, wideningStrip } from '@/engine/site';
import { lowRiseStoreys, makePlates, sectionOf, storeyZ } from '@/engine/envelope';
import { category, hotelSpaces } from '@/engine/designs';
import { stationIndex, stationTest } from '@/engine/zoning';
import * as g from '@/engine/geom';
import type { BuildingType, EdgeInput, LngLat, SiteInput, Toggles } from '@/engine/types';
import { PRESETS } from '@/app/presets';

const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.geojson`, 'utf8')) as FeatureCollection;
const data = { zones: read('zones'), transit: read('transit') };

/** A point in พ.5-4 by BTS Nana (south of Sukhumvit), as the local origin. */
const O = toXY([100.5572, 13.7385]);
const local = (pts: [number, number][]): LngLat[] => pts.map(([x, y]) => toLL([O[0] + x, O[1] + y]));

const road = (W: number, extra: Partial<EdgeInput['road']> = {}) => ({ name: 'test road', rowNow: W, isPublic: true, listedL2: false, continuityConfirmed: true, source: 'user' as const, ...extra });

function input(plot: LngLat[], roadEdges: Record<number, number>, bt: BuildingType = 'office', toggles: Partial<Toggles> = {}): SiteInput {
  return {
    plot,
    edges: plot.map((_, i) => (i in roadEdges ? { i, type: 'road' as const, road: road(roadEdges[i]) } : { i, type: 'neighbour' as const })),
    buildingType: bt, ...YIELD[bt], toggles: { ...DEFAULT_TOGGLES, ...toggles }, bonuses: DEFAULT_BONUSES,
  };
}
const rect = (w: number, h: number) => local([[0, 0], [w, 0], [w, h], [0, h]]);
const near = (a: number, b: number, tol = 1) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe('fixture A: 8 m soi, low-rise (05 §3)', () => {
  const inp = input(rect(40, 50), { 0: 8 });
  const site = buildSite(inp).site!;
  it('insets: road max(6 − 4, 2) = 2.00, neighbours 3.00; footprint 34 × 45 = 1,530 m²', () => {
    expect(insetDistance(site.edges[0], 'LR', inp.toggles)).toBe(2);
    expect(insetDistance(site.edges[1], 'LR', inp.toggles)).toBe(3);
    near(g.area(makePlates(site, 'LR', inp.toggles).base), 1530);
  });
  it('strict road inset (ข้อ 50 on road edges): 34 × 44 = 1,496 m²', () => {
    near(g.area(makePlates(site, 'LR', { ...inp.toggles, strictInsetOnRoadEdges: true }).base), 1496);
  });
  it('2:1 plane z ≤ 2(y + 8): a 22.90 m level needs y ≥ 3.45, 24.10 m needs y ≥ 4.05', () => {
    const pl = makePlates(site, 'LR', inp.toggles);
    near(g.area(pl.at(22.9)), 34 * (50 - 3 - 3.45));
    near(g.area(pl.at(24.1)), 34 * (50 - 3 - 4.05));
  });
  it('the high-rise gate fails (8 < 10), so only the low-rise design is permitted, below 23 m and 10,000 m²', () => {
    const ev = evaluate(inp, data);
    expect(ev.ok).toBe(true);
    const [d1, d2] = ev.designs;
    expect(d2.status).toBe('NOT_PERMITTED');
    expect(d2.checks.find((c) => c.id === 'hr-gate')?.status).toBe('FAIL');
    // Office storeys are 3.00 m (MR55 ข้อ 22 row 2, D10): 3.30 + 6 × 3.00 = 21.30 m, 7 storeys (05 §3 used 22.90).
    expect(d1.masses[0].deckHeight).toBeCloseTo(21.3, 6);
    expect(d1.masses[0].floors).toHaveLength(7);
    expect(d1.totals.gfa).toBeLessThan(10_000);
  });
});

describe('storey sections: legal minimum floor-to-floor per use (MR55 ข้อ 22; D10)', () => {
  it('office 3.00 m, residential 2.60 m; ground 3.30 m low-rise, 4.50 m high-rise', () => {
    expect(sectionOf('office', 'LR')).toEqual({ h1: 3.3, h: 3.0 });
    expect(sectionOf('condo', 'LR')).toEqual({ h1: 3.3, h: 2.6 });
    expect(sectionOf('office', 'HR')).toEqual({ h1: 4.5, h: 3.0 });
    expect(sectionOf('condo', 'HR')).toEqual({ h1: 4.5, h: 2.6 });
  });
  it('low-rise: office 7 storeys (deck 21.30 m), condominium 8 storeys (deck 21.50 m)', () => {
    const o = sectionOf('office', 'LR');
    const r = sectionOf('condo', 'LR');
    expect(lowRiseStoreys(o)).toBe(7);
    expect(storeyZ(o, 6).z1).toBeCloseTo(21.3, 9);
    expect(lowRiseStoreys(r)).toBe(8);
    expect(storeyZ(r, 7).z1).toBeCloseTo(21.5, 9);
  });
  it('a deck landing exactly on 23.00 m is high-rise, so that storey is dropped', () => {
    expect(lowRiseStoreys({ h1: 2, h: 3 })).toBe(7); // 2 + 7 × 3 = 23.00 would be the 8th storey's deck
    expect(lowRiseStoreys({ h1: 2.01, h: 3 })).toBe(7);
    expect(lowRiseStoreys({ h1: 1.99, h: 3 })).toBe(8); // deck 22.99
  });
  it('every low-rise design keeps its deck below 23 m with storeys at least the legal minimum', () => {
    for (const bt of ['office', 'condo'] as const) {
      const d1 = evaluate(input(rect(40, 50), { 0: 8 }, bt), data).designs[0];
      const min = bt === 'office' ? 3.0 : 2.6;
      expect(d1.masses[0].deckHeight).toBeLessThan(23);
      for (const f of d1.masses[0].floors.slice(1)) expect(f.z1 - f.z0).toBeGreaterThanOrEqual(min - 1e-9);
    }
  });
});

describe('EIA (MoNRE 2566 annex 4, as amended 2568)', () => {
  const eia = (bt: BuildingType, id: 'D1' | 'D2', W = 12) => evaluate(input(rect(40, 50), { 0: W }, bt), data).designs.find((d) => d.id === id)!.checks.find((k) => k.id === 'eia')!;
  it('item 27.3: a high-rise office needs an EIA; the low-rise office (< 23 m, < 10,000 m²) does not', () => {
    expect(eia('office', 'D2').value).toMatch(/^required/);
    expect(eia('office', 'D1').value).toMatch(/^not required/);
  });
  it('item 31: a condominium of ≥ 80 units or ≥ 4,000 m² needs an EIA', () => {
    expect(eia('condo', 'D1').value).toBe('required');
    expect(eia('condo', 'D1').limit).toBe('≥ 80 units or ≥ 4,000 m²');
  });
});

describe('hotel and retail (plan 08 H2; register ST2–ST3, Z6–Z7, OS5, PK7–PK8, EIA3–EIA4)', () => {
  it('storeys: hotel rooms 2.60 m over a 3.50 m lobby; retail 3.50 m throughout', () => {
    expect(sectionOf('hotel', 'LR')).toEqual({ h1: 3.5, h: 2.6 });
    expect(sectionOf('retail', 'LR')).toEqual({ h1: 3.5, h: 3.5 });
    expect(sectionOf('hotel', 'HR')).toEqual({ h1: 4.5, h: 2.6 });
    expect(sectionOf('retail', 'HR')).toEqual({ h1: 4.5, h: 3.5 });
    expect(lowRiseStoreys(sectionOf('hotel', 'LR'))).toBe(8); // deck 3.50 + 7 × 2.60 = 21.70
    expect(lowRiseStoreys(sectionOf('retail', 'LR'))).toBe(6); // deck 3.50 + 5 × 3.50 = 21.00
    expect(storeyZ(sectionOf('retail', 'LR'), 5).z1).toBeCloseTo(21, 9);
  });
  it('hotel parking (BMA 2544 ข้อ 84(2)): 10 for the first 30 rooms, 1 per 5 to 100, then 1 per 10; fractions round up', () => {
    expect([0, 1, 30, 31, 35, 36, 100, 101, 110, 111].map(hotelSpaces)).toEqual([0, 10, 10, 11, 11, 12, 24, 25, 25, 26]);
  });
  it('hotel gate (ข้อ 22 ¶2 (๘)): P2 (11 m road, beyond 500 m) is capped at 80 rooms; P1 (30 m road) is not', () => {
    const p2 = evaluate(presetInput('P2', 'hotel'), data);
    for (const d of p2.designs) expect(d.totals.units).toBeLessThanOrEqual(80);
    expect(p2.designs[0].totals.units).toBe(80); // "เกิน 80 ห้อง" is prohibited, so 80 is allowed
    const p1 = evaluate(presetInput('P1', 'hotel'), data);
    expect(p1.designs[1].totals.units).toBeGreaterThan(80);
    expect(p1.designs[1].checks.find((c) => c.id === 'use-gate')?.status).toBe('PASS');
  });
  it('hotel gate needs ROW 12 m: 11.99 m caps P4 at 80 rooms, 12.00 m lifts the cap', () => {
    const at = (w: number) => evaluate(presetInput('P4', 'hotel', (i) => { i.edges[0].road!.rowNow = w; }), data).designs[1].totals.units;
    expect(at(11.99)).toBeLessThanOrEqual(80);
    expect(at(12)).toBeGreaterThan(80);
  });
  it('retail gate (ข้อ 22 ¶2 (๙)) needs ROW 16 m: P4 at 12 m is capped at 10,000 m² of operating area, at 16 m it is not', () => {
    const at = (w: number) => evaluate(presetInput('P4', 'retail', (i) => { i.edges[0].road!.rowNow = w; }), data).designs[1];
    expect(at(12).totals.operatingArea).toBeLessThanOrEqual(10_000);
    expect(at(15.99).totals.operatingArea).toBeLessThanOrEqual(10_000);
    expect(at(12).checks.find((c) => c.id === 'use-gate')?.status).not.toBe('PASS');
    expect(at(16).totals.operatingArea).toBeGreaterThan(10_000);
  });
  it('retail parking is 1 per 20 m² of retail floor area (or 1 per 120 m², the larger), and the low-rise sells on L1', () => {
    const d1 = evaluate(presetInput('P1', 'retail'), data).designs[0];
    const floors = d1.masses[0].floors;
    expect(floors[0].use).toBe('retail');
    const retail = floors.filter((f) => f.use === 'retail').reduce((s, f) => s + f.area, 0);
    expect(d1.totals.parkingRequired).toBe(Math.max(Math.ceil(retail / 20), Math.ceil(d1.totals.useGfa / 120)));
    expect(d1.checks.find((c) => c.id === 'parking')?.status).toBe('PASS');
  });
  it('retail high-rise is one large-format block: no tower, every storey above the podium is the podium plate (or less under the plane)', () => {
    const d2 = evaluate(presetInput('P1', 'retail'), data).designs[1];
    const floors = d2.masses[0].floors.filter((f) => f.level > 0);
    const pod = floors[0].area;
    expect(floors[0].use).toBe('retail');
    for (const f of floors.slice(3)) { expect(f.use).toBe('retail'); expect(f.area).toBeLessThanOrEqual(pod + 0.5); }
    expect(floors[3].area).toBeGreaterThan(1_200); // larger than any tower plate
  });
  it('hotel open space: 10% (non-residential); a WARN names the 30%-of-land reading when the design falls short of it', () => {
    const d1 = evaluate(presetInput('P1', 'hotel'), data).designs[0];
    const os = d1.checks.find((c) => c.id === 'openspace')!;
    expect(os.limit).toMatch(/non-residential|OSR/);
    expect(d1.totals.openSpace >= 0.3 * evaluate(presetInput('P1', 'hotel'), data).siteArea ? os.status === 'PASS' : os.status === 'WARN').toBe(true);
    // A full-coverage hotel on P3 (no high-rise; low-rise) keeps 10% of the land and gets the WARN if below 30%.
    const p3 = evaluate(presetInput('P3', 'hotel'), data);
    const c3 = p3.designs[0].checks.find((c) => c.id === 'openspace')!;
    if (p3.designs[0].totals.openSpace < 0.3 * p3.siteArea) expect(c3.status).toBe('WARN');
  });
  it('EIA: a hotel of ≥ 80 rooms (item 30); retail and offices only when high-rise or extra-large (items 27.2, 27.3)', () => {
    const eia = (id: string, bt: BuildingType, d: 0 | 1) => evaluate(presetInput(id, bt), data).designs[d].checks.find((k) => k.id === 'eia')!;
    expect(eia('P2', 'hotel', 0).value).toBe('required'); // exactly 80 rooms
    expect(eia('P1', 'retail', 0).value).toMatch(/^not required/);
    expect(eia('P1', 'retail', 1).value).toMatch(/^required/);
    expect(eia('P1', 'retail', 1).label).toMatch(/27\.2/);
  });
  it('the preset type notes say what the engine computes', () => {
    const ev = (id: string, bt: BuildingType) => evaluate(presetInput(id, bt), data);
    const chk = (id: string, bt: BuildingType, d: 0 | 1, k: string) => ev(id, bt).designs[d].checks.find((c) => c.id === k)!;
    expect(chk('P1', 'retail', 1, 'far').note).toMatch(/basement/); // parking fills the basements before FAR 10
    expect(chk('P1', 'office', 1, 'far').binding).toBe(true);
    expect(chk('P1', 'hotel', 1, 'use-gate').status).toBe('PASS');
    expect(ev('P1', 'condo').designs[1].totals.openSpaceRequired).toBeGreaterThanOrEqual(0.3 * ev('P1', 'condo').siteArea - 0.01);
    expect(chk('P4', 'office', 1, 'use-gate').status).toBe('WARN');
    expect(chk('P4', 'hotel', 1, 'use-gate').status).toBe('WARN');
    expect(ev('P3', 'hotel').designs[0].masses[0].floors).toHaveLength(8);
    expect(ev('P3', 'retail').designs[0].masses[0].floors).toHaveLength(6);
    expect(ev('P3', 'office').designs[0].masses[0].floors).toHaveLength(7);
  });
  it('every type evaluates on every preset without throwing, and the floors add up to the GFA', () => {
    for (const id of ['P1', 'P2', 'P3', 'P4']) for (const bt of ['office', 'condo', 'hotel', 'retail'] as const) {
      const ev = evaluate(presetInput(id, bt), data);
      expect(ev.ok).toBe(true);
      for (const d of ev.designs) {
        if (d.status === 'NOT_PERMITTED') continue;
        const sum = d.masses.flatMap((m) => m.floors).reduce((s, f) => s + f.area, 0);
        expect(Math.abs(sum - d.totals.gfa)).toBeLessThan(1);
      }
    }
  });
});

describe('open space by use (MR55 ข้อ 33; BMA 2544 ข้อ 52; MR33 ข้อ 6)', () => {
  const required = (bt: BuildingType, id: 'D1' | 'D2', W = 8) => {
    const ev = evaluate(input(rect(40, 50), { 0: W }, bt), data);
    const d = ev.designs.find((x) => x.id === id)!;
    const largest = Math.max(...d.masses[0].floors.map((f) => f.area));
    return { d, largest, site: ev.siteArea, counted: d.totals.far * ev.siteArea };
  };
  it('office (non-residential): the largest of OSR × floor area, 10% of the largest floor, 10% of the land', () => {
    const { d, largest, site, counted } = required('office', 'D1');
    near(d.totals.openSpaceRequired, Math.max(0.03 * counted, 0.1 * largest, 0.1 * site), 0.01);
    expect(d.totals.openSpaceRequired).toBeLessThan(0.3 * largest); // the residential 30% no longer applies
  });
  it('condominium (residential): at least 30% of the largest floor and 30% of the land', () => {
    const { d, largest, site, counted } = required('condo', 'D1');
    near(d.totals.openSpaceRequired, Math.max(0.03 * counted, 0.3 * largest, 0.3 * site), 0.01);
    expect(d.totals.openSpaceRequired).toBeGreaterThanOrEqual(0.3 * site - 0.01);
  });
  it('high-rise office keeps at least 10% of the land open; a high-rise condominium 30%', () => {
    const o = required('office', 'D2', 12);
    const r = required('condo', 'D2', 12);
    expect(o.d.status).not.toBe('NOT_PERMITTED');
    expect(o.d.totals.openSpaceRequired).toBeGreaterThanOrEqual(0.1 * o.site - 0.01);
    expect(r.d.totals.openSpaceRequired).toBeGreaterThanOrEqual(0.3 * r.site - 0.01);
    expect(o.d.totals.openSpace).toBeGreaterThanOrEqual(o.d.totals.openSpaceRequired - 0.01);
  });
});

describe('fixture B: 12 m road, high-rise (05 §3)', () => {
  const inp = input(rect(40, 60), { 0: 12 });
  const site = buildSite(inp).site!;
  it('6.00 m all round: maximum outline 28 × 48 = 1,344 m²', () => {
    near(g.area(makePlates(site, 'HR', inp.toggles).base), 1344);
  });
  it('2:1 z ≤ 2(y + 12): a 62.50 m top needs y ≥ 19.25', () => {
    near(g.area(makePlates(site, 'HR', inp.toggles).at(62.5)), 28 * (60 - 6 - 19.25));
  });
  it('the gate passes on ROW 12 m; above 30,000 m² it would need 18 m, so the design stays ≤ 30,000 m²', () => {
    const ev = evaluate(inp, data);
    const d2 = ev.designs[1];
    expect(d2.checks.find((c) => c.id === 'hr-gate')?.status).toBe('PASS');
    expect(d2.status).not.toBe('NOT_PERMITTED');
    expect(d2.totals.gfa).toBeLessThanOrEqual(30_000);
    expect(d2.totals.far).toBeLessThanOrEqual(10 + 1e-9);
  });
});

describe('fixture D: thresholds (05 §3)', () => {
  it('deck 22.99 m is not high-rise; 23.00 m is', () => {
    expect(category(22.99, 5000)).toBe('L');
    expect(category(23.0, 5000)).toBe('HR');
  });
  it('9,999 m² is not extra-large; 10,000 m² is', () => {
    expect(category(10, 9999)).toBe('L');
    expect(category(10, 10_000)).toBe('XL');
  });
  it('2,001 m² is large, and so is 15.00 m with 1,001 m²', () => {
    expect(category(10, 2001)).toBe('L');
    expect(category(15, 1001)).toBe('L');
    expect(category(14.99, 1001)).toBe('small');
  });
  it('5 m soi: inset 3.50 m', () => {
    const inp = input(rect(30, 30), { 0: 5 });
    expect(insetDistance(buildSite(inp).site!.edges[0], 'LR', inp.toggles)).toBe(3.5);
  });
});

const preset = (id: string) => PRESETS.find((p) => p.id === id)!;
const presetInput = (id: string, bt: BuildingType = 'office', patch: (p: SiteInput) => void = () => {}) => {
  const p = preset(id);
  const inp: SiteInput = { plot: p.plot, edges: structuredClone(p.edges), buildingType: bt, ...YIELD[bt], toggles: { ...DEFAULT_TOGGLES }, bonuses: {} };
  patch(inp);
  return inp;
};

describe('พ.5 cases', () => {
  it('P2 office: operating area is capped at 10,000 m² (11 m road, beyond 500 m)', () => {
    const ev = evaluate(presetInput('P2'), data);
    for (const d of ev.designs) expect(d.totals.operatingArea).toBeLessThanOrEqual(10_000);
    expect(ev.designs[1].checks.find((c) => c.id === 'use-gate')?.status).not.toBe('PASS');
  });
  it('a condominium is never use-gated in พ.5, so P2 as a condo builds well past 10,000 m²', () => {
    const ev = evaluate(presetInput('P2', 'condo'), data);
    expect(ev.designs[1].totals.gfa).toBeGreaterThan(15_000);
    expect(ev.designs[1].checks.find((c) => c.id === 'use-gate')?.status).toBe('PASS');
  });
  it('ROW 11.99 m vs 12.00 m flips the office gate (P4, beyond 500 m)', () => {
    const at = (w: number) => evaluate(presetInput('P4', 'office', (i) => { i.edges[0].road!.rowNow = w; }), data).designs[1].totals.operatingArea;
    expect(at(11.99)).toBeLessThanOrEqual(10_000);
    expect(at(12)).toBeGreaterThan(10_000);
  });
  it('platform at 499 m vs 501 m from the farthest point of the plot', () => {
    // A 300 m platform whose near side is the line x = 0; plot 20 × 20 m to its east.
    const plat = local([[-10, -150], [0, -150], [0, 150], [-10, 150]]);
    const transit: FeatureCollection = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { kind: 'platform', name: 't', status: 'open', source: 'osm' }, geometry: { type: 'Polygon', coordinates: [[...plat, plat[0]]] } }] };
    const idx = stationIndex(transit, false);
    const test = (far: number) => stationTest(buildSite(input(local([[far - 20, -10], [far, -10], [far, 10], [far - 20, 10]]), {})).site!, idx).result;
    expect(test(499)).toBe('PASS');
    expect(test(501)).not.toBe('PASS');
    // ±10 m near-line band (#12, plan 08 R3 D5): outlines are drawn to about ±10 m.
    const near = (far: number) => stationTest(buildSite(input(local([[far - 20, -10], [far, -10], [far, 10], [far - 20, 10]]), {})).site!, idx).near;
    expect(near(480)).toBe(false);
    expect(near(495)).toBe(true);
    expect(near(505)).toBe(true);
    expect(near(530)).toBe(false);
  });
  it('an office gate met only by a station line within 10 m is a WARN, not a PASS', () => {
    const plat = local([[-10, -150], [0, -150], [0, 150], [-10, 150]]);
    const transit: FeatureCollection = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { kind: 'platform', name: 't', status: 'open', source: 'osm' }, geometry: { type: 'Polygon', coordinates: [[...plat, plat[0]]] } }] };
    const gateAt = (far: number) => {
      // ROW 10 m: high-rise is allowed but the class-12 road test fails, so only the station can lift the cap.
      const inp = input(local([[far - 40, -20], [far, -20], [far, 20], [far - 40, 20]]), { 0: 10 });
      const ev = evaluate(inp, { zones: data.zones, transit });
      return ev.designs.find((d) => d.id === 'D2')!.checks.find((k) => k.id === 'use-gate');
    };
    expect(gateAt(480)?.status).toBe('PASS');
    expect(gateAt(496)?.status).toBe('WARN');
  });
  it('FAR bonus vs the 10:1 high-rise cap (#10)', () => {
    const capped = evaluate(presetInput('P1', 'office', (i) => { i.bonuses = { greenLevel: 4 }; }), data).designs[1];
    expect(capped.totals.far).toBeLessThanOrEqual(10 + 1e-9);
    const allowed = evaluate(presetInput('P1', 'office', (i) => { i.bonuses = { greenLevel: 4 }; i.toggles.enforceFar10ForHighRise = false; }), data).designs[1];
    expect(allowed.checks.find((c) => c.id === 'far')?.status).toBe('WARN');
    expect(allowed.totals.gfa).toBeGreaterThan(capped.totals.gfa);
  });
  it('office parking is 1 per 60 m² of office floor area (or 1 per 120 m², the larger)', () => {
    const d1 = evaluate(presetInput('P1'), data).designs[0];
    const office = d1.masses[0].floors.filter((f) => f.use === 'office').reduce((s, f) => s + f.area, 0);
    expect(d1.totals.parkingRequired).toBe(Math.max(Math.ceil(office / 60), Math.ceil(d1.totals.useGfa / 120)));
    expect(d1.checks.find((c) => c.id === 'parking')?.status).toBe('PASS');
  });
  it('outside พ.5 the zone is evaluated with a banner (Soi 8, south, in ย.10)', () => {
    const plot: LngLat[] = [[100.55597, 13.73500], [100.55640, 13.73500], [100.55640, 13.73540], [100.55597, 13.73540]];
    const ev = evaluate(input(plot, {}), data);
    expect(ev.ok).toBe(true);
    expect(ev.zone.code).toBe('ย.10');
    expect(ev.banners.some((b) => b.includes('not checked to the same depth'))).toBe(true);
  });
});

describe('geometry robustness (#33)', () => {
  const shapes: Record<string, [number, number][]> = {
    L: [[0, 0], [60, 0], [60, 20], [20, 20], [20, 60], [0, 60]],
    U: [[0, 0], [60, 0], [60, 50], [45, 50], [45, 15], [15, 15], [15, 50], [0, 50]],
    sliver: [[0, 0], [120, 0], [120, 3], [0, 3]],
    spike: [[0, 0], [40, 0], [40, 40], [21, 40], [20, 90], [19, 40], [0, 40]],
    collinear: [[0, 0], [20, 0], [40, 0], [40, 40], [40, 40.0000001], [0, 40]],
  };
  for (const [name, pts] of Object.entries(shapes)) {
    for (const cw of [false, true]) {
      it(`${name} (${cw ? 'clockwise' : 'counter-clockwise'}) evaluates without throwing`, () => {
        const ring = cw ? [...pts].reverse() : pts;
        const ev = evaluate(input(local(ring as [number, number][]), { 0: 12 }), data);
        expect(ev.designs.length === 2 || ev.ok === false).toBe(true);
      });
    }
  }
  it('refuses a self-intersecting plot and gives the crossing point', () => {
    const ev = evaluate(input(local([[0, 0], [40, 40], [40, 0], [0, 40]]), {}), data);
    expect(ev.ok).toBe(false);
    expect(ev.issue?.kind).toBe('selfIntersection');
    const at = toXY(ev.issue!.at!);
    near(at[0] - O[0], 20, 0.01);
    near(at[1] - O[1], 20, 0.01);
  });
  it('refuses a plot under 100 m² and warns above 20,000 m²', () => {
    expect(evaluate(input(rect(9, 9), {}), data).issue?.kind).toBe('tooSmall');
    const big = evaluate(input(rect(150, 150), { 0: 30 }), data);
    expect(big.siteChecks.find((c) => c.id === 'site-area')?.status).toBe('WARN');
  });
  it('a plot with no road edge warns and has no high-rise design', () => {
    const ev = evaluate(input(rect(40, 40), {}), data);
    expect(ev.siteChecks.some((c) => c.id === 'no-road')).toBe(true);
    expect(ev.designs[1].status).toBe('NOT_PERMITTED');
  });
  it('a plot across two zones reports both shares and is never a clean PASS', () => {
    // Straddles the พ.5-4 / ย.10-6 line on Soi 8 (between 13.7364 and 13.7379).
    const plot: LngLat[] = [[100.55600, 13.73640], [100.55650, 13.73640], [100.55650, 13.73790], [100.55600, 13.73790]];
    const ev = evaluate(input(plot, {}), data);
    expect(ev.zone.shares.length).toBeGreaterThan(1);
    expect(ev.zone.nearEdge).toBe(true);
    expect(ev.designs.every((d) => d.status !== 'PASS' || d.checks.some((c) => c.id === 'multi-zone'))).toBe(true);
  });
  it('near-degenerate shapes never throw', () => {
    const thin = local([[0, 0], [100, 0], [100, 0.002], [0, 0.001]]);
    expect(() => evaluate(input(thin, { 0: 10 }), data)).not.toThrow();
    const dup = local([[0, 0], [0, 0], [30, 0], [30, 30], [0, 30]]);
    expect(() => evaluate(input(dup, {}), data)).not.toThrow();
  });
});

describe('fixture C: corner, 20 m road (south) and 8 m soi (west) (05 §3)', () => {
  const plot = rect(30, 40); // x from the soi, y from the road
  const corner = (toggles: Partial<Toggles> = {}) => input(plot, { 0: 20, 3: 8 }, 'office', toggles);
  it('low-rise: roads 2.00, neighbours 3.00, footprint 875 m² (816 strict)', () => {
    near(g.area(makePlates(buildSite(corner()).site!, 'LR', corner().toggles).base), 875);
    const strict = corner({ strictInsetOnRoadEdges: true });
    near(g.area(makePlates(buildSite(strict).site!, 'LR', strict.toggles).base), 816);
  });
  it('splay: a triangle with 4.00 m legs at the road–soi corner (BMA44 ข้อ 51)', () => {
    const sp = splays(buildSite(corner()).site!);
    expect(sp).toHaveLength(1);
    near(g.area(sp[0]), 8, 0.01);
  });
  it('strict 2:1: the low-rise top (26.90 m) needs x ≥ 5.45', () => {
    const pl = makePlates(buildSite(corner()).site!, 'LR', corner().toggles);
    near(g.area(pl.at(26.9)), (27 - 5.45) * 35);
  });
  it('high-rise: strict leaves 0.75 m at 62.50 m; ข้อ 46 corner mode gives 409.5 m²', () => {
    const strict = makePlates(buildSite(corner()).site!, 'HR', corner().toggles);
    near(g.area(strict.at(62.5)), 0.75 * 22.75); // strict: both roads cut (x ≥ 23.25 and y ≥ 11.25)
    const cm = corner({ corner46Mode: true });
    near(g.area(makePlates(buildSite(cm).site!, 'HR', cm.toggles).at(62.5)), 409.5);
  });
  it('corner mode warns, and fails when the narrow-road façade exceeds 60 m', () => {
    const plane = (pts: [number, number][]) => evaluate(input(local(pts), { 0: 20, 3: 8 }, 'office', { corner46Mode: true }), data).designs[0].checks.find((c) => c.id === 'plane');
    expect(plane([[0, 0], [30, 0], [30, 40], [0, 40]])?.status).toBe('WARN');
    expect(plane([[0, 0], [30, 0], [30, 70], [0, 70]])?.status).toBe('FAIL');
  });
});

describe('strips, widening and switches (M2)', () => {
  it('ล.2 strip: high-rise keeps 8 m from the road (ring behind the strip), 6 m if the ring may overlap', () => {
    const inp = input(rect(40, 60), { 0: 30 });
    inp.edges[0].road!.listedL2 = true;
    const e = buildSite(inp).site!.edges[0];
    expect(insetDistance(e, 'HR', inp.toggles)).toBe(8);
    expect(insetDistance(e, 'HR', { ...inp.toggles, ringMayOverlapStrips: true })).toBe(6);
    expect(insetDistance(e, 'LR', inp.toggles)).toBe(2);
  });
  it('ล.3 strip on a 12 m canal: high-rise 12 m (6 m strip + 6 m band), low-rise 6 m', () => {
    const inp = input(rect(40, 60), {});
    inp.edges[2] = { i: 2, type: 'waterway', waterway: { width: 12, listedL3: true } };
    const e = buildSite(inp).site!.edges[2];
    expect(insetDistance(e, 'HR', inp.toggles)).toBe(12);
    expect(insetDistance(e, 'LR', inp.toggles)).toBe(6);
  });
  it('planned widening 8 → 12 m: 2 m strip, setbacks from the planned line, optional exclusion from the site', () => {
    const inp = input(rect(40, 50), { 0: 8 });
    inp.edges[0].road!.rowPlanned = 12;
    const site = buildSite(inp).site!;
    expect(insetDistance(site.edges[0], 'LR', inp.toggles)).toBe(4); // 2 m strip + max(12/10, 2)
    near(g.area(wideningStrip(site)), 80, 0.01);
    expect(evaluate(inp, data).siteArea).toBeCloseTo(2000, 0);
    expect(evaluate({ ...inp, toggles: { ...inp.toggles, excludePlannedStripFromSite: true } }, data).siteArea).toBeCloseTo(1920, 0);
    expect(evaluate(inp, data).siteChecks.some((c) => c.id === 'widening-0')).toBe(true);
  });
  it('permeable basis switch: required becomes half the open space provided', () => {
    const d = evaluate(presetInput('P3', 'office', (i) => { i.toggles.permeableBasisProvided = true; }), data).designs[0];
    expect(d.totals.permeableRequired).toBeCloseTo(0.5 * Math.max(d.totals.openSpace, d.totals.openSpaceRequired), 6);
  });
  it('high-rise checklist carries the fire details (access strip, truck bay, ambulance bay, roof area)', () => {
    const ids = evaluate(presetInput('P1'), data).designs[1].checks.map((c) => c.id);
    for (const id of ['fire-ring', 'access-strip', 'truck-bay', 'ambulance-bay', 'roof-area']) expect(ids).toContain(id);
  });
  it('affordable-housing bonus applies to condominiums only', () => {
    const far = (bt: BuildingType) => evaluate(presetInput('P2', bt, (i) => { i.bonuses = { affordableArea: 500 }; i.toggles.enforceFar10ForHighRise = false; }), data).designs[1].checks.find((c) => c.id === 'far')!.limit!;
    expect(far('condo')).not.toBe(far('office'));
  });
  it('every FAIL and WARN carries a source, and the floors add up to the GFA', () => {
    for (const p of PRESETS) for (const bt of ['office', 'condo'] as const) {
      const ev = evaluate(presetInput(p.id, bt), data);
      for (const c of [...ev.siteChecks, ...ev.designs.flatMap((d) => d.checks)]) expect(c.source.length).toBeGreaterThan(5);
      for (const d of ev.designs) {
        for (const c of d.checks) if (c.status === 'FAIL') expect(c.note, `${p.id} ${bt} ${d.id} ${c.id}`).toBeTruthy();
        const sum = d.masses.flatMap((m) => m.floors).reduce((s, f) => s + f.area, 0);
        near(sum, d.totals.gfa, 0.5);
      }
    }
  });
});

describe('CRS (#29)', () => {
  it('a 1-rai square (40 × 40 m in UTM 47N) measures 1,600 m² ± 0.5', () => {
    const ev = evaluate(input(rect(40, 40), {}), data);
    near(ev.siteArea, 1600, 0.5);
  });
  it('round-trips lon/lat ↔ UTM within a millimetre', () => {
    const p: XY = [O[0] + 123.456, O[1] + 78.9];
    const back = toXY(toLL(p));
    near(back[0], p[0], 0.001);
    near(back[1], p[1], 0.001);
  });
});

describe('performance', () => {
  it('evaluates each preset in under 60 ms (median of 5, after warm-up; target 30 ms)', () => {
    for (const p of PRESETS) {
      const inp = presetInput(p.id);
      evaluate(inp, data);
      const ts = Array.from({ length: 5 }, () => evaluate(inp, data).timingMs).sort((a, b) => a - b);
      expect(ts[2]).toBeLessThan(60);
    }
  });
});
