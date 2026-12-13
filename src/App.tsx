import { useEffect, useState } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import MapView from '@/app/map/MapView';
import { loadData, type AppData } from '@/app/data';
import { startEvaluationLoop } from '@/app/evaluation';
import { useStore } from '@/app/store';
import { TopBar } from '@/app/panels/TopBar';
import { SitePanel } from '@/app/panels/SitePanel';
import { DesignPanel } from '@/app/panels/DesignPanel';

function IssueBanner() {
  const ev = useStore((s) => s.evaluation);
  if (!ev || ev.ok || !ev.issue) return null;
  return (
    <div role="alert" data-testid="plot-issue" className="pointer-events-auto absolute left-1/2 top-16 z-10 -translate-x-1/2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900 shadow">
      <b>Plot refused.</b> {ev.issue.message}
    </div>
  );
}

function RightPanel() {
  const ev = useStore((s) => s.evaluation);
  return (
    <aside className="pointer-events-auto absolute bottom-3 right-3 top-15 z-10 w-[390px] overflow-y-auto rounded-lg border border-neutral-200 bg-white/97 p-3 shadow-lg" aria-label="Designs">
      {ev?.ok ? (
        <DesignPanel ev={ev} />
      ) : (
        <div className="space-y-2 text-sm text-neutral-600">
          <p className="font-semibold text-neutral-900">Two designs per plot</p>
          <p>Pick a preset above, or choose <b>Draw new plot</b> and click its corners on the map. Drag the corners to edit; the rules, the envelope and both designs update as you go.</p>
        </div>
      )}
    </aside>
  );
}

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ev = useStore((s) => s.evaluation);

  useEffect(() => {
    loadData().then(setData, (e: Error) => setError(e.message));
  }, []);
  useEffect(() => (data ? startEvaluationLoop({ zones: data.zones, transit: data.transit }) : undefined), [data]);

  if (error) return <div className="p-6 text-red-700">Could not start: {error}</div>;
  if (!data) return <div className="p-6 text-neutral-500">Loading data…</div>;
  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative h-full w-full overflow-hidden">
        <MapView data={data} />
        <div className="pointer-events-none absolute inset-0">
          <TopBar />
          <aside className="pointer-events-auto absolute bottom-3 left-3 top-15 z-10 w-[330px] overflow-y-auto rounded-lg border border-neutral-200 bg-white/97 p-3 shadow-lg" aria-label="Site">
            <SitePanel ev={ev} />
          </aside>
          <RightPanel />
          <IssueBanner />
        </div>
      </div>
    </TooltipProvider>
  );
}
