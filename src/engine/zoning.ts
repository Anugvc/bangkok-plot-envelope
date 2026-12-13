// Zoning layer (research 04 R0–R14) and the พ.5 use gate (#31, ข้อ 22 (๘)) with the road
// (ข้อ 36, R11) and station (ข้อ 37, R12, #12) tests.
import type { FeatureCollection, Feature, Polygon, MultiPolygon, Point } from 'geojson';
import type { BuildingType, Check, Toggles, ZoneInfo } from './types';
import { toXY, type XY } from './crs';
import * as g from './geom';
import { frontages, type Site } from './site';


/** FAR and OSR (% of floor area) by zone code: the Gazette table (01 §2, 04 R2). */
export const GAZETTE: Record<string, { far: number; osr: number }> = {
  'ย.1': { far: 1, osr: 40 }, 'ย.2': { far: 1.5, osr: 20 }, 'ย.3': { far: 2.5, osr: 12.5 }, 'ย.4': { far: 3, osr: 10 },
  'ย.5': { far: 4, osr: 7.5 }, 'ย.6': { far: 4.5, osr: 6.5 }, 'ย.7': { far: 5, osr: 6 }, 'ย.8': { far: 6, osr: 5 },
  'ย.9': { far: 7, osr: 4.5 }, 'ย.10': { far: 8, osr: 4 }, 'พ.1': { far: 5, osr: 6 }, 'พ.2': { far: 6, osr: 5 },
  'พ.3': { far: 7, osr: 4.5 }, 'พ.4': { far: 8, osr: 4 }, 'พ.5': { far: 10, osr: 3 }, 'อ.1': { far: 2, osr: 15 },
  'อ.2': { far: 1.5, osr: 20 }, 'อ.3': { far: 1, osr: 40 }, 'ก.1': { far: 0.5, osr: 100 }, 'ก.2': { far: 1, osr: 40 },
  'ก.3': { far: 0.5, osr: 100 }, 'ก.4': { far: 1, osr: 40 }, 'ก.5': { far: 1, osr: 40 }, 'ศ.1': { far: 3, osr: 10 },
  'ศ.2': { far: 4, osr: 7.5 },
};

interface ZoneGeom { code: string; subzone: string; far: number | null; osr: number | null; flag?: string; geom: g.G; env: { minX: number; minY: number; maxX: number; maxY: number } }
const zoneCache = new WeakMap<FeatureCollection, ZoneGeom[]>();

function zoneGeoms(fc: FeatureCollection): ZoneGeom[] {
  let z = zoneCache.get(fc);
  if (z) return z;
  z = [];
  for (const f of fc.features as Feature<Polygon | MultiPolygon>[]) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    const parts = polys.map((rings) => g.polygon(rings[0].map((c) => toXY([c[0], c[1]])), rings.slice(1).map((h) => h.map((c) => toXY([c[0], c[1]])))));
    const geom = parts.length === 1 ? parts[0] : g.gf.createMultiPolygon(parts);
    const e = geom.getEnvelopeInternal();
    const p = f.properties as { code: string; subzone: string; far: number | null; osr: number | null; flag?: string };
    z.push({ ...p, geom, env: { minX: e.getMinX(), minY: e.getMinY(), maxX: e.getMaxX(), maxY: e.getMaxY() } });
  }
  zoneCache.set(fc, z);
  return z;
}

export interface ZoneResult {
  info: ZoneInfo;
  refused?: string; // why the plot cannot be evaluated here
  flags: string[];
}

/** R1: zone shares by area in metres; WARN within 2 m of a zone edge (#21). */
export function lookupZone(site: Site, zones: FeatureCollection, override?: string): ZoneResult {
  const flags: string[] = [];
  if (override) {
    const gz = GAZETTE[override];
    return {
      info: { code: override, subzone: override, far: gz?.far ?? 0, osr: gz?.osr ?? 0, verifiedZone: false, shares: [{ subzone: override, share: 1 }], nearEdge: false },
      refused: gz ? undefined : `Zone ${override} is not in the 2013 Gazette table.`,
      flags: [`Zone set by hand to ${override} (not from the map).`],
    };
  }
  const pe = site.poly.getEnvelopeInternal();
  const hits: { z: ZoneGeom; area: number }[] = [];
  let nearEdge = false;
  for (const z of zoneGeoms(zones)) {
    if (z.env.maxX < pe.getMinX() - 2 || z.env.minX > pe.getMaxX() + 2 || z.env.maxY < pe.getMinY() - 2 || z.env.minY > pe.getMaxY() + 2) continue;
    const a = g.area(g.intersection(site.poly, z.geom));
    if (a > 0.01) hits.push({ z, area: a });
    else if (g.distance(site.poly, z.geom) < 2) nearEdge = true;
  }
  hits.sort((x, y) => y.area - x.area);
  if (!hits.length) {
    return {
      info: { code: '', subzone: '', far: 0, osr: 0, verifiedZone: false, shares: [], nearEdge: false },
      refused: 'No zone data at this location: the demo covers Nana–Asok (100.538–100.572 E, 13.724–13.752 N).',
      flags,
    };
  }
  const total = hits.reduce((s, h) => s + h.area, 0);
  const shares = hits.map((h) => ({ subzone: h.z.subzone, share: h.area / total }));
  if (hits.length > 1) nearEdge = true;
  else {
    // Within 2 m of the zone's own boundary?
    const boundary = hits[0].z.geom.getBoundary();
    if (g.distance(site.poly.getBoundary(), boundary) < 2 && g.area(g.difference(site.poly, hits[0].z.geom)) < 0.01) {
      const inner = g.buffer(site.poly, 2);
      if (g.area(g.difference(inner, hits[0].z.geom)) > 0.01) nearEdge = true;
    }
  }
  const main = hits[0].z;
  if (main.flag) flags.push(`${main.subzone}: ${main.flag}`);
  const refused = main.far == null ? (main.flag ?? `Zone ${main.code} is not evaluated.`) : undefined;
  return {
    info: {
      code: main.code, subzone: main.subzone, far: main.far ?? 0, osr: main.osr ?? 0,
      verifiedZone: main.code === 'พ.5' && hits.length === 1, shares, nearEdge,
    },
    refused,
    flags,
  };
}

// ---------------------------------------------------------------- station 500 m (R12, #12)

interface StationIndex { sure: g.G; inner: g.G; outer: g.G; maybe: g.G; display: g.G; pointOnly: string[] }
const stationCache = new WeakMap<FeatureCollection, Map<boolean, StationIndex>>();

/** Platform outlines are bulk-drawn to about ±10 m (#12): within this band of the 500 m line the result is a WARN. */
export const NEAR_LINE = 10;

/** Half the length of a typical platform, for stations known only as a point (R12). */
const HALF_PLATFORM = 75;

export function stationIndex(transit: FeatureCollection, includeConstruction: boolean): StationIndex {
  let byToggle = stationCache.get(transit);
  if (!byToggle) stationCache.set(transit, (byToggle = new Map()));
  const hit = byToggle.get(includeConstruction);
  if (hit) return hit;
  const counts = (s: string) => s === 'open' || (includeConstruction && s === 'construction');
  const platforms: g.G[] = [];
  for (const f of transit.features as Feature<Polygon | MultiPolygon>[]) {
    const p = f.properties as { kind: string; status: string };
    if (p.kind !== 'platform' || !counts(p.status)) continue;
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const rings of polys) platforms.push(g.polygon(rings[0].map((c) => toXY([c[0], c[1]]))));
  }
  const platformUnion = g.unionAll(platforms);
  const sureParts: g.G[] = [g.buffer(platformUnion, 500, 8)];
  const innerParts: g.G[] = [g.buffer(platformUnion, 500 - NEAR_LINE, 8)];
  const outerParts: g.G[] = [g.buffer(platformUnion, 500 + NEAR_LINE, 8)];
  const maybeParts: g.G[] = [];
  const pointOnly: string[] = [];
  for (const f of transit.features as Feature<Point>[]) {
    const p = f.properties as { kind: string; status: string; name: string };
    if (p.kind !== 'station' || !counts(p.status)) continue;
    const pt = g.point(toXY([f.geometry.coordinates[0], f.geometry.coordinates[1]]));
    if (!platformUnion.isEmpty() && g.distance(pt, platformUnion) < 150) continue; // has an outline
    pointOnly.push(p.name);
    sureParts.push(g.buffer(pt, 490, 8));
    innerParts.push(g.buffer(pt, 490, 8));
    maybeParts.push(g.buffer(pt, 500 + HALF_PLATFORM, 8));
  }
  const sure = g.unionAll(sureParts);
  const maybe = g.union(sure, g.unionAll(maybeParts));
  const idx = { sure, inner: g.unionAll(innerParts), outer: g.unionAll(outerParts), maybe, display: g.buffer(platformUnion, 500, 8), pointOnly };
  byToggle.set(includeConstruction, idx);
  return idx;
}

export type GateResult = 'PASS' | 'FAIL' | 'UNCERTAIN';

/**
 * R12: the footprint (here conservatively the whole plot) must lie inside the 500 m line.
 * `near` (#12, plan 08 R3 D5): some part of the plot lies within 10 m of the line, inside or outside,
 * where the platform outlines are not precise enough to decide.
 */
export function stationTest(site: Site, idx: StationIndex): { result: GateResult; distance: number; near: boolean } {
  const d = g.distance(site.poly, idx.sure);
  const near = g.area(g.intersection(site.poly, idx.outer)) > 0.01 && g.area(g.difference(site.poly, idx.inner)) >= 0.01;
  if (g.area(g.difference(site.poly, idx.sure)) < 0.01) return { result: 'PASS', distance: 0, near };
  if (g.area(g.intersection(site.poly, idx.maybe)) > 0.01) return { result: 'UNCERTAIN', distance: d, near };
  return { result: 'FAIL', distance: d, near };
}

/** R11 class-X road test (ข้อ 36): ROW ≥ X, frontage ≥ F, continuity confirmed, mass within D. */
export function roadTest(site: Site, X: number, F: number, D: number): { pass: boolean; best?: { name?: string; row: number; frontage: number }; reason: string } {
  let best: { name?: string; row: number; frontage: number } | undefined;
  for (const fr of frontages(site)) {
    if (!fr.road.isPublic) continue;
    if (!best || fr.road.rowNow > best.row) best = { name: fr.road.name, row: fr.road.rowNow, frontage: fr.length };
    if (fr.road.rowNow < X || fr.length < F || !fr.road.continuityConfirmed) continue;
    // (e) the conditional mass within D of the ROW edge: the plot's farthest point.
    const edgeLines = site.edges.filter((e) => fr.edges.includes(e.i)).map((e) => g.line([e.a, e.b]));
    const far = Math.max(...site.ring.map((p) => Math.min(...edgeLines.map((l) => g.distance(g.point(p), l)))));
    if (far > D) continue;
    return { pass: true, best: { name: fr.road.name, row: fr.road.rowNow, frontage: fr.length }, reason: `ROW ${fr.road.rowNow} m ≥ ${X} m with ${fr.length.toFixed(1)} m frontage` };
  }
  if (!best) return { pass: false, reason: 'no public road edge' };
  return { pass: false, best, reason: `widest public road is ${best.row} m (needs ≥ ${X} m, frontage ≥ ${F} m, continuity confirmed)` };
}

export interface UseGate {
  applies: boolean; // a conditional use above its threshold is possible here
  threshold: number; // the cap when the gate fails: m² of operating area, m² of floor area (condo outside พ.5) or rooms
  measure: 'operating' | 'floor' | 'rooms';
  pass: boolean; // the conditional use may exceed the threshold
  check: Check;
  station: GateResult;
  stationNear: boolean; // within 10 m of the 500 m line (#12)
}

/** พ.5 conditional uses, Bangkok Plan 2013 ข้อ 22 ¶2 (register Z5–Z7): road class (ข้อ 36) or the 500 m station line (ข้อ 37). */
const P5_GATES: Record<'office' | 'hotel' | 'retail', { item: string; what: string; threshold: number; measure: 'operating' | 'rooms'; X: number; D: number }> = {
  office: { item: '(๑๐)', what: 'office', threshold: 10_000, measure: 'operating', X: 12, D: 200 },
  hotel: { item: '(๘)', what: 'hotel', threshold: 80, measure: 'rooms', X: 12, D: 200 },
  retail: { item: '(๙)', what: 'commerce (retail)', threshold: 10_000, measure: 'operating', X: 16, D: 300 },
};
const amount = (g: { threshold: number; measure: string }) => g.measure === 'rooms' ? `${g.threshold} rooms` : `${g.threshold.toLocaleString('en-US')} m² of operating area`;

/** The use gate for this zone and building type (#31; R10 for condos outside พ.5). */
export function useGate(site: Site, zone: ZoneInfo, buildingType: BuildingType, transit: FeatureCollection, t: Toggles): UseGate {
  const idx = stationIndex(transit, t.countUnderConstructionStations);
  const st = stationTest(site, idx);
  const nearTxt = st.near ? ', within 10 m of the line' : '';
  const stNote = st.result === 'PASS' ? `inside the 500 m station line${nearTxt}` : st.result === 'UNCERTAIN' ? 'straddles the 500 m line or a point-only station (uncertain)' : `${st.distance.toFixed(0)} m beyond the 500 m station line${nearTxt}`;
  if (zone.code === 'พ.5' && buildingType !== 'condo') {
    const gs = P5_GATES[buildingType];
    const r = roadTest(site, gs.X, gs.X, gs.D);
    const pass = r.pass || st.result === 'PASS';
    const nearRow = r.best && Math.abs(r.best.row - gs.X) <= 0.5;
    const nearSt = !r.pass && st.near; // the gate rests on a station line drawn to ±10 m
    const cap = amount(gs);
    return {
      applies: true, threshold: gs.threshold, measure: gs.measure, pass, station: st.result, stationNear: st.near,
      check: {
        id: 'use-gate', label: `พ.5 ${gs.what} gate: above ${cap}`,
        status: pass ? ((nearRow && !(st.result === 'PASS')) || nearSt ? 'WARN' : 'PASS') : 'WARN',
        value: pass ? (r.pass ? r.reason : `station: ${stNote}`) : `road: ${r.reason}; station: ${stNote}`,
        limit: `ROW ≥ ${gs.X} m or station ≤ 500 m`,
        source: `Bangkok Plan 2013 ข้อ 22 ¶2 ${gs.item}: ${gs.what} above ${cap} needs a public road of ROW ≥ ${gs.X} m (ข้อ 36(${gs.X === 12 ? '๒' : '๓'})) or a station within 500 m of the platform line (ข้อ 37)`,
        note: pass
          ? nearSt ? 'The plot is within 10 m of the 500 m station line, and platform outlines are drawn to about ±10 m: confirm the distance by survey before relying on it.'
            : nearRow ? `The ROW is within 0.5 m of the ${gs.X} m threshold: confirm it with the district office before relying on it.` : undefined
          : nearSt ? `The ${gs.what} is capped at ${cap} here, but the plot is within 10 m outside the 500 m station line (platform outlines are drawn to about ±10 m): a survey may lift the cap.`
          : `The ${gs.what} is capped at ${cap} here. A road of ROW ≥ ${gs.X} m with ≥ ${gs.X} m frontage, or a plot inside the 500 m station line, would lift the cap; a condominium is not gated in พ.5.`,
      },
    };
  }
  if (buildingType === 'condo' && ['พ.2', 'พ.3'].includes(zone.code)) {
    const r16 = roadTest(site, 16, 16, 300);
    const r30 = roadTest(site, 30, 30, 500);
    const pass10 = r30.pass || st.result === 'PASS';
    const pass5 = r16.pass || pass10;
    const threshold = pass10 ? Infinity : pass5 ? 10_000 : 5_000;
    return {
      applies: threshold < Infinity, threshold, measure: 'floor', pass: pass10, station: st.result, stationNear: st.near,
      check: {
        id: 'use-gate', label: `${zone.code} condominium gate (R10)`, status: pass10 ? 'PASS' : 'WARN',
        value: pass10 ? 'no cap' : `capped at ${threshold.toLocaleString('en-US')} m²`, limit: '≤ 5,000 free; 5,000–10,000 ROW 16 m or station; > 10,000 ROW 30 m or station',
        source: `Bangkok Plan 2013 ข้อ 19–20 (๙)`, note: pass10 ? undefined : 'A wider road or a station within 500 m would raise the cap.',
      },
    };
  }
  return {
    applies: false, threshold: Infinity, measure: 'floor', pass: true, station: st.result, stationNear: st.near,
    check: {
      id: 'use-gate', label: zone.code === 'พ.5' ? 'พ.5 use gate (condominiums are not gated)' : `${zone.code} use gates`,
      status: zone.code === 'พ.5' ? 'PASS' : 'INFO', value: zone.code === 'พ.5' ? 'not gated' : 'not modelled outside พ.5',
      source: zone.code === 'พ.5' ? 'Bangkok Plan 2013 ข้อ 22' : 'Bangkok Plan 2013 (zone clauses)',
    },
  };
}

export const stationDisplayRings = (transit: FeatureCollection, t: Toggles, near: g.G): XY[][][] => {
  const idx = stationIndex(transit, t.countUnderConstructionStations);
  const clip = g.intersection(idx.sure, g.buffer(near, 900, 4));
  return g.polygonsOf(clip).map((p) => g.ringsXY(p));
};
