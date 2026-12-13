#!/usr/bin/env node
// Generate src/app/presets.ts (plan §1 "Presets", WP1 item 5) from the shipped data.
// Each preset plot is a hypothetical rectangle whose front edge lies on the road's legal line
// (register centreline offset by half the register ROW), built in UTM 47N.
//   node scripts/make-presets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import proj4 from 'proj4';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(here, '..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(rootDir, p), 'utf8'));
const roads = readJson('public/data/roads.geojson');
const zones = readJson('public/data/zones.geojson');
const transit = readJson('public/data/transit.geojson');
const U = proj4('EPSG:4326', '+proj=utm +zone=47 +datum=WGS84 +units=m +no_defs');
const fwd = (p) => U.forward(p);
const inv = (p) => U.inverse(p).map((v) => Math.round(v * 1e7) / 1e7);

const SPECS = [
  {
    id: 'P1', name: 'P1 · Sukhumvit frontage', road: 'ถนนสุขุมวิท', roadEn: 'Sukhumvit Road',
    anchor: [100.5572, 13.7393], side: 'S', frontage: 60, depth: 50, buildingType: 'office',
    story: 'About 3,000 m² on Sukhumvit (30 m ROW) by BTS Nana. High-rise wins for every type, and the 2:1 height plane steps the upper floors back from the road.',
    typeNotes: {
      office: 'Office: FAR 10 binds; a FAR bonus would hit the 10:1 high-rise cap.',
      condo: 'Condominium: FAR 10 binds; 30% of the land stays open.',
      hotel: 'Hotel: the 30 m road and BTS Nana lift the 80-room gate; FAR 10 binds.',
      retail: 'Retail: parking at 1 space per 20 m² fills six basements before FAR 10 is reached.',
    },
  },
  {
    id: 'P2', name: 'P2 · Soi 3, beyond 500 m', road: 'ถนนสุขุมวิท 3 (นานาเหนือ)', roadEn: 'Sukhumvit Soi 3 (Nana Nuea)',
    anchor: [100.55385, 13.7469], side: 'W', frontage: 50, depth: 50, buildingType: 'office',
    story: 'About 2,500 m² on an 11 m soi, more than 500 m from every rail platform, so the พ.5 use gates fail (road < 12 m, no station). Switch the building type to see each gate.',
    typeNotes: {
      office: 'Office: capped at 10,000 m² of operating area.',
      condo: 'Condominium: not gated in พ.5, so it builds well past 10,000 m².',
      hotel: 'Hotel: capped at 80 rooms.',
      retail: 'Retail: capped at 10,000 m² of operating area (it would need a 16 m road).',
    },
  },
  {
    id: 'P3', name: 'P3 · Soi 8 (8 m)', road: 'ซอยสุขุมวิท 8', roadEn: 'Sukhumvit Soi 8',
    anchor: [100.5560, 13.7387], side: 'E', frontage: 45, depth: 44, buildingType: 'office',
    story: 'About 2,000 m² on an 8 m soi. The high-rise road test fails (ROW 8 m < 10 m), so only the low-rise design is permitted and most of FAR 10 cannot be used: building law, not zoning, sets the limit.',
    typeNotes: {
      office: 'Office: 7 storeys of 3.00 m below the 23 m high-rise line.',
      condo: 'Condominium: 8 storeys of 2.60 m below the 23 m high-rise line.',
      hotel: 'Hotel: 8 storeys of 2.60 m rooms over a 3.50 m lobby.',
      retail: 'Retail: 6 storeys of 3.50 m; parking at 1 space per 20 m² takes most of the floor area.',
    },
  },
  {
    id: 'P4', name: 'P4 · Soi 23 at 12.0 m', road: 'สุขุมวิท 23 (ซอยประสานมิตร)', roadEn: 'Sukhumvit Soi 23 (Prasanmit)',
    anchor: [100.56368, 13.7432], side: 'W', frontage: 40, depth: 50, buildingType: 'office',
    story: 'About 2,000 m² on Soi 23, whose register ROW is exactly 12.0 m, more than 500 m from any station. A width within 0.5 m of a threshold must be confirmed with the district office before relying on it. Try 11.9 m in the edge list.',
    typeNotes: {
      office: 'Office: the พ.5 gate (ROW ≥ 12 m) passes only just, with a warning.',
      condo: 'Condominium: not gated in พ.5.',
      hotel: 'Hotel: the 80-room gate (ROW ≥ 12 m) passes only just, with a warning.',
      retail: 'Retail: needs ROW ≥ 16 m, so it is capped at 10,000 m² of operating area.',
    },
  },
];

function segsOf(name) {
  const out = [];
  for (const f of roads.features) {
    if (f.properties.name !== name) continue;
    const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const l of lines) for (let i = 0; i + 1 < l.length; i++) out.push({ a: fwd(l[i]), b: fwd(l[i + 1]), w: f.properties.w });
  }
  return out;
}
const projT = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
  return { t, q: [a[0] + t * dx, a[1] + t * dy] };
};
const inRing = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
const zoneAt = (p) => {
  for (const f of zones.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const pl of polys) if (inRing(p, pl[0]) && !pl.slice(1).some((h) => inRing(p, h))) return f.properties.subzone;
  }
  return null;
};
function distToSeg(p, a, b) { const { q } = projT(p, a, b); return Math.hypot(p[0] - q[0], p[1] - q[1]); }
/** Shortest distance from the plot (UTM ring) to any open platform outline or station point. */
function nearestTransit(ringUtm) {
  let best = { d: Infinity, name: '' };
  for (const f of transit.features) {
    if (f.properties.status !== 'open') continue;
    const g = f.geometry;
    const rings = g.type === 'Point' ? [[g.coordinates]] : g.type === 'Polygon' ? g.coordinates : g.coordinates.flat(1);
    for (const r of rings) {
      const pts = r.map(fwd);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        for (const v of ringUtm) { const d = pts.length === 1 ? Math.hypot(v[0] - a[0], v[1] - a[1]) : distToSeg(v, a, b); if (d < best.d) best = { d, name: `${f.properties.kind} ${f.properties.name} (${f.properties.line ?? ''})` }; }
        for (let k = 0; k < ringUtm.length && pts.length > 1; k++) { const d = distToSeg(a, ringUtm[k], ringUtm[(k + 1) % ringUtm.length]); if (d < best.d) best = { d, name: `${f.properties.kind} ${f.properties.name} (${f.properties.line ?? ''})` }; }
      }
    }
  }
  return best;
}
/** Register roads other than the preset's own that cross the plot. */
function crossingRoads(ringLL, own) {
  const hits = new Set();
  for (const f of roads.features) {
    if (f.properties.name === own) continue;
    const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const l of lines) if (l.some((c) => inRing(c, ringLL))) hits.add(f.properties.name);
  }
  return [...hits];
}

const presets = [];
for (const s of SPECS) {
  const segs = segsOf(s.road);
  if (!segs.length) throw new Error(`${s.id}: road ${s.road} not in roads.geojson`);
  const A = fwd(s.anchor);
  // Nearest segment; on a tie (duplicate register lines) take the narrowest ROW (04: use the minimum).
  let best = null;
  for (const g of segs) {
    const d = distToSeg(A, g.a, g.b);
    if (!best || d < best.d - 0.01 || (Math.abs(d - best.d) <= 0.01 && g.w < best.g.w)) best = { d, g };
  }
  const { a, b, w } = best.g;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  let n = [-u[1], u[0]];
  const want = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[s.side];
  if (n[0] * want[0] + n[1] * want[1] < 0) n = [-n[0], -n[1]];
  const { q } = projT(A, a, b);
  const off = (p, k, m) => [p[0] + u[0] * k + n[0] * m, p[1] + u[1] * k + n[1] * m];
  const half = s.frontage / 2, front = w / 2, back = w / 2 + s.depth;
  // Front edge first so that edge 0 is the road edge.
  let ring = [off(q, -half, front), off(q, half, front), off(q, half, back), off(q, -half, back)];
  const ringLL = ring.map(inv);
  const area = s.frontage * s.depth;
  const centroid = inv([ring.reduce((t, p) => t + p[0], 0) / 4, ring.reduce((t, p) => t + p[1], 0) / 4]);
  const zone = zoneAt(centroid);
  const cornersZones = [...new Set(ringLL.map(zoneAt))];
  const near = nearestTransit(ring);
  const crossing = crossingRoads(ringLL, s.road);
  const edges = ringLL.map((_, i) =>
    i === 0
      ? { i, type: 'road', road: { name: s.road, rowNow: w, isPublic: true, listedL2: s.road === 'ถนนสุขุมวิท', continuityConfirmed: true, source: 'register' } }
      : { i, type: 'neighbour' },
  );
  presets.push({
    id: s.id, name: s.name, buildingType: s.buildingType, story: s.story, typeNotes: s.typeNotes, plot: ringLL, edges,
    camera: { center: centroid, zoom: 17.2, bearing: -20, pitch: 58 },
    provenance: {
      plot: `Hypothetical ${s.frontage} × ${s.depth} m rectangle (${area.toLocaleString('en-US')} m²) fronting ${s.roadEn}; front edge on the register centreline offset by half the ROW.`,
      road: `${s.roadEn}: ROW ${w} m from the BMA road register (confirm with the district office).`,
      zone: `Centroid in ${zone}${cornersZones.length > 1 ? `; corners touch ${cornersZones.join(', ')}` : ''}.`,
      transit: `Nearest open rail platform or station: ${Math.round(near.d)} m (${near.name.trim()}).`,
    },
  });
  console.log(`${s.id}: zone ${zone} corners ${cornersZones.join('/')} · ROW ${w} m · nearest transit ${Math.round(near.d)} m (${near.name}) · crossing roads: ${crossing.join(', ') || 'none'} · lat ${centroid[1]}`);
}

const header = `// GENERATED by scripts/make-presets.mjs from public/data. Do not edit by hand.
// Presets P1–P4 (research/06-build-plan.md §1). Plots are hypothetical rectangles on real roads.
import type { BuildingType, EdgeInput, LngLat } from '@/engine/types';

export interface Preset {
  id: string;
  name: string;
  buildingType: BuildingType;
  story: string;
  typeNotes: Record<BuildingType, string>;
  plot: LngLat[];
  edges: EdgeInput[];
  camera: { center: LngLat; zoom: number; bearing: number; pitch: number };
  provenance: Record<'plot' | 'road' | 'zone' | 'transit', string>;
}

`;
fs.writeFileSync(path.join(rootDir, 'src/app/presets.ts'), `${header}export const PRESETS: Preset[] = ${JSON.stringify(presets, null, 2)};\n`);
console.log('wrote src/app/presets.ts');
