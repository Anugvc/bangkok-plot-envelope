import { Pencil, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { PRESETS } from '@/app/presets';
import { useStore } from '@/app/store';
import { loadPreset, resetAll, startDrawing } from '@/app/actions';
import { Credits } from './Credits';

export function TopBar() {
  const presetId = useStore((s) => s.presetId);
  const drawing = useStore((s) => s.drawing);
  return (
    <header className="pointer-events-auto absolute inset-x-0 top-0 z-10 flex h-12 items-center gap-3 border-b border-neutral-200 bg-white/95 px-3 shadow-sm backdrop-blur">
      <div className="mr-2 leading-tight">
        <div className="text-sm font-semibold">Bangkok Plot Envelope</div>
        <div className="text-[10px] text-neutral-500">Nana–Asok · zone พ.5 · rules, envelope and designs</div>
      </div>
      <div className="flex items-center gap-1.5" data-testid="presets">
        {PRESETS.map((p) => (
          <Tooltip key={p.id}>
            <TooltipTrigger asChild>
              <Button size="sm" variant={presetId === p.id ? 'default' : 'outline'} onClick={() => loadPreset(p)} className="h-7 text-xs">
                {p.name}
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs">{p.story}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <Button size="sm" variant={drawing ? 'default' : 'outline'} className="h-7 text-xs" onClick={startDrawing}>
          <Pencil /> {drawing ? 'Click points; click the first to close' : 'Draw new plot'}
        </Button>
        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={resetAll}><RotateCcw /> Reset</Button>
        <Credits />
      </div>
    </header>
  );
}
