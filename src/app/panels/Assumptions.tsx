import type { Toggles } from '@/engine/types';
import { Switch } from '@/components/ui/switch';
import { useStore } from '@/app/store';

// The assumption switches from the decision register (06 §2-B). Defaults are the register's.
const TOGGLES: { key: keyof Toggles; label: string; ref: string }[] = [
  { key: 'enforceFar10ForHighRise', label: 'Cap high-rise FAR at 10:1 (off: allow the plan’s 12:1 with a warning)', ref: '#10' },
  { key: 'excludeParkingFromFAR', label: 'Exclude parking from the floor area counted for FAR', ref: '#9' },
  { key: 'excludeParkingFromOperatingArea', label: 'Exclude parking from office operating area (พ.5 use gate)', ref: '#11' },
  { key: 'gatePerBuilding', label: 'Apply the พ.5 use gate per building, not per site', ref: '#11' },
  { key: 'countUnderConstructionStations', label: 'Count rail stations under construction for the 500 m rule', ref: '#12' },
  { key: 'excludePlannedStripFromSite', label: 'Exclude a planned road-widening strip from site area', ref: '#19' },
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
