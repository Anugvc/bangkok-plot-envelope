// User actions that touch both the store and the map.
import { useStore } from '@/app/store';
import { mapCtl, NANA_ASOK } from '@/app/map/controller';
import { PRESETS, type Preset } from '@/app/presets';

/** Keep the plot clear of the side panels (desktop) or the bottom sheet (mobile). */
function panelPadding() {
  if (window.innerWidth >= 900) return { top: 60, bottom: 20, left: 350, right: 410 };
  return { top: 60, bottom: Math.round(window.innerHeight * 0.48), left: 10, right: 10 };
}

export function loadPreset(p: Preset) {
  const s = useStore.getState();
  s.setBuildingType(p.buildingType);
  s.setPlot(p.plot, p.edges);
  s.setPreset(p.id);
  mapCtl.draw?.setPlot(p.plot);
  mapCtl.map?.flyTo({ center: p.camera.center, zoom: p.camera.zoom, bearing: p.camera.bearing, pitch: p.camera.pitch, padding: panelPadding(), duration: 1200 });
}

export const loadPresetById = (id: string) => {
  const p = PRESETS.find((x) => x.id === id);
  if (p) loadPreset(p);
};

export function startDrawing() {
  mapCtl.draw?.startDrawing();
}

export function resetAll() {
  mapCtl.draw?.clear();
  useStore.getState().reset();
  mapCtl.map?.flyTo({ center: NANA_ASOK, zoom: 16.3, bearing: -20, pitch: 55, duration: 800 });
}
