#!/usr/bin/env node
// Build public/data/*.geojson (plan §5, WP1) from source files kept outside this repo.
//
//   node scripts/build-data.mjs <sources-root>
//
// <sources-root> holds the third-party copies named in SOURCES below. Only derived files are
// written: clipped to the demo box, simplified in UTM 47N, reduced to the fields the app needs,
// and credited in ATTRIBUTION.md. Every output is checked against its Zod schema.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import proj4 from 'proj4';
import 'jsts/org/locationtech/jts/monkey.js';
import GeometryFactory from 'jsts/org/locationtech/jts/geom/GeometryFactory.js';
import GeoJSONReader from 'jsts/org/locationtech/jts/io/GeoJSONReader.js';
import GeoJSONWriter from 'jsts/org/locationtech/jts/io/GeoJSONWriter.js';
import TopologyPreservingSimplifier from 'jsts/org/locationtech/jts/simplify/TopologyPreservingSimplifier.js';
import { buildingsFile, roadsFile, transitFile, zonesFile } from '../src/engine/schema.ts';
import { GAZETTE } from './gazette.mjs';

const root = process.argv[2];
if (!root || !fs.existsSync(root)) {
  console.error('usage: node scripts/build-data.mjs <sources-root>');
  process.exit(1);
}
const SOURCES = {
  zones: 'data/github-skymavan-bangkok-feasibility/bkk_plan_2556.geojson',
  stations: 'data/github-skymavan-bangkok-feasibility/bkk_stations.geojson',
  platforms: 'data/stations-osm-overpass/bkk_rail_platforms_stations.geojson',
  roads: 'sources/verify-pass1/crit/dl-gh/pp_roads.geojson',
  buildings: 'sources/verify-pass1/crit/dl-gh/pp_buildings.geojson',
};
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'data');

/** Demo box (plan §5): west, south, east, north. */
const BBOX = [100.538, 13.724, 100.572, 13.752];
/** Stations up to ~650 m outside the box still matter for the 500 m rule. */
const TRANSIT_BBOX = [BBOX[0] - 0.006, BBOX[1] - 0.006, BBOX[2] + 0.006, BBOX[3] + 0.006];

proj4.defs('EPSG:32647', '+proj=utm +zone=47 +datum=WGS84 +units=m +no_defs +type=crs');
const toUtm = proj4('EPSG:4326', 'EPSG:32647');

const read = (k) => JSON.parse(fs.readFileSync(path.join(root, SOURCES[k]), 'utf8'));
const mapCoords = (c, f) => (typeof c[0] === 'number' ? f(c) : c.map((x) => mapCoords(x, f)));
const round = (d) => (c) => c.map((v) => Math.round(v * 10 ** d) / 10 ** d);

function bboxOf(coords) {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  mapCoords(coords, ([x, y]) => {
    b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y);
  });
  return b;
}
const overlaps = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
const inBox = (g, box) => overlaps(bboxOf(g.coordinates), box);

// 1 mm fixed precision, as in the engine (#33).
const factory = new GeometryFactory();
const reader = new GeoJSONReader(factory);
const writer = new GeoJSONWriter();
const toJsts = (g) => reader.read({ type: g.type, coordinates: mapCoords(g.coordinates, (c) => toUtm.forward(c.slice(0, 2))) });
const fromJsts = (geom, digits) => {
  const g = writer.write(geom);
  return { type: g.type, coordinates: mapCoords(g.coordinates, (c) => round(digits)(toUtm.inverse(c))) };
};
const boxGeom = toJsts({
  type: 'Polygon',
  coordinates: [[[BBOX[0], BBOX[1]], [BBOX[2], BBOX[1]], [BBOX[2], BBOX[3]], [BBOX[0], BBOX[3]], [BBOX[0], BBOX[1]]]],
});

const THAI_DIGITS = '๐๑๒๓๔๕๖๗๘๙';
const normalise = (s) => String(s ?? '').trim().replace(/[๐-๙]/g, (d) => String(THAI_DIGITS.indexOf(d)));

// ---------- 1. Zones ----------
function buildZones() {
  const src = read('zones');
  const features = [];
  const flags = [];
  for (const f of src.features) {
    if (!f.geometry || !inBox(f.geometry, BBOX)) continue;
    let g = TopologyPreservingSimplifier.simplify(toJsts(f.geometry), 0.5);
    g = g.intersection(boxGeom);
    if (g.isEmpty() || g.getArea() < 1) continue;
    const code = normalise(f.properties.zone);
    const subzone = normalise(f.properties.subzone);
    const gz = GAZETTE[code];
    const props = { code, subzone, far: gz?.far ?? null, osr: gz?.osr ?? null, verified: code === 'พ.5' };
    if (!gz) {
      props.flag = code.startsWith('ส')
        ? 'State and utilities land (ข้อ 33): private development not evaluated'
        : /ทหาร|ขาว/.test(code)
          ? 'Comprehensive plan does not apply here (ข้อ 3)'
          : 'Zone code not in the 2013 Gazette table (draft?): not evaluated';
    } else if (f.properties.far !== gz.far || f.properties.osr_pct !== gz.osr) {
      props.flag = `Source layer says FAR ${f.properties.far} / OSR ${f.properties.osr_pct}%; Gazette value used`;
      flags.push(`${subzone}: ${props.flag}`);
    }
    const geometry = fromJsts(g, 7);
    if (geometry.type === 'GeometryCollection') continue;
    features.push({ type: 'Feature', geometry, properties: props });
  }
  return { fc: { type: 'FeatureCollection', features }, notes: flags };
}

// ---------- 2. Transit ----------
function stationStatus(p) {
  if (p.operational) return 'open';
  return /ก่อสร้าง/.test(p.status_th ?? '') ? 'construction' : 'planned';
}
function buildTransit() {
  const features = [];
  for (const f of read('stations').features) {
    if (!inBox(f.geometry, TRANSIT_BBOX)) continue;
    const p = f.properties;
    features.push({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: round(7)(f.geometry.coordinates) },
      properties: { kind: 'station', name: p.name_th, line: p.line, status: stationStatus(p), source: 'bma' },
    });
  }
  for (const f of read('platforms').features) {
    const g = f.geometry;
    const p = f.properties;
    if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon') || !inBox(g, TRANSIT_BBOX)) continue;
    if (p.public_transport !== 'platform' && p.railway !== 'platform') continue;
    const underConstruction = p.railway === 'construction' || 'construction' in p || 'construction:railway' in p;
    features.push({
      type: 'Feature',
      geometry: { type: g.type, coordinates: mapCoords(g.coordinates, round(7)) },
      properties: {
        kind: 'platform',
        name: p['name:en'] ?? p.name ?? p.ref ?? 'platform',
        line: p.network ?? p.operator,
        status: underConstruction ? 'construction' : 'open',
        source: 'osm',
      },
    });
  }
  return { fc: { type: 'FeatureCollection', features }, notes: [] };
}

// ---------- 3. Roads (register widths) ----------
function buildRoads() {
  const features = [];
  for (const f of read('roads').features) {
    if (!f.geometry || !inBox(f.geometry, BBOX)) continue;
    const p = f.properties;
    features.push({
      type: 'Feature',
      geometry: { type: f.geometry.type, coordinates: mapCoords(f.geometry.coordinates, round(7)) },
      properties: { name: p.name, w: typeof p.w === 'number' && p.w > 0 ? p.w : null, wSource: 'register' },
    });
  }
  return { fc: { type: 'FeatureCollection', features }, notes: [] };
}

// ---------- 4. Buildings (BMA storey counts) ----------
function buildBuildings() {
  const features = [];
  for (const f of read('buildings').features) {
    if (!f.geometry || !inBox(f.geometry, BBOX)) continue;
    const p = f.properties;
    const fromStoreys = p.src === 'storeys' && Number.isFinite(p.storeys);
    const props = { h: Math.round(p.h * 10) / 10, src: 'bma', est: !fromStoreys };
    if (fromStoreys) props.storeys = Math.round(p.storeys);
    features.push({
      type: 'Feature',
      id: features.length, // numeric id so the app can hide buildings on the plot
      geometry: { type: f.geometry.type, coordinates: mapCoords(f.geometry.coordinates, round(6)) },
      properties: props,
    });
  }
  return { fc: { type: 'FeatureCollection', features }, notes: [] };
}

fs.mkdirSync(OUT, { recursive: true });
const jobs = [
  ['zones', buildZones, zonesFile],
  ['transit', buildTransit, transitFile],
  ['roads', buildRoads, roadsFile],
  ['buildings', buildBuildings, buildingsFile],
];
const manifest = { built: new Date().toISOString(), bbox: BBOX, files: {} };
for (const [name, build, schema] of jobs) {
  const { fc, notes } = build();
  const check = schema.safeParse(fc);
  if (!check.success) {
    console.error(`${name}: schema check failed`, check.error.issues.slice(0, 5));
    process.exit(1);
  }
  const file = path.join(OUT, `${name}.geojson`);
  fs.writeFileSync(file, JSON.stringify(fc));
  const kb = (fs.statSync(file).size / 1024).toFixed(0);
  manifest.files[name] = { features: fc.features.length, kb: Number(kb) };
  console.log(`${name}.geojson: ${fc.features.length} features, ${kb} KB`);
  for (const n of notes) console.log(`  note: ${n}`);
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
