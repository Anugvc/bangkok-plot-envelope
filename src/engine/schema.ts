// Zod schemas (#36): SiteInput before evaluate(), and every shipped data file at load.
// WP0 stubs: session A (engine) refines SiteInput; session B (data) owns the data-file schemas.
import { z } from 'zod';

export const lngLat = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]);

export const edgeType = z.enum(['road', 'neighbour', 'waterway', 'publicLand']);

export const roadInfo = z.object({
  name: z.string().optional(),
  rowNow: z.number().positive(),
  rowPlanned: z.number().positive().optional(),
  isPublic: z.boolean(),
  listedL2: z.boolean(),
  continuityConfirmed: z.boolean(),
  source: z.enum(['register', 'osm-estimate', 'user']),
});

export const edgeInput = z.object({
  i: z.number().int().nonnegative(),
  type: edgeType,
  road: roadInfo.optional(),
  waterway: z.object({ width: z.number().nonnegative(), listedL3: z.boolean() }).optional(),
});

export const toggles = z.object({
  gatePerBuilding: z.boolean(),
  countUnderConstructionStations: z.boolean(),
  excludeParkingFromFAR: z.boolean(),
  excludeParkingFromOperatingArea: z.boolean(),
  strictInsetOnRoadEdges: z.boolean(),
  corner46Mode: z.boolean(),
  ringMayOverlapStrips: z.boolean(),
  permeableBasisProvided: z.boolean(),
  excludePlannedStripFromSite: z.boolean(),
  enforceFar10ForHighRise: z.boolean(),
});

export const bonuses = z.object({
  retentionM3: z.number().nonnegative().optional(),
  greenLevel: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  affordableArea: z.number().nonnegative().optional(),
});

export const siteInput = z
  .object({
    plot: z.array(lngLat).min(3),
    edges: z.array(edgeInput),
    buildingType: z.enum(['office', 'condo', 'hotel', 'retail']),
    avgUnitNet: z.number().positive(),
    efficiency: z.number().gt(0).lte(1),
    toggles,
    bonuses,
    zoneOverride: z.string().optional(),
  })
  .refine((s) => s.edges.length === s.plot.length, { message: 'one edge entry per plot edge' });

// ---- Shipped data files (public/data/*.geojson) ----

const position = z.array(z.number()).min(2);
const ring = z.array(position).min(4);
const polygonGeom = z.object({ type: z.literal('Polygon'), coordinates: z.array(ring) });
const multiPolygonGeom = z.object({ type: z.literal('MultiPolygon'), coordinates: z.array(z.array(ring)) });
const areaGeom = z.union([polygonGeom, multiPolygonGeom]);
const pointGeom = z.object({ type: z.literal('Point'), coordinates: position });
const lineGeom = z.object({ type: z.literal('LineString'), coordinates: z.array(position).min(2) });
const multiLineGeom = z.object({ type: z.literal('MultiLineString'), coordinates: z.array(z.array(position).min(2)) });

const fc = <G extends z.ZodTypeAny, P extends z.ZodTypeAny>(geometry: G, properties: P) =>
  z.object({
    type: z.literal('FeatureCollection'),
    features: z.array(z.object({ type: z.literal('Feature'), geometry, properties })),
  });

/** zones.geojson: BMA 2013 plan as amended; FAR/OSR from the Gazette table, not the layer. */
export const zoneProps = z.object({
  code: z.string(), // zone class, e.g. "พ.5"
  subzone: z.string(), // e.g. "พ.5-3"
  far: z.number().positive().nullable(), // null = refused (draft code, ส., military, white area)
  osr: z.number().nonnegative().nullable(),
  verified: z.boolean(), // true only for พ.5 (checked to full depth, #2)
  flag: z.string().optional(), // known layer error, e.g. "layer FAR differs from Gazette"
});
export const zonesFile = fc(areaGeom, zoneProps);

/** transit.geojson: station points (BMA, with status) and platform outlines (OSM). */
export const transitProps = z.object({
  kind: z.enum(['station', 'platform']),
  name: z.string(),
  line: z.string().optional(),
  status: z.enum(['open', 'construction', 'planned']),
  source: z.enum(['bma', 'osm']),
});
export const transitFile = fc(z.union([pointGeom, areaGeom]), transitProps);

/** roads.geojson: centrelines with legal ROW width where the register has one. */
export const roadProps = z.object({
  name: z.string().optional(),
  w: z.number().positive().nullable(), // metres; null = unknown
  wSource: z.enum(['register', 'osm-estimate']),
  highway: z.string().optional(), // OSM class, for estimates
});
export const roadsFile = fc(z.union([lineGeom, multiLineGeom]), roadProps);

/** buildings.geojson: context footprints with heights. */
export const buildingProps = z.object({
  h: z.number().nonnegative(), // metres
  storeys: z.number().int().nonnegative().optional(),
  src: z.enum(['bma', 'osm', 'overture']),
  est: z.boolean(), // true when the height is estimated
});
export const buildingsFile = fc(areaGeom, buildingProps);

export type ZoneProps = z.infer<typeof zoneProps>;
export type TransitProps = z.infer<typeof transitProps>;
export type RoadProps = z.infer<typeof roadProps>;
export type BuildingProps = z.infer<typeof buildingProps>;
