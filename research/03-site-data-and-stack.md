# 03 — Site data and browser stack (checked 12 Dec 2026)

Method: I sampled live OSM data through the OSM API, decoded Overture's public PMTiles tile by tile, read vendor docs and coverage tables, and took versions from `npm view`. Sizes are gzip -9 of the CDN files. **UNCONFIRMED** marks anything I could not check.

## 1. Surrounding buildings

**OSM samples** (each bbox about 0.86 × 0.77 km):

| Area | Buildings | Have `height` or `building:levels` | Non-house buildings tagged |
|---|---|---|---|
| Asok (100.556–100.564E, 13.734–13.741N) | 611 | 276 (45%); 34 have ≥15 levels | 190/442 (43%) |
| Ratchada (Thailand Cultural Centre) | 509 | 242 (48%), mostly houses tagged `levels=2` | 16/108 (15%) |
| Silom/Sathorn | 780 | 244 (31%) | 196/554 (35%) |
| Bang Na | **56** (footprints are sparse) | 4 | – |

The tag values are messy (`"165 m"`, `"3;2"`, `"/"`), so parse them defensively. Public Overpass is not usable at runtime: overpass-api.de answered "at capacity" and then "permanently banned" for this machine's IP, and three mirrors timed out.

**Overture Maps**: release `2026-11-18.0`, schema v2.0.0, ODbL. I decoded z14 tiles (about 5.6 km² each) from `https://overturemaps-extras-us-west-2.s3.amazonaws.com/tiles/2026-11-18.0/buildings.pmtiles` (181 GB, maxzoom 14):

| z14 tile | Buildings | Footprint source OSM / Google / Microsoft | Have `height` or `num_floors` |
|---|---|---|---|
| Asok 12768/7560 | 6,878 | 61 / 32 / 8 % | 1,322 (19%) |
| Sathorn–Silom 12767/7561 | 9,666 | 78 / 19 / 4 % | 2,110 (22%), plus 566 `building_part`s with heights |
| Ratchada 12769/7559 | 5,941 | 19 / 69 / 12 % | 182 (3%) |
| Bang Na 12770/7563 | 7,487 | 4 / 81 / 15 % | 31 (0.4%) |

- Every height came from an OSM feature. The machine-learning footprints from Google and Microsoft carry none. Overture's value is filling OSM's footprint gaps.
- The bucket sends `Access-Control-Allow-Origin: *` and supports Range requests, so a browser can read it directly. Don't rely on that at runtime:
  - only the last two releases are kept (today `2026-10-21.0` and `2026-11-18.0`), so URLs expire;
  - Overture says these tiles are for inspection, not production;
  - the next release, `2026-12-16.0`, is flagged as a "quarterly major breaking change release".
- **Pin `2026-11-18.0` and snapshot now.** Snapshot size, measured from the tile directories with all attributes kept:
  - central Bangkok (100.50–100.64E, 13.68–13.80N): 56 tiles, 37.7 MB;
  - BMA bbox (100.33–100.94E, 13.49–13.96N): 627 tiles, 202.5 MB.
- Build-time tools: `pmtiles extract <url> --bbox=…` (go-pmtiles v1.31.2), or `overturemaps download --bbox=… --type=building` (PyPI 2.1.2).

**Google Open Buildings v3** covers Thailand under CC BY 4.0 or ODbL. It is footprints only ("no information about … any details other than its geometry"), and the footprints trace rooftops, so high-rise outlines can be shifted. Overture already includes it.

**Google Open Buildings 2.5D Temporal** covers Thailand from 2016 to 2023, with a height raster at "effective spatial resolution of 4 meters". Its MAE of 1.5 m was "only evaluated in North America, Europe and Japan". It is in Earth Engine and in the public GCS bucket `open-buildings-temporal-data/v1/geotiffs/` (I confirmed the listing). It could be an optional build-time enrichment (median height per footprint). Accuracy on towers is **UNCONFIRMED**, and post-2023 towers are missing.

**Microsoft ML footprints** (CDLA-Permissive-2.0): a point-in-polygon test shows Bangkok is outside their height coverage layer. No heights.

**Google Photorealistic 3D Tiles: not available in Thailand.** Google's coverage table gives Thailand "⬤" (2D only) under "Map Tiles 2D / 3D", where Japan, Malaysia and Singapore show "⬤ / ⬤", and "—" under Maps 3D. I did not test with an API key. Even where it is available:
- billing is required;
- 1,000 free root requests a month, then $6 per 1,000;
- the Google logo and attributions must be shown;
- the terms forbid "non-visualization use cases" and deriving "3D or terrain models".

**Recommendation**: a stripped Overture snapshot (`height`, `num_floors`, `class`, source) as PMTiles. Take height from `height`, else `num_floors × 3.3 m`, else a default by class and area, and draw estimates in a lighter "estimated" shade. Zero-build fallback: the OpenFreeMap basemap's own `building` layer (OSM only, `render_height`).

## 2. Roads

- **OSM `width`** is effectively absent: Asok 0/325 vehicular ways, Ratchada 0/213, Bang Na 0/80, Silom 6/320 (and those values are 1–3 m, which is implausible).
- **OSM `lanes`** is reliable on arterials (primary 37/37 in Asok, secondary 18/19 in Silom) but rare on sois (residential 15/54, service 0/227).
- **Overture `width_rules`**: 5 of 2,629 segments.
- **Legal width** is the right-of-way measured boundary to boundary, not the carriageway. No dataset gives it.

**Pipeline**: osmium → tippecanoe, taking highways (`name`, `name:en`, `highway`, `lanes`, `width`) from Geofabrik `thailand-latest.osm.pbf` (331 MB, refreshed daily), into the same PMTiles.

**UX**
1. Score each plot edge against roads within about 40 m by distance and parallelism (under 20°).
2. Pre-select the frontage edge and highlight the road. Edges stay clickable for overrides, and corner plots can have several frontages.
3. The panel shows, for example, "Asok Montri — primary, 6 lanes → ≈24 m (estimated) [edit]".
4. Default the width from `width`, else lanes × 3.25 m plus sidewalks, else a class default. Always label it "confirm".
5. Add a two-click measure tool and a hand-drawn road for when none is found.

## 3. Basemap and 3D rendering

| | Drawing | Context buildings | Sloped or stepped envelope | Bundle (gz) |
|---|---|---|---|---|
| **MapLibre GL JS 6.22.0 + three 0.187.0** | terra-draw | GPU `fill-extrusion` (flat prisms) | three.js custom layer; `renderingMode:'3d'` shares the depth buffer | 305 + 150 (worker) + ≈195 KB |
| deck.gl 9.4.2 (`@deck.gl/maplibre`) | editable-layers 9.4.10 | extruded layers, scale well | SolidPolygonLayer does vertical prisms only; sloped needs SimpleMeshLayer | 580 KB full |
| CesiumJS 1.148.1 | nothing built in | entities or 3D Tiles | strong | 1.78 MB plus assets; ion token for defaults |
| Plain three.js | all custom | custom | best | 195 KB, but tiles, labels and drawing must be built |

MapLibre v6 details:
- ESM-only; "WebGL2 is now required", and a missing WebGL context is reported through `map.on('error')`.
- `render(gl, {modelViewProjectionMatrix, defaultProjectionData…})`.
- The official example uses `maplibre-gl-three` 3.1.0 (peers three ^0.187, maplibre ^6.20).
- Cesium's main draw would be Google 3D Tiles, which are unavailable here.

**Basemaps that need no key**
- **OpenFreeMap**: no key, "no limits on the number of map views or requests", no SLA. `tiles.openfreemap.org/styles/{liberty|positron|bright}` all returned 200; Liberty includes a `building-3d` layer.
- **Protomaps**: daily planet builds (about 120 GB, ODbL Produced Work). `pmtiles extract` a Bangkok bbox and self-host it as the fallback.
- **MapTiler free**: needs a key, 5,000 sessions a month, then "service will pause". Testers could exhaust it.
- **tile.openstreetmap.org**: "may be blocked without prior notice".

**Pick**: MapLibre + three.js custom layer + OpenFreeMap Positron or Liberty.

## 4. Geometry

| Library | Version, licence | Per-edge offset | Notes |
|---|---|---|---|
| **manifold-3d** | 4.0.0, Apache-2.0 | `CrossSection` (Clipper2 inside): `offset`, `hull` of circles gives an edge "capsule" | 2D and 3D booleans with guaranteed-manifold output; `extrude`, `trimByPlane`, `area`. One 225 KB wasm, single-threaded (no COOP/COEP). Objects need `.delete()` |
| **clipper2-ts** | 3.0.0, BSL-1.0 | `inflatePaths` on each edge as an open path, then Difference | integer core; checked against Clipper2's tests; 45 stars |
| JSTS | 2.12.1, EPL/EDL (2024) | buffer each edge LineString | JTS overlay; 109 KB |
| @turf/turf | 7.5.1, MIT | uniform `buffer` only | booleans via polyclip-ts 0.16.8; use for area |
| polygon-clipping, martinez | 0.15.7 (2023), 0.9.1 | none | float sweep-line; degenerate-input failures **UNCONFIRMED** for current versions |

**Pitfalls**
- **Units**: work in local metres (a tangent plane at the plot centroid, or UTM 47N). Web-Mercator metres overstate area by **6.0% at 13.75°N**, which would break FAR. In three.js scale with `meterInMercatorCoordinateUnits()` and keep meshes in local coordinates behind one model matrix, because float32 Mercator jitters.
- **Clipper scale**: scale metres × 1000.
- **Input clean-up**: merge vertices closer than 1 cm and drop collinear points; fix orientation; reject or repair self-intersections (terra-draw `ValidateNotSelfIntersecting`, or a NonZero union); cap vertex count and area.
- **Slivers**: after each difference, drop parts under 1 m² or narrower than the minimum buildable width. Do this with an opening (offset by −w/2, then +w/2), then `simplify`.
- **Setback meaning**: a setback is a distance from the boundary. Use allowed = P ∖ ⋃ capsule(edgeᵢ, dᵢ). Shifting edge lines inward breaks at reflex corners.

**Building the envelope solid**
- **(a) Stacked floor plates** (core): plate(z) = allowed ∖ buffer(far road boundary, z/k) for a rule of the form "height ≤ k × distance". This reuses the same 2D primitive and gives GFA, FAR and open-space ratio per floor.
- **(b) Smooth display solid**: `Manifold.extrude(allowed, Hmax).trimByPlane()` once per straight frontage segment.
- **(c) three-bvh-csg 0.0.19**: "experimental … may not be correctly completely two-manifold". Visual use only.

## 5. Drawing UX and parcels

**terra-draw 1.40.0** with **terra-draw-maplibre-gl-adapter 1.5.0**:
- polygon mode, plus select mode with draggable, midpoint and deletable vertices;
- snapping via `toCoordinate`, `toLine`, `toFeature` and `toCustom`, so it can snap to footprints or road lines;
- validation receives `updateType` (`provisional`, `commit`, `finish`). Recompute live on provisional updates, throttled to rAF.

mapbox-gl-draw 1.5.2 needs its CSS class constants overridden for MapLibre; treat it as legacy. Extras: typed edge lengths, paste GeoJSON or KML, area in m² and rai-ngan-wah (1 rai = 1,600 m²).

**Parcels**: I found no open private-parcel data.
- OSM samples had no `boundary=cadastral`.
- DOL LandsMaps has required a ThaiD login for deed and survey numbers since June 2023 (news report). I found no public API or reuse licence, so don't integrate or scrape it.
- A DOL public-land (น.ส.ล.) WMS is listed on data.go.th; its licence is **UNCONFIRMED** (the portal returned 403).

## 6. Zone boundaries

- data.go.th lists BMA "BDCTL_POLYGON" at `cpudgiapp.bangkok.go.th/arcgis/rest/services/GI_Platform/BMAGI_Planing/MapServer/2`, dated 2022-08-31, in UTM 47N. The host timed out from here (**UNCONFIRMED**), so don't use it at runtime.
- The 2013 Comprehensive Plan is still in force; the 4th revision is expected around mid-2027 (news).
- MVP: the user selects the zone. Optionally hand-digitise demo zones.

## Recommended stack

**Libraries**
- Vite 8.4.2 with TypeScript
- maplibre-gl 6.22.0
- three 0.187.0 (a hand-written custom layer, or maplibre-gl-three 3.1.0)
- terra-draw 1.40.0 and terra-draw-maplibre-gl-adapter 1.5.0
- manifold-3d 4.0.0
- clipper2-ts 3.0.0 as backup
- @turf/area 7.5.1
- pmtiles 4.5.0

**Data**
- Basemap: OpenFreeMap, with a self-hosted Protomaps Bangkok extract as fallback.
- Buildings: Overture 2026-11-18.0 snapshot as PMTiles. Attribute "© OpenStreetMap contributors, Overture Maps Foundation, Google Open Buildings (CC BY 4.0), Microsoft (CDLA-P-2.0)". The extract is itself ODbL.
- Roads: OSM highways from Geofabrik.
- Zones: user-selected.

**Hosting**
- **GitHub Pages**: 1 GB per site, 100 GB/month soft bandwidth, Range requests supported according to the Protomaps docs. Keep each file under GitHub's 100 MB per-file limit.
- **Cloudflare Pages**: 25 MiB per file and 20,000 files on the free plan, so ship uncompressed `{z}/{x}/{y}.pbf` directories instead of one PMTiles file.
- **Vercel Hobby**: limited to non-commercial use (**UNCONFIRMED** today).

**Top risks and mitigations**
1. **Missing heights** (0.4–22% coverage): heuristic heights with "estimated" styling, plus optional 2.5D enrichment.
2. **Unknown road width, which drives the height plane**: always ask the user to confirm it, prefilled from lanes or class, with a measure tool.
3. **Hostile geometry** (self-intersections, slivers, tiny or huge plots, empty envelope, plot outside the data area):
   - sanitize input and use integer geometry;
   - show explicit "no buildable area" and "outside coverage" states;
   - fuzz-test;
   - wrap compute in try/catch and keep the last good result.
4. **Runtime dependencies** (Overpass, Overture URLs that expire, OpenFreeMap without an SLA, MapTiler quota): ship all analysis data as static files and keep the basemap swappable.
5. **Live-update performance and leaks**:
   - throttle recompute to rAF;
   - `dispose()` three.js geometries and `.delete()` Manifold objects;
   - keep context buildings in GPU extrusions;
   - handle missing WebGL2 and context loss.
