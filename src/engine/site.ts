// The site: validation (#33), edges and road lines (E1, #13), Euclidean inset regions (E5,
// E7, E9, E11, #15) and the 2:1 far lines (E8, #14). All geometry in UTM 47N metres.
import type { EdgeInput, LngLat, PlotIssue, RoadInfo, SiteInput, Toggles } from './types';
import { toLL, toXY, type XY } from './crs';
import * as g from './geom';

export interface Edge {
  i: number;
  a: XY;
  b: XY;
  len: number;
  dir: XY; // unit vector a → b
  out: XY; // unit outward normal
  input: EdgeInput;
}

export interface Site {
  ring: XY[];
  poly: g.G;
  area: number;
  edges: Edge[]; // non-degenerate edges only (index i is the input index)
}

/** Extension of road lines beyond the plot edge: the road continues past the plot. */
const ROAD_EXT = 300;

function signedArea(r: XY[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i];
    const [x2, y2] = r[(i + 1) % r.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

export function buildSite(input: SiteInput): { site?: Site; issue?: PlotIssue } {
  let ring = input.plot.map(toXY);
  if (ring.length > 3 && Math.hypot(ring[0][0] - ring[ring.length - 1][0], ring[0][1] - ring[ring.length - 1][1]) < 0.001) ring = ring.slice(0, -1);
  const distinct = ring.filter((p, i) => i === 0 || Math.hypot(p[0] - ring[i - 1][0], p[1] - ring[i - 1][1]) >= 0.001);
  if (distinct.length < 3) return { issue: { kind: 'degenerate', message: 'The plot needs at least three distinct corners.' } };

  const v = g.validate(ring);
  if (!v.valid) {
    const crossing = /self-intersection/i.test(v.message ?? '');
    return {
      issue: {
        kind: crossing ? 'selfIntersection' : 'degenerate',
        message: crossing
          ? 'The plot outline crosses itself. Move the marked corner so the edges no longer cross.'
          : `The plot outline is not a valid polygon (${v.message}). Simplify it.`,
        at: v.at ? toLL(v.at) : undefined,
      },
    };
  }
  const poly = g.polygon(ring);
  const area = g.area(poly);
  if (area < 100) return { issue: { kind: 'tooSmall', message: `The plot is ${area.toFixed(0)} m²; plots under 100 m² are not evaluated.` } };

  const ccw = signedArea(ring) > 0;
  const edges: Edge[] = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.01) return;
    const dir: XY = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    // Interior is on the left of a counter-clockwise ring, so outward is on the right.
    const out: XY = ccw ? [dir[1], -dir[0]] : [-dir[1], dir[0]];
    const inp = input.edges.find((e) => e.i === i) ?? { i, type: 'neighbour' as const };
    edges.push({ i, a, b, len, dir, out, input: inp });
  });
  return { site: { ring, poly, area, edges } };
}

export const roadOf = (e: Edge): RoadInfo | null => (e.input.type === 'road' && e.input.road ? e.input.road : null);
/** Public roads count for the 2:1 plane and the gates; a restricted private road is a neighbour (E1). */
export const isPublicRoad = (e: Edge) => !!roadOf(e)?.isPublic;

export type Category = 'LR' | 'HR';

/**
 * Planned widening of a ก/ข road (plan ข้อ 45, #19): depth of plot taken by it, assuming the
 * road widens equally on both sides. Setbacks are measured from the planned line (05 row 18).
 */
export function wideningOf(e: Edge): number {
  const r = roadOf(e);
  return r?.rowPlanned && r.rowPlanned > r.rowNow ? (r.rowPlanned - r.rowNow) / 2 : 0;
}

/** Clear distance from one edge, by building category (E5, E7, E9, E11; ล.2/ล.3 strips, #20). */
export function insetDistance(e: Edge, cat: Category, t: Toggles): number {
  const road = roadOf(e);
  if (road) {
    const s = wideningOf(e);
    const W = s > 0 ? road.rowPlanned! : road.rowNow;
    const zone = W < 10 ? 6 - W / 2 : W <= 20 ? W / 10 : 2; // MR55 ข้อ 41, from the near ROW line
    const strip = road.listedL2 ? 2 : 0; // ล.2 planted strip (plan ข้อ 40(1))
    const lr = Math.max(zone, 2 /* BMA44 ข้อ 55 band, H_top > 15 m */, strip, t.strictInsetOnRoadEdges ? 3 : 0);
    if (cat === 'LR') return s + lr;
    // High-rise: 6 m clear; the fire band may not lie on a ล.2 strip unless the switch allows it (E7: 8 m).
    return s + Math.max(lr, strip && !t.ringMayOverlapStrips ? strip + 6 : 6);
  }
  if (e.input.type === 'waterway') {
    const w = e.input.waterway?.width ?? 10;
    const base = w < 10 ? 3 : 6; // MR55 ข้อ 42
    const l3 = e.input.waterway?.listedL3 ? base : 0; // ล.3 strip (plan ข้อ 40(2)): no parking, drive, ring or overhang
    return cat === 'HR' ? Math.max(base, 6, l3 && !t.ringMayOverlapStrips ? l3 + 6 : 0) : Math.max(base, l3, 3);
  }
  return cat === 'HR' ? 6 : 3; // MR33 ข้อ 4 (as replaced by MR50 ข้อ 7); MR55 ข้อ 50 with openings
}

/**
 * E12 splay (BMA 2544 ข้อ 51¹): where a public road 3–8 m wide meets another public road at a
 * plot corner of less than 135°, a triangle with 4.00 m legs stays clear.
 */
export function splays(site: Site): g.G[] {
  const out: g.G[] = [];
  const n = site.edges.length;
  for (let k = 0; k < n; k++) {
    const e1 = site.edges[k];
    const e2 = site.edges[(k + 1) % n];
    if (Math.hypot(e1.b[0] - e2.a[0], e1.b[1] - e2.a[1]) > 0.01) continue;
    const r1 = roadOf(e1);
    const r2 = roadOf(e2);
    if (!r1?.isPublic || !r2?.isPublic) continue;
    if (!([r1.rowNow, r2.rowNow].some((w) => w >= 3 && w <= 8))) continue;
    const u: XY = [-e1.dir[0], -e1.dir[1]];
    const w = e2.dir;
    // Convex corner: the turn from e1 to e2 is towards the interior (opposite the outward normal).
    const turn = e1.dir[0] * e2.dir[1] - e1.dir[1] * e2.dir[0];
    const leftIsInside = e1.out[0] * -e1.dir[1] + e1.out[1] * e1.dir[0] < 0;
    if ((turn > 0) !== leftIsInside) continue;
    const angle = (Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1]))) * 180) / Math.PI;
    if (angle >= 135) continue;
    const v = e1.b;
    out.push(g.polygon([v, [v[0] + 4 * u[0], v[1] + 4 * u[1]], [v[0] + 4 * w[0], v[1] + 4 * w[1]]]));
  }
  return out;
}

/** The no-build region along the edges: union of per-edge Euclidean buffers (#15) and splays. */
export function staticInset(site: Site, cat: Category, t: Toggles): g.G {
  return g.unionAll([...site.edges.map((e) => g.bufferSegment(e.a, e.b, insetDistance(e, cat, t))), ...splays(site)]);
}

/** Plot land inside planned widenings (#19): no-build, and out of the site area if the switch says so. */
export function wideningStrip(site: Site): g.G {
  const bands = site.edges.filter((e) => wideningOf(e) > 0).map((e) => {
    const s = wideningOf(e);
    return g.polygon([e.a, e.b, [e.b[0] - e.out[0] * s, e.b[1] - e.out[1] * s], [e.a[0] - e.out[0] * s, e.a[1] - e.out[1] * s]]);
  });
  return bands.length ? g.intersection(site.poly, g.unionAll(bands)) : g.EMPTY();
}

export interface FarLines {
  lines: g.G | null; // union of far ROW lines, extended along the road
  minW: number; // nearest far line; the plane cannot bite below z = 2·minW
  roads: string[]; // roads that govern the plane
}

/**
 * Far side of each public road: the edge moved outward by the ROW (by the planned ROW's far
 * line when widening is planned), extended along the road (E8, #13). Strict by default: every
 * public road counts. Corner mode (ข้อ 46, #14): only the widest road governs.
 */
export function farLines(site: Site, cornerMode = false): FarLines {
  let roads = site.edges.filter((e) => roadOf(e)?.isPublic);
  if (cornerMode && roads.length) {
    const widest = Math.max(...roads.map((e) => roadOf(e)!.rowNow));
    roads = roads.filter((e) => roadOf(e)!.rowNow === widest);
  }
  const pts: XY[][] = [];
  let minW = Infinity;
  for (const e of roads) {
    const W = roadOf(e)!.rowNow + wideningOf(e);
    minW = Math.min(minW, W);
    const a: XY = [e.a[0] - e.dir[0] * ROAD_EXT + e.out[0] * W, e.a[1] - e.dir[1] * ROAD_EXT + e.out[1] * W];
    const b: XY = [e.b[0] + e.dir[0] * ROAD_EXT + e.out[0] * W, e.b[1] + e.dir[1] * ROAD_EXT + e.out[1] * W];
    pts.push([a, b]);
  }
  if (!pts.length) return { lines: null, minW: Infinity, roads: [] };
  return { lines: g.gf.createMultiLineString(pts.map((p) => g.line(p))), minW, roads: [...new Set(roads.map((e) => roadOf(e)!.name ?? `edge ${e.i + 1}`))] };
}

/** Frontage (plot boundary length) on each public road, grouped by road name and width (E4, R11). */
export function frontages(site: Site): { road: RoadInfo; length: number; edges: number[] }[] {
  const groups = new Map<string, { road: RoadInfo; length: number; edges: number[] }>();
  for (const e of site.edges) {
    const road = roadOf(e);
    if (!road) continue;
    const key = `${road.name ?? `edge ${e.i + 1}`}|${road.rowNow}|${road.isPublic}`;
    const grp = groups.get(key) ?? { road, length: 0, edges: [] };
    grp.length += e.len;
    grp.edges.push(e.i);
    grp.road = { ...grp.road, continuityConfirmed: grp.road.continuityConfirmed && road.continuityConfirmed };
    groups.set(key, grp);
  }
  return [...groups.values()];
}

export const ringsLL = (geom: g.G): LngLat[][] => g.ringsXY(geom).map((r) => r.map(toLL));
