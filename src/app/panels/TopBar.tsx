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
    <header className="pointer-events-auto absolute inset-x-0 top-0 z-10 flex h-12 items-center gap-2 border-b border-neutral-200 bg-white/95 px-2 shadow-sm backdrop-blur min-[900px]:gap-3 min-[900px]:px-3">
      <div className="mr-1 shrink-0 leading-tight max-[459px]:hidden min-[900px]:mr-2">
        <div className="text-sm font-semibold"><span className="min-[900px]:hidden">BKK Envelope</span><span className="hidden min-[900px]:inline">Bangkok Plot Envelope</span></div>
        <div className="hidden text-[10px] text-neutral-500 min-[900px]:block">Nana–Asok · zone พ.5 · rules, envelope and designs</div>
      </div>
      <div className="flex items-center gap-1.5" data-testid="presets">
        {PRESETS.map((p) => (
          <Tooltip key={p.id}>
            <TooltipTrigger asChild>
              <Button size="sm" variant={presetId === p.id ? 'default' : 'outline'} onClick={() => loadPreset(p)} className="h-7 px-2 text-xs" aria-label={p.name}>
                <span className="min-[1280px]:hidden">{p.id}</span>
                <span className="hidden min-[1280px]:inline">{p.name}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs">{p.story}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <Button size="sm" variant={drawing ? 'default' : 'outline'} className="h-7 text-xs" onClick={startDrawing} aria-label="Draw new plot">
          <Pencil /> <span className="hidden min-[900px]:inline">{drawing ? 'Click points; click the first to close' : 'Draw new plot'}</span>
        </Button>
        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={resetAll} aria-label="Reset"><RotateCcw /> <span className="hidden min-[900px]:inline">Reset</span></Button>
        <Credits />
      </div>
    </header>
  );
}
