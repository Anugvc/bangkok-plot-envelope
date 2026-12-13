// Module-level handles to the live map and draw controller, so panels can drive them.
import type * as ml from 'maplibre-gl';
import type { PlotDraw } from './draw';

export const mapCtl: { map: ml.Map | null; draw: PlotDraw | null } = { map: null, draw: null };
