// MapLibre sources and layers (06 §6 "Map layers").
import type * as ml from 'maplibre-gl';
import type { Feature, FeatureCollection, Polygon } from 'geojson';
import type { EdgeInput, EvalOutput, LngLat, Use } from '@/engine/types';
import type { AppData } from '@/app/data';

const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] };

export const USE_COLOURS: Record<Use, string> = {
  parking: '#94a3b8',
  lobby: '#f59e0b',
  office: '#3b82f6',
  residential: '#10b981',
  hotel: '#8b5cf6',
  retail: '#e11d48',
  amenity: '#ec4899',
};

const ZONE_COLOUR: ml.ExpressionSpecification = [
  'match',
  ['slice', ['get', 'code'], 0, 1],
  'พ', '#dc2626',
  'ย', '#b45309',
  'ส', '#2563eb',
  'ศ', '#a16207',
  'อ', '#7c3aed',
  'ก', '#16a34a',
  '#6b7280',
];

/** First symbol layer of the basemap, so fills and lines sit under labels. */
function firstSymbolId(map: ml.Map): string | undefined {
  return map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
}

export function addContextLayers(map: ml.Map, data: AppData) {
  const below = firstSymbolId(map);
  // Flat OSM footprints stay as faint context; the BMA buildings are extruded on top.
  if (map.getLayer('building')) {
    map.setPaintProperty('building', 'fill-opacity', 0.35);
  }

  map.addSource('zones', { type: 'geojson', data: data.zones });
  map.addLayer({ id: 'zones-fill', type: 'fill', source: 'zones', paint: { 'fill-color': ZONE_COLOUR, 'fill-opacity': 0.05 } }, below);
  map.addLayer({ id: 'zones-line', type: 'line', source: 'zones', paint: { 'line-color': ZONE_COLOUR, 'line-width': 1.5, 'line-opacity': 0.55, 'line-dasharray': [4, 2] } }, below);

  map.addSource('roads', { type: 'geojson', data: data.roads });
  map.addLayer({ id: 'roads-register', type: 'line', source: 'roads', paint: { 'line-color': '#0ea5e9', 'line-width': 1.5, 'line-opacity': 0.35 } }, below);

  map.addSource('transit', { type: 'geojson', data: data.transit });
  map.addLayer({
    id: 'platforms', type: 'fill', source: 'transit',
    filter: ['==', ['get', 'kind'], 'platform'],
    paint: { 'fill-color': '#7c3aed', 'fill-opacity': 0.35 },
  }, below);
  map.addLayer({
    id: 'stations', type: 'circle', source: 'transit',
    filter: ['==', ['get', 'kind'], 'station'],
    paint: {
      'circle-radius': 5,
      'circle-color': ['match', ['get', 'status'], 'open', '#7c3aed', '#a1a1aa'],
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 1.5,
    },
  });

  // Ground overlays from the evaluation, drawn under the buildings.
  map.addSource('inset', { type: 'geojson', data: EMPTY });
  map.addLayer({ id: 'inset', type: 'fill', source: 'inset', paint: { 'fill-color': '#ef4444', 'fill-opacity': 0.28 } }, below);
  map.addSource('firering', { type: 'geojson', data: EMPTY });
  map.addLayer({ id: 'firering', type: 'fill', source: 'firering', paint: { 'fill-color': '#f97316', 'fill-opacity': 0.35 } }, below);
  map.addSource('station500', { type: 'geojson', data: EMPTY });
  map.addLayer({ id: 'station500', type: 'line', source: 'station500', paint: { 'line-color': '#7c3aed', 'line-width': 1.5, 'line-dasharray': [3, 3] } }, below);

  map.addSource('buildings', { type: 'geojson', data: data.buildings });
  map.addLayer({
    id: 'buildings', type: 'fill-extrusion', source: 'buildings',
    paint: {
      'fill-extrusion-color': ['case', ['get', 'est'], '#e7e5e4', '#c8c4c0'],
      'fill-extrusion-height': ['get', 'h'],
      'fill-extrusion-base': 0,
      'fill-extrusion-opacity': 0.85,
    },
  });

  // Floors first: fill-extrusion layers share a depth buffer, so floors drawn after the
  // translucent envelope would be hidden inside it. Drawn before, they show through it.
  map.addSource('floors', { type: 'geojson', data: EMPTY });
  map.addLayer({
    id: 'floors', type: 'fill-extrusion', source: 'floors',
    paint: {
      'fill-extrusion-color': ['get', 'colour'],
      'fill-extrusion-base': ['get', 'z0'],
      'fill-extrusion-height': ['get', 'z1'],
      'fill-extrusion-opacity': 0.92,
    },
  });

  map.addSource('envelope', { type: 'geojson', data: EMPTY });
  map.addLayer({
    id: 'envelope', type: 'fill-extrusion', source: 'envelope',
    paint: {
      'fill-extrusion-color': ['match', ['get', 'kind'], 'highRise', '#8b5cf6', '#3b82f6'],
      'fill-extrusion-base': ['get', 'z0'],
      'fill-extrusion-height': ['get', 'z1'],
      'fill-extrusion-opacity': 0.28,
    },
  });
  map.addSource('edge-hover', { type: 'geojson', data: EMPTY });
  map.addLayer({ id: 'edge-hover', type: 'line', source: 'edge-hover', paint: { 'line-color': '#f59e0b', 'line-width': 7, 'line-opacity': 0.9 } });

  map.addSource('edge-labels', { type: 'geojson', data: EMPTY });
  map.addLayer({
    id: 'edge-labels', type: 'symbol', source: 'edge-labels',
    layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-allow-overlap': true },
    paint: { 'text-color': ['case', ['get', 'road'], '#0369a1', '#404040'], 'text-halo-color': '#ffffff', 'text-halo-width': 2 },
  });

  map.addSource('issue', { type: 'geojson', data: EMPTY });
  map.addLayer({
    id: 'issue', type: 'circle', source: 'issue',
    paint: { 'circle-radius': 9, 'circle-color': '#dc2626', 'circle-opacity': 0.85, 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2 },
  });
}

const close = (r: LngLat[]): LngLat[] =>
  r.length && (r[0][0] !== r[r.length - 1][0] || r[0][1] !== r[r.length - 1][1]) ? [...r, r[0]] : r;

/** One feature per set of rings: MapLibre treats rings wound opposite to the first as holes. */
function poly(rings: LngLat[][], properties: Record<string, unknown>): Feature<Polygon> {
  return { type: 'Feature', properties, geometry: { type: 'Polygon', coordinates: rings.filter((r) => r.length >= 3).map(close) } };
}
const fc = (features: Feature[]): FeatureCollection => ({ type: 'FeatureCollection', features });

const SLAB_GAP = 0.3; // metres left open under each slab so storeys read as stacked floors

function setData(map: ml.Map, id: string, data: FeatureCollection) {
  (map.getSource(id) as ml.GeoJSONSource | undefined)?.setData(data);
}

/** Push an evaluation to the map. `design` picks which envelope and floors are shown. */
export function renderEvaluation(map: ml.Map, ev: EvalOutput | null, design: 'D1' | 'D2') {
  if (!map.getSource('envelope')) return;
  if (!ev || !ev.ok) {
    for (const id of ['envelope', 'floors', 'inset', 'firering', 'station500']) setData(map, id, EMPTY);
    const at = ev?.issue?.at;
    setData(map, 'issue', at ? fc([{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: at } }]) : EMPTY);
    return;
  }
  setData(map, 'issue', EMPTY);
  const kind = design === 'D1' ? 'lowRise' : 'highRise';
  const env = ev.envelopes.find((e) => e.kind === kind);
  setData(map, 'envelope', fc(env && env.permitted ? env.plates.map((p) => poly(p.rings, { kind, z0: p.z0, z1: p.z1 })) : []));
  const d = ev.designs.find((x) => x.id === design);
  // Basements (z1 ≤ 0) are below ground and not drawn.
  const floors = d && d.status !== 'NOT_PERMITTED' ? d.masses.flatMap((m) => m.floors).filter((f) => f.z1 > 0) : [];
  setData(map, 'floors', fc(floors.map((f) => poly(f.rings, { z0: f.z0, z1: Math.max(f.z0 + 0.1, f.z1 - SLAB_GAP), colour: USE_COLOURS[f.use] ?? '#9ca3af' }))));
  // Low-rise setbacks with the low-rise design; the high-rise fire band with the high-rise one.
  setData(map, 'inset', fc(design === 'D1' ? ev.overlays.insetZones.map((rings) => poly(rings, {})) : []));
  setData(map, 'firering', fc(design === 'D2' && ev.overlays.fireRing ? [poly(ev.overlays.fireRing, {})] : []));
  setData(map, 'station500', fc((ev.overlays.station500 ?? []).map((rings) => poly(rings, {}))));
}

/** Hide existing buildings that stand on the plot (assumed demolished for redevelopment). */
export function hideBuildingsOnPlot(map: ml.Map, ids: number[]) {
  if (!map.getLayer('buildings')) return;
  map.setFilter('buildings', ids.length ? ['!', ['in', ['id'], ['literal', ids]]] : null);
}

/** Number each plot edge at its midpoint; road edges also show their ROW. */
export function renderEdges(map: ml.Map, plot: LngLat[], edges: EdgeInput[]) {
  const features: Feature[] = plot.length < 3 ? [] : plot.map((a, i) => {
    const b = plot[(i + 1) % plot.length];
    const e = edges[i];
    const road = e?.type === 'road' && e.road;
    return {
      type: 'Feature',
      properties: { label: road ? `${i + 1} · ${e.road!.rowNow} m road` : `${i + 1}`, road: !!road },
      geometry: { type: 'Point', coordinates: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] },
    };
  });
  setData(map, 'edge-labels', fc(features));
}

/** Highlight one plot edge (hovered in the edge list). */
export function renderEdgeHover(map: ml.Map, plot: LngLat[], i: number | null) {
  const ok = i != null && plot.length >= 3 && i < plot.length;
  setData(map, 'edge-hover', fc(ok ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [plot[i!], plot[(i! + 1) % plot.length]] } }] : []));
}
