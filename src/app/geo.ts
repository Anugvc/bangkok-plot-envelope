// App-side geometry helpers. Measurements use UTM 47N (#29), never Web Mercator.
import proj4 from 'proj4';
import type { Feature, FeatureCollection, LineString, MultiLineString, Polygon, MultiPolygon } from 'geojson';
import type { EdgeInput, LngLat } from '@/engine/types';

const UTM47N = '+proj=utm +zone=47 +datum=WGS84 +units=m +no_defs';
const utm = proj4('EPSG:4326', UTM47N);
export const toUtm = (p: LngLat): [number, number] => utm.forward(p) as [number, number];
export const fromUtm = (p: [number, number]): LngLat => utm.inverse(p) as LngLat;

type XY = [number, number];

function distToSeg(p: XY, a: XY, b: XY): number {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2)) : 0;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/** Smallest angle between two undirected lines, in degrees (0–90). */
function lineAngle(a: XY, b: XY, c: XY, d: XY): number {
  const t1 = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const t2 = Math.atan2(d[1] - c[1], d[0] - c[0]);
  let diff = Math.abs(t1 - t2) % Math.PI;
  if (diff > Math.PI / 2) diff = Math.PI - diff;
  return (diff * 180) / Math.PI;
}

interface RoadSeg { a: XY; b: XY; name?: string; w: number | null }
let segCache: { src: FeatureCollection; segs: RoadSeg[] } | null = null;

function roadSegments(roads: FeatureCollection): RoadSeg[] {
  if (segCache?.src === roads) return segCache.segs;
  const segs: RoadSeg[] = [];
  for (const f of roads.features as Feature<LineString | MultiLineString>[]) {
    const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
    const { name, w } = (f.properties ?? {}) as { name?: string; w: number | null };
    for (const line of lines) {
      const pts = line.map((c) => toUtm([c[0], c[1]]));
      for (let i = 0; i + 1 < pts.length; i++) segs.push({ a: pts[i], b: pts[i + 1], name, w });
    }
  }
  segCache = { src: roads, segs };
  return segs;
}

/** Main roads that carry the 2 m planted strip by default (#20, list not verified). */
const L2_ROADS = ['ถนนสุขุมวิท', 'ถนนรัชดาภิเษก', 'ถนนเพลินจิต', 'ถนนวิทยุ'];

/**
 * Default edge types (06 §4.3): an edge is a road edge when a register centreline lies within
 * 25 m of its midpoint and within 25° of parallel; otherwise it is a neighbour edge.
 */
export function autoEdges(plot: LngLat[], roads: FeatureCollection): EdgeInput[] {
  const segs = roadSegments(roads);
  const P = plot.map(toUtm);
  return P.map((a, i) => {
    const b = P[(i + 1) % P.length];
    const mid: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let best: RoadSeg | null = null;
    let bestD = 25;
    for (const s of segs) {
      const d = distToSeg(mid, s.a, s.b);
      if (d > 25 || lineAngle(a, b, s.a, s.b) > 25) continue;
      // Duplicate register lines: on a tie take the narrowest ROW (research 04: use the minimum).
      const tie = best && Math.abs(d - bestD) <= 0.5;
      if (!best || (tie ? (s.w ?? Infinity) < (best.w ?? Infinity) : d < bestD)) { best = s; bestD = d; }
    }
    if (!best || best.w == null) return { i, type: 'neighbour' as const };
    return {
      i,
      type: 'road' as const,
      road: {
        name: best.name,
        rowNow: best.w,
        isPublic: true,
        listedL2: L2_ROADS.includes(best.name ?? ''),
        continuityConfirmed: true,
        source: 'register' as const,
      },
    };
  });
}

/** Ray-casting point-in-polygon on lon/lat (a topological test, not a measurement). */
function inRing(p: LngLat, ring: LngLat[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

let centroidCache: { src: FeatureCollection; pts: { id: number; p: LngLat }[] } | null = null;

/** Ids of context buildings whose centre lies on the plot. */
export function buildingsOnPlot(plot: LngLat[], buildings: FeatureCollection): number[] {
  if (plot.length < 3) return [];
  if (centroidCache?.src !== buildings) {
    const pts = (buildings.features as Feature<Polygon | MultiPolygon>[]).map((f) => {
      const ring = (f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates[0][0]).slice(0, -1);
      const p: LngLat = [ring.reduce((s, c) => s + c[0], 0) / ring.length, ring.reduce((s, c) => s + c[1], 0) / ring.length];
      return { id: f.id as number, p };
    });
    centroidCache = { src: buildings, pts };
  }
  const xs = plot.map((p) => p[0]), ys = plot.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return centroidCache.pts
    .filter(({ p }) => p[0] >= minX && p[0] <= maxX && p[1] >= minY && p[1] <= maxY && inRing(p, plot))
    .map(({ id }) => id);
}
