// Plates (06 §4.5): plate(z) = plot − static inset − ⋃ over public roads of buffer(F, z/2).
import type { BuildingType, Envelope, Plate, Toggles } from './types';
import * as g from './geom';
import { farLines, ringsLL, staticInset, type Category, type Site } from './site';

/**
 * Storey sections (D10, decided 13 Dec 2026): typical storeys use the legal minimum floor-to-floor height of
 * the main use, MR55 ข้อ 22 (measured floor to floor): office 3.00 m (row 2), residential rooms and hotel rooms
 * 2.60 m (row 1; Hotel-building MR 2566 ข้อ 15), sales rooms 3.50 m (row 3). Parking floors in the stack share
 * the typical height. The ground storey (lobby, drop-off, car-park entry) is a design assumption, 3.30 m low-rise
 * and 4.50 m high-rise, never below the use's own minimum: a hotel lobby and function space is not listed in
 * ข้อ 22, so it takes the 3.50 m of "อื่น ๆ ที่คล้ายกัน" (register ST3a, conservative); retail sells on L1.
 */
export const USE_MIN_H: Record<BuildingType, number> = { office: 3.0, condo: 2.6, hotel: 2.6, retail: 3.5 };
export const GROUND_MIN_H: Record<BuildingType, number> = { office: 3.0, condo: 2.6, hotel: 3.5, retail: 3.5 };
export const SECTION = {
  h1LR: 3.3,
  h1HR: 4.5,
  hrDeck: 23, // BCA s.4: high-rise from a 23.00 m roof deck
  parapet: 1.2, // to the top of the parapet above the roof deck
  core: 4.0, // roof stair housing above the deck (H_top)
};

export interface Section { h1: number; h: number }

export const sectionOf = (type: BuildingType, cat: Category): Section => {
  const h = USE_MIN_H[type];
  return { h1: Math.max(cat === 'LR' ? SECTION.h1LR : SECTION.h1HR, GROUND_MIN_H[type], h), h };
};

/** Low-rise: the most storeys n with h1 + (n − 1)·h < 23.00 m, so the deck stays below high-rise. */
export const lowRiseStoreys = (s: Section): number => 1 + Math.floor((SECTION.hrDeck - s.h1 - 1e-6) / s.h);

export const storeyZ = (s: Section, i: number): { z0: number; z1: number } => {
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

/** Low-rise envelope: storeys up to a deck below 23 m, each plate taken at its storey top. */
export function lowRiseEnvelope(pl: Plates, type: BuildingType): Envelope {
  const sec = sectionOf(type, 'LR');
  const n = lowRiseStoreys(sec);
  const plates: Plate[] = [];
  const binding = new Set<string>(['setbacks (MR55 ข้อ 41, 50; BMA44 ข้อ 55)', 'deck < 23 m (BCA s.4)']);
  let top = 0;
  for (let i = 0; i < n; i++) {
    const { z0, z1 } = storeyZ(sec, i);
    const last = i === n - 1;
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
  const binding = new Set<string>(['6 m clear all round (MR33 ข้อ 4)']);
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
