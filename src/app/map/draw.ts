// Terra Draw on MapLibre (06 §3): polygon mode to draw the plot, select mode to edit it
// (drag vertices, drag midpoints to add one, right-click a vertex to delete it).
import type * as ml from 'maplibre-gl';
import { TerraDraw, TerraDrawPolygonMode, TerraDrawSelectMode, type GeoJSONStoreFeatures } from 'terra-draw';
import { TerraDrawMapLibreGLAdapter } from 'terra-draw-maplibre-gl-adapter';
import type { LngLat } from '@/engine/types';

export interface PlotDraw {
  /** Start drawing a new plot (replaces the current one when finished). */
  startDrawing(): void;
  /** Replace the plot with the given ring (open, lon/lat) and select it for editing. */
  setPlot(ring: LngLat[]): void;
  clear(): void;
  destroy(): void;
}

export interface PlotDrawCallbacks {
  /** Fires on every edit while dragging (live) and once when an edit or a drawing finishes. */
  onChange(ring: LngLat[], final: boolean): void;
  onModeChange?(mode: 'select' | 'polygon'): void;
}

const BLUE = '#1d4ed8';

/** Open ring from a Terra Draw polygon (drops the repeated closing vertex). */
function ringOf(f: GeoJSONStoreFeatures | undefined): LngLat[] | null {
  if (!f || f.geometry.type !== 'Polygon') return null;
  const r = f.geometry.coordinates[0] as LngLat[];
  if (r.length < 4) return null;
  return r.slice(0, -1).map(([x, y]) => [x, y] as LngLat);
}

export function createPlotDraw(map: ml.Map, cb: PlotDrawCallbacks): PlotDraw {
  const draw = new TerraDraw({
    adapter: new TerraDrawMapLibreGLAdapter({ map, coordinatePrecision: 9 }),
    modes: [
      new TerraDrawPolygonMode({
        styles: {
          fillColor: BLUE, fillOpacity: 0.08, outlineColor: BLUE, outlineWidth: 2,
          closingPointColor: '#ffffff', closingPointOutlineColor: BLUE, closingPointOutlineWidth: 2, closingPointWidth: 6,
        },
      }),
      new TerraDrawSelectMode({
        flags: {
          polygon: {
            feature: {
              draggable: true,
              // Self-intersections are allowed while editing; the engine refuses them and the
              // map marks the crossing (#33).
              selfIntersectable: true,
              coordinates: { draggable: true, midpoints: true, deletable: true },
            },
          },
        },
        styles: {
          selectedPolygonColor: BLUE, selectedPolygonFillOpacity: 0.08, selectedPolygonOutlineColor: BLUE, selectedPolygonOutlineWidth: 2.5,
          selectionPointColor: '#ffffff', selectionPointOutlineColor: BLUE, selectionPointOutlineWidth: 2, selectionPointWidth: 6,
          midPointColor: BLUE, midPointOutlineColor: '#ffffff', midPointWidth: 4, midPointOutlineWidth: 1,
        },
      }),
    ],
  });
  draw.start();
  draw.setMode('select');

  let plotId: string | number | null = null;

  const emit = (final: boolean) => {
    if (plotId == null) return;
    const ring = ringOf(draw.getSnapshotFeature(plotId));
    if (ring) cb.onChange(ring, final);
  };

  draw.on('change', (ids, type) => {
    if (type !== 'update' || plotId == null || !ids.includes(plotId)) return;
    if (draw.getMode() !== 'select') return;
    emit(false);
  });

  draw.on('finish', (id, context) => {
    if (context.mode === 'polygon' && context.action === 'draw') {
      // Keep a single plot: drop every other polygon.
      const others = draw.getSnapshot().filter((f) => f.id !== id).map((f) => f.id as string);
      if (others.length) draw.removeFeatures(others);
      plotId = id;
      draw.setMode('select');
      draw.selectFeature(id);
      cb.onModeChange?.('select');
      emit(true);
    } else if (id === plotId) {
      emit(true);
    }
  });

  return {
    startDrawing() {
      draw.setMode('polygon');
      cb.onModeChange?.('polygon');
    },
    setPlot(ring) {
      draw.setMode('select');
      draw.clear();
      const id = crypto.randomUUID();
      const closed = [...ring, ring[0]];
      const result = draw.addFeatures([
        { id, type: 'Feature', geometry: { type: 'Polygon', coordinates: [closed] }, properties: { mode: 'polygon' } },
      ]);
      if (!result[0]?.valid) {
        console.warn('Terra Draw refused the plot', result[0]?.reason);
        return;
      }
      plotId = id;
      draw.selectFeature(id);
      cb.onModeChange?.('select');
    },
    clear() {
      draw.clear();
      plotId = null;
    },
    destroy() {
      draw.stop();
    },
  };
}
