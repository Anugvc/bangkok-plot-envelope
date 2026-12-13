// Plates (06 §4.5): plate(z) = plot − static inset − ⋃ over public roads of buffer(F, z/2).
import type { Envelope, Plate, Toggles } from './types';
import * as g from './geom';
import { farLines, ringsLL, staticInset, type Category, type Site } from './site';

/** Storey sections (#18, E17): low-rise 3.30 + 7 × 2.80 = 22.90 m; high-rise 4.50 + 3.00 per storey. */
export const SECTION = {
  LR: { h1: 3.3, h: 2.8, storeys: 8 },
  HR: { h1: 4.5, h: 3.0 },
  parapet: 1.2, // to the top of the parapet above the roof deck
  core: 4.0, // roof stair housing above the deck (H_top)
};

export const storeyZ = (cat: Category, i: number): { z0: number; z1: number } => {
  const s = cat === 'LR' ? SECTION.LR : SECTION.HR;
  const z0 = i === 0 ? 0 : s.h1 + (i - 1) * s.h;
  return { z0, z1: i === 0 ? s.h1 : z0 + s.h };
};

export interface Plates {
  cat: Category;
  base: g.G; // plot minus the static inset
  at(z: number): g.G;
  bitesAbove: number; // below this height the 2:1 plane does not cut the plot
}

export function makePlates(site: Site, cat: Category, t: Toggles): Plates {
  const base = g.difference(site.poly, staticInset(site, cat, t));
  const fl = farLines(site, t.corner46Mode);
  const cache = new Map<number, g.G>();
  return {
    cat,
    base,
    bitesAbove: fl.lines ? 2 * fl.minW : Infinity,
    at(z: number) {
      if (!fl.lines || z / 2 <= fl.minW + 1e-9) return base; // inside the plot dist(p, F) ≥ W
      const key = Math.round(z * 1000);
      let p = cache.get(key);
      if (!p) {
        p = g.difference(base, g.buffer(fl.lines, z / 2, 8));
        cache.set(key, p);
      }
      return p;
    },
  };
}

const MIN_PLATE = 20; // m²: below this a storey is not buildable

/** Low-rise envelope: storeys up to the 22.90 m deck, each plate taken at its storey top. */
export function lowRiseEnvelope(pl: Plates): Envelope {
  const plates: Plate[] = [];
  const binding = new Set<string>(['setbacks (MR55 ข้อ 41, 50; BMA44 ข้อ 55)', 'deck < 23 m (BCA s.4)']);
  let top = 0;
  for (let i = 0; i < SECTION.LR.storeys; i++) {
    const { z0, z1 } = storeyZ('LR', i);
    const last = i === SECTION.LR.storeys - 1;
    const p = pl.at(last ? z1 + SECTION.parapet : z1);
    if (g.area(p) < MIN_PLATE) break;
    if (g.area(p) < g.area(pl.base) - 0.5) binding.add('2:1 height plane (MR55 ข้อ 44)');
    plates.push({ z0, z1: last ? z1 + SECTION.parapet : z1, rings: ringsLL(p) });
    top = z1;
  }
  return { kind: 'lowRise', permitted: plates.length > 0, plates, maxHeight: top, bindingRules: [...binding] };
}

/** High-rise envelope in 6 m bands (display): 6 m insets, then the 2:1 plane until nothing is left. */
export function highRiseEnvelope(pl: Plates, permitted: boolean, maxZ = 300): Envelope {
  if (!permitted) return { kind: 'highRise', permitted: false, plates: [], maxHeight: 0, bindingRules: [] };
  const plates: Plate[] = [];
  const binding = new Set<string>(['6 m clear all round (MR50 ข้อ 7)']);
  let z0 = 0;
  let maxHeight = 0;
  for (let z1 = 10.5; z0 < maxZ; z1 += 6) {
    const p = pl.at(z1);
    if (g.area(p) < MIN_PLATE) break;
    if (z1 > pl.bitesAbove) binding.add('2:1 height plane (MR55 ข้อ 44)');
    plates.push({ z0, z1, rings: ringsLL(p) });
    maxHeight = z1;
    z0 = z1;
  }
  return { kind: 'highRise', permitted, plates, maxHeight, bindingRules: [...binding] };
}
