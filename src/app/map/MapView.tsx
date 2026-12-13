import { useEffect, useRef } from 'react';
import { maplibregl } from './maplibre';
import type * as ml from 'maplibre-gl';

// OpenFreeMap live tiles over OpenStreetMap data (#26): no key; tiles must not be bundled.
export const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';
export const NANA_ASOK: [number, number] = [100.5565, 13.7385];

export default function MapView() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current) return;
    const map = new maplibregl.Map({
      container: el.current,
      style: BASEMAP_STYLE,
      center: NANA_ASOK,
      zoom: 16,
      pitch: 55,
      bearing: -20,
      attributionControl: { compact: true },
    });
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    (window as unknown as { __map?: ml.Map }).__map = map;
    return () => map.remove();
  }, []);
  // maplibre-gl.css sets .maplibregl-map { position: relative } outside any cascade layer, which
  // beats Tailwind's layered utilities, so position the wrapper and let the map fill it.
  return (
    <div className="absolute inset-0">
      <div ref={el} data-testid="map" className="h-full w-full" />
    </div>
  );
}
