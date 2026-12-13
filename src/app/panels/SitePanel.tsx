import type { BuildingType, EvalOutput } from '@/engine/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useStore } from '@/app/store';
import { PRESETS } from '@/app/presets';
import { m2, num, pct } from '@/app/format';
import { Checklist } from './Checklist';
import { EdgeEditor } from './EdgeEditor';
import { RulesPanel } from './RulesPanel';
import { AssumptionSwitches, BonusInputs } from './Assumptions';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-1.5">
    <h2 className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">{title}</h2>
    {children}
  </section>
);

export function SitePanel({ ev }: { ev: EvalOutput | null }) {
  const buildingType = useStore((s) => s.buildingType);
  const setBuildingType = useStore((s) => s.setBuildingType);
  const presetId = useStore((s) => s.presetId);
  const preset = PRESETS.find((p) => p.id === presetId);
  const z = ev?.ok ? ev.zone : null;
  return (
    <div className="space-y-4">
      {preset && (
        <div className="rounded-md bg-sky-50 p-2 text-xs leading-snug text-sky-950">
          <div className="font-semibold">{preset.name}</div>
          <p className="mt-0.5">{preset.story}</p>
          <p className="mt-1 font-medium" data-testid="type-note">{preset.typeNotes[buildingType]}</p>
          <details className="mt-1 text-[11px] text-sky-900/80">
            <summary className="cursor-pointer">Provenance</summary>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">{Object.values(preset.provenance).map((t) => <li key={t}>{t}</li>)}</ul>
          </details>
        </div>
      )}

      <Section title="Zone">
        {z ? (
          <div data-testid="zone">
            <div className="flex items-baseline gap-2">
              <span className="rounded bg-red-600 px-1.5 py-0.5 text-sm font-bold text-white">{z.subzone || z.code}</span>
              <span className="text-xs text-neutral-700">FAR {num(z.far, 1)} : 1 · OSR {num(z.osr, 1)}%</span>
            </div>
            {z.shares.length > 1 && (
              <div className="mt-1 text-[11px] text-neutral-600">Plot spans {z.shares.map((s) => `${s.subzone} ${pct(s.share)}`).join(', ')}</div>
            )}
          </div>
        ) : (
          <p className="text-xs text-neutral-500">Pick a preset or draw a plot.</p>
        )}
        {ev?.ok && ev.banners.map((b) => (
          <p key={b} className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] leading-snug text-amber-950">{b}</p>
        ))}
      </Section>

      {ev?.ok && (
        <Section title="Plot">
          <div className="text-sm font-semibold tabular-nums" data-testid="site-area">
            {m2(ev.siteArea)} <span className="text-xs font-normal text-neutral-500">({num(ev.siteArea / 1600, 2)} rai)</span>
          </div>
        </Section>
      )}

      <Section title="Building type">
        <Select value={buildingType} onValueChange={(v) => setBuildingType(v as BuildingType)}>
          <SelectTrigger size="sm" className="w-full text-xs" aria-label="Building type" data-testid="building-type"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="office" className="text-xs">Office</SelectItem>
            <SelectItem value="condo" className="text-xs">Condominium (อาคารอยู่อาศัยรวม)</SelectItem>
            <SelectItem value="hotel" className="text-xs">Hotel (โรงแรม)</SelectItem>
            <SelectItem value="retail" className="text-xs">Retail (department store, mall)</SelectItem>
          </SelectContent>
        </Select>
      </Section>

      {ev?.ok && ev.designs.length > 0 && (
        <Section title="Rules that apply"><RulesPanel ev={ev} /></Section>
      )}

      {ev?.ok && ev.siteChecks.length > 0 && (
        <Section title="Site checks"><Checklist checks={ev.siteChecks} testId="site-checks" /></Section>
      )}

      <Section title="Plot edges">
        <EdgeEditor />
      </Section>

      <Accordion type="multiple">
        <AccordionItem value="bonus" className="border-none">
          <AccordionTrigger className="py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">FAR bonus</AccordionTrigger>
          <AccordionContent><BonusInputs /></AccordionContent>
        </AccordionItem>
        <AccordionItem value="switches" className="border-none">
          <AccordionTrigger className="py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Assumption switches</AccordionTrigger>
          <AccordionContent><AssumptionSwitches /></AccordionContent>
        </AccordionItem>
        {ev?.ok && ev.assumptions.length > 0 && (
          <AccordionItem value="a" className="border-none">
            <AccordionTrigger className="py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Assumptions applied ({ev.assumptions.length})</AccordionTrigger>
            <AccordionContent>
              <ul className="list-disc space-y-1 pl-4 text-[11px] leading-snug text-neutral-700">{ev.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
      {ev?.ok && <p className="text-[10px] text-neutral-400">Evaluated in {num(ev.timingMs, 1)} ms.</p>}
    </div>
  );
}
