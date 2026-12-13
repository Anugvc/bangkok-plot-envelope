// MapLibre 6 loads its worker from a file next to maplibre-gl.mjs. Bundling moves the main
// module, so point MapLibre at the worker asset that Vite emits. The worker has no imports.
import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

maplibregl.setWorkerUrl(new URL(workerUrl, document.baseURI).href);

export { maplibregl };
