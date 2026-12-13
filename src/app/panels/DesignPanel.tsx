import type { Design, EvalOutput, Floor, Use } from '@/engine/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useStore, type DesignId } from '@/app/store';
import { USE_COLOURS } from '@/app/map/layers';
import { m, m2, num, ratio } from '@/app/format';
import { Checklist } from './Checklist';
import { StatusPill } from './Status';

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-md bg-neutral-50 px-2 py-1.5">
      <div className="text-[10px] font-medium uppercase tracking-wide text-neutral-500">{label}</div>
      <div className="text-sm font-semibold tabular-nums text-neutral-900">{value}</div>
      {sub && <div className="text-[11px] tabular-nums text-neutral-500">{sub}</div>}
    </div>
  );
}

/** Level label: the engine numbers basements −1, −2, … (B1, B2, …). */
const lvl = (n: number) => (n < 0 ? `B${-n}` : `L${n}`);

interface FloorGroup { from: number; to: number; use: Use; area: number; count: number; z0: number; z1: number }

/** Consecutive floors with the same use and area collapse into one row. */
function groupFloors(floors: Floor[]): FloorGroup[] {
  const groups: FloorGroup[] = [];
  for (const f of [...floors].sort((a, b) => a.z0 - b.z0)) {
    const g = groups[groups.length - 1];
    if (g && g.use === f.use && Math.abs(g.area - f.area) < 0.5) {
      g.to = f.level; g.count++; g.z1 = f.z1;
    } else {
      groups.push({ from: f.level, to: f.level, use: f.use, area: f.area, count: 1, z0: f.z0, z1: f.z1 });
    }
  }
  return groups;
}

function FloorTable({ d }: { d: Design }) {
  const floors = d.masses.flatMap((x) => x.floors);
  if (!floors.length) return null;
  const total = floors.reduce((s, f) => s + f.area, 0);
  return (
    <table className="w-full text-xs tabular-nums">
      <thead>
        <tr className="text-left text-[10px] uppercase tracking-wide text-neutral-500">
          <th className="py-1 font-medium">Floors</th><th className="font-medium">Use</th><th className="text-right font-medium">Each</th><th className="text-right font-medium">Total</th>
        </tr>
      </thead>
      <tbody>
        {groupFloors(floors).reverse().map((g) => (
          <tr key={`${g.from}-${g.use}`} className="border-t border-neutral-100">
            <td className="py-1">{g.from === g.to ? lvl(g.from) : `${lvl(g.from)}–${lvl(g.to)}`} <span className="text-neutral-400">({m(g.z0)}–{m(g.z1)})</span></td>
            <td><span className="mr-1 inline-block size-2 rounded-sm" style={{ background: USE_COLOURS[g.use] }} />{g.use}</td>
            <td className="text-right">{m2(g.area)}</td>
            <td className="text-right">{m2(g.area * g.count)}</td>
          </tr>
        ))}
        <tr className="border-t border-neutral-300 font-semibold">
          <td className="py-1" colSpan={3}>Total ({floors.length} floors)</td><td className="text-right">{m2(total)}</td>
        </tr>
      </tbody>
    </table>
  );
}

function DesignCard({ d, ev }: { d: Design; ev: EvalOutput }) {
  const t = d.totals;
  const top = Math.max(0, ...d.masses.map((x) => x.topHeight));
  const deck = Math.max(0, ...d.masses.map((x) => x.deckHeight));
  const storeys = Math.max(0, ...d.masses.map((x) => x.floors.length));
  const env = ev.envelopes.find((e) => e.kind === (d.id === 'D1' ? 'lowRise' : 'highRise'));
  const blocked = d.status === 'NOT_PERMITTED';
  const bt = useStore((s) => s.buildingType);
  const counted = bt === 'condo' || bt === 'hotel';
  return (
    <div className="space-y-3" data-testid={`design-${d.id}`}>
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">{d.name}</div>
        <StatusPill status={d.status} />
      </div>
      {blocked ? (
        <p className="rounded-md bg-neutral-100 p-2 text-xs text-neutral-700">
          Not permitted on this plot. The failing checks below say why and what would make it pass.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-1.5">
          <Metric label="GFA" value={m2(t.gfa)} sub={`FAR ${ratio(t.far)}`} />
          <Metric label="Height" value={m(top)} sub={`deck ${m(deck)} · ${storeys} storeys`} />
          <Metric label={bt === 'condo' ? 'Units' : bt === 'hotel' ? 'Rooms' : 'Net area'} value={counted ? num(t.units) : m2(t.useGfa)} sub={counted ? `${bt === 'hotel' ? 'on' : 'net'} ${m2(t.useGfa)}${bt === 'hotel' ? ' of floors' : ''}` : `operating ${m2(t.operatingArea)}`} />
          <Metric label="Open space" value={m2(t.openSpace)} sub={`need ${m2(t.openSpaceRequired)}`} />
          <Metric label="Permeable" value={m2(t.permeable)} sub={`need ${m2(t.permeableRequired)}`} />
          <Metric label="Parking" value={`${num(t.parkingRequired)} spaces`} sub={`${m2(t.parkingGfa)} GFA`} />
        </div>
      )}
      {env && env.bindingRules.length > 0 && !blocked && (
        <p className="text-[11px] text-neutral-500">Envelope {m(env.maxHeight)} high; limited by {env.bindingRules.join(', ')}.</p>
      )}
      <div>
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Checklist</div>
        <Checklist checks={d.checks} testId={`checks-${d.id}`} />
      </div>
      {!blocked && d.masses.length > 0 && (
        <Accordion type="single" collapsible>
          <AccordionItem value="floors" className="border-none">
            <AccordionTrigger className="py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Floor table</AccordionTrigger>
            <AccordionContent><FloorTable d={d} /></AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}

function comparison(ev: EvalOutput): string {
  const [lo, hi] = [ev.designs.find((d) => d.id === 'D1'), ev.designs.find((d) => d.id === 'D2')];
  if (!lo || !hi) return '';
  if (hi.status === 'NOT_PERMITTED') return `Only the low-rise design is permitted here: ${m2(lo.totals.gfa)} (FAR ${num(lo.totals.far, 2)}).`;
  const gain = lo.totals.gfa > 0 ? hi.totals.gfa / lo.totals.gfa : 0;
  return `High-rise gives ${m2(hi.totals.gfa)} (FAR ${num(hi.totals.far, 2)}), ${num(gain, 1)}× the low-rise ${m2(lo.totals.gfa)}.`;
}

export function DesignPanel({ ev }: { ev: EvalOutput }) {
  const selected = useStore((s) => s.selectedDesign);
  const select = useStore((s) => s.selectDesign);
  return (
    <div className="space-y-2">
      <p className="text-xs leading-snug text-neutral-700" data-testid="comparison">{comparison(ev)}</p>
      <Tabs value={selected} onValueChange={(v) => select(v as DesignId)}>
        <TabsList className="w-full">
          {ev.designs.map((d) => (
            <TabsTrigger key={d.id} value={d.id} className="gap-1.5 text-xs">
              {d.name} <StatusPill status={d.status} />
            </TabsTrigger>
          ))}
        </TabsList>
        {ev.designs.map((d) => (
          <TabsContent key={d.id} value={d.id} className="pt-2">
            <DesignCard d={d} ev={ev} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
