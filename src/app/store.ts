// Zustand store (#37): plot, edges, building type, toggles, selected design, last evaluation.
import { create } from 'zustand';
import type { Bonuses, BuildingType, EdgeInput, EvalOutput, LngLat, Toggles } from '@/engine/types';
import { DEFAULT_BONUSES, DEFAULT_TOGGLES } from '@/engine/defaults';

export type DesignId = 'D1' | 'D2';

export interface AppState {
  plot: LngLat[]; // open ring, lon/lat, no repeated closing vertex
  edges: EdgeInput[]; // one per plot edge: edge i runs plot[i] → plot[i+1]
  buildingType: BuildingType;
  toggles: Toggles;
  bonuses: Bonuses;
  presetId: string | null;
  selectedDesign: DesignId;
  evaluation: EvalOutput | null;
  drawing: boolean;
  hoverEdge: number | null;

  setPlot: (plot: LngLat[], edges?: EdgeInput[]) => void;
  setEdge: (i: number, edge: Partial<EdgeInput>) => void;
  setBuildingType: (t: BuildingType) => void;
  setToggle: <K extends keyof Toggles>(k: K, v: Toggles[K]) => void;
  setBonuses: (b: Bonuses) => void;
  setPreset: (id: string | null) => void;
  selectDesign: (id: DesignId) => void;
  setEvaluation: (e: EvalOutput | null) => void;
  setDrawing: (on: boolean) => void;
  setHoverEdge: (i: number | null) => void;
  reset: () => void;
}

/** Edges default to neighbour; WP1/WP2 prefill road edges from the road layer. */
export function defaultEdges(plot: LngLat[]): EdgeInput[] {
  return plot.map((_, i) => ({ i, type: 'neighbour' as const }));
}

const initial = {
  plot: [] as LngLat[],
  edges: [] as EdgeInput[],
  buildingType: 'office' as BuildingType,
  toggles: DEFAULT_TOGGLES,
  bonuses: DEFAULT_BONUSES,
  presetId: null as string | null,
  selectedDesign: 'D1' as DesignId,
  evaluation: null as EvalOutput | null,
  drawing: false,
  hoverEdge: null as number | null,
};

export const useStore = create<AppState>()((set) => ({
  ...initial,
  setPlot: (plot, edges) =>
    set((s) => ({
      plot,
      // Keep the user's edge settings when the vertex count is unchanged (a drag), else reset.
      edges: edges ?? (s.edges.length === plot.length ? s.edges : defaultEdges(plot)),
    })),
  setEdge: (i, edge) =>
    set((s) => ({ edges: s.edges.map((e) => (e.i === i ? { ...e, ...edge, i } : e)) })),
  setBuildingType: (buildingType) => set({ buildingType }),
  setToggle: (k, v) => set((s) => ({ toggles: { ...s.toggles, [k]: v } })),
  setBonuses: (bonuses) => set({ bonuses }),
  setPreset: (presetId) => set({ presetId }),
  selectDesign: (selectedDesign) => set({ selectedDesign }),
  setEvaluation: (evaluation) => set({ evaluation }),
  setDrawing: (drawing) => set({ drawing }),
  setHoverEdge: (hoverEdge) => set({ hoverEdge }),
  reset: () => set({ ...initial }),
}));
