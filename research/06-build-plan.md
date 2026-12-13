# 06 — Build plan

Written Sun 13 Dec 2026, 14:30 IST.
- **Revised 15:30:** commercial site, two options, first release 22:00.
- **Revised 16:00:** stack restructured around MapLibre + Terra Draw + JSTS + Proj4js, after reviewing the candidate's stack proposal.

| Milestone | When (IST) |
|---|---|
| **First release (M1)** | **Sun 13 Dec, 22:00** |
| Feature freeze (M2) | Mon 14 Dec, 13:00 |
| Submit target | Mon, 20:00 |
| Deadline | Mon, 23:28 |

**Authority:** 04 (zoning R0–R14, data) and 05 (building control E0–E18, worked examples), plus the พ.5 correction (#31). The register in §2 wins wherever it differs from them.

## 1. Product

**One line:** draw a plot anywhere in Bangkok. The tool:
- finds its zone;
- works out every rule that applies;
- draws the legal 3D envelope among the real buildings;
- proposes a **low-rise** and a **high-rise** design, each with a pass/fail checklist that cites the clause.

### Inputs
- **Plot:** drawn and edited on the map.
- **Edges:** each edge typed as road, neighbour, waterway or public land, with the road's legal width (prefilled, confirmable).
- **Building type:** office (default) or condominium.
- **Assumptions:** shown with their sources.

### Designs (#3)
- **Low-rise:** one building, roof deck < 23.00 m (21.30 m office, 21.50 m condo), area < 10,000 m², so high-rise law never applies.
- **High-rise (tower on a podium):** only when the high-rise road gate passes. Otherwise it is shown greyed out as **Not permitted**, with the reasons and what would make it pass.

### Presets (#5)
All in พ.5 at Nana–Asok (subzones พ.5-3/พ.5-4). ROW values are BMA register widths.

| Preset | Plot | Zoning (พ.5, ข้อ 22) | High-rise gate (MR33) | Story |
|---|---|---|---|---|
| **P1 Sukhumvit frontage** | ~3,000 m² on Sukhumvit (30 m), near BTS Nana/Asok | An office over 10,000 m² passes | Passes, even above 30,000 m² | High-rise wins. FAR 10 binds; a bonus hits the 10:1 high-rise cap (WARN); the 2:1 plane steps the tower back |
| **P2 11 m soi, beyond 500 m** | ~2,500 m² on Soi 3 (Nana Nuea) or Soi 11 (Chaiyot), > 500 m from every platform | **Office capped** at 10,000 m² of operating area; a condo is not | Passes, but each building ≤ 30,000 m² | Switching office ↔ condo flips the result |
| **P3 8 m soi** | ~2,000 m² on Soi 8 or Soi 15 | Either type | **Fails** (8 < 10 m) | Low-rise only; most of FAR 10 is unusable; building law, not zoning, sets the limit |
| P4 threshold (M2, optional) | Soi 1 at exactly 10.0 m, or Soi 23 at exactly 12.0 m | — | — | "Within 0.5 m of a threshold: confirm the ROW" (the Ashton Asoke lesson) |

- Use OSM block outlines where a plausible redevelopment block exists; otherwise label the plot "hypothetical".
- P2 and P3 should sit inside the BMA building-height coverage (lat ≤ 13.745) where possible.

## 2. Decision register

**Status key.**
- **CONFIRMED** = the candidate decided.
- **PROPOSED** = awaiting confirmation. Coding sessions treat PROPOSED as the default until told otherwise.

### A. Scope and product

| # | Decision | Choice | Status |
|---|---|---|---|
| 1 | Zone and area | พ.5 (main business district) at Nana–Asok, subzones พ.5-3/พ.5-4 | **CONFIRMED** |
| 2 | Plots outside พ.5 | Evaluate with Gazette numbers under the banner "not checked to the same depth". Refuse draft zone codes, ส. (government), and military or white areas, with the reason | **CONFIRMED** |
| 3 | Design options | Two per plot: low-rise and high-rise | **CONFIRMED** |
| 4 | Building types | Office (default), condominium, hotel and retail. *Changed 13 Dec 2026 (plan 08 §1): hotels and retail added*. `totals.units` = dwelling units (condominium) or rooms (hotel). Retail D2 is one large-format block, not a tower | DECIDED |
| 5 | Presets | P1–P3 for M1; P4 later | PROPOSED |
| 6 | Milestones | First release 22:00 Sun; freeze Mon 13:00; submit Mon ~20:00 | **CONFIRMED** (22:00) |
| 7 | M1 scope | The §8 "M1 in" list; everything else in M2 | PROPOSED |

### B. Rule interpretations (each shown in the app as an assumption)

| # | Decision | Choice | Status |
|---|---|---|---|
| 8 | Law in force | 2013 Bangkok plan as amended by the 2026 BMA ordinance; building law consolidated to Jun 2026; dated banner; drafts not modelled | PROPOSED |
| 9 | Floor area for FAR | Counts every floor, including parking, basements and balconies. Excludes the uncovered roof deck and the roof stair housing (MR33 ข้อ 1). Toggle: exclude parking | PROPOSED |
| 10 | FAR bonus | Up to +20% (water retention, green-building level, affordable housing). High-rise is capped at 10:1 by default; toggle allows the plan's 12:1 with a WARN (precedent: Noble Wireless 11.97) | PROPOSED |
| 11 | Use-gate basis | Counted on the whole site (toggle: per building). Office operating area includes its parking (toggle: exclude) | PROPOSED |
| 12 | Station rule | 500 m from platform outlines (station point plus half a platform where no outline exists). Only stations in service count (toggle: include those under construction). The part of the building inside the line counts. ±10 m "near threshold" band | PROPOSED |
| 13 | Road model | Plot edge = road boundary; far side = edge + road width. Width from the BMA register, else estimated. Every width is marked "confirm with the district office". WARN within 0.5 m of the 10 / 12 / 16 / 18 / 30 m thresholds. The user confirms continuity to the junction | PROPOSED |
| 14 | Height plane | Strict: height ≤ 2 × the distance to the far side of the nearest marked public road. Corner wider-road mode shown as a ghost (M2) | PROPOSED |
| 15 | Setbacks | Euclidean distance zones, not edge offsets. Façades assumed to have windows (3 m from neighbours). A clear 1–2 m band all round. High-rise: 6 m all round, basements included, with a 6 m uncovered fire ring outside green strips | PROPOSED |
| 16 | Open space | Required = the largest of: 3% × floor area (พ.5); the largest floor × 30% (residential) or 10% (other) (MR55 ข้อ 33); the land × 30% (residential) or 10% (other) (BMA 2544 ข้อ 52(1)–(2)¹ for every building, MR33 ข้อ 6 for high-rise). At least half planted and permeable; paving and the fire ring do not count. *Corrected 13 Dec 2026 (plan 08 R3 D2): offices had been given the residential 30% of the largest floor, and the 10% of land applied to high-rise only* | DECIDED |
| 17 | Parking | Office 1 per 60 m²; condo 1 per unit of ≥ 60 m²; large building 1 per 120 m²; the larger wins. 28 m² gross per space, counted in floor area. 15 or more spaces need a public road ≥ 6 m | PROPOSED |
| 18 | Storeys and yields | Typical storeys at the legal minimum floor-to-floor per use (MR55 ข้อ 22): office 3.00 m, residential 2.60 m. Ground storey 3.30 m (low-rise) or 4.50 m (high-rise), an assumption. Low-rise: office 3.30 + 6 × 3.00 = 21.30 m (7 storeys); condo 3.30 + 7 × 2.60 = 21.50 m (8 storeys). Condo efficiency 0.75 with average unit 35 m²; office net 0.80. *Corrected 13 Dec 2026 (plan 08 R3 D1, user decision D10): 2.80 m for every use was below the office minimum* | DECIDED (storeys); PROPOSED (yields) |
| 19 | Planned road widening | The strip stays in site area but is no-build (WARN; toggle to exclude) | PROPOSED |
| 20 | Green strips | 2 m planted strip ON by default along main roads (Sukhumvit, Ratchadaphisek, Phloen Chit, Witthayu) and OFF on sois, labelled "list not verified" (M2) | PROPOSED |
| 21 | Plots across zones | Each part evaluated, never a PASS. Presets kept inside one subzone. WARN within 2 m of a zone edge | PROPOSED |

### C. Data

| # | Decision | Choice | Status |
|---|---|---|---|
| 22 | Zone map | Whole-city BMA layer (third-party copy), simplified and credited. Gazette numbers override the layer's wrong values. No licence is published; the zoning maps are part of a ministerial regulation, which Thai Copyright Act s.7 excludes (an interpretation) | PROPOSED |
| 23 | Building heights | BMA storey counts for Nana–Asok (third-party copy, no published licence, credited) as primary; OSM/Overture outside it. Alternative: OSM/Overture only (59% of heights tagged here) | PROPOSED |
| 24 | Road widths | BMA register copy (third-party, no published licence, credited) to prefill widths. Alternative: OSM estimates plus user input | PROPOSED |
| 25 | Stations | BMA station points (with service status) and OSM platform outlines (ODbL) | PROPOSED |
| 26 | Basemap | OpenFreeMap live tiles over OpenStreetMap data (no key; its terms forbid bundling tiles) | PROPOSED |

### D. Technology and delivery

Revised after the candidate's stack proposal. Versions were checked on npm on 13 Dec.

| # | Decision | Choice | Status |
|---|---|---|---|
| 27 | 3D rendering | MapLibre `fill-extrusion` storey slabs. No three.js, React Three Fiber or CesiumJS | PROPOSED |
| 28 | Stack | **React 19.3.1 + TypeScript, Vite 8.4.2, maplibre-gl 6.22.0, terra-draw 1.40.0 + terra-draw-maplibre-gl-adapter 1.5.0, jsts 2.12.1, proj4 2.23.0, zustand 5.1.0, zod 4.6.7, tailwindcss 4.3.5 + @tailwindcss/vite 4.3.5 + shadcn 4.24.1 (CLI), vitest 4.1.12, @playwright/test 1.66.0.** All peer ranges include Vite 8 and React 19 | PROPOSED |
| 29 | Measurement | Proj4js to **UTM 47N (EPSG:32647)** for every area, distance and buffer. Bangkok is 1.5° from the central meridian, so the scale error is ≈ 0.008% in length and ≈ 0.016% in area. Never Web Mercator (+6.6%) or turf.area (+0.37%) | PROPOSED |
| 30 | Hosting | GitHub Pages from a `gh-pages` branch, with relative paths (`base: './'`). A placeholder page is pushed in WP0 so Pages can be switched on immediately. Optional repo rename (it changes the URL) | PROPOSED |
| 31 | Correction recorded | พ.5 gates offices over 10,000 m² and hotels over 80 rooms (road ≥ 12 m or station ≤ 500 m) and retail over 10,000 m² (road ≥ 16 m or station), under ข้อ 22 (๘)–(๑๐). "Operating area" is defined in ข้อ 4. Condos are ungated | Recorded |
| 32 | Working model | Two coding sessions (B: app, data, deploy; A: engine); no more multi-agent workflows; never `gh`; push with the deploy key. Research notes go in the public repo; `<private>` is never committed | PROPOSED |
| 33 | Geometry robustness | JSTS 2.12.1 lacks OverlayNG and GeometryFixer, so: <br>• reduce every input to a **1 mm fixed precision model** (GeometryPrecisionReducer); <br>• run booleans through **SnapIfNeededOverlayOp**; <br>• catch TopologyException and retry once with `buffer(0)` on the inputs; <br>• if that also fails, show "plot too degenerate: simplify it" rather than crash. <br>Self-intersecting plots are **refused**, not repaired, with the crossing point from **IsValidOp** highlighted on the map | PROPOSED |
| 34 | Runtime | Node 25.8.2 as installed. Vitest is pinned to **4.1.12**, because Vitest 5.1 excludes Node 25 (its engines are ^22.12 / ^24 / ≥ 26) | PROPOSED |
| 35 | Not used | Turf.js (never for legal areas), PostGIS, CesiumJS, three.js and React Three Fiber (not in v1). QGIS is an optional desktop tool for the candidate, not required: data checks are scripted | PROPOSED |
| 36 | Validation | Zod schemas for every shipped data file (zones, transit, roads, buildings, presets), checked at load with a clear error, and for `SiteInput` before `evaluate()`. Engine outputs are covered by tests, not Zod | PROPOSED |
| 37 | State and UI | Zustand store (plot, edges, building type, toggles, selected design, last evaluation). Tailwind with a small shadcn/ui set (Card, Tabs, Select, Switch, Badge, Tooltip, Accordion, Button, Sheet) for a client-ready look | PROPOSED |

## 3. Architecture

### Layout
- `src/engine/`: pure TypeScript, no DOM or React; imported by the app and the tests.
  - `types.ts`: the contract below, copied verbatim.
  - `schema.ts`: Zod schemas for `SiteInput` and the data files (#36).
  - `crs.ts`: Proj4js EPSG:4326 ↔ EPSG:32647 helpers (#29).
  - `geom.ts`, the JSTS wrapper (#33):
    - GeoJSON ↔ JSTS reader and writer in UTM;
    - the precision reducer;
    - `bufferSegment(seg, d)` (round caps) and `bufferLine(line, d)`;
    - `difference`, `intersection` and `union`, each SnapIfNeeded with the `buffer(0)` retry;
    - `validate(plot)` → { valid, point? };
    - `inscribedCircle(poly)`;
    - `area`;
    - `distance`.
  - `site.ts`: edges, the road lines N/C/F, input validation.
  - `zoning.ts`: R0–R14 plus the พ.5 use gates.
  - `control.ts`: E0–E18.
  - `envelope.ts`: `plates(z)` for low-rise and high-rise.
  - `designs.ts`: low-rise and high-rise generators.
  - `checks.ts`: builds the checklists.
  - `evaluate.ts`: the entry point.
- `src/app/`:
  - `store.ts` (Zustand);
  - `map/MapView.tsx` (MapLibre layers);
  - `map/draw.ts` (Terra Draw: polygon mode plus select/edit with draggable vertices);
  - `panels/*` (shadcn: `SitePanel`, `EdgeEditor`, `DesignCards`, `Assumptions`, `Credits`);
  - `presets.ts`.
- `scripts/`: data preparation (Node scripts using the same `crs.ts`/`geom.ts`), never shipped.
- `public/data/`: shipped data.
- `tests/unit/` (Vitest) and `tests/e2e/` (Playwright).

### Interface contract (`src/engine/types.ts`)
Coordinates cross the boundary as lon/lat. The engine works internally in UTM 47N metres.
```ts
import type { FeatureCollection } from 'geojson';
export type LngLat = [number, number];
export type EdgeType = 'road' | 'neighbour' | 'waterway' | 'publicLand';
export interface RoadInfo {
  name?: string; rowNow: number; rowPlanned?: number; isPublic: boolean;
  listedL2: boolean; continuityConfirmed: boolean; source: 'register' | 'osm-estimate' | 'user';
}
export interface EdgeInput { i: number; type: EdgeType; road?: RoadInfo; waterway?: { width: number; listedL3: boolean }; }
export type BuildingType = 'office' | 'condo' | 'hotel' | 'retail';
export interface Toggles {
  gatePerBuilding: boolean; countUnderConstructionStations: boolean; excludeParkingFromFAR: boolean;
  excludeParkingFromOperatingArea: boolean; strictInsetOnRoadEdges: boolean; corner46Mode: boolean;
  ringMayOverlapStrips: boolean; permeableBasisProvided: boolean; excludePlannedStripFromSite: boolean;
  enforceFar10ForHighRise: boolean;
}
export interface Bonuses { retentionM3?: number; greenLevel?: 0 | 1 | 2 | 3 | 4; affordableArea?: number; }
export interface SiteInput {
  plot: LngLat[]; edges: EdgeInput[]; buildingType: BuildingType;
  avgUnitNet: number; efficiency: number; toggles: Toggles; bonuses: Bonuses; zoneOverride?: string;
}
export type Status = 'PASS' | 'FAIL' | 'WARN' | 'INFO' | 'NA';
export interface Check { id: string; label: string; status: Status; value?: string; limit?: string; source: string; binding?: boolean; note?: string; }
export interface Plate { z0: number; z1: number; rings: LngLat[][]; }
export interface Envelope { kind: 'lowRise' | 'highRise'; permitted: boolean; plates: Plate[]; maxHeight: number; bindingRules: string[]; }
export type Use = 'parking' | 'lobby' | 'office' | 'residential' | 'hotel' | 'retail' | 'amenity';
export interface Floor { level: number; z0: number; z1: number; use: Use; rings: LngLat[][]; area: number; }
export interface Mass { id: string; floors: Floor[]; deckHeight: number; topHeight: number; area: number; category: 'small' | 'L' | 'HR' | 'XL' | 'HR+XL'; }
export interface Design {
  id: 'D1' | 'D2'; name: string; status: 'PASS' | 'FAIL' | 'NOT_PERMITTED'; masses: Mass[];
  totals: { gfa: number; far: number; useGfa: number; parkingGfa: number; operatingArea: number; units: number;
            parkingRequired: number; coverage: number; openSpace: number; openSpaceRequired: number;
            permeable: number; permeableRequired: number; };
  checks: Check[];
}
export interface ZoneInfo { code: string; subzone: string; far: number; osr: number; verifiedZone: boolean; shares: { subzone: string; share: number }[]; nearEdge: boolean; }
export interface PlotIssue { kind: 'selfIntersection' | 'tooSmall' | 'degenerate'; message: string; at?: LngLat; }
export interface EvalOutput {
  ok: boolean; issue?: PlotIssue;
  siteArea: number; zone: ZoneInfo; banners: string[]; siteChecks: Check[]; envelopes: Envelope[];
  overlays: { insetZones: LngLat[][][]; fireRing?: LngLat[][]; station500?: LngLat[][][] };
  designs: Design[]; assumptions: string[]; timingMs: number;
}
export interface EngineData { zones: FeatureCollection; transit: FeatureCollection; }
export declare function evaluate(input: SiteInput, data: EngineData): EvalOutput;
```
(D1 = low-rise, D2 = high-rise. When `ok` is false, only `issue` is meaningful and the UI shows it on the map.)

### Live loop
1. Terra Draw `change` → Zustand.
2. `evaluate()`, throttled with requestAnimationFrame. While a vertex is being dragged, compute plates every other storey; recompute in full on `finish`.
3. Update the GeoJSON sources and the panels.
4. Move `evaluate()` to a Web Worker only if it takes over 30 ms.

### Bundle
- Import JSTS classes from their ESM paths (`jsts/org/locationtech/jts/...`), not the 3.7 MB package root, so Vite tree-shakes it.
- Check the bundle size in WP5; target < 1.5 MB gzipped, excluding data.

## 4. Engine algorithms (JSTS in UTM 47N; rule ids from 04 and 05)

1. **Validate (#33).**
   - Project, reduce to 1 mm precision, run `IsValidOp`.
   - Self-intersection → `issue` with its location.
   - Area < 100 m² is refused; > 20,000 m² gets a WARN.
   - Drop duplicate and collinear vertices.
2. **Zone (R0–R2, #2, #21).**
   - Intersect the plot with the zones to get each zone's share.
   - FAR/OSR from the Gazette table by code (04 R2; the full table is in 01 §2). พ.5 = 10 / 3%.
3. **Edges (E1, #13).**
   - Default: road if a road centreline lies within 25 m of the edge midpoint and within 25° of parallel; otherwise neighbour.
   - Prefill the width from the register `w`, else an estimate.
   - Road lines: N = the edge, C = N offset outward by W/2 (OffsetCurveBuilder or a perpendicular shift), F = N offset outward by W.
4. **Static inset region per category.** Computed once per evaluation:
   - Low-rise: union of `bufferSegment(edge, d_edge)`:
     - road edges: d from the W bands (6 − W/2 if W < 10; W/10 if 10–20; 2 if > 20);
     - the 2 m band (H_top > 15);
     - neighbour edges: 3 m.
   - High-rise: union of `bufferSegment(edge, 6.0)` for all road and neighbour edges, plus the road bands.
   - In M2, add waterways (E11), green strips (#20) and the splay (E12).
5. **Plates (E8, #14).**
   - plate(z) = plot − staticInset − ⋃ over roads of `bufferLine(F_r, z/2)`.
   - Evaluate at each storey top plus the parapet (and at H_top for the roof core).
   - Empty or below the minimum floor area → stop.
6. **Gates.**
   - **E4:** frontage (the sum of plot-boundary length on one public road) ≥ 12 m, with W ≥ 10, or ≥ 18 if a building exceeds 30,000 m²; continuity confirmed.
   - **พ.5 use gate (#31, #11):** an office whose operating area exceeds 10,000 m² needs the class-12 road test (ROW ≥ 12, frontage ≥ 12, junctions ≥ 12 / 8 confirmed, the conditional mass within 200 m of the ROW edge) or station500 (#12: union of 500 m platform buffers; footprint inside). Otherwise cap the office at 10,000 m².
   - **E16 ข้อ 90:** 15 or more spaces need a road ≥ 6 m.
7. **Designs (#17, #18).**
   - **Low-rise:** footprints = plates offset inward by d. Binary-search d so that:
     - the FAR cap holds (#9, #10);
     - area < 10,000 m² with deck < 23.00;
     - the use-gate cap holds;
     - coverage ≤ site − required open space (#16);
     - permeable ≥ ½ of required open space.
   - **High-rise:**
     - Podium ≤ 3 storeys (parking and lobby) inside the high-rise plate, leaving the 6 m fire ring.
     - Tower footprint ≤ 1,200 m² (office) or 1,000 m² (condo), centred on the `inscribedCircle` of the highest-z plate that still fits it. This pushes the tower away from the governing road.
     - Storeys are added until the GFA target is reached or the plate becomes too small.
   - Totals are the sum of floors, so FAR = ΣA / site, shown in a floor table.
8. **Checks.** Every check carries a status, the value against the limit, its source clause, and a "what would make it pass" note. The binding rule is marked.

## 5. Data pipeline (WP1)

Bounding box: **100.538, 13.724 → 100.572, 13.752**. The scripts reuse `crs.ts`/`geom.ts`, and every output is checked against its Zod schema.

1. **Zones → `public/data/zones.geojson`.**
   - From `<private>/data/github-skymavan-bangkok-feasibility/bkk_plan_2556.geojson`.
   - Simplify by ≤ 0.5 m in UTM; attach the Gazette FAR/OSR; flag the known errors (ศ.2, พ.3-16, ย.9-4, missing พ.1-3).
2. **Transit → `public/data/transit.geojson`.** BMA `bkk_stations.geojson` (with service status), plus OSM platforms (`stations-osm-overpass/bkk_rail_platforms_stations.geojson`). Include MRT Sukhumvit, using the point fallback.
3. **Roads → `public/data/roads.geojson`.**
   - Register roads (`<private>/sources/verify-pass1/crit/dl-gh/pp_roads.geojson`, fields `name`, `w`; Sukhumvit = 30).
   - Plus OSM roads in the bounding box (the extracts in `…/verify-pass1/verify/osm/`, or the maps.mail.ru Overpass mirror), with estimated widths flagged.
4. **Buildings → `public/data/buildings.geojson`.**
   - BMA copy `…/crit/dl-gh/pp_buildings.geojson` (5,239 footprints, `h` / `storeys`).
   - The Overture extract outside it is M2: go-pmtiles v1.31.2, `pmtiles extract …/2026-11-18.0/buildings.pmtiles --bbox=100.538,13.724,100.572,13.752`.
5. **Presets → `src/app/presets.ts`.** Computed with the engine's own functions, with provenance and the expected outcome for each.
6. **Credits.** `ATTRIBUTION.md` and an in-app panel: BMA City Planning (zoning, stations, buildings, roads), © OpenStreetMap contributors (ODbL), Overture (ODbL), OpenFreeMap.

QGIS is optional, for the candidate to eyeball outputs; nothing depends on it.

## 6. UI

### Layout (Tailwind + shadcn)
- **Full-screen map.**
- **Left Sheet:** zone badge and banner, plot area, building-type Select, the edge list (name, width, source) with an inline editor, and Assumptions in an Accordion of Switches.
- **Right panel:**
  - Tabs for Low-rise and High-rise. Each Card shows status, GFA, FAR, height and storeys, net area or units, open space and permeable area, parking;
  - the checklist with source Tooltips, and a floor table;
  - a one-line comparison.
- **Top bar:** presets, Draw new plot, Reset, Credits.

### Map layers
- Basemap.
- Context buildings extruded (BMA heights solid, estimated heights lighter).
- Zones at 5% fill.
- Platforms, with a dashed 500 m line.
- The plot, with Terra Draw vertices.
- Inset zones, hatched red on the ground; the fire ring as an orange band.
- Envelopes as translucent slab stacks: low-rise blue, high-rise violet.
- The selected design's floors, coloured by use.
- The self-intersection marker when invalid.

### Style and performance
- Client-ready: units on every number; Thai clause names with English glosses; every FAIL explains how to pass.
- Evaluation < 30 ms; 60 fps.

## 7. Testing

### Vitest (unit)
- **05 §3 fixtures:**
  - **A:** 8 m soi, low-rise.
  - **B:** 12 m road, high-rise.
  - **C:** corner plot.
  - **D:** thresholds.
- **พ.5 cases:**
  - Office operating area 10,000 vs 10,001.
  - ROW 11.99 vs 12.00.
  - Platform at 499 vs 501 m.
  - A condo is never use-gated.
  - FAR bonus vs the 10:1 cap.
  - Office parking at 1 per 60 m².
  - Banner outside พ.5.
- **Geometry robustness (#33):**
  - L and U shapes, slivers, spikes, collinear points, either orientation.
  - A plot across two zones.
  - Tiny and huge plots.
  - A self-intersection (refused, with its point).
  - No road edge.
  - Near-degenerate shapes that make the classic overlay throw (must return `ok:false` with a message, never throw).
- **CRS:** a 1-rai square measures 1,600 m² ± 0.5 m² in UTM.

### Playwright (E2E, Chromium with SwiftShader WebGL)
- **M1:** one smoke test. The page loads; preset P1 shows two design cards; no console errors.
- **M2:**
  - dragging a vertex updates the numbers;
  - switching office/condo on P2 flips the use gate;
  - P3 shows high-rise "Not permitted";
  - a self-intersecting plot shows the marker.

### Manual red-team pass and pre-submit
- **Manual, before freeze:**
  - Fast dragging.
  - Rapid toggles.
  - A 390 px screen.
  - A slow network.
  - Every FAIL has a reason and a source, and the floors add up.
- **Pre-submit:**
  - The live URL works in incognito, and the repo is public.
  - README and credits are in place.
  - No secrets or private paths.
  - The doc links open without signing in.

## 8. Implementation method, work packages and M1 scope

**Method:** start with the two riskiest integrations, as spikes in parallel. Then build outward.
- **Session B, spike 1 (first 45 min after WP0): MapLibre + Terra Draw.**
  - Draw, select and edit a polygon on MapLibre 6.22 with adapter 1.5.0.
  - Extrude the BMA buildings with `fill-extrusion`.
  - Fallback if the adapter misbehaves: GeoJSON vertex markers with drag.
- **Session A, spike 2 (first 90 min): the JSTS setback pipeline.**
  - proj4 UTM → `IsValidOp` → static inset by per-edge `bufferSegment` → `plate(z)` with the 2:1 far-line buffer.
  - Passes fixtures A and B from 05 §3.
  - This proves #29 and #33 before anything is built on top.

**M1, the first release by 22:00 (#7):**
- the map with BMA-height 3D buildings;
- drawing and editing a plot;
- presets P1–P3;
- zone lookup with the outside-พ.5 banner;
- the edge editor;
- the office/condo switch;
- both envelopes;
- both designs with totals and the main checks: FAR, open space, use gate, high-rise gate, height plane, setbacks, parking and ข้อ 90;
- a source on every check;
- the self-intersection refusal;
- credits;
- one Playwright smoke test;
- deployed.

**M2, by Mon 13:00:**
- fire-ring and bay details;
- green strips, waterways and the splay;
- bonus inputs;
- the assumption toggles;
- corner-mode ghost;
- hover highlights;
- P4;
- mobile layout;
- Overture context outside the BMA area;
- the rest of the Playwright suite;
- the red-team pass.

| WP | Session | Scope | Accept when | Target (IST) |
|---|---|---|---|---|
| WP0 Scaffold | B | Vite + React + TS; pinned deps (#28); Tailwind v4 via `@tailwindcss/vite` and `npx shadcn init` with the #37 components; Zustand store skeleton; Zod schema stubs; Vitest and Playwright configs; `types.ts` verbatim; stub `evaluate()`; placeholder page pushed to `gh-pages` | `npm run dev` shows a map; `npm test` and `npx playwright test` run; Pages can be switched on | 16:45 |
| Spike 1 | B | MapLibre + Terra Draw + BMA extrusions | Draw and edit work on v6; buildings render | 17:30 |
| WP1 Data (M1 part) | B | §5 items 1–3, 4 (BMA only), 5 and 6, with Zod checks | Files with sizes; presets with expected outcomes | 18:30 |
| Spike 2 → WP2 Engine core | A (worktree branch `engine`) | crs, geom (#33), site, zoning (+ the พ.5 gates), control (M1 rules), envelope | Fixtures A–D, the พ.5 cases and the robustness cases pass; < 30 ms | 19:45 |
| WP3 Designs and checks | A | Low-rise and high-rise generators, totals, checks | Totals add up; presets show the §1 stories | 21:00 |
| WP4 UI | B | §6 on the stub, then the real engine | Drawing and editing live; cards and checks render; presets work | 21:00 |
| WP5 Integrate and deploy | B (A helps) | Merge `engine`; bundle check; Playwright smoke test; `npm run deploy` | **Live by 22:00** | 22:00 |
| WP6 M2 work and hardening | A + B | The M2 list and §7 | Pre-submit checklist green | Mon 13:00 |

**Hygiene:**
- Run tests before each commit, and keep commits small.
- **Never use `gh`** (work account). Push over SSH only, from the local checkout.
- Never copy anything from `<private>` into the repo.

## 9. Schedule (IST)

| When | Session B | Session A | Candidate |
|---|---|---|---|
| Sun 16:00–16:15 | — | — | Confirm §2; optional repo rename; start session B |
| 16:15–16:45 | WP0, plus the placeholder on `gh-pages` | — | Switch Pages on (Settings → Pages → `gh-pages`); start session A |
| 16:45–18:30 | Spike 1 → WP1 | Spike 2 → WP2 | Supervise |
| 18:30–21:00 | WP4 | WP2 → WP3 | Supervise; one-pager notes |
| 21:00–22:00 | WP5 merge, smoke test, deploy | Fixes | Test the live tool |
| **22:00** | **M1 live** | | |
| 22:00–01:00 | WP6 (M2) | WP6 (M2) | Test; note issues |
| 01:00–07:00 | — | — | Sleep |
| Mon 07:00–13:00 | WP6 | WP6 | Test; choose cuts |
| **Mon 13:00** | **Freeze** | | |
| 13:00–17:30 | Fixes only | | Write doc parts 3, 5, 6 and 7, and the transcript note |
| 17:30 | Final deploy | | |
| 17:30–20:00 | — | — | Final checks; **submit around 20:00** |

**If M1 is at risk at 20:30:**
- Ship with the shadcn panels reduced to plain Cards.
- Drop the Playwright smoke test from the gate; run it after.
- Keep only the high-rise gate check on the cards.

The non-negotiable list stays:
- plot drawing and editing;
- an envelope that follows the outline;
- live updates;
- 3D context;
- both designs with checklists and sources;
- the office/condo switch;
- zone lookup;
- deploy.

## 10. Risks

| Risk | Mitigation |
|---|---|
| Classic JSTS overlay throws on near-degenerate shapes | #33: 1 mm precision, SnapIfNeeded, `buffer(0)` retry, graceful message; robustness fixtures |
| JSTS bundle weight | ESM deep imports; bundle check in WP5 |
| Terra Draw adapter on MapLibre v6 | Spike 1 first; fallback is vertex markers |
| Headless WebGL in Playwright | Chromium with SwiftShader flags; keep E2E to smoke tests if flaky |
| shadcn / Tailwind v4 setup time | Done in WP0, limited to the #37 components |
| Usage limit | ≤ 2 sessions; no workflows; fresh sessions read this plan only |
| Third-party BMA copies | Credited; ROW always "confirm"; WARN near thresholds; #22–24 |
| Tight 22:00 target | Spikes first; the 20:30 fallback |

**Transcripts:** this session (`44e95646-20d2-4d28-8a09-867eea7e0b89`) is transcript 1: connecting, starting, research, verification and this plan. Coding sessions are not submitted.
