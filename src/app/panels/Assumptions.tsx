import type { Toggles } from '@/engine/types';
import { Switch } from '@/components/ui/switch';
import { useStore } from '@/app/store';

// The assumption switches from the decision register (06 §2-B). Defaults are the register's.
const TOGGLES: { key: keyof Toggles; label: string; ref: string }[] = [
  { key: 'enforceFar10ForHighRise', label: 'Cap high-rise FAR at 10:1 (off: allow the plan’s 12:1 with a warning)', ref: '#10' },
  { key: 'excludeParkingFromFAR', label: 'Exclude parking from the floor area counted for FAR', ref: '#9' },
  { key: 'excludeParkingFromOperatingArea', label: 'Exclude parking from office and retail operating area (พ.5 use gates)', ref: '#11' },
  { key: 'gatePerBuilding', label: 'Apply the พ.5 use gate per building, not per site', ref: '#11' },
  { key: 'countUnderConstructionStations', label: 'Count rail stations under construction for the 500 m rule', ref: '#12' },
  { key: 'excludePlannedStripFromSite', label: 'Exclude a planned road-widening strip from site area', ref: '#19' },
  { key: 'corner46Mode', label: 'Corner plot: measure the 2:1 plane from the wider road only (ข้อ 46)', ref: '#14' },
  { key: 'strictInsetOnRoadEdges', label: 'Apply the 3 m window setback (ข้อ 50) on road edges too', ref: '#15' },
  { key: 'ringMayOverlapStrips', label: 'Let the high-rise fire band lie on ล.2/ล.3 planted strips', ref: '#15' },
  { key: 'permeableBasisProvided', label: 'Permeable area: half the open space provided, not half the required', ref: '#16' },
];

export function AssumptionSwitches() {
  const toggles = useStore((s) => s.toggles);
  const setToggle = useStore((s) => s.setToggle);
  return (
    <ul className="space-y-1.5" data-testid="toggles">
      {TOGGLES.map((t) => (
        <li key={t.key}>
          <label className="flex items-start gap-2 text-[11px] leading-snug text-neutral-700">
            <Switch checked={toggles[t.key]} onCheckedChange={(v) => setToggle(t.key, v)} className="mt-0.5 scale-75" aria-label={t.label} />
            <span>{t.label} <span className="text-neutral-400">{t.ref}</span></span>
          </label>
        </li>
      ))}
    </ul>
  );
}

const GREEN = ['None', 'Level 1 (+5%)', 'Level 2 (+10%)', 'Level 3 (+15%)', 'Level 4 (+20%)'];

/** FAR bonus inputs (plan ข้อ 52, 55–57; #10). The engine caps the total at +20%. */
export function BonusInputs() {
  const bonuses = useStore((s) => s.bonuses);
  const setBonuses = useStore((s) => s.setBonuses);
  const condo = useStore((s) => s.buildingType) === 'condo';
  const num = (v: string) => (Number(v) > 0 ? Number(v) : undefined);
  const field = 'h-6 w-20 rounded border border-neutral-300 px-1 text-right text-xs tabular-nums';
  return (
    <div className="space-y-1.5 text-[11px] text-neutral-700" data-testid="bonuses">
      <label className="flex items-center justify-between gap-2">
        Green building certificate (ข้อ 56)
        <select className="h-6 rounded border border-neutral-300 px-1 text-xs" value={bonuses.greenLevel ?? 0} onChange={(e) => setBonuses({ ...bonuses, greenLevel: Number(e.target.value) as 0 | 1 | 2 | 3 | 4 })}>
          {GREEN.map((g, i) => <option key={g} value={i}>{g}</option>)}
        </select>
      </label>
      <label className="flex items-center justify-between gap-2">
        Rainwater retention (ข้อ 55), m³
        <input type="number" min={0} step={10} className={field} value={bonuses.retentionM3 ?? ''} placeholder="0" onChange={(e) => setBonuses({ ...bonuses, retentionM3: num(e.target.value) })} />
      </label>
      <label className={`flex items-center justify-between gap-2 ${condo ? '' : 'opacity-50'}`}>
        Affordable housing area (ข้อ 52), m²
        <input type="number" min={0} step={50} disabled={!condo} className={field} value={bonuses.affordableArea ?? ''} placeholder={condo ? '0' : 'condo only'} onChange={(e) => setBonuses({ ...bonuses, affordableArea: num(e.target.value) })} />
      </label>
      <p className="text-[10px] text-neutral-500">Bonuses add at most 20% to the plan FAR; a high-rise stays capped at 10:1 unless the assumption switch allows more.</p>
    </div>
  );
}
