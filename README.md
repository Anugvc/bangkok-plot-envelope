# Bangkok Plot Envelope

Draw a plot in Bangkok (Nana–Asok, zone พ.5) and choose an office, condominium, hotel or retail building. The tool finds its zone, works out the zoning and building-control rules that apply, draws the legal 3D envelope among the real buildings, and proposes a low-rise and a high-rise design, each with a pass/fail checklist citing the clause.

**Live:** https://anugvc.github.io/bangkok-plot-envelope/

Presets P1–P4 show the main stories: a Sukhumvit plot where every type builds high (P1); an 11 m soi beyond 500 m of a station where the พ.5 gates cap an office and retail at 10,000 m² of operating area and a hotel at 80 rooms, while a condominium is not gated (P2); an 8 m soi where only the low-rise design is permitted (P3); and a road at exactly the 12.0 m threshold, enough for an office or hotel but not for retail, which needs 16 m (P4). Draw your own plot with **Draw new plot**, drag corners to edit it, and type each edge as road, neighbour, waterway or public land.

The rules come from the research notes: zoning in [research/04](research/04-verified-zoning-and-stack.md), building control in [research/05](research/05-verified-building-control.md), and the build plan with every interpretation in [research/06](research/06-build-plan.md). Data sources and licences are in [ATTRIBUTION.md](ATTRIBUTION.md). This is a demonstration, not legal advice: confirm road widths and boundaries with the BMA and the district office.

## How it works

- `src/engine/`: pure TypeScript. The plot is projected to UTM 47N and evaluated with JSTS on a 1 mm precision model: zone lookup, per-edge Euclidean setbacks, the 2:1 height plane, the high-rise and พ.5 use gates, then a low-rise and a high-rise design with a checklist citing each clause.
- `src/app/`: React, MapLibre (3D context buildings and the envelope as storey slabs) and Terra Draw (drawing and editing). Evaluation reruns once per animation frame while you drag.
- `scripts/`: data preparation (`build-data.mjs`, `fetch-osm-buildings.mjs`, `make-presets.mjs`); outputs in `public/data/`.

## Develop

```sh
npm install
npm run dev          # http://localhost:5173
npm test             # Vitest unit tests
npx playwright install chromium   # once
npm run e2e          # Playwright tests (builds, then serves on :4173)
npm run deploy       # build and publish dist/ to the gh-pages branch
```

Stack: React 19, TypeScript, Vite 8, MapLibre GL 6, Terra Draw, JSTS, Proj4js (UTM 47N for all measurements), Zustand, Zod, Tailwind 4 + shadcn/ui, Vitest, Playwright.
