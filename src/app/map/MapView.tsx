import { useEffect, useRef } from 'react';
import type * as ml from 'maplibre-gl';
import { maplibregl } from './maplibre';
import { addContextLayers, hideBuildingsOnPlot, renderEvaluation } from './layers';
import { createPlotDraw } from './draw';
import { mapCtl } from './controller';
import { useStore } from '@/app/store';
import type { AppData } from '@/app/data';
import { autoEdges, buildingsOnPlot } from '@/app/geo';

// OpenFreeMap live tiles over OpenStreetMap data (#26): no key; tiles must not be bundled.
export const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';
export const NANA_ASOK: [number, number] = [100.5565, 13.7385];

export default function MapView({ data, onReady }: { data: AppData; onReady?: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current) return;
    const map = new maplibregl.Map({
      container: el.current,
      style: BASEMAP_STYLE,
      center: NANA_ASOK,
      zoom: 16.3,
      pitch: 55,
      bearing: -20,
      maxPitch: 75,
      attributionControl: { compact: true },
    });
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
    (window as unknown as { __map?: ml.Map }).__map = map;
    mapCtl.map = map;

    const unsubs: (() => void)[] = [];
    map.on('load', () => {
      addContextLayers(map, data);
      mapCtl.draw = createPlotDraw(map, {
        onChange(ring) {
          const s = useStore.getState();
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
  }, [data, onReady]);
  // maplibre-gl.css sets .maplibregl-map { position: relative } outside any cascade layer, which
  // beats Tailwind's layered utilities, so position the wrapper and let the map fill it.
  return (
    <div className="absolute inset-0">
      <div ref={el} data-testid="map" className="h-full w-full" />
    </div>
  );
}
