import { VehicleListing } from '../types/vehicle';
import {
  classifyTyreCategoryFromCompound,
  LapSourceCategory,
  LapSourceFilter,
  LapTyreCategory,
} from './saNurburgringHistory';

export type CircuitContinentRegion =
  | 'Europe'
  | 'North America'
  | 'Australia'
  | 'Asia'
  | 'South Africa';

export type CircuitTrackMaintenance = 'resurfaced' | 'legacy';
export type CircuitMaintenanceFilter = 'all' | CircuitTrackMaintenance;

export interface CircuitLapRecord {
  id: string;
  circuitName: string;
  country: string;
  region: 'International' | 'South Africa';
  continent: CircuitContinentRegion;
  circuitType: 'GP / Endurance' | 'Technical / Club' | 'Mountain / Street';
  trackLengthKm: number;
  lapTime: string;
  lapTimeSec: number;
  avgSpeedKmh: number;
  driver: string;
  year: number;
  sourceType: 'Official Manufacturer' | 'Independent / Media';
  lapSourceCategory: LapSourceCategory;
  sourceName: string;
  tyreOrNote: string;
  tyreCategory: LapTyreCategory;
  fuelUsed: string;
  octaneRatingRon: string;
  trackMaintenance: CircuitTrackMaintenance;
  trackMaintenanceNote: string;
  circuitProductionBenchmark?: string;
}

type RawCircuitSeed = Omit<
  CircuitLapRecord,
  | 'avgSpeedKmh'
  | 'lapSourceCategory'
  | 'tyreCategory'
  | 'fuelUsed'
  | 'octaneRatingRon'
  | 'trackMaintenance'
  | 'trackMaintenanceNote'
> & {
  tyreCategory?: LapTyreCategory;
  fuelUsed?: string;
  octaneRatingRon?: string;
  trackMaintenance?: CircuitTrackMaintenance;
  trackMaintenanceNote?: string;
};

function deriveCircuitTrackMaintenance(
  seed: RawCircuitSeed
): { trackMaintenance: CircuitTrackMaintenance; trackMaintenanceNote: string } {
  if (seed.trackMaintenance && seed.trackMaintenanceNote) {
    return {
      trackMaintenance: seed.trackMaintenance,
      trackMaintenanceNote: seed.trackMaintenanceNote,
    };
  }
  const name = seed.circuitName.toLowerCase();

  if (name.includes('road america')) {
    if (seed.year >= 2023) {
      return {
        trackMaintenance: 'resurfaced',
        trackMaintenanceNote:
          'Post-Oct 2022 full 6.5 km high-grip asphalt repave (all concrete patches removed)',
      };
    }
    return {
      trackMaintenance: 'legacy',
      trackMaintenanceNote:
        'Pre-2023 legacy Elkhart Lake asphalt & multi-surface concrete apex patches',
    };
  }

  if (name.includes('kyalami')) {
    return {
      trackMaintenance: 'resurfaced',
      trackMaintenanceNote:
        'FIA Grade 2 polymer-modified high-grip asphalt & updated kerbs',
    };
  }

  if (name.includes('bathurst') || name.includes('panorama')) {
    return {
      trackMaintenance: 'resurfaced',
      trackMaintenanceNote:
        'Resurfaced Mountain Straight, Skyline & Conrod high-friction bitumised tarmac',
    };
  }

  if (name.includes('laguna seca')) {
    if (seed.year >= 2024) {
      return {
        trackMaintenance: 'resurfaced',
        trackMaintenanceNote: 'Post-July 2023 full Monterey track repave & new kerbing',
      };
    }
    return {
      trackMaintenance: 'legacy',
      trackMaintenanceNote:
        'Pre-July 2023 weathered low-grip Monterey surface prior to full repave',
    };
  }

  if (
    name.includes('zwartkops') ||
    name.includes('killarney') ||
    name.includes('tsukuba') ||
    name.includes('brands hatch') ||
    name.includes('virginia') ||
    name.includes('short course')
  ) {
    return {
      trackMaintenance: 'legacy',
      trackMaintenanceNote:
        'Established legacy tarmac with matured aggregate polish & classic braking bumps',
    };
  }

  if (seed.year >= 2023) {
    return {
      trackMaintenance: 'resurfaced',
      trackMaintenanceNote:
        'Updated GP specification asphalt with resurfaced high-load braking zones',
    };
  }

  return {
    trackMaintenance: 'legacy',
    trackMaintenanceNote: 'Legacy benchmark tarmac surface prior to recent circuit maintenance',
  };
}

function deriveCircuitFuelAndOctane(
  seed: RawCircuitSeed
): { fuelUsed: string; octaneRatingRon: string } {
  if (seed.fuelUsed && seed.octaneRatingRon) {
    return { fuelUsed: seed.fuelUsed, octaneRatingRon: seed.octaneRatingRon };
  }
  const lower = `${seed.id} ${seed.tyreOrNote}`.toLowerCase();
  if (lower.includes('ex30') || lower.includes('ev benchmark')) {
    return {
      fuelUsed: 'Pure Electric (Zero Fuel)',
      octaneRatingRon: 'N/A (69 kWh HV Battery · 90%+ SoC)',
    };
  }
  if (lower.includes('tfsi e') || lower.includes('hybrid boost')) {
    return {
      fuelUsed: 'Unleaded Petrol + HV Hybrid Boost',
      octaneRatingRon: seed.country === 'South Africa' ? '95 RON' : '98 RON',
    };
  }
  if (seed.country === 'South Africa') {
    return {
      fuelUsed: 'Unleaded Pump Petrol (Reef / Coastal SA)',
      octaneRatingRon: '95 RON',
    };
  }
  if (seed.country === 'USA') {
    return {
      fuelUsed: 'US Premium Unleaded Pump Fuel',
      octaneRatingRon: '93 AKI (~98 RON eq.)',
    };
  }
  return {
    fuelUsed: 'Super Plus Unleaded Petrol',
    octaneRatingRon: '98 RON',
  };
}

function hydrateCircuitRecord(seed: RawCircuitSeed): CircuitLapRecord {
  const avgSpeedKmh = Number(
    (seed.trackLengthKm / (seed.lapTimeSec / 3600)).toFixed(1)
  );
  const lapSourceCategory: LapSourceCategory =
    seed.sourceType === 'Official Manufacturer'
      ? 'official-manufacturer'
      : 'independent-media';
  const tyreCategory =
    seed.tyreCategory ?? classifyTyreCategoryFromCompound(seed.tyreOrNote);
  const { fuelUsed, octaneRatingRon } = deriveCircuitFuelAndOctane(seed);
  const { trackMaintenance, trackMaintenanceNote } =
    deriveCircuitTrackMaintenance(seed);
  return {
    ...seed,
    avgSpeedKmh,
    lapSourceCategory,
    tyreCategory,
    fuelUsed,
    octaneRatingRon,
    trackMaintenance,
    trackMaintenanceNote,
  };
}

const CURATED_OTHER_TRACK_SEEDS: Record<string, RawCircuitSeed[]> = {
  'vw-golf-8-gti-r': [
    {
      id: 'golf8-road-america',
      circuitName: 'Road America (Elkhart Lake)',
      country: 'USA',
      region: 'International',
      continent: 'North America',
      circuitType: 'GP / Endurance',
      trackLengthKm: 6.515,
      lapTime: '2:39.40',
      lapTimeSec: 159.4,
      driver: 'Randy Pobst / Media Test',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'MotorTrend / Track Lap Archive',
      tyreOrNote: 'Golf 8 R DSG · Bridgestone Potenza S005',
      circuitProductionBenchmark: '2:11.28 (911 GT3 RS 992)',
    },
    {
      id: 'golf8-brands-hatch',
      circuitName: 'Brands Hatch (Indy Circuit)',
      country: 'UK',
      region: 'International',
      continent: 'Europe',
      circuitType: 'Technical / Club',
      trackLengthKm: 1.944,
      lapTime: '0:55.12',
      lapTimeSec: 55.12,
      driver: 'Evo / Top Gear UK Test Team',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'UK Hot Hatch Track Benchmark',
      tyreOrNote: 'Golf 8 R Performance Pack · Dry',
      circuitProductionBenchmark: '0:49.80 (Porsche 911 GT3)',
    },
    {
      id: 'golf8-bathurst',
      circuitName: 'Mount Panorama Circuit (Bathurst)',
      country: 'Australia',
      region: 'International',
      continent: 'Australia',
      circuitType: 'Mountain / Street',
      trackLengthKm: 6.213,
      lapTime: '2:34.90',
      lapTimeSec: 154.9,
      driver: 'Volkswagen Australia Track Verification',
      year: 2023,
      sourceType: 'Official Manufacturer',
      sourceName: 'VW Australia / Bathurst Production Benchmark',
      tyreOrNote: 'Golf 8 R 20 Years · 245 kW 4Motion across Conrod Straight',
      circuitProductionBenchmark: '2:12.40 (Mercedes-AMG GT Black Series)',
    },
    {
      id: 'golf8-hockenheim',
      circuitName: 'Hockenheimring GP',
      country: 'Germany',
      region: 'International',
      continent: 'Europe',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.574,
      lapTime: '1:58.20',
      lapTimeSec: 118.2,
      driver: 'Christian Gebhardt',
      year: 2022,
      sourceType: 'Independent / Media',
      sourceName: 'Sport Auto Supertest',
      tyreOrNote: 'Mk8 Golf R 20 Years · Bridgestone Potenza Race',
      circuitProductionBenchmark: '1:43.30 (AMG GT Black Series)',
    },
    {
      id: 'golf8-kyalami',
      circuitName: 'Kyalami Grand Prix Circuit',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.522,
      lapTime: '2:01.40',
      lapTimeSec: 121.4,
      driver: 'VW SA Track Driving Academy',
      year: 2024,
      sourceType: 'Official Manufacturer',
      sourceName: 'Volkswagen SA Highveld Benchmark',
      tyreOrNote: 'Golf 8 R (1,700m Highveld altitude · GTI: 2:07.80)',
      circuitProductionBenchmark: '1:49.10 (Porsche 992 GT3)',
    },
    {
      id: 'golf8-zwartkops',
      circuitName: 'Zwartkops Raceway (Pretoria)',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'Technical / Club',
      trackLengthKm: 2.4,
      lapTime: '1:13.85',
      lapTimeSec: 73.85,
      driver: 'CAR Magazine SA Track Test',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'CAR Magazine SA Shootout',
      tyreOrNote: 'Golf 8 GTI Stock (180 kW) · Dry Reef tarmac',
      circuitProductionBenchmark: '1:06.20 (911 GT3)',
    },
  ],
  'bmw-m4-comp-demo': [
    {
      id: 'm4-road-america',
      circuitName: 'Road America (Elkhart Lake)',
      country: 'USA',
      region: 'International',
      continent: 'North America',
      circuitType: 'GP / Endurance',
      trackLengthKm: 6.515,
      lapTime: '2:26.80',
      lapTimeSec: 146.8,
      driver: 'Independent Lap Timing',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'US Circuit Benchmark Database',
      tyreOrNote: 'G82 M4 Competition M xDrive · Michelin PS4S*',
      circuitProductionBenchmark: '2:11.28 (911 GT3 RS 992)',
    },
    {
      id: 'm4-brands-hatch',
      circuitName: 'Brands Hatch (GP Circuit)',
      country: 'UK',
      region: 'International',
      continent: 'Europe',
      circuitType: 'GP / Endurance',
      trackLengthKm: 3.916,
      lapTime: '1:39.40',
      lapTimeSec: 99.4,
      driver: 'UK Motorsport Press Test',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'UK Track Lap Verification',
      tyreOrNote: 'G82 M4 Competition · Michelin Cup 2 Connect',
      circuitProductionBenchmark: '1:33.15 (Porsche 992 GT3)',
    },
    {
      id: 'm4-bathurst',
      circuitName: 'Mount Panorama Circuit (Bathurst)',
      country: 'Australia',
      region: 'International',
      continent: 'Australia',
      circuitType: 'Mountain / Street',
      trackLengthKm: 6.213,
      lapTime: '2:21.55',
      lapTimeSec: 141.55,
      driver: 'BMW Driving Experience AU',
      year: 2023,
      sourceType: 'Official Manufacturer',
      sourceName: 'BMW Australia Bathurst Benchmark',
      tyreOrNote: 'G82 M4 Comp M xDrive · 278 km/h peak down Conrod Straight',
      circuitProductionBenchmark: '2:12.40 (Mercedes-AMG GT Black Series)',
    },
    {
      id: 'm4-hockenheim',
      circuitName: 'Hockenheimring GP',
      country: 'Germany',
      region: 'International',
      continent: 'Europe',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.574,
      lapTime: '1:51.90',
      lapTimeSec: 111.9,
      driver: 'Christian Gebhardt',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'Sport Auto Supertest',
      tyreOrNote: 'G82 M4 Comp M xDrive · Cup 2 Star-Spec',
      circuitProductionBenchmark: '1:43.30 (AMG GT Black Series)',
    },
    {
      id: 'm4-vir',
      circuitName: 'Virginia International Raceway (VIR Grand)',
      country: 'USA',
      region: 'International',
      continent: 'North America',
      circuitType: 'GP / Endurance',
      trackLengthKm: 6.6,
      lapTime: '2:47.50',
      lapTimeSec: 167.5,
      driver: 'Car and Driver Editorial Team',
      year: 2022,
      sourceType: 'Independent / Media',
      sourceName: 'Car and Driver Lightning Lap',
      tyreOrNote: 'G82 M4 Comp M xDrive · Stock brake & tyre setup',
      circuitProductionBenchmark: '2:37.00 (McLaren Senna)',
    },
    {
      id: 'm4-kyalami',
      circuitName: 'Kyalami Grand Prix Circuit',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.522,
      lapTime: '1:54.20',
      lapTimeSec: 114.2,
      driver: 'BMW Driving Experience SA',
      year: 2024,
      sourceType: 'Official Manufacturer',
      sourceName: 'BMW M SA Kyalami Benchmark',
      tyreOrNote: 'Full 390 kW boost retention at 1,700m Reef elevation',
      circuitProductionBenchmark: '1:49.10 (Porsche 992 GT3)',
    },
  ],
  'porsche-911-gt3-992': [
    {
      id: 'gt3-road-america',
      circuitName: 'Road America (Elkhart Lake)',
      country: 'USA',
      region: 'International',
      continent: 'North America',
      circuitType: 'GP / Endurance',
      trackLengthKm: 6.515,
      lapTime: '2:18.40',
      lapTimeSec: 138.4,
      driver: 'Porsche Track Experience US',
      year: 2022,
      sourceType: 'Official Manufacturer',
      sourceName: 'Porsche Motorsport North America Benchmark',
      tyreOrNote: '992.1 911 GT3 PDK · Michelin Pilot Sport Cup 2 R',
      circuitProductionBenchmark: '2:11.28 (911 GT3 RS 992)',
    },
    {
      id: 'gt3-brands-hatch',
      circuitName: 'Brands Hatch (GP Circuit)',
      country: 'UK',
      region: 'International',
      continent: 'Europe',
      circuitType: 'GP / Endurance',
      trackLengthKm: 3.916,
      lapTime: '1:33.15',
      lapTimeSec: 93.15,
      driver: 'Evo Magazine UK Track Test',
      year: 2022,
      sourceType: 'Independent / Media',
      sourceName: 'Evo UK Performance Benchmark',
      tyreOrNote: '992.1 GT3 PDK · Standard PCCB & Cup 2',
      circuitProductionBenchmark: '1:33.15 (Class Production Record)',
    },
    {
      id: 'gt3-bathurst',
      circuitName: 'Mount Panorama Circuit (Bathurst)',
      country: 'Australia',
      region: 'International',
      continent: 'Australia',
      circuitType: 'Mountain / Street',
      trackLengthKm: 6.213,
      lapTime: '2:15.80',
      lapTimeSec: 135.8,
      driver: 'Porsche Track Experience Australia',
      year: 2023,
      sourceType: 'Official Manufacturer',
      sourceName: 'Porsche Australia Bathurst Benchmark',
      tyreOrNote: '992.1 GT3 PDK · Double-wishbone precision over Skyline & The Dipper',
      circuitProductionBenchmark: '2:12.40 (Mercedes-AMG GT Black Series)',
    },
    {
      id: 'gt3-hockenheim',
      circuitName: 'Hockenheimring GP',
      country: 'Germany',
      region: 'International',
      continent: 'Europe',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.574,
      lapTime: '1:45.80',
      lapTimeSec: 105.8,
      driver: 'Christian Gebhardt',
      year: 2021,
      sourceType: 'Independent / Media',
      sourceName: 'Sport Auto Supertest',
      tyreOrNote: '992.1 GT3 · Michelin Cup 2 R N0',
      circuitProductionBenchmark: '1:43.30 (AMG GT Black Series)',
    },
    {
      id: 'gt3-laguna-seca',
      circuitName: 'WeatherTech Raceway Laguna Seca',
      country: 'USA',
      region: 'International',
      continent: 'North America',
      circuitType: 'Technical / Club',
      trackLengthKm: 3.602,
      lapTime: '1:31.58',
      lapTimeSec: 91.58,
      driver: 'Randy Pobst',
      year: 2022,
      sourceType: 'Independent / Media',
      sourceName: 'MotorTrend / Hagerty Lap Test',
      tyreOrNote: '992.1 GT3 · Double-wishbone front grip benchmark',
      circuitProductionBenchmark: '1:27.62 (McLaren Senna)',
    },
    {
      id: 'gt3-silverstone',
      circuitName: 'Silverstone GP Circuit',
      country: 'UK',
      region: 'International',
      continent: 'Europe',
      circuitType: 'GP / Endurance',
      trackLengthKm: 5.891,
      lapTime: '2:12.60',
      lapTimeSec: 132.6,
      driver: 'Porsche Experience Centre Silverstone',
      year: 2023,
      sourceType: 'Official Manufacturer',
      sourceName: 'Porsche UK Factory Benchmark',
      tyreOrNote: '992.1 GT3 PDK · High-downforce wing angle',
      circuitProductionBenchmark: '2:06.80 (911 GT3 RS)',
    },
    {
      id: 'gt3-kyalami',
      circuitName: 'Kyalami Grand Prix Circuit',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.522,
      lapTime: '1:49.10',
      lapTimeSec: 109.1,
      driver: 'Porsche SA Club / Pro Lap',
      year: 2024,
      sourceType: 'Official Manufacturer',
      sourceName: 'Porsche Centre Johannesburg Benchmark',
      tyreOrNote: '992.1 GT3 · Michelin Cup 2 R (Highveld 1,700m)',
      circuitProductionBenchmark: '1:49.10 (NA Production Benchmark)',
    },
  ],
  'vw-polo-gti-modified': [
    {
      id: 'polo-mod-brands-hatch',
      circuitName: 'Brands Hatch (Indy Circuit)',
      country: 'UK',
      region: 'International',
      continent: 'Europe',
      circuitType: 'Technical / Club',
      trackLengthKm: 1.944,
      lapTime: '0:56.80',
      lapTimeSec: 56.8,
      driver: 'UK Tuned Hot-Hatch Club',
      year: 2024,
      sourceType: 'Independent / Media',
      sourceName: 'Stage 2 Trackday Timing Log',
      tyreOrNote: 'Stage 2 ECU/TCU + Ohlins + Semi-slicks',
    },
    {
      id: 'polo-mod-zwartkops',
      circuitName: 'Zwartkops Raceway (Pretoria)',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'Technical / Club',
      trackLengthKm: 2.4,
      lapTime: '1:11.90',
      lapTimeSec: 71.9,
      driver: 'SA VW Club Time-Attack',
      year: 2024,
      sourceType: 'Independent / Media',
      sourceName: 'Gauteng Club Trackday Transponder',
      tyreOrNote: '212 kW Stage 2 · AP Racing 4-Pot + Cup 2',
    },
    {
      id: 'polo-mod-kyalami',
      circuitName: 'Kyalami Grand Prix Circuit',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.522,
      lapTime: '2:05.50',
      lapTimeSec: 125.5,
      driver: 'AutoSpec SA Track Benchmark',
      year: 2024,
      sourceType: 'Independent / Media',
      sourceName: 'SA Tuned Hatch Timing',
      tyreOrNote: 'Upgraded FMIC holds pace over 5 consecutive laps',
    },
    {
      id: 'polo-mod-killarney',
      circuitName: 'Killarney International Raceway',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'Technical / Club',
      trackLengthKm: 3.267,
      lapTime: '1:24.80',
      lapTimeSec: 84.8,
      driver: 'Cape Town Trackday Transponder',
      year: 2024,
      sourceType: 'Independent / Media',
      sourceName: 'Western Cape Sea-Level Timing',
      tyreOrNote: 'Sea-level dense air + Stage 2 boost calibration',
    },
  ],
  'ducati-panigale-v4s': [
    {
      id: 'v4s-brands-hatch',
      circuitName: 'Brands Hatch (GP Circuit)',
      country: 'UK',
      region: 'International',
      continent: 'Europe',
      circuitType: 'GP / Endurance',
      trackLengthKm: 3.916,
      lapTime: '1:29.80',
      lapTimeSec: 89.8,
      driver: 'MCN / Fast Bikes UK Test',
      year: 2024,
      sourceType: 'Independent / Media',
      sourceName: 'UK Superbike Track Test',
      tyreOrNote: 'Stock Panigale V4 S · Pirelli Supercorsa SP V4',
    },
    {
      id: 'v4s-road-america',
      circuitName: 'Road America (Elkhart Lake)',
      country: 'USA',
      region: 'International',
      continent: 'North America',
      circuitType: 'GP / Endurance',
      trackLengthKm: 6.515,
      lapTime: '2:17.90',
      lapTimeSec: 137.9,
      driver: 'Cycle World / MotoAmerica Reference',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'US Superbike Media Test',
      tyreOrNote: '299 km/h speed trap on front straight',
    },
    {
      id: 'v4s-mugello',
      circuitName: 'Autodromo Internazionale del Mugello',
      country: 'Italy',
      region: 'International',
      continent: 'Europe',
      circuitType: 'GP / Endurance',
      trackLengthKm: 5.245,
      lapTime: '1:54.30',
      lapTimeSec: 114.3,
      driver: 'Michele Pirro (Ducati Test Rider)',
      year: 2024,
      sourceType: 'Official Manufacturer',
      sourceName: 'Ducati Corse Factory Verification',
      tyreOrNote: 'Factory street-legal V4 S · Öhlins Smart EC 2.0',
    },
    {
      id: 'v4s-kyalami',
      circuitName: 'Kyalami Grand Prix Circuit',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.522,
      lapTime: '1:46.80',
      lapTimeSec: 106.8,
      driver: 'SA Superbike Pro Reference',
      year: 2024,
      sourceType: 'Independent / Media',
      sourceName: 'SA Trackday Superbike Timing',
      tyreOrNote: 'Pirelli Supercorsa SP · Highveld 1,700m altitude',
    },
  ],
  'yamaha-r1m-preowned': [
    {
      id: 'r1m-brands-hatch',
      circuitName: 'Brands Hatch (GP Circuit)',
      country: 'UK',
      region: 'International',
      continent: 'Europe',
      circuitType: 'GP / Endurance',
      trackLengthKm: 3.916,
      lapTime: '1:30.90',
      lapTimeSec: 90.9,
      driver: 'UK Superbike Press Test',
      year: 2022,
      sourceType: 'Independent / Media',
      sourceName: 'Fast Bikes / MCN Track Shootout',
      tyreOrNote: 'YZF-R1M · Bridgestone Battlax RS11',
    },
    {
      id: 'r1m-tsukuba',
      circuitName: 'Tsukuba Circuit (TC2000)',
      country: 'Japan',
      region: 'International',
      continent: 'Asia',
      circuitType: 'Technical / Club',
      trackLengthKm: 2.045,
      lapTime: '0:58.95',
      lapTimeSec: 58.95,
      driver: 'Yamaha Japan Test Team',
      year: 2022,
      sourceType: 'Official Manufacturer',
      sourceName: 'Yamaha Motor Japan Benchmark',
      tyreOrNote: 'Öhlins ERS track mode + CCU GPS datalogging',
    },
    {
      id: 'r1m-laguna-seca',
      circuitName: 'WeatherTech Raceway Laguna Seca',
      country: 'USA',
      region: 'International',
      continent: 'North America',
      circuitType: 'Technical / Club',
      trackLengthKm: 3.602,
      lapTime: '1:29.40',
      lapTimeSec: 89.4,
      driver: 'Motorcyclist / Cycle World Test',
      year: 2022,
      sourceType: 'Independent / Media',
      sourceName: 'US Literbike Comparison',
      tyreOrNote: 'Crossplane CP4 mid-corner drive through Corkscrew',
    },
    {
      id: 'r1m-kyalami',
      circuitName: 'Kyalami Grand Prix Circuit',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.522,
      lapTime: '1:47.90',
      lapTimeSec: 107.9,
      driver: 'SA Superbike Timing Reference',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'Kyalami Bike Trackday Log',
      tyreOrNote: 'Bridgestone RS11 · Stock 6-axis IMU electronics',
    },
  ],
  'suzuki-swift-sa': [
    {
      id: 'swift-brands-hatch',
      circuitName: 'Brands Hatch (Indy Circuit)',
      country: 'UK',
      region: 'International',
      continent: 'Europe',
      circuitType: 'Technical / Club',
      trackLengthKm: 1.944,
      lapTime: '0:59.80',
      lapTimeSec: 59.8,
      driver: 'UK Warm-Hatch Shootout',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'Autocar / Evo Junior Hatch Test',
      tyreOrNote: 'Swift Sport 1.4T (970 kg) · Continental ContiSportContact 5',
    },
    {
      id: 'swift-tsukuba',
      circuitName: 'Tsukuba Circuit (TC2000)',
      country: 'Japan',
      region: 'International',
      continent: 'Asia',
      circuitType: 'Technical / Club',
      trackLengthKm: 2.045,
      lapTime: '1:08.60',
      lapTimeSec: 68.6,
      driver: 'Best Motoring / Hot Version',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'Japanese Kei & Compact Circuit Test',
      tyreOrNote: 'ZC33S Swift Sport 1.4T 6MT · Stock suspension',
    },
    {
      id: 'swift-zwartkops',
      circuitName: 'Zwartkops Raceway (Pretoria)',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'Technical / Club',
      trackLengthKm: 2.4,
      lapTime: '1:18.90',
      lapTimeSec: 78.9,
      driver: 'CAR Magazine SA Track Test',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'CAR SA Budget Fun Shootout',
      tyreOrNote: 'Swift Sport 1.4T · Featherweight braking advantage',
    },
  ],
  'volvo-ex30-ev': [
    {
      id: 'ex30-brands-hatch',
      circuitName: 'Brands Hatch (Indy Circuit)',
      country: 'UK',
      region: 'International',
      continent: 'Europe',
      circuitType: 'Technical / Club',
      trackLengthKm: 1.944,
      lapTime: '0:58.90',
      lapTimeSec: 58.9,
      driver: 'UK EV Media Test',
      year: 2024,
      sourceType: 'Independent / Media',
      sourceName: 'Compact EV Track Evaluation',
      tyreOrNote: 'Single Motor Extended Range RWD (200 kW)',
    },
    {
      id: 'ex30-kyalami',
      circuitName: 'Kyalami Grand Prix Circuit',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.522,
      lapTime: '2:13.40',
      lapTimeSec: 133.4,
      driver: 'SA EV Press Launch Reference',
      year: 2024,
      sourceType: 'Independent / Media',
      sourceName: 'SA Highveld EV Benchmark',
      tyreOrNote: 'Zero 1,700m altitude loss · 180 km/h speed limiter reached on main straight',
    },
  ],
  'audi-q8-phev': [
    {
      id: 'q8-hockenheim-short',
      circuitName: 'Hockenheimring (Short Course)',
      country: 'Germany',
      region: 'International',
      continent: 'Europe',
      circuitType: 'Technical / Club',
      trackLengthKm: 2.604,
      lapTime: '1:18.40',
      lapTimeSec: 78.4,
      driver: 'Auto Zeitung Track Test',
      year: 2023,
      sourceType: 'Independent / Media',
      sourceName: 'German Luxury SUV Handling Test',
      tyreOrNote: 'Q8 55 TFSI e quattro · Adaptive Air Suspension Dynamic Mode',
    },
    {
      id: 'q8-kyalami',
      circuitName: 'Kyalami Grand Prix Circuit',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.522,
      lapTime: '2:11.80',
      lapTimeSec: 131.8,
      driver: 'Audi Driving Experience SA',
      year: 2024,
      sourceType: 'Official Manufacturer',
      sourceName: 'Audi SA Highveld Reference',
      tyreOrNote: '290 kW / 600 Nm Hybrid Boost · 400mm 6-pot front brakes',
    },
  ],
  'ford-ranger-nextgen': [
    {
      id: 'ranger-gerotek',
      circuitName: 'Gerotek Dynamic Handling Track (Pretoria)',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'Technical / Club',
      trackLengthKm: 2.8,
      lapTime: '1:34.20',
      lapTimeSec: 94.2,
      driver: 'Ford SA Media Launch',
      year: 2024,
      sourceType: 'Official Manufacturer',
      sourceName: 'Ford South Africa Validation',
      tyreOrNote: 'Ranger Raptor 3.0 V6 EcoBoost (292 kW) · Baja Mode on BFGoodrich KO2',
    },
    {
      id: 'ranger-kyalami',
      circuitName: 'Kyalami Grand Prix Circuit',
      country: 'South Africa',
      region: 'South Africa',
      continent: 'South Africa',
      circuitType: 'GP / Endurance',
      trackLengthKm: 4.522,
      lapTime: '2:18.00',
      lapTimeSec: 138.0,
      driver: 'SA Performance Bakkie Test',
      year: 2024,
      sourceType: 'Independent / Media',
      sourceName: 'SA Motoring Media Timing',
      tyreOrNote: 'Ranger Raptor V6 on OEM All-Terrain tyres (180 km/h governor)',
    },
  ],
};

export function getOtherTrackTimesByVehicleId(
  vehicleId: string
): CircuitLapRecord[] {
  const seeds = CURATED_OTHER_TRACK_SEEDS[vehicleId] ?? [];
  return seeds.map(hydrateCircuitRecord);
}

export function getOtherTrackTimesForVehicle(
  vehicle: VehicleListing
): CircuitLapRecord[] {
  return getOtherTrackTimesByVehicleId(vehicle.id);
}

export function filterGlobalCircuitRegistry(
  records: CircuitLapRecord[],
  continentFilter: 'All' | 'all' | CircuitContinentRegion,
  sourceFilter: LapSourceFilter = 'all',
  maintenanceFilter: CircuitMaintenanceFilter = 'all',
  maintenanceOverrides: Record<string, CircuitTrackMaintenance> = {}
): CircuitLapRecord[] {
  const normContinent = (continentFilter ?? 'All').toLowerCase();
  return records
    .map((rec) => {
      const override = maintenanceOverrides[rec.id];
      if (!override || override === rec.trackMaintenance) {
        return rec;
      }
      return {
        ...rec,
        trackMaintenance: override,
        trackMaintenanceNote:
          override === 'resurfaced'
            ? 'User-tagged as Resurfaced / Updated high-grip tarmac condition'
            : 'User-tagged as Legacy / Pre-resurfacing weathered tarmac condition',
      };
    })
    .filter((rec) => {
      const matchesContinent =
        normContinent === 'all' || rec.continent.toLowerCase() === normContinent;
      const matchesSource =
        sourceFilter === 'all' || rec.lapSourceCategory === sourceFilter;
      const matchesMaintenance =
        maintenanceFilter === 'all' || rec.trackMaintenance === maintenanceFilter;
      return matchesContinent && matchesSource && matchesMaintenance;
    });
}

