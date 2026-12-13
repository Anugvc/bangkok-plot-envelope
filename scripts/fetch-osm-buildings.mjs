#!/usr/bin/env node
// Context buildings outside the BMA building coverage (06 §5 item 4, M2), from OpenStreetMap.
//   node scripts/fetch-osm-buildings.mjs
// Fetches OSM buildings in the demo box from the Overpass API, drops those inside the BMA
// coverage box (the BMA layer is the primary source there), and writes
// public/data/context.geojson. Heights: `height`, else `building:levels` × 3.2 m + 1 m,
// else 3 storeys (marked estimated). © OpenStreetMap contributors, ODbL 1.0.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import proj4 from 'proj4';
import { buildingsFile } from '../src/engine/schema.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '..', 'public', 'data', 'context.geojson');
const BBOX = [100.538, 13.724, 100.572, 13.752]; // W, S, E, N (plan §5)
const ENDPOINTS = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];

// BMA coverage: the extent of public/data/buildings.geojson.
const bma = JSON.parse(fs.readFileSync(path.join(here, '..', 'public', 'data', 'buildings.geojson'), 'utf8'));
const cov = [Infinity, Infinity, -Infinity, -Infinity];
for (const f of bma.features) {
  const ring = f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates[0][0];
  for (const [x, y] of ring) { cov[0] = Math.min(cov[0], x); cov[1] = Math.min(cov[1], y); cov[2] = Math.max(cov[2], x); cov[3] = Math.max(cov[3], y); }
}

const query = `[out:json][timeout:90];way["building"](${BBOX[1]},${BBOX[0]},${BBOX[3]},${BBOX[2]});out tags geom;`;
let json = null;
for (const url of ENDPOINTS) {
  try {
    const res = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: query }), headers: { 'User-Agent': 'bangkok-plot-envelope-data-build' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    json = await res.json();
    console.log(`fetched ${json.elements.length} ways from ${new URL(url).host}`);
    break;
  } catch (e) {
    console.warn(`${url}: ${e.message}`);
  }
}
if (!json) process.exit(1);

const U = proj4('EPSG:4326', '+proj=utm +zone=47 +datum=WGS84 +units=m +no_defs');
const areaUtm = (ring) => {
  const p = ring.map((c) => U.forward(c));
  let a = 0;
  for (let i = 0; i + 1 < p.length; i++) a += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1];
  return Math.abs(a) / 2;
};
const r6 = (v) => Math.round(v * 1e6) / 1e6;

const features = [];
let skippedBma = 0, skippedSmall = 0;
for (const el of json.elements) {
  if (el.type !== 'way' || !el.geometry || el.geometry.length < 4) continue;
  const ring = el.geometry.map((g) => [r6(g.lon), r6(g.lat)]);
  if (ring[0][0] !== ring[ring.length - 1][0] || ring[0][1] !== ring[ring.length - 1][1]) continue; // not closed
  const cx = ring.reduce((s, c) => s + c[0], 0) / ring.length;
  const cy = ring.reduce((s, c) => s + c[1], 0) / ring.length;
  if (cx >= cov[0] && cx <= cov[2] && cy >= cov[1] && cy <= cov[3]) { skippedBma++; continue; }
  if (areaUtm(ring) < 25) { skippedSmall++; continue; }
  const t = el.tags ?? {};
  const h = parseFloat(String(t.height ?? '').replace(',', '.'));
  const lv = parseFloat(t['building:levels']);
  let props;
  if (Number.isFinite(h) && h > 0) props = { h: Math.round(h * 10) / 10, src: 'osm', est: false };
  else if (Number.isFinite(lv) && lv > 0) props = { h: Math.round((lv * 3.2 + 1) * 10) / 10, storeys: Math.round(lv), src: 'osm', est: false };
  else props = { h: 10.6, storeys: 3, src: 'osm', est: true };
  features.push({ type: 'Feature', id: 100000 + features.length, geometry: { type: 'Polygon', coordinates: [ring] }, properties: props });
}
const fc = { type: 'FeatureCollection', features };
const check = buildingsFile.safeParse(fc);
if (!check.success) { console.error('schema check failed', check.error.issues.slice(0, 3)); process.exit(1); }
fs.writeFileSync(OUT, JSON.stringify(fc));
const est = features.filter((f) => f.properties.est).length;
console.log(`context.geojson: ${features.length} buildings (${est} with estimated height), ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB; skipped ${skippedBma} inside BMA coverage, ${skippedSmall} under 25 m²`);
