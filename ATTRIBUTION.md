# Data and credits

The files in `public/data/` are derived extracts made by `scripts/build-data.mjs`: clipped to the Nana–Asok demo box (100.538, 13.724 → 100.572, 13.752), simplified by at most 0.5 m in UTM 47N, and reduced to the fields the app uses. They are for demonstration. They are not an official record: confirm every value with the Bangkok Metropolitan Administration (BMA) and the district office.

| File | What | Original source | Copy used | Licence |
|---|---|---|---|---|
| `zones.geojson` | Zone and subzone polygons of the 2013 Bangkok Comprehensive Plan (ผังเมืองรวมกรุงเทพมหานคร พ.ศ. 2556) | BMA City Planning and Urban Development Department, BMAGI planning MapServer layer 1 | [skymavan/bangkok-feasibility](https://github.com/skymavan/bangkok-feasibility) (`bkk_plan_2556.geojson`) | No licence published. The zoning maps form part of a ministerial regulation; see research note 06 #22. FAR and OSR are taken from the Gazette text, not from the layer |
| `transit.geojson` (stations) | Rail station points with service status | BMA | [skymavan/bangkok-feasibility](https://github.com/skymavan/bangkok-feasibility) (`bkk_stations.geojson`) | No licence published |
| `transit.geojson` (platforms) | Rail platform outlines | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | Overpass API extract | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/) |
| `roads.geojson` | Road centrelines with right-of-way widths | BMA road register (ROAD_BMA, ROAD_WIDTH) | [jayeshrajani/PlotPilot](https://github.com/jayeshrajani/PlotPilot) (`roads.geojson`) | No licence published |
| `buildings.geojson` | Building footprints with storey counts (heights = storeys × an assumed storey height) | BMA building layer | [jayeshrajani/PlotPilot](https://github.com/jayeshrajani/PlotPilot) (`buildings.geojson`) | No licence published |
| `context.geojson` | Building footprints outside the BMA coverage, made by `scripts/fetch-osm-buildings.mjs`; height from `height`, else `building:levels` × 3.2 m + 1 m, else 3 storeys (estimated) | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | Overpass API | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/) |

**Basemap:** [OpenFreeMap](https://openfreemap.org) tiles (no key; not bundled), © [OpenMapTiles](https://www.openmaptiles.org/), data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

**Rules:** the Bangkok Comprehensive Plan 2013 (Royal Gazette) as amended in 2026, the Building Control Act B.E. 2522 and its ministerial regulations (including the 2023 regulation on hotel buildings), the BMA building-control ordinance 2001, and the EIA notification of 2023 as amended in 2025, as summarised in `research/04` and `research/05` (corrections of 13 Dec 2026 noted there). Thai clause numbers are cited on every check in the app.

**Software:** MapLibre GL JS (BSD-3-Clause), Terra Draw (MIT), JSTS (EPL-2.0/EDL-1.0), Proj4js (MIT), React (MIT), Zustand (MIT), Zod (MIT), Tailwind CSS (MIT), shadcn/ui and Radix UI (MIT), Lucide (ISC).
