import type { EdgeInput, EdgeType, LngLat } from '@/engine/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useStore } from '@/app/store';
import { toUtm } from '@/app/geo';
import { m } from '@/app/format';

const TYPE_LABEL: Record<EdgeType, string> = { road: 'Road', neighbour: 'Neighbour', waterway: 'Waterway', publicLand: 'Public land' };
const SOURCE_LABEL = { register: 'BMA register', 'osm-estimate': 'OSM estimate', user: 'entered' } as const;

function edgeLength(plot: LngLat[], i: number): number {
  const a = toUtm(plot[i]);
  const b = toUtm(plot[(i + 1) % plot.length]);
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

function retype(e: EdgeInput, type: EdgeType): Partial<EdgeInput> {
  if (type === 'road') return { type, road: e.road ?? { rowNow: 6, isPublic: true, listedL2: false, continuityConfirmed: false, source: 'user' }, waterway: undefined };
  if (type === 'waterway') return { type, road: undefined, waterway: e.waterway ?? { width: 10, listedL3: false } };
  return { type, road: undefined, waterway: undefined };
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-2 text-[11px] leading-tight text-neutral-600">
      <Switch checked={checked} onCheckedChange={onChange} className="shrink-0 scale-75" aria-label={label} />
      {label}
    </label>
  );
}

export function EdgeEditor() {
  const plot = useStore((s) => s.plot);
  const edges = useStore((s) => s.edges);
  const setEdge = useStore((s) => s.setEdge);
  const setHover = useStore((s) => s.setHoverEdge);
  if (plot.length < 3) return null;
  return (
    <ol className="space-y-1.5" data-testid="edges">
      {edges.map((e) => (
        <li key={e.i} className="rounded-md border border-neutral-200 px-2 py-1.5 hover:border-amber-400" onMouseEnter={() => setHover(e.i)} onMouseLeave={() => setHover(null)}>
          <div className="flex items-center gap-2">
            <span className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${e.type === 'road' ? 'bg-sky-600' : 'bg-neutral-500'}`}>{e.i + 1}</span>
            <span className="w-14 text-xs tabular-nums text-neutral-600">{m(edgeLength(plot, e.i))}</span>
            <Select value={e.type} onValueChange={(v) => setEdge(e.i, retype(e, v as EdgeType))}>
              <SelectTrigger size="sm" className="h-7 flex-1 text-xs" aria-label={`Edge ${e.i + 1} type`}><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.keys(TYPE_LABEL) as EdgeType[]).map((t) => <SelectItem key={t} value={t} className="text-xs">{TYPE_LABEL[t]}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {e.type === 'road' && e.road && (
            <div className="mt-1.5 space-y-1 pl-7">
              {e.road.name && <div className="truncate text-xs text-neutral-800" title={e.road.name}>{e.road.name}</div>}
              <label className="flex items-center gap-2 text-xs text-neutral-600">
                ROW
                <input
                  type="number" min={1} max={100} step={0.1} value={e.road.rowNow}
                  aria-label={`Edge ${e.i + 1} road width`}
                  className="h-6 w-16 rounded border border-neutral-300 px-1 text-right tabular-nums"
                  onChange={(ev) => {
                    const v = Number(ev.target.value);
                    if (v > 0) setEdge(e.i, { road: { ...e.road!, rowNow: v, source: 'user' } });
                  }}
                />
                m <span className="text-[10px] text-neutral-400">{SOURCE_LABEL[e.road.source]} · confirm with the district office</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-neutral-600">
                Planned ROW
                <input
                  type="number" min={0} max={100} step={0.5} value={e.road.rowPlanned ?? ''} placeholder="none"
                  aria-label={`Edge ${e.i + 1} planned road width`}
                  className="h-6 w-16 rounded border border-neutral-300 px-1 text-right tabular-nums"
                  onChange={(ev) => {
                    const v = Number(ev.target.value);
                    setEdge(e.i, { road: { ...e.road!, rowPlanned: v > 0 ? v : undefined } });
                  }}
                />
                m <span className="text-[10px] text-neutral-400">ก/ข widening (ข้อ 45)</span>
              </label>
              <Toggle checked={e.road.isPublic} onChange={(c) => setEdge(e.i, { road: { ...e.road!, isPublic: c } })} label="Public road (off: restricted private road, treated as a neighbour)" />
              <Toggle checked={e.road.continuityConfirmed} onChange={(c) => setEdge(e.i, { road: { ...e.road!, continuityConfirmed: c } })} label="Same width, continuous to a junction" />
              <Toggle checked={e.road.listedL2} onChange={(c) => setEdge(e.i, { road: { ...e.road!, listedL2: c } })} label="ล.2 planted strip, 2 m (list not verified)" />
            </div>
          )}
          {e.type === 'waterway' && e.waterway && (
            <label className="mt-1.5 flex items-center gap-2 pl-7 text-xs text-neutral-600">
              Width
              <input
                type="number" min={1} max={200} step={0.5} value={e.waterway.width}
                className="h-6 w-16 rounded border border-neutral-300 px-1 text-right tabular-nums"
                onChange={(ev) => { const v = Number(ev.target.value); if (v > 0) setEdge(e.i, { waterway: { ...e.waterway!, width: v } }); }}
              />
              m
            </label>
          )}
          {e.type === 'waterway' && e.waterway && (
            <div className="pl-7">
              <Toggle checked={e.waterway.listedL3} onChange={(c) => setEdge(e.i, { waterway: { ...e.waterway!, listedL3: c } })} label="ล.3 planted strip (3 m, or 6 m on wider waterways)" />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
