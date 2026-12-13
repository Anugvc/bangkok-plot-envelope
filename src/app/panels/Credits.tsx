import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="text-sky-700 underline underline-offset-2">{children}</a>
);

export function Credits() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs">Credits</Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Data, rules and credits</SheetTitle>
          <SheetDescription>
            A demonstration tool. Confirm every value with the Bangkok Metropolitan Administration (BMA) and the district office.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-6 text-sm leading-relaxed text-neutral-800">
          <section>
            <h3 className="font-semibold">Data (derived extracts for Nana–Asok)</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li><b>Zoning:</b> 2013 Bangkok Comprehensive Plan zones, BMA City Planning and Urban Development Department, via the third-party copy <A href="https://github.com/skymavan/bangkok-feasibility">skymavan/bangkok-feasibility</A>. FAR and OSR come from the Gazette text, not the layer.</li>
              <li><b>Stations:</b> BMA station points via the same copy; platform outlines © <A href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</A> (ODbL).</li>
              <li><b>Road widths:</b> BMA road register via <A href="https://github.com/jayeshrajani/PlotPilot">jayeshrajani/PlotPilot</A>. Every width is to be confirmed with the district office.</li>
              <li><b>Buildings:</b> BMA footprints and storey counts via <A href="https://github.com/jayeshrajani/PlotPilot">jayeshrajani/PlotPilot</A>. Outside that area, buildings © OpenStreetMap contributors (ODbL). Lighter buildings have estimated heights.</li>
              <li><b>Basemap:</b> <A href="https://openfreemap.org">OpenFreeMap</A>, © OpenMapTiles, © OpenStreetMap contributors.</li>
            </ul>
          </section>
          <section>
            <h3 className="font-semibold">Rules</h3>
            <p>Bangkok Comprehensive Plan 2013 (Royal Gazette) as amended in 2026; Building Control Act B.E. 2522 and its ministerial regulations (MR7, MR33, MR55 and the 2023 regulation on hotel buildings); the BMA building-control ordinance 2001; the EIA notification of 2023 as amended in 2025. Checked to 13 Dec 2026. Each check cites its clause. Draft plans are not modelled.</p>
          </section>
          <section>
            <h3 className="font-semibold">Software</h3>
            <p>MapLibre GL JS, Terra Draw, JSTS, Proj4js, React, Zustand, Zod, Tailwind CSS, shadcn/ui, Radix UI, Lucide.</p>
          </section>
          <p className="text-xs text-neutral-500">Full details: ATTRIBUTION.md in the source repository.</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
