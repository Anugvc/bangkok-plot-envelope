// The live loop (06 §3): store change → evaluate() once per animation frame → store.evaluation.
import type { EngineData, EvalOutput, SiteInput } from '@/engine/types';
import { evaluate } from '@/engine/evaluate';
import { YIELD } from '@/engine/defaults';
import { siteInput } from '@/engine/schema';
import { useStore, type AppState } from '@/app/store';

export function failedEvaluation(message: string): EvalOutput {
  return {
    ok: false,
    issue: { kind: 'degenerate', message },
    siteArea: 0,
    zone: { code: '', subzone: '', far: 0, osr: 0, verifiedZone: false, shares: [], nearEdge: false },
    banners: [], siteChecks: [], envelopes: [], overlays: { insetZones: [] }, designs: [], assumptions: [], timingMs: 0,
  };
}

export function buildInput(s: AppState): SiteInput {
  return {
    plot: s.plot,
    edges: s.edges,
    buildingType: s.buildingType,
    ...YIELD[s.buildingType],
    toggles: s.toggles,
    bonuses: s.bonuses,
  };
}

export function runEvaluation(s: AppState, data: EngineData): EvalOutput | null {
  if (s.plot.length < 3) return null;
  const input = buildInput(s);
  const check = siteInput.safeParse(input);
  if (!check.success) return failedEvaluation(`Input not valid: ${check.error.issues[0]?.message ?? 'unknown'}`);
  try {
    return evaluate(input, data);
  } catch (e) {
    console.error(e);
    return failedEvaluation('Plot too degenerate to evaluate: simplify it.');
  }
}

/** Subscribe the evaluation to the store. Returns an unsubscribe function. */
export function startEvaluationLoop(data: EngineData): () => void {
  let raf = 0;
  const run = () => {
    raf = 0;
    const s = useStore.getState();
    s.setEvaluation(runEvaluation(s, data));
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(run); };
  schedule();
  const unsub = useStore.subscribe((s, p) => {
    if (s.plot !== p.plot || s.edges !== p.edges || s.buildingType !== p.buildingType || s.toggles !== p.toggles || s.bonuses !== p.bonuses) schedule();
  });
  return () => { unsub(); if (raf) cancelAnimationFrame(raf); };
}
