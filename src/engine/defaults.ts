// Defaults from the decision register (research/06-build-plan.md §2-B).
import type { Bonuses, BuildingType, Toggles } from './types';

export const DEFAULT_TOGGLES: Toggles = {
  gatePerBuilding: false, // #11: gate counted on the whole site
  countUnderConstructionStations: false, // #12: only stations in service
  excludeParkingFromFAR: false, // #9: parking counts in FAR
  excludeParkingFromOperatingArea: false, // #11: office operating area includes parking
  strictInsetOnRoadEdges: false, // #15; 05 §6 #3: ข้อ 50 on neighbour edges only by default
  corner46Mode: false, // #14: corner wider-road mode is an M2 ghost
  ringMayOverlapStrips: false, // #15
  permeableBasisProvided: false, // #16
  excludePlannedStripFromSite: false, // #19: widening strip stays in site area
  enforceFar10ForHighRise: true, // #10: high-rise capped at 10:1
};

export const DEFAULT_BONUSES: Bonuses = {};

/**
 * #18: yields per building type (assumptions, not law). `avgUnitNet` is the average dwelling unit (condominium)
 * or room including its bathroom (hotel; the legal minimum is 8 m² for two guests excluding the bathroom,
 * Hotel-building MR 2566 ข้อ 14). `efficiency` is net over gross: units or rooms (condominium, hotel), net
 * lettable area (office, retail).
 */
export const YIELD: Record<BuildingType, { efficiency: number; avgUnitNet: number }> = {
  office: { efficiency: 0.8, avgUnitNet: 35 },
  condo: { efficiency: 0.75, avgUnitNet: 35 },
  hotel: { efficiency: 0.65, avgUnitNet: 32 },
  retail: { efficiency: 0.7, avgUnitNet: 35 },
};
