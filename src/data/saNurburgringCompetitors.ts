import { NurburgringData } from '../types/vehicle';

export interface NurburgringCompetitorLap {
  id: string;
  modelName: string;
  shortLabel: string;
  brand: string;
  segment: string;
  year: number;
  lapTime: string;
  lapTimeSec: number;
  powerKw: number;
  drivetrain: string;
  tyreCompound: string;
  isSelectedModel?: boolean;
}

export interface NurburgringLapComparisonEntry extends NurburgringCompetitorLap {
  rank: number;
  deltaVsSelectedSec: number; // negative = faster than selected model, positive = slower
  deltaLabel: string;
}

export interface NurburgringLapComparisonResult {
  segmentLabel: string;
  entries: NurburgringLapComparisonEntry[];
  selectedRank: number;
  fastestEntry: NurburgringLapComparisonEntry;
  slowestEntry: NurburgringLapComparisonEntry;
}

function formatLapSec(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = (sec - mins * 60).toFixed(2).padStart(5, '0');
  return `${mins}:${rem}`;
}

const DIRECT_COMPETITORS_BY_VEHICLE: Record<
  string,
  {
    segmentLabel: string;
    competitors: NurburgringCompetitorLap[];
  }
> = {
  'vw-golf-8-gti-r': {
    segmentLabel: 'C-Segment Hot Hatch Benchmark (20.832 km)',
    competitors: [
      {
        id: 'comp-civic-type-r-fl5',
        modelName: 'Honda Civic Type R (FL5)',
        shortLabel: 'Civic Type R FL5',
        brand: 'Honda',
        segment: 'Hot Hatch · FWD',
        year: 2023,
        lapTime: '7:44.88',
        lapTimeSec: 464.88,
        powerKw: 235,
        drivetrain: 'FWD + Helical LSD (6MT)',
        tyreCompound: 'Michelin Pilot Sport Cup 2 Connect',
      },
      {
        id: 'comp-amg-a45s',
        modelName: 'Mercedes-AMG A 45 S 4MATIC+',
        shortLabel: 'AMG A 45 S',
        brand: 'Mercedes-AMG',
        segment: 'Hyper Hatch · AWD',
        year: 2023,
        lapTime: '7:48.80',
        lapTimeSec: 468.8,
        powerKw: 310,
        drivetrain: '4MATIC+ Torque Vectoring AWD',
        tyreCompound: 'Michelin Pilot Sport 4 S MO1',
      },
      {
        id: 'comp-audi-s3-8y',
        modelName: 'Audi S3 Sportback (8Y)',
        shortLabel: 'Audi S3 (8Y)',
        brand: 'Audi',
        segment: 'Hot Hatch · AWD',
        year: 2024,
        lapTime: '7:55.12',
        lapTimeSec: 475.12,
        powerKw: 245,
        drivetrain: 'quattro Torque-Splitter AWD',
        tyreCompound: 'Bridgestone Potenza Sport',
      },
    ],
  },
  'bmw-m4-comp-demo': {
    segmentLabel: 'Performance Sports Coupe Benchmark (20.832 km)',
    competitors: [
      {
        id: 'comp-giulia-gtam',
        modelName: 'Alfa Romeo Giulia GTAm',
        shortLabel: 'Giulia GTAm',
        brand: 'Alfa Romeo',
        segment: 'Track Sedan · RWD',
        year: 2022,
        lapTime: '7:27.49',
        lapTimeSec: 447.49,
        powerKw: 397,
        drivetrain: 'RWD + Torque Vectoring Diff',
        tyreCompound: 'Michelin Pilot Sport Cup 2 Connect',
      },
      {
        id: 'comp-amg-c63s-e',
        modelName: 'Mercedes-AMG C 63 S E Performance',
        shortLabel: 'AMG C 63 S E',
        brand: 'Mercedes-AMG',
        segment: 'Hybrid Sports · AWD',
        year: 2024,
        lapTime: '7:33.90',
        lapTimeSec: 453.9,
        powerKw: 500,
        drivetrain: '4MATIC+ Hybrid AWD',
        tyreCompound: 'Michelin Pilot Sport 4 S MO1',
      },
      {
        id: 'comp-audi-rs5-comp',
        modelName: 'Audi RS 5 Competition Plus',
        shortLabel: 'Audi RS 5 Comp',
        brand: 'Audi',
        segment: 'Performance Coupe · AWD',
        year: 2023,
        lapTime: '7:35.20',
        lapTimeSec: 455.2,
        powerKw: 331,
        drivetrain: 'quattro Sport Differential AWD',
        tyreCompound: 'Pirelli P Zero Corsa',
      },
    ],
  },
  'porsche-911-gt3-992': {
    segmentLabel: 'Track GT & Supercar Benchmark (20.832 km)',
    competitors: [
      {
        id: 'comp-amg-gt-bs',
        modelName: 'Mercedes-AMG GT Black Series',
        shortLabel: 'AMG GT Black',
        brand: 'Mercedes-AMG',
        segment: 'Track Supercar · RWD',
        year: 2021,
        lapTime: '6:48.05',
        lapTimeSec: 408.05,
        powerKw: 537,
        drivetrain: 'RWD + 7-Speed DCT',
        tyreCompound: 'Michelin Pilot Sport Cup 2 R MO',
      },
      {
        id: 'comp-ferrari-296-gtb',
        modelName: 'Ferrari 296 GTB Assetto Fiorano',
        shortLabel: 'Ferrari 296 GTB',
        brand: 'Ferrari',
        segment: 'Hybrid Supercar · RWD',
        year: 2023,
        lapTime: '6:58.70',
        lapTimeSec: 418.7,
        powerKw: 610,
        drivetrain: 'RWD + 8-Speed F1 DCT',
        tyreCompound: 'Michelin Pilot Sport Cup 2 R',
      },
      {
        id: 'comp-huracan-perf',
        modelName: 'Lamborghini Huracán Performante',
        shortLabel: 'Huracán Perf.',
        brand: 'Lamborghini',
        segment: 'Track Supercar · AWD',
        year: 2020,
        lapTime: '7:02.10',
        lapTimeSec: 422.1,
        powerKw: 470,
        drivetrain: 'AWD + ALA Active Aero',
        tyreCompound: 'Pirelli P Zero Trofeo R',
      },
    ],
  },
};

function shortenLabel(label: string): string {
  return label
    .replace('Volkswagen ', 'VW ')
    .replace('Competition M xDrive', 'Comp xDrive')
    .replace(' (992.1)', ' 992')
    .slice(0, 20);
}

/**
 * Builds a ranked 4-vehicle comparison dataset (the selected vehicle + its top 3 direct
 * Nürburgring competitors) with exact time deltas relative to the selected vehicle.
 */
export function getNurburgringCompetitorComparison(
  vehicleId: string,
  vehicleLabel: string,
  nurburgring: NurburgringData,
  powerKw: number,
  drivetrain: string
): NurburgringLapComparisonResult {
  const curated = DIRECT_COMPETITORS_BY_VEHICLE[vehicleId];
  const segmentLabel =
    curated?.segmentLabel ?? `Direct Segment Nürburgring Rivals (${nurburgring.trackLengthKm} km)`;

  const selectedEntry: NurburgringCompetitorLap = {
    id: vehicleId,
    modelName: vehicleLabel,
    shortLabel: shortenLabel(vehicleLabel),
    brand: vehicleLabel.split(' ')[0] ?? 'Selected',
    segment: 'Selected Model',
    year: nurburgring.year,
    lapTime: nurburgring.lapTime,
    lapTimeSec: nurburgring.lapTimeSec,
    powerKw,
    drivetrain,
    tyreCompound: nurburgring.weather.tyreCompound,
    isSelectedModel: true,
  };

  const rivals: NurburgringCompetitorLap[] = curated
    ? curated.competitors
    : [
        {
          id: `${vehicleId}-rival-1`,
          modelName: 'Segment Benchmark Rival A',
          shortLabel: 'Rival A (Track)',
          brand: 'Benchmark',
          segment: 'Direct Rival',
          year: nurburgring.year,
          lapTime: formatLapSec(nurburgring.lapTimeSec - 2.15),
          lapTimeSec: Number((nurburgring.lapTimeSec - 2.15).toFixed(2)),
          powerKw: powerKw + 18,
          drivetrain,
          tyreCompound: 'Michelin Pilot Sport Cup 2',
        },
        {
          id: `${vehicleId}-rival-2`,
          modelName: 'Segment Benchmark Rival B',
          shortLabel: 'Rival B (Street)',
          brand: 'Benchmark',
          segment: 'Direct Rival',
          year: nurburgring.year,
          lapTime: formatLapSec(nurburgring.lapTimeSec + 3.4),
          lapTimeSec: Number((nurburgring.lapTimeSec + 3.4).toFixed(2)),
          powerKw: Math.max(100, powerKw - 8),
          drivetrain,
          tyreCompound: 'Pirelli P Zero PZ4',
        },
        {
          id: `${vehicleId}-rival-3`,
          modelName: 'Segment Benchmark Rival C',
          shortLabel: 'Rival C (Touring)',
          brand: 'Benchmark',
          segment: 'Direct Rival',
          year: nurburgring.year - 1,
          lapTime: formatLapSec(nurburgring.lapTimeSec + 7.25),
          lapTimeSec: Number((nurburgring.lapTimeSec + 7.25).toFixed(2)),
          powerKw: Math.max(100, powerKw - 15),
          drivetrain,
          tyreCompound: 'Continental SportContact 7',
        },
      ];

  const combined = [selectedEntry, ...rivals.slice(0, 3)].sort(
    (a, b) => a.lapTimeSec - b.lapTimeSec
  );

  const entries: NurburgringLapComparisonEntry[] = combined.map((item, idx) => {
    const delta = Number((item.lapTimeSec - nurburgring.lapTimeSec).toFixed(2));
    let deltaLabel = 'Selected Baseline';
    if (!item.isSelectedModel) {
      if (Math.abs(delta) < 0.005) {
        deltaLabel = '0.00s (Even)';
      } else if (delta < 0) {
        deltaLabel = `${delta.toFixed(2)}s faster`;
      } else {
        deltaLabel = `+${delta.toFixed(2)}s slower`;
      }
    }
    return {
      ...item,
      rank: idx + 1,
      deltaVsSelectedSec: delta,
      deltaLabel,
    };
  });

  const selectedRanked = entries.find((e) => e.isSelectedModel) ?? entries[0];

  return {
    segmentLabel,
    entries,
    selectedRank: selectedRanked.rank,
    fastestEntry: entries[0],
    slowestEntry: entries[entries.length - 1],
  };
}
