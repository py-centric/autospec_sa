import { HistoricalModel, NurburgringData, VehicleListing } from '../types/vehicle';
import {
  inferLapSourceCategory,
  LapSourceCategory,
  LapSourceFilter,
} from './saNurburgringHistory';

export type LeaderboardBuildCategory = 'production' | 'modified';
export type LeaderboardCategoryFilter = 'all' | LeaderboardBuildCategory;

export interface NurburgringLeaderboardEntry {
  id: string;
  vehicleId?: string;
  brand: string;
  model: string;
  specLabel: string;
  year: number;
  category: LeaderboardBuildCategory;
  lapSourceCategory: LapSourceCategory;
  lapTime: string;
  lapTimeSec: number;
  driver: string;
  powerKw: number;
  drivetrain: string;
  tyreCompound: string;
  buildHighlight: string;
  source: string;
  isSelectedVehicle: boolean;
  overallRank: number;
  categoryRank: number;
  deltaVsFastestSec: number;
  deltaVsSelectedSec: number | null;
}

export interface NurburgringGlobalLeaderboard {
  entries: NurburgringLeaderboardEntry[];
  selectedEntry: NurburgringLeaderboardEntry | null;
  fastestEntry: NurburgringLeaderboardEntry | null;
  fastestProductionEntry: NurburgringLeaderboardEntry | null;
  fastestModifiedEntry: NurburgringLeaderboardEntry | null;
  totalCount: number;
  productionCount: number;
  modifiedCount: number;
}

interface RawLeaderboardSeed {
  id: string;
  vehicleId?: string;
  brand: string;
  model: string;
  specLabel: string;
  year: number;
  category: LeaderboardBuildCategory;
  lapTime: string;
  lapTimeSec: number;
  driver: string;
  powerKw: number;
  drivetrain: string;
  tyreCompound: string;
  buildHighlight: string;
  source: string;
}

/**
 * Parses lap strings such as "6:59.927", "7:49.21 (Clubsport S)", or "8:53 (Standard Mk5)"
 * into exact seconds. Returns null if unparseable.
 */
export function parseLapTimeToSec(rawLapTime?: string | null): number | null {
  if (!rawLapTime) return null;
  const match = rawLapTime.match(/(\d+):(\d{2}(?:\.\d+)?)/);
  if (!match) return null;
  const minutes = Number(match[1]);
  const seconds = Number(match[2]);
  if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) return null;
  return Number((minutes * 60 + seconds).toFixed(3));
}

/**
 * Extracts the clean mm:ss.xx portion from annotated strings like "7:49.21 (Clubsport S)".
 */
export function extractCleanLapLabel(rawLapTime: string): string {
  const match = rawLapTime.match(/(\d+:\d{2}(?:\.\d+)?)/);
  return match ? match[1] : rawLapTime.trim();
}

export function formatLeaderboardDelta(deltaSec: number | null): string {
  if (deltaSec === null) return ' - ';
  if (Math.abs(deltaSec) < 0.005) return 'Baseline';
  const sign = deltaSec > 0 ? '+' : '−';
  return `${sign}${Math.abs(deltaSec).toFixed(2)}s`;
}

/**
 * Curated Modified Builds & Track-Tuned Benchmarks tied to platforms in the AutoSpec SA database.
 * Ensures genuine head-to-head comparison between factory Production specs and Modified Builds.
 */
const CURATED_MODIFIED_BUILDS: RawLeaderboardSeed[] = [
  {
    id: 'mod-porsche-992-gt3-mr',
    brand: 'Porsche',
    model: '911 GT3 Manthey Performance Kit (992.1)',
    specLabel: '4.0 NA Flat-6 PDK · Manthey Track Aero & 4-Way Coilovers',
    year: 2022,
    category: 'modified',
    lapTime: '6:55.737',
    lapTimeSec: 415.737,
    driver: 'Kévin Estre',
    powerKw: 375,
    drivetrain: 'RWD + PTV Plus',
    tyreCompound: 'Michelin Pilot Sport Cup 2 R (N0)',
    buildHighlight: 'Manthey 4-way coilovers, carbon aero disc covers, braided lines & wider rear wing',
    source: 'Notarised Manthey Racing / Porsche Nordschleife Run',
  },
  {
    id: 'mod-bmw-m4-g82-stage2',
    brand: 'BMW',
    model: 'M4 Competition G82 Stage 2+ Clubsport',
    specLabel: '3.0T S58 M xDrive · Stage 2+ ECU/TCU + KW V4 Clubsport',
    year: 2024,
    category: 'modified',
    lapTime: '7:14.80',
    lapTimeSec: 434.8,
    driver: 'Misha Charoudin / Track Build',
    powerKw: 485,
    drivetrain: 'M xDrive AWD',
    tyreCompound: 'Michelin Pilot Sport Cup 2 R',
    buildHighlight: 'Bootmod3 Stage 2+ map, KW V4 Clubsport, AP Racing Pro 5000R & half-cage',
    source: 'Nürburgring Modified Track Database',
  },
  {
    id: 'mod-golf-8-r-stage2',
    brand: 'Volkswagen',
    model: 'Golf 8 R Stage 2+ Track Spec',
    specLabel: '2.0 TSI EA888 Evo4 · Stage 2+ ECU/DSG + KW Clubsport',
    year: 2024,
    category: 'modified',
    lapTime: '7:34.20',
    lapTimeSec: 454.2,
    driver: 'Tuner Clubsport Test',
    powerKw: 315,
    drivetrain: '4Motion AWD + Torque Vectoring',
    tyreCompound: 'Nankang CR-S Semi-Slick',
    buildHighlight: 'Stage 2+ ECU/TCU tune, RacingLine intercooler, KW Clubsport 2-way & 6-pot BBK',
    source: 'Nürburgring Modified Track Database',
  },
  {
    id: 'mod-subaru-sti-timeattack',
    brand: 'Subaru',
    model: 'Impreza WRX STI GD Time-Attack Build',
    specLabel: '2.5T Forged EJ25 · GT3076R + Nitron R3 Coilovers',
    year: 2023,
    category: 'modified',
    lapTime: '7:43.50',
    lapTimeSec: 463.5,
    driver: 'Privateer Time-Attack Entry',
    powerKw: 310,
    drivetrain: 'Symmetrical AWD + DCCD',
    tyreCompound: 'Yokohama Advan A052',
    buildHighlight: 'Forged pistons/rods, baffled sump, Nitron R3 3-way dampers & flat floor diffuser',
    source: 'Nürburgring Modified Track Database',
  },
  {
    id: 'mod-bmw-m3-e46-track',
    brand: 'BMW',
    model: 'M3 E46 CSL-Spec Track Build',
    specLabel: '3.2 NA S54 · Carbon Airbox + Intrax 1K2 + Half-Cage',
    year: 2023,
    category: 'modified',
    lapTime: '7:46.10',
    lapTimeSec: 466.1,
    driver: 'RingTool Specialist Benchmark',
    powerKw: 278,
    drivetrain: 'RWD + Drexler Plated LSD',
    tyreCompound: 'Nankang AR-1 Semi-Slick',
    buildHighlight: 'CSL carbon intake, Alpha-N tune, Drexler LSD, Intrax 1K2 & 1,320 kg weight strip',
    source: 'Nürburgring Modified Track Database',
  },
  {
    id: 'vw-polo-gti-modified',
    vehicleId: 'vw-polo-gti-modified',
    brand: 'Volkswagen',
    model: 'Polo GTI (Stage 2 Track Spec)',
    specLabel: '2.0 TSI EA888 · Stage 2 ECU/TCU + Ohlins + AP Racing',
    year: 2024,
    category: 'modified',
    lapTime: '8:08.40',
    lapTimeSec: 488.4,
    driver: 'AutoSpec SA Track Benchmark',
    powerKw: 212,
    drivetrain: 'FWD + XDS Electronic Diff',
    tyreCompound: 'Michelin Pilot Sport Cup 2',
    buildHighlight: 'Stage 2 ECU/TCU remap, downpipe & intercooler, Ohlins Road & Track & AP 4-pot BBK',
    source: 'AutoSpec SA Modified Directory Benchmark',
  },
];

function extractEndYear(yearsSoldSA: string): number {
  const matches = yearsSoldSA.match(/\d{4}/g);
  if (!matches || matches.length === 0) return 2015;
  return Number(matches[matches.length - 1]);
}

/**
 * Builds the complete Global Nürburgring Leaderboard combining:
 * 1) Active directory vehicles with recorded Nürburgring times (Production & Modified),
 * 2) Historical SA archive models with recorded Nürburgring lap times (Production), and
 * 3) Curated Modified / Track-Prepped builds in the database (Modified).
 */
export function buildNurburgringGlobalLeaderboard(
  selectedVehicleId: string,
  selectedVehicleLabel: string,
  selectedNurburgring: NurburgringData,
  selectedPowerKw: number,
  selectedDrivetrain: string,
  catalogVehicles: VehicleListing[],
  historicalModels: HistoricalModel[]
): NurburgringGlobalLeaderboard {
  const seedsById = new Map<string, RawLeaderboardSeed>();

  // 1. Active catalog vehicles with recorded Nürburgring telemetry
  for (const v of catalogVehicles) {
    if (!v.nurburgring) continue;
    const isModified = Boolean(v.modifiedBuild);
    const highestPowerKw = Math.max(
      v.powerKw,
      v.modifiedBuild?.measuredOutputKw ?? 0,
      ...v.trims.map((t) => t.powerKw)
    );
    seedsById.set(v.id, {
      id: v.id,
      vehicleId: v.id,
      brand: v.brand,
      model: v.model,
      specLabel: isModified
        ? v.modifiedBuild!.buildTitle
        : `${v.engineLayout} · ${v.gearbox}`,
      year: v.nurburgring.year,
      category: isModified ? 'modified' : 'production',
      lapTime: v.nurburgring.lapTime,
      lapTimeSec: v.nurburgring.lapTimeSec,
      driver: v.nurburgring.driver,
      powerKw: highestPowerKw,
      drivetrain: v.drivetrain,
      tyreCompound: v.nurburgring.weather.tyreCompound,
      buildHighlight: isModified
        ? `${v.modifiedBuild!.ecuTune} · ${v.modifiedBuild!.suspensionAndChassis}`
        : `Factory SA Production · ${v.nurburgring.configuration}`,
      source: v.nurburgring.verifiedSource,
    });
  }

  // Ensure the currently selected vehicle is always present even if synced externally
  if (!seedsById.has(selectedVehicleId)) {
    const parts = selectedVehicleLabel.trim().split(/\s+/);
    const brand = parts[0] ?? 'Selected';
    const model = parts.slice(1).join(' ') || selectedVehicleLabel;
    seedsById.set(selectedVehicleId, {
      id: selectedVehicleId,
      vehicleId: selectedVehicleId,
      brand,
      model,
      specLabel: selectedNurburgring.configuration,
      year: selectedNurburgring.year,
      category: 'production',
      lapTime: selectedNurburgring.lapTime,
      lapTimeSec: selectedNurburgring.lapTimeSec,
      driver: selectedNurburgring.driver,
      powerKw: selectedPowerKw,
      drivetrain: selectedDrivetrain,
      tyreCompound: selectedNurburgring.weather.tyreCompound,
      buildHighlight: `Factory Production · ${selectedNurburgring.configuration}`,
      source: selectedNurburgring.verifiedSource,
    });
  }

  // 2. Historical Archive models with recorded Nürburgring lap times
  for (const h of historicalModels) {
    const parsedSec = parseLapTimeToSec(h.nurburgringLapTime);
    if (parsedSec === null || !h.nurburgringLapTime) continue;
    const cleanLap = extractCleanLapLabel(h.nurburgringLapTime);
    const noteMatch = h.nurburgringLapTime.match(/\(([^)]+)\)/);
    const variantNote = noteMatch ? noteMatch[1] : h.generation;

    seedsById.set(h.id, {
      id: h.id,
      brand: h.brand,
      model: `${h.model}`,
      specLabel: `${h.generation} · ${variantNote}`,
      year: extractEndYear(h.yearsSoldSA),
      category: 'production',
      lapTime: cleanLap,
      lapTimeSec: parsedSec,
      driver: 'Historical Archive Record',
      powerKw: h.powerKw,
      drivetrain: h.drivetrain,
      tyreCompound: 'Period OEM Performance Tyre',
      buildHighlight: `SA Historical Archive (${h.yearsSoldSA}) · ${h.gearbox}`,
      source: 'AutoSpec SA Historical Archive',
    });
  }

  // 3. Curated Modified Builds (do not overwrite if active vehicle already defined)
  for (const modSeed of CURATED_MODIFIED_BUILDS) {
    if (!seedsById.has(modSeed.id)) {
      const matchingCatalogVehicle = modSeed.vehicleId
        ? catalogVehicles.find((v) => v.id === modSeed.vehicleId)
        : undefined;
      seedsById.set(modSeed.id, {
        ...modSeed,
        vehicleId: matchingCatalogVehicle ? matchingCatalogVehicle.id : undefined,
      });
    }
  }

  // Sort globally fastest -> slowest
  const sortedSeeds = Array.from(seedsById.values()).sort(
    (a, b) => a.lapTimeSec - b.lapTimeSec
  );

  const fastestSec = sortedSeeds[0]?.lapTimeSec ?? 0;
  const selectedSeed = sortedSeeds.find((s) => s.id === selectedVehicleId) ?? null;
  const selectedSec = selectedSeed?.lapTimeSec ?? null;

  let prodCounter = 0;
  let modCounter = 0;

  const entries: NurburgringLeaderboardEntry[] = sortedSeeds.map((seed, index) => {
    const categoryRank =
      seed.category === 'production' ? ++prodCounter : ++modCounter;

    return {
      ...seed,
      lapSourceCategory: inferLapSourceCategory(`${seed.source} ${seed.driver}`),
      isSelectedVehicle: seed.id === selectedVehicleId,
      overallRank: index + 1,
      categoryRank,
      deltaVsFastestSec: Number((seed.lapTimeSec - fastestSec).toFixed(3)),
      deltaVsSelectedSec:
        selectedSec !== null
          ? Number((seed.lapTimeSec - selectedSec).toFixed(3))
          : null,
    };
  });

  const selectedEntry = entries.find((e) => e.isSelectedVehicle) ?? null;
  const fastestEntry = entries[0] ?? null;
  const fastestProductionEntry =
    entries.find((e) => e.category === 'production') ?? null;
  const fastestModifiedEntry =
    entries.find((e) => e.category === 'modified') ?? null;

  return {
    entries,
    selectedEntry,
    fastestEntry,
    fastestProductionEntry,
    fastestModifiedEntry,
    totalCount: entries.length,
    productionCount: prodCounter,
    modifiedCount: modCounter,
  };
}

export function filterLeaderboardByCategory(
  entries: NurburgringLeaderboardEntry[],
  category: LeaderboardCategoryFilter
): NurburgringLeaderboardEntry[] {
  if (category === 'all') return entries;
  return entries.filter((entry) => entry.category === category);
}

export function filterLeaderboardBySource(
  entries: NurburgringLeaderboardEntry[],
  sourceFilter: LapSourceFilter
): NurburgringLeaderboardEntry[] {
  if (sourceFilter === 'all') return entries;
  return entries.filter((entry) => entry.lapSourceCategory === sourceFilter);
}
