// "The rules that apply" (brief §3 Output): every rule for this plot, with this plot's numbers
// and its source. Built from the engine's own functions, so the panel and the envelope agree.
import type { BuildingType, Check, EvalOutput, SiteInput, Status } from '@/engine/types';
import { buildSite, farLines, insetDistance, roadOf, splays, wideningOf } from '@/engine/site';
import { bonusOf } from '@/engine/evaluate';
import { SRC } from '@/engine/designs';

export interface Rule { id: string; label: string; value: string; source: string; status?: Status; edge?: number }
export interface RuleGroup { title: string; rules: Rule[] }

const fmt = (v: number, d = 0) => v.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
const TYPE: Record<string, string> = { neighbour: 'neighbour', waterway: 'waterway', publicLand: 'public land' };

function pick(ev: EvalOutput, id: string, prefer: 'D1' | 'D2'): Check | undefined {
  const order = prefer === 'D2' ? ['D2', 'D1'] : ['D1', 'D2'];
  for (const d of order) {
    const c = ev.designs.find((x) => x.id === d)?.checks.find((k) => k.id === id);
    if (c) return c;
  }
  return undefined;
}

const GATE_TXT: Record<'office' | 'hotel' | 'retail', string> = {
  office: 'Office over 10,000 m² of operating area',
  hotel: 'Hotel over 80 rooms',
  retail: 'Retail over 10,000 m² of operating area',
};
const PARKING_TXT: Record<BuildingType, string> = {
  office: 'Parking: 1 space per 60 m² of office (1 per 120 m² for large buildings, whichever is more)',
  condo: 'Parking: 1 space per unit of 60 m² or more; large buildings 1 per 120 m²',
  hotel: 'Parking: 10 spaces for the first 30 rooms, 1 per 5 rooms to 100, then 1 per 10; large buildings 1 per 120 m²',
  retail: 'Parking: 1 space per 20 m² of department-store floor area (1 per 120 m² for large buildings, whichever is more)',
};

export function rulesFor(input: SiteInput, ev: EvalOutput): RuleGroup[] {
  if (!ev.ok || !ev.designs.length) return [];
  const { site } = buildSite(input);
  if (!site) return [];
  const t = input.toggles;
  const z = ev.zone;
  const area = ev.siteArea;
  const bonus = bonusOf(input.bonuses, area, z.far, input.buildingType);
  const farPlan = z.far * (1 + bonus);
  const bt = input.buildingType;
  const res = bt === 'condo';

  const zoning: Rule[] = [
    {
      id: 'far', label: `Floor area ratio ${fmt(z.far, 1)} : 1${bonus ? ` + ${fmt(bonus * 100)}% bonus` : ''}`,
      value: `up to ${fmt(farPlan * area)} m² of floor area on ${fmt(area)} m² of land`,
      source: `Bangkok Plan 2013, zone ${z.code} (Gazette table)${bonus ? '; bonuses ข้อ 52, 55–57' : ''}`,
    },
    {
      id: 'osr', label: `Open space ratio ${fmt(z.osr, 1)}% of floor area`,
      value: `${fmt((z.osr / 100) * farPlan * area)} m² of open land at full FAR; at least half of it permeable planted ground`,
      source: 'Bangkok Plan 2013, zone clause (OSR) and ข้อ 4 (definitions)',
    },
  ];
  const gate = pick(ev, 'use-gate', 'D2');
  if (gate) {
    zoning.push({
      id: 'use', label: z.code === 'พ.5' && bt !== 'condo' ? `${GATE_TXT[bt]}: ROW ≥ ${bt === 'retail' ? 16 : 12} m or a station within 500 m` : gate.label,
      value: gate.status === 'NA' || gate.status === 'INFO' ? (gate.value ?? '')
        : gate.limit === 'gate met' ? (gate.status === 'WARN' ? 'met, with a warning (see the checklist)' : 'met on this plot')
        : gate.status === 'PASS' ? 'met on this plot' : `not met: capped at ${(gate.limit ?? '').replace('≤ ', '')}`,
      status: gate.status === 'INFO' || gate.status === 'NA' ? undefined : gate.status, source: gate.source,
    });
  }

  const hr = pick(ev, 'hr-gate', 'D2');
  const roads = site.edges.filter((e) => roadOf(e)?.isPublic);
  const governing = new Set(farLines(site, t.corner46Mode).roads);
  const planeRoads = roads.filter((e) => governing.has(roadOf(e)!.name ?? `edge ${e.i + 1}`));
  const seen = new Set<string>();
  const plane = planeRoads
    .filter((e) => { const k = `${roadOf(e)!.name}|${roadOf(e)!.rowNow}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .map((e) => { const W = roadOf(e)!.rowNow + wideningOf(e); return `${roadOf(e)!.name ?? `edge ${e.i + 1}`}: ≤ ${fmt(2 * W, 1)} m at the plot edge, +2 m per metre further back`; });
  const widest = Math.max(0, ...roads.map((e) => roadOf(e)!.rowNow));

  const control: Rule[] = [
    { id: 'category', label: 'High-rise from a 23.00 m roof deck; extra-large from 10,000 m²', value: 'the low-rise design stays below both; the high-rise design must meet the high-rise rules', source: SRC.category },
    ...(hr ? [{ id: 'hr', label: 'High-rise needs ≥ 12 m frontage on a public road ≥ 10 m (≥ 18 m above 30,000 m²)', value: hr.value ?? '', status: hr.status, source: hr.source }] : []),
    { id: 'far10', label: 'High-rise and extra-large buildings: FAR at most 10 : 1', value: farPlan > 10 ? (t.enforceFar10ForHighRise ? 'caps the plan FAR with bonus on this plot' : 'switched off: the plan bonus above 10 is allowed with a warning') : 'not binding here (plan FAR ≤ 10)', source: 'MR33 ข้อ 5 (as replaced by MR50 ข้อ 7)' },
    { id: 'plane', label: `Height ≤ 2 × distance to the far side of the road${t.corner46Mode ? ' (corner mode: wider road only)' : ''}`, value: plane.length ? plane.join('; ') : 'no public road edge marked', source: t.corner46Mode ? 'MR55 ข้อ 44, 46' : SRC.plane },
    ...site.edges.map((e): Rule => {
      const r = roadOf(e);
      const what = r ? `road ${r.name ? `${r.name}, ` : ''}ROW ${fmt(r.rowNow, 1)} m${wideningOf(e) ? ` (planned ${fmt(r.rowPlanned!, 1)} m)` : ''}${r.listedL2 ? ', ล.2 strip' : ''}` : TYPE[e.input.type] ?? e.input.type;
      return {
        id: `edge-${e.i}`, edge: e.i, label: `Setback from edge ${e.i + 1} (${what})`,
        value: `low-rise ${fmt(insetDistance(e, 'LR', t), 2)} m · high-rise ${fmt(insetDistance(e, 'HR', t), 2)} m (straight-line, every level)`,
        source: r ? 'MR55 ข้อ 41 (road bands); BMA 2544 ข้อ 55 (2 m band); MR33 ข้อ 4 (6 m high-rise)' : e.input.type === 'waterway' ? 'MR55 ข้อ 42; Plan ข้อ 40(2) (ล.3); MR33 ข้อ 4' : 'MR55 ข้อ 50 (3 m with windows); MR33 ข้อ 4 (6 m high-rise)',
      };
    }),
    ...(splays(site).length ? [{ id: 'splay', label: 'Corner splay: a triangle with 4 m legs stays clear', value: `${splays(site).length} corner${splays(site).length > 1 ? 's' : ''} on this plot`, source: 'BMA 2544 ข้อ 51¹' }] : []),
    { id: 'fire', label: 'High-rise: an uncovered 6 m fire-access band all round, plus truck and ambulance bays', value: 'kept outside planted strips unless the switch allows it', source: SRC.fire },
    { id: 'open-min', label: res ? 'Open space also ≥ 30% of the largest floor and ≥ 30% of the land (residential)' : `Open space also ≥ 10% of the largest floor and ≥ 10% of the land (non-residential${bt === 'hotel' ? '; 30% of the land if the BMA reads a hotel as residential' : ''})`, value: `at least ${fmt((res ? 0.3 : 0.1) * area)} m² of open land, whatever the design`, source: bt === 'hotel' ? SRC.hotelOs : SRC.openSpace },
    { id: 'parking', label: PARKING_TXT[bt], value: '28 m² of floor area per space, counted in FAR', source: SRC.parking },
    { id: 'k90', label: '15 or more spaces: car-park entrance on a public road ≥ 6 m', value: widest ? `widest public road here: ${fmt(widest, 1)} m` : 'no public road edge', status: widest >= 6 ? 'PASS' : 'FAIL', source: SRC.k90 },
  ];
  return [
    { title: 'Zoning plan (ผังเมืองรวม 2556)', rules: zoning },
    { title: 'Building control (ควบคุมอาคาร)', rules: control },
  ];
}
