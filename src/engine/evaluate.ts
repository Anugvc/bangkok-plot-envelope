// STUB evaluate() (WP0/WP4). Session A replaces this file with the real engine (branch "engine").
// It returns a correctly shaped EvalOutput with plausible-looking numbers so the UI can be built
// against the contract. Nothing here is a rule: every check says STUB. Area uses a local
// equirectangular approximation, not UTM.
import type { Check, Design, EngineData, EvalOutput, Floor, LngLat, Mass, Plate, SiteInput } from './types';

const R = 6_378_137;

function approxArea(ring: LngLat[]): number {
  if (ring.length < 3) return 0;
  const lat0 = (ring.reduce((s, p) => s + p[1], 0) / ring.length) * (Math.PI / 180);
  const xy = ring.map(([lng, lat]) => [(lng * Math.PI * R * Math.cos(lat0)) / 180, (lat * Math.PI * R) / 180]);
  let a = 0;
  for (let i = 0; i < xy.length; i++) {
    const [x1, y1] = xy[i];
    const [x2, y2] = xy[(i + 1) % xy.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}

/** Shrink a ring towards its vertex centroid (stand-in for real setbacks). */
function shrink(ring: LngLat[], k: number): LngLat[] {
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length;
  const cy = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  return ring.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k] as LngLat);
}
const closed = (r: LngLat[]) => [...r, r[0]];

function totals(gfa: number, site: number, parkingGfa: number, coverage: number, osr: number): Design['totals'] {
  const openSpace = site - coverage;
  return {
    gfa, far: gfa / site, useGfa: gfa - parkingGfa, parkingGfa, operatingArea: gfa, units: 0,
    parkingRequired: Math.ceil((gfa - parkingGfa) / 60), coverage, openSpace,
    openSpaceRequired: (osr / 100) * gfa, permeable: openSpace / 2, permeableRequired: ((osr / 100) * gfa) / 2,
  };
}

function stubCheck(id: string, label: string, status: Check['status'], value: string, limit: string): Check {
  return { id, label, status, value, limit, source: 'STUB: engine not connected', note: 'Placeholder until the engine lands.' };
}

export function evaluate(input: SiteInput, _data: EngineData): EvalOutput {
  const t0 = performance.now();
  const ring = input.plot;
  const site = approxArea(ring);
  const use = input.buildingType === 'office' ? 'office' : 'residential';
  const widest = Math.max(0, ...input.edges.map((e) => (e.type === 'road' ? e.road?.rowNow ?? 0 : 0)));
  const hrPermitted = widest >= 10;

  // Low-rise: 3.30 m ground + 7 × 2.80 m = 22.90 m.
  const lrRing = shrink(ring, 0.8);
  const lrFoot = approxArea(lrRing);
  const lrFloors: Floor[] = Array.from({ length: 8 }, (_, i) => {
    const z0 = i === 0 ? 0 : 3.3 + (i - 1) * 2.8;
    return { level: i + 1, z0, z1: i === 0 ? 3.3 : z0 + 2.8, use: i === 0 ? 'lobby' : i < 3 ? 'parking' : use, rings: [closed(lrRing)], area: lrFoot };
  });
  const lrMass: Mass = { id: 'A', floors: lrFloors, deckHeight: 22.9, topHeight: 22.9, area: lrFoot * 8, category: 'L' };
  const lrGfa = lrFoot * 8;

  // High-rise: 3-storey podium (4.50 m ground + 3.00 m) and a tower stepped back.
  const podRing = shrink(ring, 0.75);
  const towerRing = shrink(ring, 0.45);
  const podFoot = approxArea(podRing);
  const towerFoot = approxArea(towerRing);
  const hrFloors: Floor[] = [];
  let z = 0;
  const target = Math.min(10 * site, 9.5 * site);
  let gfa = 0;
  for (let lvl = 1; gfa < target && lvl <= 60; lvl++) {
    const h = lvl === 1 ? 4.5 : 3;
    const isPodium = lvl <= 3;
    const area = isPodium ? podFoot : towerFoot;
    hrFloors.push({ level: lvl, z0: z, z1: z + h, use: lvl === 1 ? 'lobby' : isPodium ? 'parking' : use, rings: [closed(isPodium ? podRing : towerRing)], area });
    z += h;
    gfa += area;
  }
  const hrMass: Mass = { id: 'T', floors: hrFloors, deckHeight: z, topHeight: z + 3, area: gfa, category: 'HR' };
  const hrPlates: Plate[] = [
    { z0: 0, z1: 23, rings: [closed(shrink(ring, 0.85))] },
    { z0: 23, z1: z + 6, rings: [closed(shrink(ring, 0.55))] },
  ];

  const designs: Design[] = [
    {
      id: 'D1', name: 'Low-rise', status: 'PASS', masses: [lrMass],
      totals: totals(lrGfa, site, lrFoot * 2, lrFoot, 3),
      checks: [
        stubCheck('far', 'Floor area ratio (FAR)', 'PASS', (lrGfa / site).toFixed(2), '≤ 10.00'),
        stubCheck('height', 'Below high-rise height (roof deck)', 'PASS', '22.90 m', '< 23.00 m'),
        stubCheck('area', 'Below large-building area', 'PASS', `${Math.round(lrGfa)} m²`, '< 10,000 m²'),
      ],
    },
    {
      id: 'D2', name: 'High-rise', status: hrPermitted ? 'PASS' : 'NOT_PERMITTED', masses: hrPermitted ? [hrMass] : [],
      totals: hrPermitted ? totals(gfa, site, podFoot * 2, podFoot, 3) : totals(0, site, 0, 0, 3),
      checks: [
        stubCheck('hr-road', 'High-rise road width (MR33)', hrPermitted ? 'PASS' : 'FAIL', `${widest} m`, '≥ 10 m'),
        stubCheck('far', 'Floor area ratio (FAR)', 'PASS', (gfa / site).toFixed(2), '≤ 10.00'),
      ],
    },
  ];

  return {
    ok: true,
    siteArea: site,
    zone: { code: 'พ.5', subzone: 'พ.5-?', far: 10, osr: 3, verifiedZone: false, shares: [{ subzone: 'พ.5-?', share: 1 }], nearEdge: false },
    banners: ['STUB engine: numbers are placeholders until the real engine is merged.'],
    siteChecks: [stubCheck('zone', 'Zone found', 'INFO', 'พ.5', '—')],
    envelopes: [
      { kind: 'lowRise', permitted: true, plates: [{ z0: 0, z1: 22.9, rings: [closed(shrink(ring, 0.9))] }], maxHeight: 22.9, bindingRules: ['STUB'] },
      { kind: 'highRise', permitted: hrPermitted, plates: hrPermitted ? hrPlates : [], maxHeight: hrPermitted ? z + 6 : 0, bindingRules: ['STUB'] },
    ],
    overlays: { insetZones: [[closed(ring), closed(shrink(ring, 0.9).reverse())]] },
    designs,
    assumptions: ['STUB: shapes are the plot shrunk towards its centre, not real setbacks.'],
    timingMs: performance.now() - t0,
  };
}
