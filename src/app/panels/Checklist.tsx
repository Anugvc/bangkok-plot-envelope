import { Info } from 'lucide-react';
import type { Check } from '@/engine/types';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { StatusPill, sortChecks } from './Status';

export function Checklist({ checks, testId }: { checks: Check[]; testId?: string }) {
  if (!checks.length) return <p className="text-xs text-neutral-500">No checks.</p>;
  return (
    <ul className="divide-y divide-neutral-100" data-testid={testId}>
      {sortChecks(checks).map((c) => (
        <li key={c.id} className="py-1.5" data-status={c.status}>
          <div className="flex items-start gap-2">
            <StatusPill status={c.status} className="mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[13px] leading-snug text-neutral-900">
                  {c.label}
                  {c.binding && <span className="ml-1.5 rounded bg-violet-100 px-1 text-[10px] font-semibold text-violet-800">BINDING</span>}
                </span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="mt-0.5 text-neutral-400 hover:text-neutral-700" aria-label={`Source: ${c.source}`}>
                      <Info className="size-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="left" className="max-w-xs text-xs">{c.source}</TooltipContent>
                </Tooltip>
              </div>
              {(c.value || c.limit) && (
                <div className="text-xs tabular-nums text-neutral-600">
                  {c.value}
                  {c.limit && <span className="text-neutral-400"> · limit {c.limit}</span>}
                </div>
              )}
              <div className="text-[11px] text-neutral-400">{c.source}</div>
              {c.note && (c.status === 'FAIL' || c.status === 'WARN' || c.status === 'INFO') && (
                <div className="mt-0.5 text-[11px] leading-snug text-neutral-700">{c.note}</div>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
