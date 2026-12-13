// Design generators (06 §4.7) and their checklists (§4.8). D1 = low-rise, D2 = high-rise.
import type { BuildingType, Check, Design, Floor, Mass, SiteInput, Use, ZoneInfo } from './types';
import * as g from './geom';
import { type XY } from './crs';
import { farLines, frontages, insetDistance, ringsLL, roadOf, type Site } from './site';
import { SECTION, lowRiseStoreys, sectionOf, storeyZ, type Plates } from './envelope';
import type { UseGate } from './zoning';

const SPACE_GROSS = 28; // m² of floor area per parking space, aisles included (#17)
const PAVED_LR = 0.25; // share of low-rise open space assumed paved (drive, drop-off)
const PAVED_HR = 0.15; // share of high-rise open space outside the fire ring assumed paved
const FIRE_RING = 6;
/** Tower plate limit (design assumption, not law); retail D2 is a large-format block with no tower. */
const TOWER_MAX: Record<BuildingType, number> = { office: 1200, condo: 1000, hotel: 1100, retail: Infinity };
/** The main use of each type's floors above the parking. */
const MAIN_USE: Record<BuildingType, Use> = { office: 'office', condo: 'residential', hotel: 'hotel', retail: 'retail' };
/** Types whose พ.5 gate counts operating area (ข้อ 4 พื้นที่ประกอบการ). */
const hasOperatingArea = (t: BuildingType) => t === 'office' || t === 'retail';
const MAX_BASEMENTS = 6;

const fmt = (v: number, d = 0) => v.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
const m2 = (v: number) => `${fmt(v)} m²`;

export const SRC = {
  far: 'Bangkok Plan 2013 ข้อ 22 ¶3 (๑) (พ.5 FAR 10:1), ข้อ 57 (bonuses together ≤ 20%); MR33 ข้อ 5 as replaced by MR50 ข้อ 7 (≤ 10:1 for high-rise/extra-large)',
  farOther: 'Bangkok Plan 2013 (zone FAR, Gazette table); MR33 ข้อ 5 (≤ 10:1 for high-rise/extra-large)',
  category: 'Building Control Act s.4 (high-rise: roof deck ≥ 23.00 m); MR33 ข้อ 1 (extra-large: ≥ 10,000 m²)',
  setbackLR: 'MR55 ข้อ 41 (road: 6 m from centreline if ROW < 10 m, ROW/10 if 10–20 m, 2 m if > 20 m); MR55 ข้อ 50 (3 m with openings); BMA 2544 ข้อ 55 (2 m clear band)',
  setbackHR: 'MR33 ข้อ 4 as replaced by MR50 ข้อ 7 (6.00 m from every boundary at every level, basements included; 8 m behind a ล.2 strip)',
  plane: 'MR55 ข้อ 44: height ≤ 2 × horizontal distance to the far side of the road',
  openSpace: 'Bangkok Plan 2013 ข้อ 22 ¶3 (๒) (OSR 3% × floor area, never below the building-control minimum); MR55 ข้อ 33 (largest floor: 30% residential, 10% other); BMA 2544 ข้อ 52(1)–(2)¹ (land: 30% residential, 10% other); MR33 ข้อ 6 (high-rise: the same land shares)',
  permeable: 'Bangkok Plan 2013 ข้อ 22 ¶3 (๒): at least 50% of the open space is permeable ground for planting',
  parking: 'MR7 ข้อ 3(1) (as amended by MR64); BMA 2544 ข้อ 84–85¹: office 1 per 60 m²; condominium 1 per unit ≥ 60 m²; hotel 10 for the first 30 rooms, then 1 per 5 rooms to 100, 1 per 10 above; department store 1 per 20 m²; large building 1 per 120 m² or the per-use sum, the larger',
  k90: 'BMA 2544 ข้อ 90¹: 15 or more spaces need an entrance on a public road ≥ 6 m wide',
  hrGate: 'MR33 ข้อ 2 as replaced by MR50 ข้อ 5: frontage ≥ 12 m on a public road with ROW ≥ 10 m (≥ 18 m above 30,000 m²), continuing to a road of that width',
  fire: 'MR33 ข้อ 3 as replaced by MR50 ข้อ 6: an uncovered 6.00 m fire-access road all round; MR69 truck and ambulance bays',
  eia: 'MoNRE EIA notification of 20 Dec 2566, annex 4, as amended by No. 2 (2568; RG 142 ตอนพิเศษ 260 ง, in force 1 Aug 2568): item 31 condominiums and item 30 hotels ≥ 80 units/rooms or ≥ 4,000 m²; item 27.2–27.3 retail and private office buildings that are high-rise (≥ 23 m) or extra-large (≥ 10,000 m²)',
  hotelOs: 'Hotel-building MR 2566 ข้อ 18 (10% of the largest floor), ข้อ 20(1) (high-rise: MR33 ข้อ 6(2), 10% of the land); BMA 2544 ข้อ 52¹ (10% of the land read as non-residential; 30% if a hotel is read as residential)',
};

export interface Ctx {
  input: SiteInput;
  site: Site;
  zone: ZoneInfo;
  farPlan: number; // plan FAR including bonus
  bonus: number;
  gate: UseGate;
  hrGate: { pass: boolean; check: Check; bestRow: number };
}

const isRes = (t: BuildingType) => t === 'condo';

/** R7: half the required open space is permeable; the strict switch uses the open space provided. */
const permeableReq = (c: Ctx, osReq: number, openSpace: number) => 0.5 * (c.input.toggles.permeableBasisProvided ? Math.max(osReq, openSpace) : osReq);

/**
 * Required open space: the largest of every rule that applies at once (E0).
 * - Plan OSR × floor area (zone clause; ข้อ 4).
 * - MR55 ข้อ 33: 30% of the largest floor for residential buildings (1), 10% for other buildings (2).
 * - BMA 2544 ข้อ 52(1)–(2)¹ (every building) and MR33 ข้อ 6 (high-rise/extra-large): 30% of the land for
 *   residential buildings, 10% for other buildings. The percentages are the same in both.
 */
function osRequired(c: Ctx, gfa: number, largest: number, hrxl: boolean) {
  const res = isRes(c.input.buildingType);
  const kind = res ? 'residential' : 'non-residential';
  const parts: [string, number][] = [
    [`OSR ${c.zone.osr}% × floor area`, (c.zone.osr / 100) * gfa],
    [`${res ? 30 : 10}% of the largest floor (${kind})`, (res ? 0.3 : 0.1) * largest],
    [`${res ? 30 : 10}% of the land (${kind}${hrxl ? ', high-rise' : ''})`, (res ? 0.3 : 0.1) * c.site.area],
  ];
  parts.sort((a, b) => b[1] - a[1]);
  return { req: parts[0][1], basis: parts[0][0] };
}

interface Programme { units: number; required: number; basis: string; mainArea: number }

/** BMA 2544 ข้อ 84(2)¹: 10 spaces for the first 30 rooms, 1 per 5 rooms to 100, then 1 per 10 rooms (fractions round up, ข้อ 85). */
export const hotelSpaces = (rooms: number) =>
  rooms <= 0 ? 0 : 10 + Math.ceil(Math.max(0, Math.min(rooms, 100) - 30) / 5) + Math.ceil(Math.max(0, rooms - 100) / 10);

/**
 * Parking required (register PK1–PK8). `mainArea` is the floor area of the main use (gross, as MR7 counts it).
 * The hotel programme is rooms, lobby and back-of-house only: function rooms (MR7 1 per 10 m² of hall) and
 * restaurants or shops (1 per 20 m²) would add to it.
 */
function parkingFor(c: Ctx, mainArea: number, nonParking: number, large: boolean): Programme {
  const t = c.input.buildingType;
  const units = t === 'condo' || t === 'hotel' ? Math.floor((mainArea * c.input.efficiency) / c.input.avgUnitNet) : 0;
  const perUse = t === 'office' ? Math.ceil(mainArea / 60)
    : t === 'retail' ? Math.ceil(mainArea / 20)
    : t === 'hotel' ? hotelSpaces(units)
    : c.input.avgUnitNet >= 60 ? units : 0;
  const large120 = large ? Math.ceil(nonParking / 120) : 0;
  const required = Math.max(perUse, large120);
  const perUseBasis: Record<BuildingType, string> = {
    office: `office: 1 per 60 m² of ${m2(mainArea)}`,
    retail: `department store: 1 per 20 m² of ${m2(mainArea)}`,
    hotel: `hotel: ${units} rooms → ${perUse}`,
    condo: c.input.avgUnitNet >= 60 ? `condominium: 1 per unit, ${units} units` : 'condominium units under 60 m²: none per unit',
  };
  const basis = required === large120 && large && large120 > perUse ? `large building: 1 per 120 m² of ${m2(nonParking)}` : perUseBasis[t];
  return { units, required, basis, mainArea };
}

/** The quantity a พ.5 gate counts: rooms (hotel) or operating area (office, retail). */
const gateAmount = (c: Ctx, units: number, operating: number) => (c.gate.measure === 'rooms' ? units : operating);
const gateText = (c: Ctx, v: number) => (c.gate.measure === 'rooms' ? `${v} rooms` : `operating area ${m2(v)}`);
const gateLimit = (c: Ctx) => (c.gate.measure === 'rooms' ? `≤ ${c.gate.threshold} rooms` : `≤ ${m2(c.gate.threshold)}`);

function k90Check(c: Ctx, required: number): Check {
  if (required < 15) return { id: 'k90', label: 'Car-park entrance road (ข้อ 90)', status: 'NA', value: `${required} spaces`, limit: 'applies from 15 spaces', source: SRC.k90 };
  const widest = Math.max(0, ...c.site.edges.map((e) => (roadOf(e)?.isPublic ? roadOf(e)!.rowNow : 0)));
  return {
    id: 'k90', label: 'Car-park entrance on a public road ≥ 6 m (ข้อ 90)', status: widest >= 6 ? 'PASS' : 'FAIL',
    value: widest ? `widest public road ${widest} m` : 'no public road edge', limit: '≥ 6.00 m', source: SRC.k90,
    note: widest >= 6 ? undefined : 'Fewer than 15 spaces, or an entrance from a public road at least 6 m wide, would pass.',
  };
}

function eiaCheck(c: Ctx, gfa: number, units: number, cat: Mass['category']): Check {
  const t = c.input.buildingType;
  const note = 'An EIA report must be approved before the construction permit.';
  if (t === 'condo' || t === 'hotel') {
    const need = units >= 80 || gfa >= 4000;
    const what = t === 'condo' ? 'units' : 'rooms';
    return { id: 'eia', label: `Environmental impact assessment (item ${t === 'condo' ? 31 : 30})`, status: 'INFO', value: need ? 'required' : 'not required', limit: `≥ 80 ${what} or ≥ 4,000 m²`, source: SRC.eia, note: need ? note : undefined };
  }
  // Items 27.2 (retail, department stores, shopping centres) and 27.3 (private offices): high-rise or extra-large
  // buildings in that use, the whole building or ≥ 10,000 m² of it.
  const need = cat !== 'small' && cat !== 'L';
  return {
    id: 'eia', label: `Environmental impact assessment (item ${t === 'office' ? '27.3, offices' : '27.2, retail'})`, status: 'INFO',
    value: need ? `required (${cat})` : 'not required (below high-rise and extra-large)',
    limit: 'high-rise (≥ 23 m) or extra-large (≥ 10,000 m²)', source: SRC.eia, note: need ? note : undefined,
  };
}

/** Open space check; a hotel passes cleanly only if it also meets the 30%-of-land reading of BMA 2544 ข้อ 52 (register OS5). */
function openSpaceCheck(c: Ctx, provided: number, os: { req: number; basis: string }, fixNote?: string): Check {
  const ok = provided >= os.req - 1e-6;
  const strict = c.input.buildingType === 'hotel' ? 0.3 * c.site.area : 0;
  const warn = ok && provided < strict - 1e-6;
  return {
    id: 'openspace', label: 'Open space', status: !ok ? 'FAIL' : warn ? 'WARN' : 'PASS', value: m2(provided),
    limit: `≥ ${m2(os.req)} (${os.basis})`, source: c.input.buildingType === 'hotel' ? SRC.hotelOs : SRC.openSpace,
    note: !ok ? fixNote : warn ? `Meets 10% of the land (hotel read as non-residential). If BMA 2544 ข้อ 52 is read as treating a hotel as residential, ${m2(strict)} (30% of the land) is needed: confirm with the BMA.` : undefined,
  };
}

function planeCheck(c: Ctx, top: number, cut: boolean): Check {
  const roads = frontages(c.site).filter((f) => f.road.isPublic);
  if (!roads.length) return { id: 'plane', label: '2:1 height plane', status: 'WARN', value: 'no public road edge marked', source: SRC.plane, note: 'Mark the road edges: without a road the plane cannot be checked.' };
  const corner = c.input.toggles.corner46Mode && new Set(roads.map((r) => r.road.rowNow)).size > 1;
  const governing = farLines(c.site, c.input.toggles.corner46Mode).roads.join(' and ');
  if (corner) {
    const widest = Math.max(...roads.map((r) => r.road.rowNow));
    const narrow = roads.filter((r) => r.road.rowNow < widest);
    const longest = Math.max(...narrow.map((r) => r.length));
    return {
      id: 'plane', label: '2:1 height plane, corner mode (ข้อ 46)', status: longest <= 60 + 1e-6 ? 'WARN' : 'FAIL', binding: cut,
      value: `top ${fmt(top, 2)} m measured from the far side of ${governing} only; narrow-road frontage ${fmt(longest, 1)} m`,
      limit: 'H ≤ 2 × D to the wider road; façade on the narrow road ≤ 60 m', source: 'MR55 ข้อ 44, 46 (corner plots)',
      note: longest <= 60 + 1e-6 ? 'Corner mode is an interpretation (switch); the strict default measures from every road.' : 'The façade along the narrower road exceeds 60 m, so ข้อ 46 cannot be used: switch corner mode off.',
    };
  }
  return {
    id: 'plane', label: '2:1 height plane from the far side of the road', status: 'PASS', binding: cut,
    value: `top ${fmt(top, 2)} m kept within 2 × distance to the far side of ${governing}`,
    limit: 'H ≤ 2 × D', source: SRC.plane, note: cut ? 'The plane steps the upper floors back from the road.' : undefined,
  };
}

function setbackCheck(c: Ctx, cat: 'LR' | 'HR'): Check {
  const byType = new Map<string, number>();
  for (const e of c.site.edges) {
    const label = roadOf(e) ? `road ${roadOf(e)!.rowNow} m` : e.input.type === 'waterway' ? 'waterway' : e.input.type === 'publicLand' ? 'public land' : 'neighbours';
    byType.set(label, Math.max(byType.get(label) ?? 0, insetDistance(e, cat, c.input.toggles)));
  }
  return {
    id: 'setbacks', label: cat === 'HR' ? 'Clear distance at every level (high-rise)' : 'Setbacks from every edge', status: 'PASS',
    value: [...byType].map(([k, v]) => `${k}: ${fmt(v, 2)} m`).join(' · '), limit: 'Euclidean, every level',
    source: cat === 'HR' ? SRC.setbackHR : SRC.setbackLR,
  };
}

const mkFloor = (level: number, z0: number, z1: number, use: Use, geom: g.G): Floor => ({ level, z0, z1, use, rings: ringsLL(geom), area: g.area(geom) });

export function category(deck: number, area: number): Mass['category'] {
  const hr = deck >= 23 - 1e-9;
  const xl = area >= 10_000 - 1e-9;
  if (hr && xl) return 'HR+XL';
  if (hr) return 'HR';
  if (xl) return 'XL';
  return area > 2000 || (deck >= 15 && area > 1000) ? 'L' : 'small';
}

// ------------------------------------------------------------------ D1 low-rise

export function lowRiseDesign(c: Ctx, pl: Plates): Design {
  const t = c.input.toggles;
  const site = c.site.area;
  const capFar = c.farPlan * site;
  const cap = Math.min(capFar, 9_999); // stays below extra-large, so high-rise law never applies
  // Plates per storey (top storey at the parapet); the roof core must fit at H_top.
  const sec = sectionOf(c.input.buildingType, 'LR');
  const nMax = lowRiseStoreys(sec);
  const plates: g.G[] = [];
  for (let i = 0; i < nMax; i++) {
    const { z1 } = storeyZ(sec, i);
    const last = i === nMax - 1;
    const p = pl.at(last ? z1 + SECTION.parapet : z1);
    if (g.area(p) < 20) break;
    plates.push(p);
  }
  while (plates.length && g.area(pl.at(storeyZ(sec, plates.length - 1).z1 + SECTION.core)) < 16) plates.pop();
  const n = plates.length;
  if (!n) return blocked('D1', 'Low-rise', [{ id: 'fit', label: 'Buildable area', status: 'FAIL', value: 'no storey fits inside the setbacks', source: SRC.setbackLR, note: 'A larger or wider plot, or a wider road, would leave room for a building.' }]);

  const shrinkCache = new Map<string, g.G>();
  const footprints = (d: number) => plates.map((p, i) => {
    if (d <= 0) return p;
    const key = `${i}:${d.toFixed(3)}`;
    let fp = shrinkCache.get(key);
    if (!fp) { fp = g.buffer(p, -d, 2); shrinkCache.set(key, fp); }
    return fp;
  });

  const evalAt = (d: number) => {
    const fps = footprints(d);
    const areas = fps.map(g.area);
    const deckIdx = areas.findLastIndex((a) => a >= 20);
    const used = areas.slice(0, deckIdx + 1);
    const total = used.reduce((s, a) => s + a, 0);
    if (!used.length) {
      // Nothing left is within every limit: keeps the bisection's predicate monotone in d.
      const prog = parkingFor(c, 0, 0, false);
      return { fps, used, total: 0, counted: 0, deck: 0, large: false, k: 0, parking: 0, prog, coverage: 0, os: { req: 0, basis: '' }, openSpace: site, permeable: site, operating: 0, ok: true };
    }
    const deck = storeyZ(sec, deckIdx).z1;
    const large = total > 2000 || (deck >= 15 && total > 1000);
    // Parking floors from L2 upward, as few as cover the requirement. Retail sells on L1 too.
    const l1Main = c.input.buildingType === 'retail' ? used[0] : 0;
    let best: { k: number; parking: number; prog: Programme } | null = null;
    for (let k = 0; k < used.length; k++) {
      const parking = used.slice(1, 1 + k).reduce((s, a) => s + a, 0);
      const main = l1Main + used.slice(1 + k).reduce((s, a) => s + a, 0);
      const prog = parkingFor(c, main, total - parking, large);
      best = { k, parking, prog };
      if (Math.floor(parking / SPACE_GROSS) >= prog.required) break;
    }
    const counted = t.excludeParkingFromFAR ? total - best!.parking : total;
    const coverage = areas[0] ?? 0;
    const os = osRequired(c, counted, Math.max(0, ...used), false);
    const openSpace = site - coverage;
    const permeable = openSpace * (1 - PAVED_LR);
    const operating = hasOperatingArea(c.input.buildingType) ? total - (t.excludeParkingFromOperatingArea ? best!.parking : 0) : 0;
    const ok = counted <= cap + 1e-6 && total < 10_000 && coverage <= site - os.req + 1e-6 && permeable >= permeableReq(c, os.req, openSpace) - 1e-6
      && (!c.gate.applies || c.gate.pass || gateAmount(c, best!.prog.units, operating) <= c.gate.threshold);
    return { fps, used, total, counted, deck, large, k: best!.k, parking: best!.parking, prog: best!.prog, coverage, os, openSpace, permeable, operating, ok };
  };

  let d = 0;
  let r = evalAt(0);
  if (!r.ok) {
    let lo = 0;
    let hi = 40;
    for (let it = 0; it < 10; it++) {
      const mid = (lo + hi) / 2;
      if (evalAt(mid).ok) hi = mid; else lo = mid;
    }
    d = hi;
    r = evalAt(d);
  }

  const floors: Floor[] = r.used.map((_, i) => {
    const { z0, z1 } = storeyZ(sec, i);
    const use: Use = i === 0 ? (c.input.buildingType === 'retail' ? 'retail' : 'lobby') : i <= r.k ? 'parking' : MAIN_USE[c.input.buildingType];
    return mkFloor(i + 1, z0, z1, use, r.fps[i]);
  });
  const mass: Mass = { id: 'A', floors, deckHeight: r.deck, topHeight: r.deck + SECTION.core, area: r.total, category: category(r.deck, r.total) };
  const spaces = Math.floor(r.parking / SPACE_GROSS);
  const binding = r.counted >= capFar * 0.999 ? 'far' : r.total >= 9_990 ? 'xl' : ''; // within 0.1% of the cap
  const planeCut = r.used.some((_, i) => g.area(plates[i]) < g.area(pl.base) - 0.5);

  const checks: Check[] = [
    {
      id: 'category', label: 'Stays below high-rise and extra-large', status: r.deck < 23 && r.total < 10_000 ? 'PASS' : 'FAIL', binding: binding === 'xl',
      value: `deck ${fmt(r.deck, 2)} m · ${m2(r.total)}`, limit: 'deck < 23.00 m, area < 10,000 m²', source: SRC.category,
      note: binding === 'xl' ? 'The 10,000 m² extra-large threshold limits this design, not FAR.' : undefined,
    },
    {
      id: 'far', label: 'Floor area ratio (FAR)', status: r.counted <= capFar + 1e-6 ? 'PASS' : 'FAIL', binding: binding === 'far',
      value: `${fmt(r.counted / site, 2)} : 1 (${m2(r.counted)})`, limit: `≤ ${fmt(c.farPlan, 2)} : 1 (${m2(capFar)})`, source: c.zone.code === 'พ.5' ? SRC.far : SRC.farOther,
      note: t.excludeParkingFromFAR ? 'Parking excluded from FAR (assumption switch).' : undefined,
    },
    setbackCheck(c, 'LR'),
    planeCheck(c, r.deck + SECTION.core, planeCut),
    openSpaceCheck(c, r.openSpace, r.os, 'A smaller ground floor would leave the required open space.'),
    {
      id: 'permeable', label: 'Permeable planted area', status: r.permeable >= permeableReq(c, r.os.req, r.openSpace) - 1e-6 ? 'PASS' : 'FAIL',
      value: `${m2(r.permeable)} (open space less ${PAVED_LR * 100}% paving)`, limit: `≥ ${m2(permeableReq(c, r.os.req, r.openSpace))}`, source: SRC.permeable,
    },
    c.gate.applies
      ? (() => {
        const amt = gateAmount(c, r.prog.units, r.operating);
        const under = amt <= c.gate.threshold;
        return { ...c.gate.check, id: 'use-gate', status: under ? 'PASS' : c.gate.pass ? c.gate.check.status : 'FAIL', value: gateText(c, amt), limit: under ? gateLimit(c) : c.gate.pass ? 'gate met' : gateLimit(c), note: under ? undefined : c.gate.check.note } as Check;
      })()
      : c.gate.check,
    {
      id: 'parking', label: 'Parking spaces', status: spaces >= r.prog.required ? 'PASS' : 'FAIL',
      value: `${spaces} provided on ${r.k} floor${r.k === 1 ? '' : 's'}`, limit: `≥ ${r.prog.required} (${r.prog.basis})`, source: SRC.parking,
      note: spaces >= r.prog.required ? undefined : 'More parking floors or a basement would be needed.',
    },
    k90Check(c, r.prog.required),
    eiaCheck(c, r.total, r.prog.units, mass.category),
  ];
  const status = checks.some((k) => k.status === 'FAIL') ? 'FAIL' : 'PASS';
  return {
    id: 'D1', name: 'Low-rise', status, masses: [mass], checks,
    totals: {
      gfa: r.total, far: r.counted / site, useGfa: r.total - r.parking, parkingGfa: r.parking, operatingArea: r.operating, units: r.prog.units,
      parkingRequired: r.prog.required, coverage: r.coverage, openSpace: r.openSpace, openSpaceRequired: r.os.req,
      permeable: r.permeable, permeableRequired: permeableReq(c, r.os.req, r.openSpace),
    },
  };
}

function blocked(id: 'D1' | 'D2', name: string, checks: Check[]): Design {
  return {
    id, name, status: 'NOT_PERMITTED', masses: [], checks,
    totals: { gfa: 0, far: 0, useGfa: 0, parkingGfa: 0, operatingArea: 0, units: 0, parkingRequired: 0, coverage: 0, openSpace: 0, openSpaceRequired: 0, permeable: 0, permeableRequired: 0 },
  };
}
export const notPermitted = blocked;

// ------------------------------------------------------------------ D2 high-rise

/** A square of side s centred on c, turned to the direction u. */
function square(cx: XY, s: number, u: XY): g.G {
  const h = s / 2;
  const v: XY = [-u[1], u[0]];
  const pts: XY[] = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => [cx[0] + u[0] * a + v[0] * b, cx[1] + u[1] * a + v[1] * b] as XY);
  return g.polygon(pts);
}

/** E4 access strip and E6 details: truck bay, ambulance bay, roof clear area (MR33 ข้อ 2–3 as replaced by MR50; MR33 ข้อ 22 as amended by MR69). */
function fireDetails(c: Ctx, podium: g.G, ring: g.G, top: g.G): Check[] {
  // Room for a 3 × 10 m uncovered truck bay beside the band: a 1.5 m-shrunk remainder at least 7 m long.
  const outside = g.difference(c.site.poly, g.union(podium, ring));
  const core = g.buffer(outside, -1.5, 2);
  const bayFits = g.polygonsOf(core).some((p) => {
    const e = p.getEnvelopeInternal();
    return Math.hypot(e.getWidth(), e.getHeight()) >= 7;
  });
  const r = g.inscribedRadius(top);
  return [
    {
      id: 'access-strip', label: '12 m access strip from the frontage to the fire band', status: 'PASS',
      value: 'the setback band along the qualifying frontage stays unbuilt', limit: '12.00 m wide, own land, uncovered', source: 'MR33 ข้อ 2 ¶3 as replaced by MR50 ข้อ 5; OCS 101/2543',
      note: 'Assumes the frontage land is owned and stays unbuilt (05 §4: user confirms).',
    },
    {
      id: 'truck-bay', label: 'Fire truck bay beside the band (3.00 × 10.00 m, uncovered)', status: bayFits ? 'PASS' : 'WARN',
      value: bayFits ? 'room found outside the band (approximate test)' : 'no clear 3 × 10 m area outside the band', source: 'MR69 (amending MR33 ข้อ 22)',
      note: bayFits ? undefined : 'A smaller podium, or a bay placed at the band inlet on the frontage, would make room; check in detailed design.',
    },
    { id: 'ambulance-bay', label: 'Ambulance bay (2.40 × 7.00 m, 2.85 m clear) within a 60 m walk', status: 'INFO', value: 'left for detailed design', source: 'MR69 (amending MR33 ข้อ 22)' },
    {
      id: 'roof-area', label: 'Clear 10 × 10 m area on the roof', status: r >= 7.08 ? 'PASS' : r >= 5 ? 'WARN' : 'FAIL',
      value: `largest circle in the top floor: ${fmt(2 * r, 1)} m across`, limit: 'a 10.00 m square (needs ≥ 14.2 m across to be sure)', source: 'MR33 ข้อ 29 (as amended)',
      note: r >= 7.08 ? undefined : 'The top floor may be too narrow for the roof rescue area; widen the tower or stop it lower.',
    },
  ];
}

export function highRiseDesign(c: Ctx, pl: Plates): { design: Design; fireRing?: g.G } {
  const t = c.input.toggles;
  const site = c.site.area;
  if (!c.hrGate.pass) return { design: blocked('D2', 'High-rise', [c.hrGate.check]) };

  let farHR = c.farPlan;
  const farChecks: Partial<Check> = {};
  if (c.farPlan > 10) {
    if (t.enforceFar10ForHighRise) { farHR = 10; farChecks.note = 'MR33 ข้อ 5 caps high-rise and extra-large buildings at 10:1; the plan bonus above 10 is not used (switch to allow it with a warning).'; }
    else { farChecks.status = 'WARN'; farChecks.note = 'Plan FAR above 10:1 allowed by the switch: MR33 ข้อ 5 caps high-rise at 10:1 (precedent: Noble Wireless 11.97).'; }
  }
  const capFar = farHR * site;
  const cap30 = c.hrGate.bestRow < 18 ? 30_000 : Infinity;
  const cap = Math.min(capFar, cap30);

  // Podium (L1 lobby 4.50 m, L2–L3 parking) inside the 6 m inset; shrink it for open space.
  const sec = sectionOf(c.input.buildingType, 'HR');
  const podTop = storeyZ(sec, 2).z1;
  const podPlate = pl.at(podTop);
  if (g.area(podPlate) < 100) return { design: blocked('D2', 'High-rise', [c.hrGate.check, { id: 'fit', label: 'Buildable area inside 6 m', status: 'FAIL', value: m2(g.area(podPlate)), limit: '≥ 100 m²', source: SRC.setbackHR, note: 'The 6 m clear distance leaves too little room on this plot.' }]) };
  const hrxlOs = (gfa: number, largest: number) => osRequired(c, gfa, largest, true);
  const podiumAt = (d: number) => (d > 0 ? g.buffer(podPlate, -d, 2) : podPlate);
  const ringOf = (pod: g.G) => g.intersection(g.difference(g.buffer(pod, FIRE_RING, 4), pod), c.site.poly);
  const permeableOf = (pod: g.G) => Math.max(0, (site - g.area(pod) - g.area(ringOf(pod))) * (1 - PAVED_HR));
  const podOk = (d: number) => {
    const pod = podiumAt(d);
    const os = hrxlOs(cap, g.area(pod));
    return site - g.area(pod) >= os.req - 1e-6 && permeableOf(pod) >= permeableReq(c, os.req, site - g.area(pod)) - 1e-6;
  };
  let dPod = 0;
  if (!podOk(0)) {
    let lo = 0, hi = 30;
    for (let it = 0; it < 10; it++) { const mid = (lo + hi) / 2; if (podOk(mid)) hi = mid; else lo = mid; }
    dPod = hi;
  }
  const podium = podiumAt(dPod);
  const aPod = g.area(podium);

  // Tower: ≤ 1,200 m² (office), 1,100 m² (hotel) or 1,000 m² (condo), centred on the inscribed circle of the
  // highest plate that still fits it, turned to the main road; storeys added to the target. Retail is a
  // large-format block instead: every storey is the podium plate, cut by the 2:1 plane.
  const largeFormat = c.input.buildingType === 'retail';
  const amax = largeFormat ? aPod : TOWER_MAX[c.input.buildingType];
  let towerBase = podium;
  if (!largeFormat) {
    const fitsAt = (z: number) => g.area(g.intersection(pl.at(z), podium)) >= amax;
    let zRef = podTop;
    if (fitsAt(podTop)) {
      let lo = podTop, hi = podTop + 600;
      for (let it = 0; it < 8; it++) { const mid = (lo + hi) / 2; if (fitsAt(mid)) lo = mid; else hi = mid; }
      zRef = lo;
    }
    const refPlate = g.intersection(pl.at(zRef), podium);
    const center = g.inscribedCenter(g.polygonsOf(refPlate).sort((a, b) => g.area(b) - g.area(a))[0] ?? podium, 0.5);
    const mainRoad = c.site.edges.filter((e) => roadOf(e)?.isPublic).sort((a, b) => b.len - a.len)[0];
    const sq = square(center, Math.sqrt(amax), mainRoad ? mainRoad.dir : [1, 0]);
    towerBase = g.intersection(sq, podium);
  }

  const podFloors = [0, 1, 2].map((i) => ({ ...storeyZ(sec, i), area: aPod }));
  const basementPlate = pl.base; // 6 m inset applies below ground too (E5)
  const aB = g.area(basementPlate);
  const spacesPerB = Math.floor(aB / SPACE_GROSS);
  const podSpaces = Math.floor((2 * aPod) / SPACE_GROSS);

  const tower: { z0: number; z1: number; geom: g.G; area: number }[] = [];
  const l1Main = largeFormat ? aPod : 0; // retail sells on L1
  let state = { nB: 0, prog: parkingFor(c, l1Main, aPod, true), total: 3 * aPod, counted: 3 * aPod, parking: 2 * aPod, operating: 0 };
  const minTower = Math.max(150, 0.3 * amax);
  let stopReason = 'plate';
  for (let j = 3; j < 120; j++) {
    const { z0, z1 } = storeyZ(sec, j);
    const geom = g.intersection(towerBase, pl.at(z1 + SECTION.parapet));
    const a = g.area(geom);
    if (a < minTower) { stopReason = 'plane'; break; }
    const main = tower.reduce((s, f) => s + f.area, 0) + a;
    const nonParkingGuess = aPod + main;
    const prog = parkingFor(c, main + l1Main, nonParkingGuess, true);
    const nB = Math.max(0, Math.ceil(Math.max(0, prog.required - podSpaces) / Math.max(1, spacesPerB)));
    if (nB > MAX_BASEMENTS) { stopReason = 'parking'; break; }
    const parking = 2 * aPod + nB * aB;
    const total = aPod + main + parking;
    const counted = t.excludeParkingFromFAR ? total - parking : total;
    const operating = hasOperatingArea(c.input.buildingType) ? aPod + main + (t.excludeParkingFromOperatingArea ? 0 : parking) : 0;
    if (counted > cap + 1e-6) { stopReason = counted > capFar ? 'far' : '30k'; break; }
    if (c.gate.applies && !c.gate.pass && gateAmount(c, prog.units, operating) > c.gate.threshold) { stopReason = 'use'; break; }
    tower.push({ z0, z1, geom, area: a });
    state = { nB, prog, total, counted, parking, operating };
  }
  // The roof core must clear the plane at H_top.
  while (tower.length && g.area(g.intersection(towerBase, pl.at(tower[tower.length - 1].z1 + SECTION.core))) < 16) tower.pop();
  if (tower.length) {
    const main = tower.reduce((s, f) => s + f.area, 0);
    const prog = parkingFor(c, main + l1Main, aPod + main, true);
    const nB = Math.max(0, Math.ceil(Math.max(0, prog.required - podSpaces) / Math.max(1, spacesPerB)));
    const parking = 2 * aPod + nB * aB;
    const total = aPod + main + parking;
    state = { nB, prog, total, counted: t.excludeParkingFromFAR ? total - parking : total, parking, operating: hasOperatingArea(c.input.buildingType) ? aPod + main + (t.excludeParkingFromOperatingArea ? 0 : parking) : 0 };
  }

  const floors: Floor[] = [];
  for (let b = state.nB; b >= 1; b--) floors.push(mkFloor(-b, -3 * b, -3 * (b - 1), 'parking', basementPlate)); // B1 = level −1
  podFloors.forEach((f, i) => floors.push(mkFloor(i + 1, f.z0, f.z1, i === 0 ? (largeFormat ? 'retail' : 'lobby') : 'parking', podium)));
  const mainUse: Use = MAIN_USE[c.input.buildingType];
  tower.forEach((f, j) => floors.push(mkFloor(j + 4, f.z0, f.z1, mainUse, f.geom)));
  const deck = floors[floors.length - 1].z1;
  const mass: Mass = { id: 'T', floors, deckHeight: deck, topHeight: deck + SECTION.core, area: state.total, category: category(deck, state.total) };

  const largest = Math.max(aPod, aB);
  const os = hrxlOs(state.counted, largest);
  const ring = ringOf(podium);
  const openSpace = site - aPod;
  const permeable = permeableOf(podium);
  const permReq = permeableReq(c, os.req, openSpace);
  const spaces = podSpaces + state.nB * spacesPerB;
  const planeCut = tower.some((f) => f.area < g.area(towerBase) - 0.5);

  const capNote: Record<string, string> = {
    far: 'FAR is the binding limit.',
    '30k': 'Above 30,000 m² the road must be ≥ 18 m wide (MR33 ข้อ 2); this design stops at 30,000 m².',
    use: `The พ.5 ${c.input.buildingType} gate caps this design at ${c.gate.measure === 'rooms' ? `${c.gate.threshold} rooms` : `${m2(c.gate.threshold)} of operating area`} here.`,
    plane: 'The 2:1 plane and the setbacks leave no more tower floors.',
    parking: `More than ${MAX_BASEMENTS} basement levels would be needed for the parking.`,
    plate: '',
  };
  const checks: Check[] = [
    c.hrGate.check,
    {
      id: 'far', label: 'Floor area ratio (FAR)', status: farChecks.status ?? (state.counted <= capFar + 1e-6 ? 'PASS' : 'FAIL'), binding: stopReason === 'far',
      value: `${fmt(state.counted / site, 2)} : 1 (${m2(state.counted)})`, limit: `≤ ${fmt(farHR, 2)} : 1 (${m2(capFar)})`,
      source: c.zone.code === 'พ.5' ? SRC.far : SRC.farOther, note: farChecks.note ?? (stopReason !== 'far' && capNote[stopReason] ? capNote[stopReason] : undefined),
    },
    {
      id: 'category', label: 'Building category', status: 'INFO', value: `${mass.category} · deck ${fmt(deck, 2)} m · ${m2(state.total)}`,
      limit: 'high-rise from 23.00 m; extra-large from 10,000 m²', source: SRC.category,
    },
    setbackCheck(c, 'HR'),
    { id: 'fire-ring', label: '6 m fire-access band around the podium', status: 'PASS', value: `${m2(g.area(ring))} kept uncovered`, limit: '≥ 6.00 m wide, uncovered, outside planted strips', source: SRC.fire },
    ...fireDetails(c, podium, ring, tower.length ? tower[tower.length - 1].geom : podium),
    planeCheck(c, deck + SECTION.core, planeCut),
    openSpaceCheck(c, openSpace, os),
    {
      id: 'permeable', label: 'Permeable planted area (outside the fire band)', status: permeable >= permReq - 1e-6 ? 'PASS' : 'FAIL',
      value: `${m2(permeable)} (open space less the fire band and ${PAVED_HR * 100}% paving)`, limit: `≥ ${m2(permReq)}`, source: SRC.permeable,
      note: permeable >= permReq - 1e-6 ? undefined : 'The fire band is paved; a smaller podium would leave more planted ground.',
    },
    c.gate.applies
      ? { ...c.gate.check, id: 'use-gate', binding: stopReason === 'use', status: c.gate.pass ? c.gate.check.status : gateAmount(c, state.prog.units, state.operating) <= c.gate.threshold + 1e-6 ? 'WARN' : 'FAIL', value: `${gateText(c, gateAmount(c, state.prog.units, state.operating))}${c.gate.pass ? '' : ' (capped)'}`, limit: c.gate.pass ? 'gate met' : gateLimit(c) }
      : c.gate.check,
    {
      id: 'parking', label: 'Parking spaces', status: spaces >= state.prog.required ? 'PASS' : 'FAIL',
      value: `${spaces} provided (podium ${podSpaces}${state.nB ? ` + ${state.nB} basement level${state.nB > 1 ? 's' : ''}` : ''})`,
      limit: `≥ ${state.prog.required} (${state.prog.basis})`, source: SRC.parking,
    },
    k90Check(c, state.prog.required),
    eiaCheck(c, state.total, state.prog.units, mass.category),
  ];
  const status = checks.some((k) => k.status === 'FAIL') ? 'FAIL' : 'PASS';
  return {
    fireRing: ring,
    design: {
      id: 'D2', name: 'High-rise', status, masses: [mass], checks,
      totals: {
        gfa: state.total, far: state.counted / site, useGfa: state.total - state.parking, parkingGfa: state.parking, operatingArea: state.operating,
        units: state.prog.units, parkingRequired: state.prog.required, coverage: aPod, openSpace, openSpaceRequired: os.req, permeable, permeableRequired: permReq,
      },
    },
  };
}
