// evaluate(): the engine entry point (06 §3, §4). Pure: no DOM, no React.
import type { Bonuses, Check, EngineData, EvalOutput, PlotIssue, SiteInput, BuildingType } from './types';
import { toLL } from './crs';
import * as g from './geom';
import { buildSite, frontages, ringsLL, roadOf, wideningOf, wideningStrip, type Site } from './site';
import { lookupZone, stationDisplayRings, useGate } from './zoning';
import { highRiseEnvelope, lowRiseEnvelope, makePlates } from './envelope';
import { highRiseDesign, lowRiseDesign, notPermitted, SRC, type Ctx } from './designs';

export const LAW_BANNER = 'Law checked to 13 Dec 2026: the 2013 Bangkok Comprehensive Plan as amended by the BMA ordinance of Mar 2026 (factory items only); building law (MR55, MR33, MR7, the 2023 hotel-building MR, the BMA 2544 ordinance) with no amendment found after its June 2026 consolidation; the EIA notification as amended in Jul 2025. The Royal Gazette could not be searched directly after June 2026. Drafts (plan revision 4, the MR33 amendment) are not modelled.';

function empty(issue: PlotIssue, t0: number): EvalOutput {
  return {
    ok: false, issue, siteArea: 0,
    zone: { code: '', subzone: '', far: 0, osr: 0, verifiedZone: false, shares: [], nearEdge: false },
    banners: [], siteChecks: [], envelopes: [], overlays: { insetZones: [] }, designs: [], assumptions: [], timingMs: performance.now() - t0,
  };
}

/**
 * Plan FAR bonus b = min(0.20, Σ bonuses) (ข้อ 52, 55–57; R14, #10):
 * - green building level 1–4: 5 / 10 / 15 / 20%;
 * - rainwater retention V m³: none below land/50 m³, else 5% per land/50 m³ (linear: an interpretation);
 * - affordable housing (condominiums only): bonus floor area 4 × the qualifying area.
 */
export function bonusOf(b: Bonuses, land: number, far: number, type: BuildingType): number {
  let s = 0;
  if (b.greenLevel) s += [0, 0.05, 0.1, 0.15, 0.2][b.greenLevel];
  if (b.retentionM3) {
    const unit = land / 50;
    if (b.retentionM3 >= unit) s += Math.min(0.2, (0.05 * b.retentionM3) / unit);
  }
  if (b.affordableArea && type === 'condo' && far > 0) s += (4 * b.affordableArea) / (far * land);
  return Math.min(0.2, s);
}

/** E4: frontage ≥ 12 m on a public road of ROW ≥ 10 m, continuing to a road of that width. */
function hrGate(site: Site): Ctx['hrGate'] {
  const roads = frontages(site).filter((f) => f.road.isPublic);
  const ok = roads.filter((f) => f.length >= 12 && f.road.rowNow >= 10 && f.road.continuityConfirmed);
  const best = (ok.length ? ok : roads).sort((a, b) => b.road.rowNow - a.road.rowNow || b.length - a.length)[0];
  const pass = ok.length > 0;
  const name = best?.road.name ?? 'the road';
  const near = best && (Math.abs(best.road.rowNow - 10) <= 0.5 || Math.abs(best.road.rowNow - 18) <= 0.5);
  let note: string | undefined;
  if (!pass) {
    note = !best
      ? 'No public road edge is marked. A public road of ROW ≥ 10 m with ≥ 12 m of frontage is needed for any high-rise or extra-large building.'
      : best.road.rowNow < 10
        ? `${name} is ${best.road.rowNow} m wide: a high-rise needs a public road of ROW ≥ 10 m (a wider road, or land fronting one, would pass). The low-rise design stays below 23 m and 10,000 m² instead.`
        : best.length < 12
          ? `Only ${best.length.toFixed(1)} m of frontage on ${name}; at least 12 m is needed.`
          : `Confirm that ${name} continues at ROW ≥ 10 m to a road at least as wide (edge list).`;
  } else if (near) {
    note = 'The ROW is within 0.5 m of a threshold: confirm it with the district office (the Ashton Asoke case turned on access width).';
  } else if (best.road.rowNow < 18) {
    note = `${name} is under 18 m, so each building is limited to 30,000 m².`;
  }
  return {
    pass,
    bestRow: pass ? Math.max(...ok.map((f) => f.road.rowNow)) : 0,
    check: {
      id: 'hr-gate', label: 'High-rise road access (MR33 ข้อ 2)', status: pass ? (near ? 'WARN' : 'PASS') : 'FAIL',
      value: best ? `${name}: ROW ${best.road.rowNow} m, frontage ${best.length.toFixed(1)} m${best.road.continuityConfirmed ? '' : ', continuity not confirmed'}` : 'no public road edge',
      limit: 'frontage ≥ 12 m on ROW ≥ 10 m (≥ 18 m above 30,000 m²)', source: SRC.hrGate, note,
    },
  };
}

const THRESHOLDS = [6, 10, 12, 16, 18, 30];

function siteChecks(site: Site, ctx: Pick<Ctx, 'zone'>, stationResult: string): Check[] {
  const out: Check[] = [];
  const z = ctx.zone;
  out.push({
    id: 'zone', label: `Zone ${z.subzone || z.code}`, status: z.nearEdge ? 'WARN' : z.verifiedZone ? 'PASS' : 'INFO',
    value: `FAR ${z.far} : 1 · OSR ${z.osr}%`, limit: z.shares.length > 1 ? z.shares.map((s) => `${s.subzone} ${(s.share * 100).toFixed(0)}%`).join(', ') : undefined,
    source: 'Bangkok Plan 2013 zone map (BMA layer) and Gazette table (ข้อ 7–33)',
    note: z.nearEdge ? 'The plot is on or within 2 m of a zone boundary: each part follows its own zone; confirm the boundary with the BMA.' : undefined,
  });
  out.push({
    id: 'site-area', label: 'Site area', status: site.area > 20_000 ? 'WARN' : 'INFO', value: `${site.area.toLocaleString('en-US', { maximumFractionDigits: 0 })} m² (${(site.area / 1600).toFixed(2)} rai)`,
    source: 'Measured in UTM 47N (MR33 ข้อ 1: the land under the permit)', note: site.area > 20_000 ? 'Large site: check plan clauses for sites of 5 rai or more (retention ≥ 5%, ข้อ 42).' : undefined,
  });
  const roads = site.edges.filter((e) => roadOf(e));
  if (!roads.length) out.push({ id: 'no-road', label: 'Road edges', status: 'WARN', value: 'none marked', source: 'E1 inputs', note: 'Mark at least one edge as a road in the edge list: access, setbacks and the height plane depend on it.' });
  for (const e of roads) {
    const W = roadOf(e)!.rowNow;
    const th = THRESHOLDS.find((x) => Math.abs(W - x) <= 0.5);
    if (th) out.push({ id: `row-${e.i}`, label: `Edge ${e.i + 1}: ROW near the ${th} m threshold`, status: 'WARN', value: `${W} m`, limit: `${th} m`, source: 'Decision #13: widths from the BMA register', note: 'Within 0.5 m of a legal threshold: confirm the surveyed ROW with the district office.' });
  }
  for (const e of roads) {
    const s = wideningOf(e);
    if (s > 0) out.push({ id: `widening-${e.i}`, label: `Edge ${e.i + 1}: planned widening to ${roadOf(e)!.rowPlanned} m`, status: 'WARN', value: `${s.toFixed(2)} m strip`, source: 'Bangkok Plan 2013 ข้อ 45; decision #19', note: 'The strip is no-build and setbacks run from the planned line. The gates still use the current ROW.' });
  }
  const strips = [...new Set(roads.filter((e) => roadOf(e)!.listedL2).map((e) => roadOf(e)!.name ?? `edge ${e.i + 1}`))];
  if (strips.length) out.push({ id: 'l2', label: 'ล.2 planted strip (2 m) along the road', status: 'INFO', value: strips.join(', '), source: 'Bangkok Plan 2013 ข้อ 40(1); decision #20', note: 'On by default for main roads; the list of ล.2 roads is not verified. Untick it in the edge list if the road is not listed.' });
  out.push({ id: 'station', label: 'Rail station within 500 m (ข้อ 37)', status: 'INFO', value: stationResult, source: 'BMA station points; OSM platform outlines (ODbL). Measured from platform outlines.' });
  return out;
}

const ASSUMPTIONS = [
  'Plot edges are the legal boundaries; a road edge is the road boundary and the far side is the edge plus the ROW (#13).',
  'Road widths come from the BMA register copy and must be confirmed with the district office (#13, #24).',
  'Setbacks are Euclidean distance zones from every edge at every level; façades have windows, so 3 m from neighbours (#15).',
  'The 2:1 plane is measured from the far side of the nearest marked public road (strict reading; corner modes not applied) (#14).',
  'Floor area counts every floor, parking and basements included; the uncovered roof deck and stair housing are excluded (#9).',
  'Storeys use the legal minimum floor-to-floor height (MR55 ข้อ 22): office 3.00 m, residential and hotel rooms 2.60 m, retail sales floors 3.50 m; real designs usually build taller storeys. The ground storey is assumed 3.30 m (low-rise) or 4.50 m (high-rise), at least 3.50 m for a hotel lobby or retail. Low-rise keeps the roof deck below 23 m: office 7 storeys (21.30 m), condominium 8 (21.50 m), hotel 8 (21.70 m), retail 6 (21.00 m). High-rise podium of 3 storeys (#18, D10).',
  'Parking: 28 m² of floor area per space; office 1 per 60 m², department store 1 per 20 m², hotel by rooms (BMA 2544 ข้อ 84(2)), large buildings 1 per 120 m², the larger applies; extra parking goes to basements (#17). The hotel programme is rooms, lobby and back-of-house: function rooms, restaurants and shops would add parking (MR7, as amended by MR64).',
  'Yields (assumptions): condominium 75% efficiency, 35 m² average unit; hotel 65% of the room floors as rooms of 32 m² including the bathroom; office 80% net; retail 70% net. Retail above the podium is one large-format block, not a tower (#18).',
  'Permeable area = open space outside the fire band, less 25% (low-rise) or 15% (high-rise) assumed paving (#16).',
  'The พ.5 gates (office and retail by operating area, parking included; hotel by rooms) are tested on the whole plot: road class 12, or 16 for retail (ข้อ 36), or the 500 m line from platform outlines (ข้อ 37); stations in service only (#11, #12).',
  'Existing buildings on the plot are assumed demolished.',
];

export function evaluate(input: SiteInput, data: EngineData): EvalOutput {
  const t0 = performance.now();
  try {
    return run(input, data, t0);
  } catch (e) {
    if (e instanceof g.GeometryError) return empty({ kind: 'degenerate', message: 'Plot too degenerate to evaluate: simplify it.' }, t0);
    console.error(e);
    return empty({ kind: 'degenerate', message: `Could not evaluate this plot (${(e as Error).message}). Simplify it.` }, t0);
  }
}

function run(input: SiteInput, data: EngineData, t0: number): EvalOutput {
  const { site, issue } = buildSite(input);
  if (!site) return empty(issue!, t0);
  const t = input.toggles;
  const zr = lookupZone(site, data.zones, input.zoneOverride);
  const banners = [LAW_BANNER, ...zr.flags];
  if (zr.info.code && zr.info.code !== 'พ.5') banners.push(`Zone ${zr.info.subzone}: evaluated with the Gazette FAR and OSR, but not checked to the same depth as พ.5.`);
  if (zr.info.shares.length > 1) banners.push(`The plot spans ${zr.info.shares.map((s) => s.subzone).join(' and ')}: the main zone is used; each part should be evaluated separately, so nothing here is a PASS.`);

  const plLR = makePlates(site, 'LR', t);
  const plHR = makePlates(site, 'HR', t);
  const insetZones = g.polygonsOf(g.difference(site.poly, plLR.base)).map((p) => ringsLL(p));
  const station500 = stationDisplayRings(data.transit, t, site.poly).map((rings) => rings.map((r) => r.map(toLL)));

  if (zr.refused) {
    const reason: Check = { id: 'zone', label: 'Zone', status: 'FAIL', value: zr.info.subzone || 'none', source: 'Bangkok Plan 2013', note: zr.refused };
    banners.push(zr.refused);
    return {
      ok: true, siteArea: site.area, zone: zr.info, banners, siteChecks: [reason], envelopes: [],
      overlays: { insetZones, station500 }, designs: [notPermitted('D1', 'Low-rise', [reason]), notPermitted('D2', 'High-rise', [reason])],
      assumptions: ASSUMPTIONS, timingMs: performance.now() - t0,
    };
  }

  // #19: a planned widening strip stays in the site area unless the switch excludes it.
  const strip = g.area(wideningStrip(site));
  const ruleSite: Site = t.excludePlannedStripFromSite && strip > 0 ? { ...site, area: site.area - strip } : site;
  const bonus = bonusOf(input.bonuses, ruleSite.area, zr.info.far, input.buildingType);
  const gate = useGate(site, zr.info, input.buildingType, data.transit, t);
  const ctx: Ctx = { input, site: ruleSite, zone: zr.info, farPlan: zr.info.far * (1 + bonus), bonus, gate, hrGate: hrGate(site) };

  const envLR = lowRiseEnvelope(plLR, input.buildingType);
  const envHR = highRiseEnvelope(plHR, ctx.hrGate.pass);
  const d1 = lowRiseDesign(ctx, plLR);
  const { design: d2, fireRing } = highRiseDesign(ctx, plHR);
  if (zr.info.shares.length > 1) for (const d of [d1, d2]) if (d.status === 'PASS') d.checks.unshift({ id: 'multi-zone', label: 'Plot spans several zones', status: 'WARN', source: 'Decision #21', note: 'Each part follows its own zone; split the evaluation before relying on it.' });

  const stationText = (gate.station === 'PASS' ? 'plot inside the 500 m line' : gate.station === 'UNCERTAIN' ? 'on the 500 m line or near a point-only station (uncertain)' : 'plot beyond 500 m from every platform')
    + (gate.stationNear ? '; part of it within 10 m of the line (outlines are drawn to about ±10 m: survey to confirm)' : '');
  return {
    ok: true,
    siteArea: ruleSite.area,
    zone: zr.info,
    banners,
    siteChecks: siteChecks(site, ctx, stationText),
    envelopes: [envLR, envHR],
    overlays: { insetZones, fireRing: fireRing && !fireRing.isEmpty() ? ringsLL(fireRing) : undefined, station500 },
    designs: [d1, d2],
    assumptions: bonus > 0 ? [...ASSUMPTIONS, `FAR bonus of ${(bonus * 100).toFixed(0)}% applied (ข้อ 57).`] : ASSUMPTIONS,
    timingMs: performance.now() - t0,
  };
}
