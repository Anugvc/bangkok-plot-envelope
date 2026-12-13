// Interface contract: copied verbatim from research/06-build-plan.md §3. Do not edit here without editing the plan.
import type { FeatureCollection } from 'geojson';
export type LngLat = [number, number];
export type EdgeType = 'road' | 'neighbour' | 'waterway' | 'publicLand';
export interface RoadInfo {
  name?: string; rowNow: number; rowPlanned?: number; isPublic: boolean;
  listedL2: boolean; continuityConfirmed: boolean; source: 'register' | 'osm-estimate' | 'user';
}
export interface EdgeInput { i: number; type: EdgeType; road?: RoadInfo; waterway?: { width: number; listedL3: boolean }; }
export type BuildingType = 'office' | 'condo' | 'hotel' | 'retail';
export interface Toggles {
  gatePerBuilding: boolean; countUnderConstructionStations: boolean; excludeParkingFromFAR: boolean;
  excludeParkingFromOperatingArea: boolean; strictInsetOnRoadEdges: boolean; corner46Mode: boolean;
  ringMayOverlapStrips: boolean; permeableBasisProvided: boolean; excludePlannedStripFromSite: boolean;
  enforceFar10ForHighRise: boolean;
}
export interface Bonuses { retentionM3?: number; greenLevel?: 0 | 1 | 2 | 3 | 4; affordableArea?: number; }
export interface SiteInput {
  plot: LngLat[]; edges: EdgeInput[]; buildingType: BuildingType;
  avgUnitNet: number; efficiency: number; toggles: Toggles; bonuses: Bonuses; zoneOverride?: string;
}
export type Status = 'PASS' | 'FAIL' | 'WARN' | 'INFO' | 'NA';
export interface Check { id: string; label: string; status: Status; value?: string; limit?: string; source: string; binding?: boolean; note?: string; }
export interface Plate { z0: number; z1: number; rings: LngLat[][]; }
export interface Envelope { kind: 'lowRise' | 'highRise'; permitted: boolean; plates: Plate[]; maxHeight: number; bindingRules: string[]; }
export type Use = 'parking' | 'lobby' | 'office' | 'residential' | 'hotel' | 'retail' | 'amenity';
export interface Floor { level: number; z0: number; z1: number; use: Use; rings: LngLat[][]; area: number; }
export interface Mass { id: string; floors: Floor[]; deckHeight: number; topHeight: number; area: number; category: 'small' | 'L' | 'HR' | 'XL' | 'HR+XL'; }
export interface Design {
  id: 'D1' | 'D2'; name: string; status: 'PASS' | 'FAIL' | 'NOT_PERMITTED'; masses: Mass[];
  totals: { gfa: number; far: number; useGfa: number; parkingGfa: number; operatingArea: number; units: number;
            parkingRequired: number; coverage: number; openSpace: number; openSpaceRequired: number;
            permeable: number; permeableRequired: number; };
  checks: Check[];
}
export interface ZoneInfo { code: string; subzone: string; far: number; osr: number; verifiedZone: boolean; shares: { subzone: string; share: number }[]; nearEdge: boolean; }
export interface PlotIssue { kind: 'selfIntersection' | 'tooSmall' | 'degenerate'; message: string; at?: LngLat; }
export interface EvalOutput {
  ok: boolean; issue?: PlotIssue;
  siteArea: number; zone: ZoneInfo; banners: string[]; siteChecks: Check[]; envelopes: Envelope[];
  overlays: { insetZones: LngLat[][][]; fireRing?: LngLat[][]; station500?: LngLat[][][] };
  designs: Design[]; assumptions: string[]; timingMs: number;
}
export interface EngineData { zones: FeatureCollection; transit: FeatureCollection; }
export declare function evaluate(input: SiteInput, data: EngineData): EvalOutput;
