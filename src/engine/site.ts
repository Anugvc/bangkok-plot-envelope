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

/** Clear distance from one edge, by building category (E5, E7, E9, E11). */
export function insetDistance(e: Edge, cat: Category, t: Toggles): number {
  const road = roadOf(e);
  if (road) {
    const W = road.rowNow;
    const zone = W < 10 ? 6 - W / 2 : W <= 20 ? W / 10 : 2; // MR55 ข้อ 41, from the near ROW line
    const lr = Math.max(zone, 2 /* BMA44 ข้อ 55 band, H_top > 15 m */, road.listedL2 ? 2 : 0, t.strictInsetOnRoadEdges ? 3 : 0);
    return cat === 'HR' ? Math.max(lr, road.listedL2 ? 8 : 6) : lr;
  }
  if (e.input.type === 'waterway') {
    const w = e.input.waterway?.width ?? 10;
    const base = w < 10 ? 3 : 6; // MR55 ข้อ 42 (and ล.3 when listed)
    return cat === 'HR' ? Math.max(base, 6) : Math.max(base, 3);
  }
  return cat === 'HR' ? 6 : 3; // MR50 ข้อ 7; MR55 ข้อ 50 with openings
}

/** The no-build region along the edges: union of per-edge Euclidean buffers (#15). */
export function staticInset(site: Site, cat: Category, t: Toggles): g.G {
  return g.unionAll(site.edges.map((e) => g.bufferSegment(e.a, e.b, insetDistance(e, cat, t))));
}

export interface FarLines {
  lines: g.G | null; // union of far ROW lines, extended along the road
  minW: number; // narrowest public road; the plane cannot bite below z = 2·minW
}

/** Far side of each public road: the edge moved outward by the ROW, extended (E8, #13). */
export function farLines(site: Site): FarLines {
  const pts: XY[][] = [];
  let minW = Infinity;
  for (const e of site.edges) {
    const road = roadOf(e);
    if (!road || !road.isPublic) continue;
    const W = road.rowNow;
    minW = Math.min(minW, W);
    const a: XY = [e.a[0] - e.dir[0] * ROAD_EXT + e.out[0] * W, e.a[1] - e.dir[1] * ROAD_EXT + e.out[1] * W];
    const b: XY = [e.b[0] + e.dir[0] * ROAD_EXT + e.out[0] * W, e.b[1] + e.dir[1] * ROAD_EXT + e.out[1] * W];
    pts.push([a, b]);
  }
  if (!pts.length) return { lines: null, minW: Infinity };
  return { lines: g.gf.createMultiLineString(pts.map((p) => g.line(p))), minW };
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
