# Bangkok Plot Envelope

Draw a plot in Bangkok (Nana–Asok, zone พ.5). The tool finds its zone, works out the zoning and building-control rules that apply, draws the legal 3D envelope among the real buildings, and proposes a low-rise and a high-rise design, each with a pass/fail checklist citing the clause.

Work in progress. The build plan is in [research/06-build-plan.md](research/06-build-plan.md).

## Develop

```sh
npm install
npm run dev          # http://localhost:5173
npm test             # Vitest unit tests
npx playwright install chromium   # once
npm run e2e          # Playwright smoke test (builds, then serves on :4173)
npm run deploy       # build and publish dist/ to the gh-pages branch
```

Stack: React 19, TypeScript, Vite 8, MapLibre GL 6, Terra Draw, JSTS, Proj4js (UTM 47N for all measurements), Zustand, Zod, Tailwind 4 + shadcn/ui, Vitest, Playwright.
