import { SERVER_API_ENABLED, SERVER_API_UNAVAILABLE_MESSAGE } from '../config/runtime';
import {
  NurburgringHistoricalLap,
  classifyTyreCategoryFromCompound,
  LapTyreCategory,
  LapTirePressureLog,
  LapServiceHistoryRecord,
  getDefaultLapTirePressureLog,
  getLapServiceHistoryRecord,
} from './saNurburgringHistory';
import { SA_VEHICLES } from './saVehicles';
import type { TorquePowerPoint, VehicleListing } from '../types/vehicle';

export interface LapTelemetryPoint {
  rpm: number;
  powerKw: number;
  torqueNm: number;
  speedKmh: number;
  gear: number;
  throttlePct: number;
  sectorHint: string;
}

export interface GearShiftMarker {
  gear: number;
  nextGear: number;
  shiftRpm: number;
  speedKmh: number;
  sectorHint: string;
}

export interface LapTelemetrySectorSummary {
  sectorId: string;
  sectorName: string;
  minSpeedKmh: number;
  peakSpeedKmh: number;
  gearRange: string;
  avgRpm: number;
}

export interface LapTelemetryPayload {
  vehicleId: string;
  lapId: string;
  lapLabel: string;
  lapTime: string;
  year: number;
  driver: string;
  recordedDateIso: string;
  surfaceCondition: string;
  tyreCategory: LapTyreCategory;
  tyreCompound: string;
  fuelUsed: string;
  octaneRatingRon: string;
  peakSpeedKmh: number;
  maxGear: number;
  avgRpm: number;
  shiftMarkers: GearShiftMarker[];
  pointsByRpm: LapTelemetryPoint[];
  sectorSummaries: LapTelemetrySectorSummary[];
  tirePressureLog: LapTirePressureLog;
  serviceHistory: LapServiceHistoryRecord;
}

function inferMaxGearsFromGearbox(gearboxText: string): number {
  const m = gearboxText.match(/(\d+)-speed/i);
  if (m) {
    const n = Number(m[1]);
    if (n >= 5 && n <= 10) return n;
  }
  if (gearboxText.toLowerCase().includes('single-speed')) return 1;
  return 7;
}

function deriveTelemetryCalibrationFactor(lap: NurburgringHistoricalLap): {
  powerMultiplier: number;
  speedMultiplier: number;
} {
  let powerMultiplier = 1.0;
  let speedMultiplier = 1.0;

  if (lap.surfaceCondition === 'Wet') {
    powerMultiplier *= 0.91;
    speedMultiplier *= 0.89;
  } else if (lap.surfaceCondition === 'Damp') {
    powerMultiplier *= 0.96;
    speedMultiplier *= 0.95;
  }

  // Older/earlier generation specs typically ran slightly lower boost/output than latest CS/20 Years
  const kwMatch = lap.trimOrSpec.match(/(\d{3})\s*kW/i);
  if (kwMatch) {
    const specKw = Number(kwMatch[1]);
    if (specKw > 0) {
      powerMultiplier *= Math.min(1.12, Math.max(0.84, specKw / 245));
    }
  }

  return { powerMultiplier, speedMultiplier };
}

export function buildLapTelemetryPayload(
  vehicle: VehicleListing,
  lap: NurburgringHistoricalLap
): LapTelemetryPayload {
  const baseCurve: TorquePowerPoint[] =
    vehicle.torquePowerCurve.length > 0
      ? [...vehicle.torquePowerCurve].sort((a, b) => a.rpm - b.rpm)
      : [
          { rpm: 2000, powerKw: Math.round(vehicle.powerKw * 0.45), torqueNm: Math.round(vehicle.torqueNm * 0.85) },
          { rpm: 4000, powerKw: Math.round(vehicle.powerKw * 0.82), torqueNm: vehicle.torqueNm },
          { rpm: 6000, powerKw: vehicle.powerKw, torqueNm: Math.round(vehicle.torqueNm * 0.88) },
        ];

  const maxGear = Math.min(8, Math.max(1, inferMaxGearsFromGearbox(vehicle.gearbox)));
  const minRpm = baseCurve[0].rpm;
  const maxRpm = baseCurve[baseCurve.length - 1].rpm;
  const rpmSpan = Math.max(1000, maxRpm - minRpm);

  const effectiveTopSpeed = vehicle.performance.topSpeedKmh ?? 200;
  const rawTrapMax =
    vehicle.nurburgring && vehicle.nurburgring.sectors.length > 0
      ? Math.max(...vehicle.nurburgring.sectors.map((s) => s.sectorSpeedTrapKmh))
      : Math.min(effectiveTopSpeed, 265);

  const { powerMultiplier, speedMultiplier } = deriveTelemetryCalibrationFactor(lap);

  // Calibrate realistic peak speed at Döttinger Höhe for this vehicle & lap condition
  const calibratedPeakSpeed = Math.round(
    Math.min(effectiveTopSpeed + 8, rawTrapMax * speedMultiplier)
  );

  // For single-speed EVs, treat effective speed band cleanly; for geared ICE, distribute G2..maxGear across full track load RPM sweep
  const activeLowerGear = maxGear > 1 ? 2 : 1;
  const gearCountInSweep = Math.max(1, maxGear - activeLowerGear + 1);

  const sectorLabels = [
    'Hatzenbach → Schwedenkreuz',
    'Adenauer Forst → Kallenhard',
    'Ex-Mühle → Karussell',
    'Pflanzgarten → Döttinger Höhe',
  ];

  const pointsByRpm: LapTelemetryPoint[] = baseCurve.map((pt, idx) => {
    const progress = (pt.rpm - minRpm) / rpmSpan;
    const curvedSpeedPct = Math.pow(Math.max(0.08, progress), 0.86);
    const baseMinLapSpeed = lap.surfaceCondition === 'Wet' ? 62 : 76;
    const speedKmh = Math.round(
      baseMinLapSpeed + curvedSpeedPct * Math.max(80, calibratedPeakSpeed - baseMinLapSpeed)
    );

    const gear =
      maxGear === 1
        ? 1
        : Math.min(
            maxGear,
            activeLowerGear + Math.floor(progress * (gearCountInSweep - 0.01))
          );

    const throttlePct =
      lap.surfaceCondition === 'Wet'
        ? Math.min(96, Math.round(68 + progress * 28))
        : Math.min(100, Math.round(78 + progress * 22));

    const sectorHint = sectorLabels[
      Math.min(sectorLabels.length - 1, Math.floor((idx / baseCurve.length) * sectorLabels.length))
    ];

    // Normalize power relative to vehicle's base power scaled cleanly for lap-specific output
    const kwMatch = lap.trimOrSpec.match(/(\d{3})\s*kW/i);
    const lapKwScale =
      kwMatch && vehicle.powerKw > 0
        ? (Number(kwMatch[1]) / vehicle.powerKw) * (lap.surfaceCondition === 'Wet' ? 0.92 : 1.0)
        : powerMultiplier;

    return {
      rpm: pt.rpm,
      powerKw: Math.round(pt.powerKw * lapKwScale),
      torqueNm: Math.round(pt.torqueNm * Math.min(1.12, Math.max(0.84, lapKwScale))),
      speedKmh,
      gear,
      throttlePct,
      sectorHint,
    };
  });

  // Shift markers positioned cleanly along RPM sweep for gears activeLowerGear .. (maxGear - 1)
  const shiftMarkers: GearShiftMarker[] = [];
  if (maxGear > 1) {
    for (let g = activeLowerGear; g < maxGear; g++) {
      const frac = (g - activeLowerGear + 1) / gearCountInSweep;
      const shiftRpm = Math.round(minRpm + frac * rpmSpan * 0.94);
      const nearest = pointsByRpm.reduce((best, curr) =>
        Math.abs(curr.rpm - shiftRpm) < Math.abs(best.rpm - shiftRpm) ? curr : best
      );
      shiftMarkers.push({
        gear: g,
        nextGear: g + 1,
        shiftRpm,
        speedKmh: Math.round(
          76 + Math.pow(frac, 0.86) * Math.max(80, calibratedPeakSpeed - 76)
        ),
        sectorHint: nearest.sectorHint,
      });
    }
  }

  const sectorSummaries: LapTelemetrySectorSummary[] = (
    vehicle.nurburgring?.sectors ?? [
      { id: 's1', name: 'Sector 1', landmarks: 'Hatzenbach - Schwedenkreuz', sectorSpeedTrapKmh: calibratedPeakSpeed - 12 },
      { id: 's2', name: 'Sector 2', landmarks: 'Adenauer Forst - Bergwerk', sectorSpeedTrapKmh: calibratedPeakSpeed - 34 },
      { id: 's3', name: 'Sector 3', landmarks: 'Karussell - Hohe Acht', sectorSpeedTrapKmh: calibratedPeakSpeed - 28 },
      { id: 's4', name: 'Sector 4', landmarks: 'Pflanzgarten - Döttinger Höhe', sectorSpeedTrapKmh: calibratedPeakSpeed },
    ]
  ).map((sec, idx) => {
    const trap = Math.round(sec.sectorSpeedTrapKmh * speedMultiplier);
    const minSpd = Math.max(58, Math.round(trap * (idx === 1 || idx === 2 ? 0.34 : 0.42)));
    const lowG = idx === 1 || idx === 2 ? Math.min(2, maxGear) : Math.min(3, maxGear);
    const highG = idx === 3 ? maxGear : Math.max(lowG, maxGear - 1);
    return {
      sectorId: sec.id,
      sectorName: sec.name,
      minSpeedKmh: minSpd,
      peakSpeedKmh: trap,
      gearRange: maxGear === 1 ? 'Single-Speed EV' : `G${lowG}-G${highG}`,
      avgRpm: Math.round(minRpm + (0.64 + idx * 0.04) * rpmSpan),
    };
  });

  const avgRpm = Math.round(
    pointsByRpm.reduce((sum, p) => sum + p.rpm, 0) / Math.max(1, pointsByRpm.length)
  );

  return {
    vehicleId: vehicle.id,
    lapId: lap.id,
    lapLabel: `${lap.year} ${lap.modelGeneration}`,
    lapTime: lap.lapTime,
    year: lap.year,
    driver: lap.driver,
    recordedDateIso: lap.recordedDateIso,
    surfaceCondition: lap.surfaceCondition,
    tyreCategory: lap.tyreCategory ?? classifyTyreCategoryFromCompound(lap.tyreCompound),
    tyreCompound: lap.tyreCompound,
    fuelUsed: lap.fuelUsed,
    octaneRatingRon: lap.octaneRatingRon,
    peakSpeedKmh: calibratedPeakSpeed,
    maxGear,
    avgRpm,
    shiftMarkers,
    pointsByRpm,
    sectorSummaries,
    tirePressureLog: lap.tirePressureLog ?? getDefaultLapTirePressureLog(lap),
    serviceHistory: lap.serviceHistory ?? getLapServiceHistoryRecord(lap),
  };
}

export function getVehicleAndLapTelemetryById(
  vehicleId: string,
  lapId: string,
  allVehicles: VehicleListing[] = SA_VEHICLES,
  laps?: NurburgringHistoricalLap[]
): LapTelemetryPayload | null {
  const vehicle = allVehicles.find((v) => v.id === vehicleId);
  if (!vehicle || !vehicle.nurburgring) return null;
  const lapList = laps ?? [];
  const foundLap = lapList.find((l) => l.id === lapId);
  if (!foundLap) return null;
  return buildLapTelemetryPayload(vehicle, foundLap);
}

export async function fetchLapTelemetryFromApi(
  vehicleId: string,
  lapId: string
): Promise<LapTelemetryPayload> {
  if (!SERVER_API_ENABLED) {
    throw new Error(SERVER_API_UNAVAILABLE_MESSAGE);
  }
  const res = await fetch(
    `/api/nurburgring/lap-telemetry?vehicleId=${encodeURIComponent(
      vehicleId
    )}&lapId=${encodeURIComponent(lapId)}`
  );
  const data = (await res.json()) as {
    ok?: boolean;
    error?: string;
    telemetry?: LapTelemetryPayload;
  };
  if (!res.ok || !data.ok || !data.telemetry) {
    throw new Error(data.error ?? 'Unable to load lap telemetry trace.');
  }
  return data.telemetry;
}
