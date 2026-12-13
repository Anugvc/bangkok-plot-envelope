// JSTS wrapper (#33). Everything is in UTM metres on a 1 mm fixed precision model.
// Booleans run through SnapIfNeededOverlayOp; a TopologyException is retried once with
// buffer(0) on the inputs; a second failure raises GeometryError, which evaluate() turns into
// "plot too degenerate: simplify it" instead of crashing.
import GeometryFactory from 'jsts/org/locationtech/jts/geom/GeometryFactory.js';
import PrecisionModel from 'jsts/org/locationtech/jts/geom/PrecisionModel.js';
import Coordinate from 'jsts/org/locationtech/jts/geom/Coordinate.js';
import SnapIfNeededOverlayOp from 'jsts/org/locationtech/jts/operation/overlay/snap/SnapIfNeededOverlayOp.js';
import OverlayOp from 'jsts/org/locationtech/jts/operation/overlay/OverlayOp.js';
import BufferOp from 'jsts/org/locationtech/jts/operation/buffer/BufferOp.js';
import IsValidOp from 'jsts/org/locationtech/jts/operation/valid/IsValidOp.js';
import DistanceOp from 'jsts/org/locationtech/jts/operation/distance/DistanceOp.js';
import UnaryUnionOp from 'jsts/org/locationtech/jts/operation/union/UnaryUnionOp.js';
import MaximumInscribedCircle from 'jsts/org/locationtech/jts/algorithm/construct/MaximumInscribedCircle.js';
import GeometryPrecisionReducer from 'jsts/org/locationtech/jts/precision/GeometryPrecisionReducer.js';
import type { XY } from './crs';

/** A JSTS geometry. JSTS has no TypeScript types; keep its use inside the engine. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type G = any;

export class GeometryError extends Error {}

const pm = new PrecisionModel(1000); // 1 mm
export const gf = new GeometryFactory(pm);

const snap = (v: number) => Math.round(v * 1000) / 1000;
const coord = (p: XY) => new Coordinate(snap(p[0]), snap(p[1]));
const closeRing = (r: XY[]): XY[] =>
  r.length && (r[0][0] !== r[r.length - 1][0] || r[0][1] !== r[r.length - 1][1]) ? [...r, r[0]] : r;

export const EMPTY = (): G => gf.createPolygon();
export const polygon = (ring: XY[], holes: XY[][] = []): G =>
  gf.createPolygon(gf.createLinearRing(closeRing(ring).map(coord)), holes.map((h) => gf.createLinearRing(closeRing(h).map(coord))));
export const line = (pts: XY[]): G => gf.createLineString(pts.map(coord));
export const point = (p: XY): G => gf.createPoint(coord(p));

export const reduce = (g: G): G => GeometryPrecisionReducer.reduce(g, pm);

function overlay(a: G, b: G, op: number): G {
  try {
    return SnapIfNeededOverlayOp.overlayOp(a, b, op);
  } catch {
    try {
      return SnapIfNeededOverlayOp.overlayOp(BufferOp.bufferOp(a, 0), BufferOp.bufferOp(b, 0), op);
    } catch (e) {
      throw new GeometryError(`overlay failed: ${(e as Error).message}`);
    }
  }
}
export const intersection = (a: G, b: G): G => (a.isEmpty() || b.isEmpty() ? EMPTY() : overlay(a, b, OverlayOp.INTERSECTION));
export const difference = (a: G, b: G): G => (a.isEmpty() || b.isEmpty() ? a : overlay(a, b, OverlayOp.DIFFERENCE));
export const union = (a: G, b: G): G => (a.isEmpty() ? b : b.isEmpty() ? a : overlay(a, b, OverlayOp.UNION));

export function unionAll(gs: G[]): G {
  const parts = gs.filter((g) => g && !g.isEmpty());
  if (!parts.length) return EMPTY();
  if (parts.length === 1) return parts[0];
  try {
    return UnaryUnionOp.union(gf.createGeometryCollection(parts));
  } catch {
    return parts.reduce((acc, g) => union(acc, g));
  }
}

/** Buffer with round caps. Negative distances shrink polygons. */
export function buffer(g: G, d: number, quadrantSegments = 8): G {
  if (g.isEmpty()) return g;
  try {
    return BufferOp.bufferOp(g, d, quadrantSegments);
  } catch (e) {
    throw new GeometryError(`buffer failed: ${(e as Error).message}`);
  }
}
export const bufferSegment = (a: XY, b: XY, d: number): G => buffer(line([a, b]), d);
export const bufferLine = (pts: XY[], d: number): G => buffer(line(pts), d);

/** Validity of a ring (#33). Self-intersections are refused, with the crossing point. */
export function validate(ring: XY[]): { valid: boolean; at?: XY; message?: string } {
  const err = new IsValidOp(polygon(ring)).getValidationError();
  if (!err) return { valid: true };
  const c = err.getCoordinate();
  return { valid: false, at: c ? [c.x, c.y] : undefined, message: err.getMessage() };
}

export const area = (g: G): number => (g.isEmpty() ? 0 : g.getArea());
export const distance = (a: G, b: G): number => DistanceOp.distance(a, b);

/** Centre of the largest circle inside a polygon. */
export function inscribedCenter(g: G, tolerance = 0.5): XY {
  const p = MaximumInscribedCircle.getCenter(g, tolerance);
  return [p.getX(), p.getY()];
}

/** Radius of the largest circle inside a polygon (0 for empty). */
export function inscribedRadius(g: G, tolerance = 0.25): number {
  if (!g || g.isEmpty()) return 0;
  return MaximumInscribedCircle.getRadiusLine(g, tolerance).getLength();
}

/** Polygons of a polygonal geometry (Polygon or MultiPolygon or a collection of them). */
export function polygonsOf(g: G): G[] {
  if (!g || g.isEmpty()) return [];
  const out: G[] = [];
  for (let i = 0; i < g.getNumGeometries(); i++) {
    const p = g.getGeometryN(i);
    if (p.getGeometryType() === 'Polygon' && !p.isEmpty()) out.push(p);
    else if (p.getNumGeometries && p.getNumGeometries() > 1) out.push(...polygonsOf(p));
  }
  return out;
}

const ringXY = (r: G): XY[] => r.getCoordinates().map((c: { x: number; y: number }) => [c.x, c.y] as XY);
function signedArea(r: XY[]): number {
  let a = 0;
  for (let i = 0; i + 1 < r.length; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
  return a / 2;
}
const orient = (r: XY[], ccw: boolean) => ((signedArea(r) > 0) === ccw ? r : [...r].reverse());

/**
 * Rings of a polygonal geometry, shells counter-clockwise and holes clockwise, so a renderer
 * that classifies rings by winding (MapLibre) draws holes correctly.
 */
export function ringsXY(g: G): XY[][] {
  const out: XY[][] = [];
  for (const p of polygonsOf(g)) {
    out.push(orient(ringXY(p.getExteriorRing()), true));
    for (let i = 0; i < p.getNumInteriorRing(); i++) out.push(orient(ringXY(p.getInteriorRingN(i)), false));
  }
  return out;
}
