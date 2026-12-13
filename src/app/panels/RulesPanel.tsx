import { useMemo } from 'react';
import type { EvalOutput } from '@/engine/types';
import { useStore } from '@/app/store';
import { buildInput } from '@/app/evaluation';
import { rulesFor } from '@/app/rules';
import { StatusPill } from './Status';

/** The rules that apply to this plot, with its numbers and their sources (brief §3 Output). */
export function RulesPanel({ ev }: { ev: EvalOutput }) {
  const setHover = useStore((s) => s.setHoverEdge);
  // The evaluation changes whenever an input does, so it is the memo key.
  const groups = useMemo(() => rulesFor(buildInput(useStore.getState()), ev), [ev]);
  if (!groups.length) return null;
  return (
    <div className="space-y-3" data-testid="rules">
      {groups.map((grp) => (
        <div key={grp.title}>
          <div className="mb-1 text-[11px] font-semibold text-neutral-700">{grp.title}</div>
          <ul className="divide-y divide-neutral-100">
            {grp.rules.map((r) => (
              <li
                key={r.id}
                className={`py-1.5 ${r.edge != null ? 'cursor-default hover:bg-amber-50' : ''}`}
                onMouseEnter={r.edge != null ? () => setHover(r.edge!) : undefined}
                onMouseLeave={r.edge != null ? () => setHover(null) : undefined}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[12px] leading-snug text-neutral-900">{r.label}</span>
                  {r.status && <StatusPill status={r.status} className="mt-0.5" />}
                </div>
                <div className="text-[11px] leading-snug text-neutral-600">{r.value}</div>
                <div className="text-[10px] leading-snug text-neutral-400">{r.source}</div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
