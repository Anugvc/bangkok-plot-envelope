import type { Check, Design, Status } from '@/engine/types';
import { cn } from '@/lib/utils';

type AnyStatus = Status | Design['status'];

const STYLE: Record<AnyStatus, string> = {
  PASS: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  FAIL: 'bg-red-100 text-red-800 border-red-200',
  WARN: 'bg-amber-100 text-amber-900 border-amber-200',
  INFO: 'bg-sky-50 text-sky-800 border-sky-200',
  NA: 'bg-neutral-100 text-neutral-500 border-neutral-200',
  NOT_PERMITTED: 'bg-neutral-200 text-neutral-700 border-neutral-300',
};
const LABEL: Record<AnyStatus, string> = {
  PASS: 'PASS', FAIL: 'FAIL', WARN: 'WARN', INFO: 'INFO', NA: 'N/A', NOT_PERMITTED: 'NOT PERMITTED',
};

export function StatusPill({ status, className }: { status: AnyStatus; className?: string }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide', STYLE[status], className)}>
      {LABEL[status]}
    </span>
  );
}

const ORDER: Record<Status, number> = { FAIL: 0, WARN: 1, PASS: 2, INFO: 3, NA: 4 };
export const sortChecks = (checks: Check[]) => [...checks].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
