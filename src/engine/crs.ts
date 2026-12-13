// EPSG:4326 ↔ UTM 47N (EPSG:32647) for every area, distance and buffer (#29).
// Bangkok is 1.5° from the central meridian: scale error ≈ 0.008% in length, 0.016% in area.
import proj4 from 'proj4';
import type { LngLat } from './types';

export type XY = [number, number];

const UTM47N = '+proj=utm +zone=47 +datum=WGS84 +units=m +no_defs';
const conv = proj4('EPSG:4326', UTM47N);

export const toXY = (p: LngLat): XY => conv.forward([p[0], p[1]]) as XY;
export const toLL = (p: XY): LngLat => {
  const [x, y] = conv.inverse([p[0], p[1]]) as [number, number];
  return [Math.round(x * 1e9) / 1e9, Math.round(y * 1e9) / 1e9];
};
