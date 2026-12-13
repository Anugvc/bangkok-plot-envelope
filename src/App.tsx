import { useEffect, useState } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import MapView from '@/app/map/MapView';
import { loadData, type AppData } from '@/app/data';
import { startEvaluationLoop } from '@/app/evaluation';
import { useStore } from '@/app/store';
import { TopBar } from '@/app/panels/TopBar';
import { SitePanel } from '@/app/panels/SitePanel';
import { DesignPanel } from '@/app/panels/DesignPanel';
import { useMedia } from '@/app/useMedia';
import { hasWebGL2 } from '@/app/webgl';
import { ErrorBoundary, FullScreenMessage, NoWebGL } from '@/app/panels/Fallback';

function IssueBanner() {
  const ev = useStore((s) => s.evaluation);
  if (!ev || ev.ok || !ev.issue) return null;
  return (
    <div role="alert" data-testid="plot-issue" className="pointer-events-auto absolute left-1/2 top-16 z-10 w-[min(90vw,28rem)] -translate-x-1/2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900 shadow">
      <b>Plot refused.</b> {ev.issue.message}
    </div>
  );
}

function Designs() {
  const ev = useStore((s) => s.evaluation);
  return ev?.ok ? (
    <DesignPanel ev={ev} />
  ) : (
    <div className="space-y-2 text-sm text-neutral-600">
      <p className="font-semibold text-neutral-900">Two designs per plot</p>
      <p>Pick a preset above, or choose <b>Draw new plot</b> and click its corners on the map. Drag the corners to edit; the rules, the envelope and both designs update as you go.</p>
    </div>
  );
}

/** Below 900 px the two side panels become one bottom sheet with Site / Designs tabs. */
function MobileSheet() {
  const ev = useStore((s) => s.evaluation);
  const [tab, setTab] = useState<'site' | 'designs'>('designs');
  const [open, setOpen] = useState(true);
  const tabBtn = (id: 'site' | 'designs', label: string) => (
    <button onClick={() => { setTab(id); setOpen(true); }} className={`rounded px-2 py-1 text-xs font-medium ${tab === id && open ? 'bg-neutral-900 text-white' : 'text-neutral-700'}`}>{label}</button>
  );
  return (
    <section className="pointer-events-auto absolute inset-x-0 bottom-0 z-10 flex flex-col rounded-t-xl border-t border-neutral-200 bg-white shadow-2xl" style={{ height: open ? '48vh' : '2.75rem' }} aria-label="Site and designs">
      <div className="flex h-11 shrink-0 items-center gap-1 px-2">
        {tabBtn('site', 'Site')}
        {tabBtn('designs', 'Designs')}
        <span className="ml-1 truncate text-[11px] text-neutral-500">{ev?.ok ? `${ev.zone.subzone} · ${Math.round(ev.siteArea).toLocaleString('en-US')} m²` : ''}</span>
        <button onClick={() => setOpen(!open)} className="ml-auto px-2 text-xs text-neutral-600" aria-label={open ? 'Collapse panel' : 'Expand panel'}>{open ? '▾' : '▴'}</button>
      </div>
      {open && <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">{tab === 'site' ? <SitePanel ev={ev} /> : <Designs />}</div>}
    </section>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Main />
    </ErrorBoundary>
  );
}

const WEBGL2 = hasWebGL2();

function Main() {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const ev = useStore((s) => s.evaluation);
  const wide = useMedia('(min-width: 900px)');

  useEffect(() => {
    loadData().then(setData, (e: Error) => setError(e.message));
  }, []);
  useEffect(() => (data ? startEvaluationLoop({ zones: data.zones, transit: data.transit }) : undefined), [data]);

  if (!WEBGL2) return <NoWebGL />;
  if (fatal) return <NoWebGL detail={fatal} />;
  if (error) return <FullScreenMessage title="Could not load the map data">{error}. Check the connection and reload.</FullScreenMessage>;
  if (!data) return <div className="p-6 text-neutral-500">Loading data…</div>;
  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative h-full w-full overflow-hidden">
        <MapView data={data} onFatal={setFatal} />
        <div className="pointer-events-none absolute inset-0">
          <TopBar />
          {wide ? (
            <>
              <aside className="pointer-events-auto absolute bottom-3 left-3 top-15 z-10 w-[330px] overflow-y-auto rounded-lg border border-neutral-200 bg-white/97 p-3 shadow-lg" aria-label="Site">
                <SitePanel ev={ev} />
              </aside>
              <aside className="pointer-events-auto absolute bottom-3 right-3 top-15 z-10 w-[390px] overflow-y-auto rounded-lg border border-neutral-200 bg-white/97 p-3 shadow-lg" aria-label="Designs">
                <Designs />
              </aside>
            </>
          ) : (
            <MobileSheet />
          )}
          <IssueBanner />
        </div>
      </div>
    </TooltipProvider>
  );
}
