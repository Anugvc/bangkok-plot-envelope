// Module-level handles to the live map and draw controller, so panels can drive them.
import type * as ml from 'maplibre-gl';
import type { PlotDraw } from './draw';

export const mapCtl: { map: ml.Map | null; draw: PlotDraw | null } = { map: null, draw: null };

// OpenFreeMap live tiles over OpenStreetMap data (#26): no key; tiles must not be bundled.
export const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';
export const NANA_ASOK: [number, number] = [100.5565, 13.7385];
