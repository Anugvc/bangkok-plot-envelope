import MapView from '@/app/map/MapView';

export default function App() {
  return (
    <div className="relative h-full w-full">
      <MapView />
      <div className="absolute left-3 top-3 rounded-md bg-white/90 px-3 py-2 text-sm shadow">
        <strong>Bangkok Plot Envelope</strong> · Nana–Asok, zone พ.5 · work in progress
      </div>
    </div>
  );
}
