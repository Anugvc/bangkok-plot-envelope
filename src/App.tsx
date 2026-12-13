import { useEffect, useState } from 'react';
import MapView from '@/app/map/MapView';
import { loadData, type AppData } from '@/app/data';
import { startEvaluationLoop } from '@/app/evaluation';
import { mapCtl } from '@/app/map/controller';
import { useStore } from '@/app/store';

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ev = useStore((s) => s.evaluation);
  const drawing = useStore((s) => s.drawing);

  useEffect(() => {
    loadData().then(setData, (e: Error) => setError(e.message));
  }, []);
  useEffect(() => (data ? startEvaluationLoop({ zones: data.zones, transit: data.transit }) : undefined), [data]);

  if (error) return <div className="p-6 text-red-700">Could not start: {error}</div>;
  if (!data) return <div className="p-6 text-neutral-500">Loading data…</div>;
  return (
    <div className="relative h-full w-full">
      <MapView data={data} />
      <div className="absolute left-3 top-3 flex items-center gap-3 rounded-md bg-white/90 px-3 py-2 text-sm shadow">
        <strong>Bangkok Plot Envelope</strong>
        <button className="rounded bg-blue-600 px-2 py-1 text-white" onClick={() => mapCtl.draw?.startDrawing()}>
          {drawing ? 'Drawing… click to add points' : 'Draw plot'}
        </button>
        <span data-testid="site-area">{ev?.ok ? `${Math.round(ev.siteArea).toLocaleString()} m²` : ev?.issue?.message ?? 'No plot'}</span>
      </div>
    </div>
  );
}
