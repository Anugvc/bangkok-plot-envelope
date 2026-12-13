import { useEffect, useRef } from 'react';
import type * as ml from 'maplibre-gl';
import { maplibregl } from './maplibre';
import { addContextLayers, hideBuildingsOnPlot, renderEdgeHover, renderEdges, renderEvaluation } from './layers';
import { createPlotDraw } from './draw';
import { BASEMAP_STYLE, mapCtl, NANA_ASOK } from './controller';
import { useStore } from '@/app/store';
import type { AppData } from '@/app/data';
import type { LngLat } from '@/engine/types';
import { autoEdges, buildingsOnPlot } from '@/app/geo';

const sameRing = (a: LngLat[], b: LngLat[]) =>
  a.length === b.length && a.every((p, i) => Math.abs(p[0] - b[i][0]) < 1e-9 && Math.abs(p[1] - b[i][1]) < 1e-9);

export default function MapView({ data, onReady, onFatal }: { data: AppData; onReady?: () => void; onFatal?: (message: string) => void }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current) return;
    let map: ml.Map;
    try {
      map = new maplibregl.Map({
      container: el.current,
      style: BASEMAP_STYLE,
      center: NANA_ASOK,
      zoom: 16.3,
      pitch: 55,
      bearing: -20,
      maxPitch: 75,
      attributionControl: { compact: true },
      });
    } catch (e) {
      onFatal?.((e as Error).message || 'WebGL could not start');
      return;
    }
    map.getCanvas().addEventListener('webglcontextlost', () => onFatal?.('The graphics context was lost (GPU reset or too many tabs). Reload the page.'));
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    map.getCanvas().setAttribute('aria-label', 'Map of Nana–Asok. Draw or edit the plot here.');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
    (window as unknown as { __map?: ml.Map }).__map = map;
    mapCtl.map = map;

    const unsubs: (() => void)[] = [];
    map.on('load', () => {
      addContextLayers(map, data);
      mapCtl.draw = createPlotDraw(map, {
        onChange(ring) {
          const s = useStore.getState();
          if (sameRing(ring, s.plot)) return; // selection or re-render, not an edit
          // Same vertex count (a drag) keeps the user's edge settings; otherwise re-detect.
          s.setPlot(ring, s.edges.length === ring.length ? undefined : autoEdges(ring, data.roads));
          if (s.presetId) s.setPreset(null);
        },
        onModeChange(mode) {
          useStore.getState().setDrawing(mode === 'polygon');
        },
      });
      const paint = () => {
        const s = useStore.getState();
        renderEvaluation(map, s.evaluation, s.selectedDesign);
      };
      unsubs.push(
        useStore.subscribe((s, p) => {
          if (s.evaluation !== p.evaluation || s.selectedDesign !== p.selectedDesign) paint();
          if (s.plot !== p.plot) hideBuildingsOnPlot(map, buildingsOnPlot(s.plot, data.buildings));
          if (s.plot !== p.plot || s.edges !== p.edges) renderEdges(map, s.plot, s.edges);
          if (s.plot !== p.plot || s.hoverEdge !== p.hoverEdge) renderEdgeHover(map, s.plot, s.hoverEdge);
        }),
      );
      paint();
      onReady?.();
    });
    return () => {
      unsubs.forEach((u) => u());
      mapCtl.draw?.destroy();
      mapCtl.draw = null;
      mapCtl.map = null;
      map.remove();
    };
  }, [data, onReady, onFatal]);
  // maplibre-gl.css sets .maplibregl-map { position: relative } outside any cascade layer, which
  // beats Tailwind's layered utilities, so position the wrapper and let the map fill it.
  return (
    <div className="absolute inset-0">
      <div ref={el} data-testid="map" className="h-full w-full" />
    </div>
  );
}
