// STUB evaluate() for WP0. Session A replaces this with the real engine (branch "engine").
// It returns a correctly shaped EvalOutput so the UI can be built against the contract.
// Its numbers are placeholders: area uses a local equirectangular approximation, not UTM.
import type { Design, EngineData, EvalOutput, LngLat, SiteInput } from './types';

const R = 6_378_137;

function approxArea(ring: LngLat[]): number {
  if (ring.length < 3) return 0;
  const lat0 = (ring.reduce((s, p) => s + p[1], 0) / ring.length) * (Math.PI / 180);
  const xy = ring.map(([lng, lat]) => [
    (lng * Math.PI * R * Math.cos(lat0)) / 180,
    (lat * Math.PI * R) / 180,
  ]);
  let a = 0;
  for (let i = 0; i < xy.length; i++) {
    const [x1, y1] = xy[i];
    const [x2, y2] = xy[(i + 1) % xy.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}

function emptyTotals(): Design['totals'] {
  return {
    gfa: 0, far: 0, useGfa: 0, parkingGfa: 0, operatingArea: 0, units: 0, parkingRequired: 0,
    coverage: 0, openSpace: 0, openSpaceRequired: 0, permeable: 0, permeableRequired: 0,
  };
}

export function evaluate(input: SiteInput, _data: EngineData): EvalOutput {
  const t0 = performance.now();
  const ring = input.plot;
  const closed = [...ring, ring[0]];
  const siteArea = approxArea(ring);
  const lowRiseH = 22.9;
  const designs: Design[] = [
    {
      id: 'D1', name: 'Low-rise', status: 'PASS', masses: [],
      totals: { ...emptyTotals(), coverage: siteArea * 0.5 },
      checks: [{ id: 'stub', label: 'Engine not connected (stub)', status: 'INFO', source: 'WP0 stub' }],
    },
    {
      id: 'D2', name: 'High-rise', status: 'NOT_PERMITTED', masses: [], totals: emptyTotals(),
      checks: [{ id: 'stub', label: 'Engine not connected (stub)', status: 'INFO', source: 'WP0 stub' }],
    },
  ];
  return {
    ok: true,
    siteArea,
    zone: { code: 'พ.5', subzone: 'พ.5-?', far: 10, osr: 3, verifiedZone: false, shares: [], nearEdge: false },
    banners: ['Stub engine: numbers are placeholders.'],
    siteChecks: [],
    envelopes: [
      { kind: 'lowRise', permitted: true, plates: [{ z0: 0, z1: lowRiseH, rings: [closed] }], maxHeight: lowRiseH, bindingRules: [] },
      { kind: 'highRise', permitted: false, plates: [], maxHeight: 0, bindingRules: [] },
    ],
    overlays: { insetZones: [] },
    designs,
    assumptions: [],
    timingMs: performance.now() - t0,
  };
}
