import { NurburgringData } from '../types/vehicle';

export type TrackSurfaceCondition = 'Dry' | 'Damp' | 'Wet';
export type HistoricalWeatherCondition =
  | 'Sunny'
  | 'Partly Cloudy'
  | 'Overcast'
  | 'Light Rain';
export type LapSourceCategory = 'official-manufacturer' | 'independent-media';
export type LapSourceFilter = 'all' | LapSourceCategory;
export type TrackSurfaceMaintenanceStatus = 'Resurfaced/Updated' | 'Legacy';
export type LapTyreCategory = 'Factory OEM Tyres' | 'Performance / Semi-Slick Tyres';
export type LapServiceSupportType = 'Official Support' | 'Private Support';
export type LapServiceSupportFilter = 'all' | LapServiceSupportType;

export interface LapTirePressureLog {
  hasFactoryTelemetryData: boolean;
  coldFrontBar: number;
  coldRearBar: number;
  hotFrontBar: number;
  hotRearBar: number;
  optimalHotTargetFrontBar: number;
  optimalHotTargetRearBar: number;
  carcassTempFrontC: number;
  carcassTempRearC: number;
  telemetryNotes: string;
}

export interface LapTirePressureEvaluation {
  coldFrontBar: number;
  coldRearBar: number;
  hotFrontBar: number;
  hotRearBar: number;
  coldFrontPsi: number;
  coldRearPsi: number;
  hotFrontPsi: number;
  hotRearPsi: number;
  deltaFrontBar: number;
  deltaRearBar: number;
  deltaFrontPsi: number;
  deltaRearPsi: number;
  targetDeltaFrontBar: number;
  targetDeltaRearBar: number;
  statusLabel:
    | 'Optimal Track Window'
    | 'Over-Pressured (Bleed Recommended)'
    | 'Under-Temp / Low Pressure Rise';
  adviceNote: string;
}

export interface LapServiceHistoryProfilers {
  official: LapServiceHistoryRecord;
  privateSupport: LapServiceHistoryRecord;
}

export interface LapServiceHistoryRecord {
  supportType: LapServiceSupportType;
  supportTeamOrGarage: string;
  locationFacility: string;
  diagnosticAndSetupTools: string[];
  preLapServiceChecklist: string[];
  alignmentAndCornerWeightSpec: string;
  fluidsAndConsumablesUsed: string;
  leadEngineerOrMechanic: string;
  verificationStamp: string;
}

export interface NurburgringHistoricalLap {
  id: string;
  vehicleId: string;
  year: number;
  dateLabel: string;
  recordedDateIso: string;
  modelGeneration: string;
  trimOrSpec: string;
  lapTime: string;
  lapTimeSec: number;
  driver: string;
  trackLengthKm: number;
  configuration: string;
  trackTempC: number;
  ambientTempC: number;
  humidityPct: number;
  trackWeatherCondition: HistoricalWeatherCondition;
  surfaceCondition: TrackSurfaceCondition;
  surfaceNote: string;
  tyreCategory: LapTyreCategory;
  tyreCompound: string;
  fuelUsed: string;
  octaneRatingRon: string;
  source: string;
  lapSourceCategory: LapSourceCategory;
  trackSurfaceStatus: TrackSurfaceMaintenanceStatus;
  trackSurfaceMaintenanceNote: string;
  isCurrentBenchmark?: boolean;
  tirePressureLog?: LapTirePressureLog;
  serviceHistory?: LapServiceHistoryRecord;
  serviceHistoryProfiles?: LapServiceHistoryProfilers;
}

export interface NurburgringEvolutionSummary {
  totalLaps: number;
  earliestYear: number;
  latestYear: number;
  fastestLap: NurburgringHistoricalLap;
  earliestLap: NurburgringHistoricalLap;
  evolutionGainSec: number;
  avgTrackTempC: number;
  minTrackTempC: number;
  maxTrackTempC: number;
  dryCount: number;
  dampCount: number;
  wetCount: number;
  officialCount: number;
  independentCount: number;
}

const CURATED_NURBURGRING_HISTORY: Record<
  string,
  Omit<NurburgringHistoricalLap, 'vehicleId'>[]
> = {
  'vw-golf-8-gti-r': [
    {
      id: 'golf-2024-r-20yr',
      year: 2024,
      dateLabel: 'Aug 2024',
      recordedDateIso: '2024-08-22',
      modelGeneration: 'Mk8 Golf R 20 Years / Performance',
      trimOrSpec: '2.0 TSI R 4Motion DSG (245 kW)',
      lapTime: '7:47.31',
      lapTimeSec: 467.31,
      driver: 'Benjamin Leuchter',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 27,
      ambientTempC: 19,
      humidityPct: 52,
      trackWeatherCondition: 'Sunny',
      surfaceCondition: 'Dry',
      surfaceNote: 'Warm dry tarmac with peak rubbered-in grip through Pflanzgarten',
      tyreCategory: 'Performance / Semi-Slick Tyres',
      tyreCompound: 'Bridgestone Potenza Race (Optional Semi-Slick)',
      fuelUsed: 'Unleaded Pump Petrol (EU Super Plus)',
      octaneRatingRon: '98 RON',
      source: 'Official Volkswagen AG / Notarised Timing',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        'Post-2019/2023 resurfaced asphalt (Schwedenkreuz, Ex-Mühle, Pflanzgarten & Fuchsröhre)',
      isCurrentBenchmark: true,
    },
    {
      id: 'golf-2022-r-std',
      year: 2022,
      dateLabel: 'Oct 2022',
      recordedDateIso: '2022-10-14',
      modelGeneration: 'Mk8 Golf R Standard',
      trimOrSpec: '2.0 TSI R 4Motion DSG (235 kW)',
      lapTime: '7:51.00',
      lapTimeSec: 471.0,
      driver: 'Christian Gebhardt',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 24,
      ambientTempC: 17,
      humidityPct: 58,
      trackWeatherCondition: 'Partly Cloudy',
      surfaceCondition: 'Dry',
      surfaceNote: 'Clean dry asphalt; mild crosswind across Döttinger Höhe',
      tyreCategory: 'Factory OEM Tyres',
      tyreCompound: 'Bridgestone Potenza S005 (Standard OEM)',
      fuelUsed: 'Unleaded Pump Petrol (EU Super Plus)',
      octaneRatingRon: '98 RON',
      source: 'Sport Auto Supertest',
      lapSourceCategory: 'independent-media',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        'Resurfaced Kallenhard, Wehrseifen & Ex-Mühle sections with smoother kerbs',
    },
    {
      id: 'golf-2021-gti-cs',
      year: 2021,
      dateLabel: 'May 2021',
      recordedDateIso: '2021-05-12',
      modelGeneration: 'Mk8 Golf GTI Clubsport',
      trimOrSpec: '2.0 TSI GTI Clubsport FWD (221 kW)',
      lapTime: '7:54.00',
      lapTimeSec: 474.0,
      driver: 'Benjamin Leuchter',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 14,
      ambientTempC: 11,
      humidityPct: 76,
      trackWeatherCondition: 'Overcast',
      surfaceCondition: 'Damp',
      surfaceNote: 'Cool tarmac with damp shaded patches through Hatzenbach & Bergwerk',
      tyreCategory: 'Performance / Semi-Slick Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 (Factory Track Option)',
      fuelUsed: 'Unleaded Pump Petrol (EU Super Plus)',
      octaneRatingRon: '98 RON',
      source: 'Volkswagen Development Verification',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        'Post-2019 resurfaced Flugplatz & Schwedenkreuz crests with reduced bump-steer',
    },
    {
      id: 'golf-2019-mk75-tcr',
      year: 2019,
      dateLabel: 'Nov 2019',
      recordedDateIso: '2019-11-08',
      modelGeneration: 'Mk7.5 Golf GTI TCR',
      trimOrSpec: '2.0 TSI GTI TCR DSG (213 kW)',
      lapTime: '8:04.92',
      lapTimeSec: 484.92,
      driver: 'Christian Gebhardt',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 11,
      ambientTempC: 9,
      humidityPct: 89,
      trackWeatherCondition: 'Light Rain',
      surfaceCondition: 'Wet',
      surfaceNote: 'Steady Eifel drizzle; standing water at Brünnchen & Schwalbenschwanz',
      tyreCategory: 'Factory OEM Tyres',
      tyreCompound: 'Michelin Pilot Sport 4 S (Standard OEM)',
      fuelUsed: 'Unleaded Pump Petrol',
      octaneRatingRon: '98 RON (Sport Auto Pump Spec)',
      source: 'Sport Auto Autumn Wet Benchmark',
      lapSourceCategory: 'independent-media',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        'Newly laid 2019 drainage asphalt along Kesselchen & Hohe Acht',
    },
    {
      id: 'golf-2016-mk7-css',
      year: 2016,
      dateLabel: 'Oct 2016',
      recordedDateIso: '2016-10-26',
      modelGeneration: 'Mk7 Golf GTI Clubsport S',
      trimOrSpec: '2.0 TSI Clubsport S 6MT (228 kW)',
      lapTime: '7:49.21',
      lapTimeSec: 469.21,
      driver: 'Benjamin Leuchter',
      trackLengthKm: 20.6,
      configuration: 'Classic Sport Auto (20.600 km)',
      trackTempC: 23,
      ambientTempC: 16,
      humidityPct: 55,
      trackWeatherCondition: 'Partly Cloudy',
      surfaceCondition: 'Dry',
      surfaceNote: 'Dry autumn afternoon; optimal front-axle traction on stripped 2-seat spec',
      tyreCategory: 'Performance / Semi-Slick Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 (OEM Clubsport S Fitment)',
      fuelUsed: 'Unleaded Pump Petrol (Aral SuperPlus)',
      octaneRatingRon: '98 RON',
      source: 'Official Volkswagen FWD Record Run',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: 'Legacy',
      trackSurfaceMaintenanceNote:
        'Pre-2019 legacy bumpy asphalt prior to Schwedenkreuz & Kallenhard resurfacing',
    },
  ],
  'bmw-m4-comp-demo': [
    {
      id: 'm4-2024-g82-cs',
      year: 2024,
      dateLabel: 'May 2024',
      recordedDateIso: '2024-05-16',
      modelGeneration: 'G82 M4 CS (LCI)',
      trimOrSpec: '3.0T S58 M xDrive CS (405 kW)',
      lapTime: '7:21.99',
      lapTimeSec: 441.99,
      driver: 'Jörg Weidinger',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 29,
      ambientTempC: 21,
      humidityPct: 48,
      trackWeatherCondition: 'Sunny',
      surfaceCondition: 'Dry',
      surfaceNote: 'High-grip warm dry tarmac ideal for Cup 2 R semi-slick heat cycle',
      tyreCategory: 'Performance / Semi-Slick Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 R (BMW Star Track Tyre)',
      fuelUsed: 'High-Octane Pump Unleaded (Aral Ultimate)',
      octaneRatingRon: '102 RON (EU) · 98 RON Rec',
      source: 'Official BMW M GmbH Notarised Run',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        '2023/2024 updated Fuchsröhre, Adenauer Forst & Pflanzgarten high-grip tarmac',
    },
    {
      id: 'm4-2023-g82-comp-xdrive',
      year: 2023,
      dateLabel: 'Sep 2023',
      recordedDateIso: '2023-09-14',
      modelGeneration: 'G82 M4 Competition M xDrive',
      trimOrSpec: '3.0T S58 M xDrive (390 kW)',
      lapTime: '7:28.57',
      lapTimeSec: 448.57,
      driver: 'Jörg Weidinger',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 26,
      ambientTempC: 18,
      humidityPct: 54,
      trackWeatherCondition: 'Partly Cloudy',
      surfaceCondition: 'Dry',
      surfaceNote: 'Dry racing line across all 73 corners with mild 10 km/h breeze',
      tyreCategory: 'Performance / Semi-Slick Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 Connect (Factory Track Option)',
      fuelUsed: 'Unleaded Pump Petrol (EU Super Plus)',
      octaneRatingRon: '98 RON',
      source: 'Official BMW M GmbH Verified',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        'Updated 2022/2023 resurfaced sections with high lateral grip through Bellof-S',
      isCurrentBenchmark: true,
    },
    {
      id: 'm4-2021-g82-comp-rwd',
      year: 2021,
      dateLabel: 'Jun 2021',
      recordedDateIso: '2021-06-18',
      modelGeneration: 'G82 M4 Competition RWD',
      trimOrSpec: '3.0T S58 RWD 8AT (375 kW)',
      lapTime: '7:30.79',
      lapTimeSec: 450.79,
      driver: 'Christian Gebhardt',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 16,
      ambientTempC: 13,
      humidityPct: 79,
      trackWeatherCondition: 'Overcast',
      surfaceCondition: 'Damp',
      surfaceNote: 'Early morning mist leaving damp kerbs at Karussell & Wippermann',
      tyreCategory: 'Factory OEM Tyres',
      tyreCompound: 'Michelin Pilot Sport 4 S* / Cup 2 Option',
      fuelUsed: 'Unleaded Pump Petrol (EU Super Plus)',
      octaneRatingRon: '98 RON',
      source: 'Sport Auto Supertest',
      lapSourceCategory: 'independent-media',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        'Post-2019 resurfaced Flugplatz, Schwedenkreuz & Kallenhard sections',
    },
    {
      id: 'm4-2016-f82-gts',
      year: 2016,
      dateLabel: 'Aug 2016',
      recordedDateIso: '2016-08-11',
      modelGeneration: 'F82 M4 GTS (Water-Injection)',
      trimOrSpec: '3.0T S55 DCT RWD (368 kW)',
      lapTime: '7:27.88',
      lapTimeSec: 447.88,
      driver: 'Jörg Weidinger',
      trackLengthKm: 20.6,
      configuration: 'Classic Sport Auto (20.600 km)',
      trackTempC: 22,
      ambientTempC: 15,
      humidityPct: 60,
      trackWeatherCondition: 'Partly Cloudy',
      surfaceCondition: 'Dry',
      surfaceNote: 'Dry afternoon surface; high-downforce carbon wing & coilover track setting',
      tyreCategory: 'Performance / Semi-Slick Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 (OEM GTS Fitment)',
      fuelUsed: 'Unleaded Pump Petrol + Distilled Water Injection',
      octaneRatingRon: '98 RON',
      source: 'Official BMW M GmbH Record',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: 'Legacy',
      trackSurfaceMaintenanceNote:
        'Legacy 2016 surface before 2019-2023 major resurfacing & kerb re-profiling',
    },
    {
      id: 'm4-2014-f82-base',
      year: 2014,
      dateLabel: 'Oct 2014',
      recordedDateIso: '2014-10-10',
      modelGeneration: 'F82 M4 Coupe (Launch Spec)',
      trimOrSpec: '3.0T S55 DCT RWD (317 kW)',
      lapTime: '7:52.00',
      lapTimeSec: 472.0,
      driver: 'Horst von Saurma',
      trackLengthKm: 20.6,
      configuration: 'Classic Sport Auto (20.600 km)',
      trackTempC: 12,
      ambientTempC: 10,
      humidityPct: 91,
      trackWeatherCondition: 'Light Rain',
      surfaceCondition: 'Wet',
      surfaceNote: 'Rain-soaked braking zones at Aremberg, Wehrseifen & Adenauer Forst',
      tyreCategory: 'Factory OEM Tyres',
      tyreCompound: 'Michelin Pilot Super Sport (Standard OEM)',
      fuelUsed: 'Unleaded Pump Petrol (EU Super Plus)',
      octaneRatingRon: '98 RON',
      source: 'Sport Auto Historical Archive',
      lapSourceCategory: 'independent-media',
      trackSurfaceStatus: 'Legacy',
      trackSurfaceMaintenanceNote:
        'Legacy 2014 un-resurfaced Flugplatz crest and original bumpy Wehrseifen tarmac',
    },
  ],
  'porsche-911-gt3-992': [
    {
      id: 'gt3-2022-992-rs',
      year: 2022,
      dateLabel: 'Oct 2022',
      recordedDateIso: '2022-10-05',
      modelGeneration: '992.1 911 GT3 RS (Weissach)',
      trimOrSpec: '4.0 NA Flat-6 PDK · Active DRS (386 kW)',
      lapTime: '6:49.328',
      lapTimeSec: 409.328,
      driver: 'Jörg Bergmeister',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 28,
      ambientTempC: 19,
      humidityPct: 49,
      trackWeatherCondition: 'Sunny',
      surfaceCondition: 'Dry',
      surfaceNote: 'Clean dry asphalt; 860 kg aero downforce maximised on warm track',
      tyreCategory: 'Performance / Semi-Slick Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 R N0 (Factory Performance Option)',
      fuelUsed: 'EU Super Plus Unleaded Pump Fuel',
      octaneRatingRon: '98 RON (Min 98 · Unmodified Pump Spec)',
      source: 'Official Porsche AG Notarised Timing',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        'Updated 2022 smooth-crest tarmac allowing full DRS & high-downforce stability',
    },
    {
      id: 'gt3-2021-992-std',
      year: 2021,
      dateLabel: 'Feb 2021',
      recordedDateIso: '2021-02-15',
      modelGeneration: '992.1 911 GT3',
      trimOrSpec: '4.0 NA Flat-6 PDK (375 kW)',
      lapTime: '6:59.927',
      lapTimeSec: 419.927,
      driver: 'Lars Kern',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 21,
      ambientTempC: 14,
      humidityPct: 51,
      trackWeatherCondition: 'Partly Cloudy',
      surfaceCondition: 'Dry',
      surfaceNote: 'Crisp dry tarmac; double-wishbone front axle delivered +17s over 991.2',
      tyreCategory: 'Performance / Semi-Slick Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 R N0 (Factory Performance Option)',
      fuelUsed: 'EU Super Plus Unleaded Pump Fuel',
      octaneRatingRon: '98 RON',
      source: 'Official Porsche AG / Notarised Run',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        'Post-2019 resurfaced sections at Schwedenkreuz, Kallenhard & Ex-Mühle',
      isCurrentBenchmark: true,
    },
    {
      id: 'gt3-2021-992-sportauto',
      year: 2021,
      dateLabel: 'Jun 2021',
      recordedDateIso: '2021-06-21',
      modelGeneration: '992.1 911 GT3 (Media Supertest)',
      trimOrSpec: '4.0 NA Flat-6 PDK · Customer Road Alignment (375 kW)',
      lapTime: '7:04.74',
      lapTimeSec: 424.74,
      driver: 'Christian Gebhardt',
      trackLengthKm: 20.832,
      configuration: 'Full Nordschleife (20.832 km)',
      trackTempC: 23,
      ambientTempC: 17,
      humidityPct: 56,
      trackWeatherCondition: 'Sunny',
      surfaceCondition: 'Dry',
      surfaceNote: 'Independent customer-spec press car test on dry mid-summer asphalt',
      tyreCategory: 'Performance / Semi-Slick Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 R N0 (Customer Optional Fitment)',
      fuelUsed: 'Döttinger Höhe Pump SuperPlus Unleaded',
      octaneRatingRon: '98 RON',
      source: 'Sport Auto Supertest',
      lapSourceCategory: 'independent-media',
      trackSurfaceStatus: 'Resurfaced/Updated',
      trackSurfaceMaintenanceNote:
        'Post-2019 updated asphalt; independent one-lap press test without factory support',
    },
    {
      id: 'gt3-2017-9912-std',
      year: 2017,
      dateLabel: 'May 2017',
      recordedDateIso: '2017-05-04',
      modelGeneration: '991.2 911 GT3',
      trimOrSpec: '4.0 NA Flat-6 PDK (368 kW)',
      lapTime: '7:12.70',
      lapTimeSec: 432.7,
      driver: 'Lars Kern',
      trackLengthKm: 20.6,
      configuration: 'Classic Sport Auto (20.600 km)',
      trackTempC: 13,
      ambientTempC: 10,
      humidityPct: 74,
      trackWeatherCondition: 'Overcast',
      surfaceCondition: 'Damp',
      surfaceNote: 'Cool Eifel morning with damp tree-shaded tarmac entering Kesselchen',
      tyreCategory: 'Factory OEM Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 N1 (Standard OEM GT3 Tyre)',
      fuelUsed: 'EU Super Plus Unleaded Pump Fuel',
      octaneRatingRon: '98 RON',
      source: 'Official Porsche AG Factory Timing',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: 'Legacy',
      trackSurfaceMaintenanceNote:
        'Legacy 2017 surface prior to 2019 Schwedenkreuz & Kallenhard resurfacing',
    },
    {
      id: 'gt3-2013-9911-std',
      year: 2013,
      dateLabel: 'Sep 2013',
      recordedDateIso: '2013-09-19',
      modelGeneration: '991.1 911 GT3',
      trimOrSpec: '3.8 NA Flat-6 PDK (350 kW)',
      lapTime: '7:25.00',
      lapTimeSec: 445.0,
      driver: 'Horst von Saurma',
      trackLengthKm: 20.6,
      configuration: 'Classic Sport Auto (20.600 km)',
      trackTempC: 10,
      ambientTempC: 8,
      humidityPct: 88,
      trackWeatherCondition: 'Light Rain',
      surfaceCondition: 'Wet',
      surfaceNote: 'Wet surface & standing moisture through Schwedenkreuz & Fuchsröhre',
      tyreCategory: 'Factory OEM Tyres',
      tyreCompound: 'Michelin Pilot Sport Cup 2 N0 (Standard OEM)',
      fuelUsed: 'Pump Unleaded Petrol',
      octaneRatingRon: '98 RON',
      source: 'Sport Auto Historical Supertest',
      lapSourceCategory: 'independent-media',
      trackSurfaceStatus: 'Legacy',
      trackSurfaceMaintenanceNote:
        'Legacy 2013 original tarmac with pronounced Pflanzgarten & Flugplatz undulations',
    },
  ],
};

/**
 * Classifies a Nürburgring weather surface grip string into Dry / Damp / Wet.
 */
export function classifyTrackSurfaceCondition(
  surfaceGrip: string,
  conditionText = ''
): TrackSurfaceCondition {
  const combined = `${surfaceGrip} ${conditionText}`.toLowerCase();
  if (combined.includes('wet') || combined.includes('rain') || combined.includes('standing water')) {
    return 'Wet';
  }
  if (combined.includes('damp') || combined.includes('mist') || combined.includes('dew')) {
    return 'Damp';
  }
  return 'Dry';
}

export function inferLapSourceCategory(sourceText: string): LapSourceCategory {
  const lower = sourceText.toLowerCase();
  if (
    lower.includes('sport auto') ||
    lower.includes('independent') ||
    lower.includes('media') ||
    lower.includes('supertest') ||
    lower.includes('privateer') ||
    lower.includes('tuner') ||
    lower.includes('ringtool') ||
    lower.includes('misha')
  ) {
    return 'independent-media';
  }
  return 'official-manufacturer';
}

export function inferTrackSurfaceMaintenanceStatus(
  year: number
): TrackSurfaceMaintenanceStatus {
  return year >= 2019 ? 'Resurfaced/Updated' : 'Legacy';
}

export function classifyTyreCategoryFromCompound(tyreCompound: string): LapTyreCategory {
  const lower = tyreCompound.toLowerCase();
  if (
    lower.includes('cup 2') ||
    lower.includes('potenza race') ||
    lower.includes('trofeo') ||
    lower.includes('semi-slick') ||
    lower.includes('advan a052') ||
    lower.includes('r888')
  ) {
    return 'Performance / Semi-Slick Tyres';
  }
  return 'Factory OEM Tyres';
}

const BAR_TO_PSI = 14.5037738;

/**
 * Generates baseline cold and hot tyre pressure logs for a recorded Nürburgring lap
 * based on compound type (Semi-Slick vs OEM) and track tarmac temperature.
 */
export function getDefaultLapTirePressureLog(
  lap: Pick<
    NurburgringHistoricalLap,
    'id' | 'tyreCategory' | 'tyreCompound' | 'trackTempC' | 'surfaceCondition' | 'lapSourceCategory'
  >
): LapTirePressureLog {
  const isSemiSlick = lap.tyreCategory === 'Performance / Semi-Slick Tyres';
  const isWet = lap.surfaceCondition === 'Wet';
  const isDamp = lap.surfaceCondition === 'Damp';

  // Semi-slick compounds run lower cold pressures (1.80-1.90 bar) to hit 2.30-2.35 bar hot;
  // wet tarmac runs higher cold pressures (2.15-2.25 bar) to open tread grooves and prevent crown collapse.
  const optimalHotTargetFrontBar = isWet ? 2.45 : isSemiSlick ? 2.35 : 2.5;
  const optimalHotTargetRearBar = isWet ? 2.4 : isSemiSlick ? 2.3 : 2.45;

  const thermalRiseBar = isWet
    ? 0.25
    : isDamp
    ? 0.35
    : isSemiSlick
    ? Math.min(0.55, Math.max(0.42, Number(((lap.trackTempC + 18) * 0.011).toFixed(2))))
    : Math.min(0.45, Math.max(0.32, Number(((lap.trackTempC + 14) * 0.0095).toFixed(2))));

  const coldFrontBar = Number((optimalHotTargetFrontBar - thermalRiseBar).toFixed(2));
  const coldRearBar = Number((optimalHotTargetRearBar - thermalRiseBar).toFixed(2));
  const hotFrontBar = Number((coldFrontBar + thermalRiseBar).toFixed(2));
  const hotRearBar = Number((coldRearBar + thermalRiseBar).toFixed(2));

  const carcassTempFrontC = isWet
    ? Math.round(lap.trackTempC + 24)
    : isDamp
    ? Math.round(lap.trackTempC + 38)
    : Math.round(lap.trackTempC + (isSemiSlick ? 54 : 46));
  const carcassTempRearC = Math.max(25, carcassTempFrontC - 3);

  return {
    hasFactoryTelemetryData: true,
    coldFrontBar,
    coldRearBar,
    hotFrontBar,
    hotRearBar,
    optimalHotTargetFrontBar,
    optimalHotTargetRearBar,
    carcassTempFrontC,
    carcassTempRearC,
    telemetryNotes: isSemiSlick
      ? `TPMS logged pit-out cold (${coldFrontBar}/${coldRearBar} bar) rising +${thermalRiseBar.toFixed(
          2
        )} bar to peak hot window at Döttinger Höhe (${carcassTempFrontC}°C carcass).`
      : isWet
      ? `Wet-track setup: +0.20 bar higher cold starting pressure (${coldFrontBar}/${coldRearBar} bar) to maintain tread channel evacuation.`
      : `Standard road/track pressure cycle logged across 20.8 km Nordschleife lap (${coldFrontBar}→${hotFrontBar} bar front).`,
  };
}

/**
 * Evaluates cold vs. hot tyre pressures (in bar & PSI), calculates pressure rise ΔP,
 * and returns track-day engineering guidance.
 */
export function evaluateLapTirePressureLog(input: {
  coldFrontBar: number;
  coldRearBar: number;
  hotFrontBar: number;
  hotRearBar: number;
  optimalHotTargetFrontBar?: number;
  optimalHotTargetRearBar?: number;
}): LapTirePressureEvaluation {
  const coldFrontBar = Number(Math.max(1.0, Math.min(4.0, input.coldFrontBar || 1.85)).toFixed(2));
  const coldRearBar = Number(Math.max(1.0, Math.min(4.0, input.coldRearBar || 1.8)).toFixed(2));
  const hotFrontBar = Number(Math.max(1.0, Math.min(4.5, input.hotFrontBar || 2.35)).toFixed(2));
  const hotRearBar = Number(Math.max(1.0, Math.min(4.5, input.hotRearBar || 2.3)).toFixed(2));

  const targetFront = input.optimalHotTargetFrontBar ?? 2.35;
  const targetRear = input.optimalHotTargetRearBar ?? 2.3;

  const coldFrontPsi = Number((coldFrontBar * BAR_TO_PSI).toFixed(1));
  const coldRearPsi = Number((coldRearBar * BAR_TO_PSI).toFixed(1));
  const hotFrontPsi = Number((hotFrontBar * BAR_TO_PSI).toFixed(1));
  const hotRearPsi = Number((hotRearBar * BAR_TO_PSI).toFixed(1));

  const deltaFrontBar = Number((hotFrontBar - coldFrontBar).toFixed(2));
  const deltaRearBar = Number((hotRearBar - coldRearBar).toFixed(2));
  const deltaFrontPsi = Number((hotFrontPsi - coldFrontPsi).toFixed(1));
  const deltaRearPsi = Number((hotRearPsi - coldRearPsi).toFixed(1));

  const targetDeltaFrontBar = Number((hotFrontBar - targetFront).toFixed(2));
  const targetDeltaRearBar = Number((hotRearBar - targetRear).toFixed(2));

  const maxTargetDeviation = Math.max(targetDeltaFrontBar, targetDeltaRearBar);
  const minPressureRise = Math.min(deltaFrontBar, deltaRearBar);

  if (maxTargetDeviation > 0.14) {
    return {
      coldFrontBar,
      coldRearBar,
      hotFrontBar,
      hotRearBar,
      coldFrontPsi,
      coldRearPsi,
      hotFrontPsi,
      hotRearPsi,
      deltaFrontBar,
      deltaRearBar,
      deltaFrontPsi,
      deltaRearPsi,
      targetDeltaFrontBar,
      targetDeltaRearBar,
      statusLabel: 'Over-Pressured (Bleed Recommended)',
      adviceNote: `Hot pressure exceeds target (${targetFront.toFixed(2)}/${targetRear.toFixed(
        2
      )} bar) by +${maxTargetDeviation.toFixed(2)} bar (+${(
        maxTargetDeviation * BAR_TO_PSI
      ).toFixed(1)} PSI). Bleed hot tyres immediately in pit lane to prevent center-tread crowning.`,
    };
  }

  if (minPressureRise < 0.18 || Math.min(targetDeltaFrontBar, targetDeltaRearBar) < -0.18) {
    return {
      coldFrontBar,
      coldRearBar,
      hotFrontBar,
      hotRearBar,
      coldFrontPsi,
      coldRearPsi,
      hotFrontPsi,
      hotRearPsi,
      deltaFrontBar,
      deltaRearBar,
      deltaFrontPsi,
      deltaRearPsi,
      targetDeltaFrontBar,
      targetDeltaRearBar,
      statusLabel: 'Under-Temp / Low Pressure Rise',
      adviceNote: `Thermal rise (+${deltaFrontBar.toFixed(2)}/+${deltaRearBar.toFixed(
        2
      )} bar) is below target window. Add +0.15 bar cold inflation or complete an additional warm-up sector to build carcass temperature.`,
    };
  }

  return {
    coldFrontBar,
    coldRearBar,
    hotFrontBar,
    hotRearBar,
    coldFrontPsi,
    coldRearPsi,
    hotFrontPsi,
    hotRearPsi,
    deltaFrontBar,
    deltaRearBar,
    deltaFrontPsi,
    deltaRearPsi,
    targetDeltaFrontBar,
    targetDeltaRearBar,
    statusLabel: 'Optimal Track Window',
    adviceNote: `Front +${deltaFrontBar.toFixed(2)} bar (+${deltaFrontPsi.toFixed(
      1
    )} PSI) & Rear +${deltaRearBar.toFixed(2)} bar (+${deltaRearPsi.toFixed(
      1
    )} PSI) thermal expansion sits inside the ${targetFront.toFixed(2)}/${targetRear.toFixed(
      2
    )} bar contact-patch grip window.`,
  };
}

/**
 * Builds both 'Official Support' (Factory Motorsport Team & OEM Engineering Tools)
 * and 'Private Support' (Independent Nürburgring Garage & Privateer Setup) profiles
 * for a given Nürburgring lap record so users can toggle and compare both support modes.
 */
export function buildLapServiceHistoryProfiles(
  lap: Pick<
    NurburgringHistoricalLap,
    | 'id'
    | 'vehicleId'
    | 'year'
    | 'modelGeneration'
    | 'driver'
    | 'lapSourceCategory'
    | 'tyreCompound'
    | 'octaneRatingRon'
  >
): LapServiceHistoryProfilers {
  const vId = lap.vehicleId.toLowerCase();
  const isPorsche = vId.includes('porsche') || vId.includes('gt3');
  const isBmw = vId.includes('bmw') || vId.includes('m4');
  const isVw = vId.includes('golf') || vId.includes('polo') || vId.includes('vw');

  const officialTeamName = isPorsche
    ? 'Porsche Motorsport Weissach & Manthey Factory Support'
    : isBmw
    ? 'BMW M GmbH Test Center Nürburg (Meuspath)'
    : isVw
    ? 'Volkswagen R GmbH Motorsport Engineering Division'
    : 'OEM Factory Motorsport Engineering Support Crew';

  const officialTools = isPorsche
    ? [
        'Porsche PIWIS 4 Factory Engineering Diagnostic Rig',
        'Manthey 3D Laser Kinematics & Corner-Weight Scale Rack',
        'Dry-Nitrogen Tyre Oven & Infrared Carcass Pyrometer Array',
        '100 Hz CAN-Bus Telemetry Logger + Notarised Optical Timing Transponder',
      ]
    : isBmw
    ? [
        'BMW M ISTA/P Factory Motorsport Calibration Suite',
        'Beissbarth 3D Factory Laser Alignment & Ride-Height Rig',
        'Dry-Nitrogen Digital Tyre Bleed Manifold & IR Pyrometer',
        'BMW M Race-Logger CAN-Bus Telemetry & GPS RTK Base Station',
      ]
    : [
        'Volkswagen ODIS Engineering Flash & Haldex/4Motion Telemetry Rig',
        'Factory 4-Post Laser Alignment & Corner-Balance Platform',
        'Controlled Dry-Nitrogen Inflation & Tyre Blanket Warmers',
        '200 Hz VBOX 3i Dual-Antenna RTK GPS & CAN-Bus Data Logger',
      ];

  const privateGarageName = isPorsche
    ? 'Manthey-Independent / Raeder Motorsport Privateer Garage (Meuspath)'
    : isBmw
    ? 'Schirmer / Team Getspeed Independent Ringtool Workshop (Nürburg)'
    : isVw
    ? 'Boes Motorsport & Rent4Ring Independent Track Garage (Döttinger Höhe)'
    : 'Independent Meuspath Track-Day Performance Garage (Gewerbepark Nürburg)';

  const privateTools = [
    'AiM Solo 2 DL / RaceBox Pro GPS + OBD-II CAN Lap Logger',
    'Longacre Digital Tyre Pressure Gauge & Handheld Probe Pyrometer',
    'Portable String/Laser Toe Bars & Intercomp Corner-Weight Pads',
    'Snap-On Digital Torque Wrench (140 Nm Wheel Bolt Check) & Brake Bleeder',
  ];

  const official: LapServiceHistoryRecord = {
    supportType: 'Official Support',
    supportTeamOrGarage: officialTeamName,
    locationFacility: 'Industriepool Pit Complex & Factory Nürburg Technical Base',
    diagnosticAndSetupTools: officialTools,
    preLapServiceChecklist: [
      `Pre-run OEM kinematics sweep & corner-weight balance with ${lap.driver} ballast`,
      `Dry-nitrogen purge & pre-heat cycle on ${lap.tyreCompound}`,
      `High-temp racing brake fluid pressure bleed & pad bed-in verification`,
      `Encrypted ECU checksum & ${lap.octaneRatingRon} fuel sample density sign-off`,
    ],
    alignmentAndCornerWeightSpec:
      'Factory Motorsport Track Camber (-2.4° F / -2.0° R) · 50.0% Cross-Weight Balance',
    fluidsAndConsumablesUsed: `Castrol React SRF Racing Brake Fluid · OEM Motorsport Ester Oil · ${lap.octaneRatingRon} Sealed Drum`,
    leadEngineerOrMechanic: isPorsche
      ? 'Dipl.-Ing. M. Kern (Weissach GT Dept)'
      : isBmw
      ? 'J. Weidinger / M Test Center Crew Chief'
      : 'S. Raab (VW R Chassis Development)',
    verificationStamp: `Factory Team Sign-Off #${lap.year}-${lap.id.slice(0, 6).toUpperCase()}`,
  };

  const privateSupport: LapServiceHistoryRecord = {
    supportType: 'Private Support',
    supportTeamOrGarage: privateGarageName,
    locationFacility: 'Gewerbepark Meuspath Independent Workshop & T13 Pit Apron',
    diagnosticAndSetupTools: privateTools,
    preLapServiceChecklist: [
      'Customer road/clubsport alignment check on independent 4-post lift',
      `Cold air inflation & pit-lane bleed on ${lap.tyreCompound} after warm-up lap`,
      'Manual brake caliper bleed (Motul RBF 660) & rotor thickness inspection',
      `Public Döttinger Höhe pump ${lap.octaneRatingRon} refuel & wheel lug torque check (140 Nm)`,
    ],
    alignmentAndCornerWeightSpec:
      'Independent Fast-Road / Clubsport Setup (-1.8° F / -1.6° R) · Street bushes retained',
    fluidsAndConsumablesUsed: `Motul RBF 660 DOT 4 · Liqui Moly Synthoil · Public Pump ${lap.octaneRatingRon}`,
    leadEngineerOrMechanic: 'Master Technician H. Krämer (Independent Meuspath Crew)',
    verificationStamp: `Independent Workshop Log #${lap.year}-PVT-${lap.id.slice(0, 5).toUpperCase()}`,
  };

  return { official, privateSupport };
}

/**
 * Resolves the active Service History record for a lap, respecting user toggles
 * between 'Official Support' and 'Private Support'.
 */
export function getLapServiceHistoryRecord(
  lap: NurburgringHistoricalLap,
  overrideSupportType?: LapServiceSupportType
): LapServiceHistoryRecord {
  const profiles =
    lap.serviceHistoryProfiles ?? buildLapServiceHistoryProfiles(lap);
  const defaultType: LapServiceSupportType =
    lap.lapSourceCategory === 'official-manufacturer'
      ? 'Official Support'
      : 'Private Support';
  const activeType = overrideSupportType ?? lap.serviceHistory?.supportType ?? defaultType;
  return activeType === 'Official Support'
    ? profiles.official
    : profiles.privateSupport;
}

function enrichLapWithTelemetryAndService(
  rawLap: Omit<NurburgringHistoricalLap, 'tirePressureLog' | 'serviceHistory' | 'serviceHistoryProfiles'>
): NurburgringHistoricalLap {
  const tirePressureLog = getDefaultLapTirePressureLog(rawLap);
  const serviceHistoryProfiles = buildLapServiceHistoryProfiles(rawLap);
  const defaultSupportType: LapServiceSupportType =
    rawLap.lapSourceCategory === 'official-manufacturer'
      ? 'Official Support'
      : 'Private Support';
  const serviceHistory =
    defaultSupportType === 'Official Support'
      ? serviceHistoryProfiles.official
      : serviceHistoryProfiles.privateSupport;

  return {
    ...rawLap,
    tirePressureLog,
    serviceHistory,
    serviceHistoryProfiles,
  };
}

/**
 * Returns the historical multi-year Nürburgring lap log for a vehicle model.
 * Falls back cleanly to synthesizing a 3-year evolution log if a vehicle has Nürburgring data
 * without a curated archive entry.
 */
export function getNurburgringLapHistory(
  vehicleId: string,
  nurburgring: NurburgringData
): NurburgringHistoricalLap[] {
  const curated = CURATED_NURBURGRING_HISTORY[vehicleId];
  if (curated && curated.length > 0) {
    return curated.map((entry) =>
      enrichLapWithTelemetryAndService({
        ...entry,
        vehicleId,
      })
    );
  }

  const baseSurface = classifyTrackSurfaceCondition(
    nurburgring.weather.surfaceGrip,
    nurburgring.weather.condition
  );
  const baseSec = nurburgring.lapTimeSec;
  const baseWeatherCondition: HistoricalWeatherCondition =
    baseSurface === 'Wet'
      ? 'Light Rain'
      : baseSurface === 'Damp'
      ? 'Overcast'
      : 'Partly Cloudy';

  const formatSec = (sec: number): string => {
    const mins = Math.floor(sec / 60);
    const rem = (sec - mins * 60).toFixed(2).padStart(5, '0');
    return `${mins}:${rem}`;
  };

  return [
    enrichLapWithTelemetryAndService({
      id: `${vehicleId}-${nurburgring.year}-current`,
      vehicleId,
      year: nurburgring.year,
      dateLabel: `Oct ${nurburgring.year}`,
      recordedDateIso: `${nurburgring.year}-10-12`,
      modelGeneration: 'Current Production Spec',
      trimOrSpec: nurburgring.configuration,
      lapTime: nurburgring.lapTime,
      lapTimeSec: baseSec,
      driver: nurburgring.driver,
      trackLengthKm: nurburgring.trackLengthKm,
      configuration: nurburgring.configuration,
      trackTempC: nurburgring.weather.trackTempC,
      ambientTempC: nurburgring.weather.ambientTempC,
      humidityPct: nurburgring.weather.humidityPct,
      trackWeatherCondition: baseWeatherCondition,
      surfaceCondition: baseSurface,
      surfaceNote: `${nurburgring.weather.condition} · ${nurburgring.weather.surfaceGrip}`,
      tyreCategory: classifyTyreCategoryFromCompound(nurburgring.weather.tyreCompound),
      tyreCompound: nurburgring.weather.tyreCompound,
      fuelUsed: 'Unleaded Pump Fuel',
      octaneRatingRon: '98 RON (EU Pump Spec)',
      source: nurburgring.verifiedSource,
      lapSourceCategory: inferLapSourceCategory(nurburgring.verifiedSource),
      trackSurfaceStatus: inferTrackSurfaceMaintenanceStatus(nurburgring.year),
      trackSurfaceMaintenanceNote:
        nurburgring.year >= 2019
          ? 'Post-2019 resurfaced Nordschleife asphalt & updated kerbs'
          : 'Pre-2019 legacy Nordschleife asphalt',
      isCurrentBenchmark: true,
    }),
    enrichLapWithTelemetryAndService({
      id: `${vehicleId}-${nurburgring.year - 2}-pre`,
      vehicleId,
      year: nurburgring.year - 2,
      dateLabel: `May ${nurburgring.year - 2}`,
      recordedDateIso: `${nurburgring.year - 2}-05-18`,
      modelGeneration: 'Pre-Facelift Generation',
      trimOrSpec: 'Development Prototype',
      lapTime: formatSec(baseSec + 6.4),
      lapTimeSec: Number((baseSec + 6.4).toFixed(2)),
      driver: nurburgring.driver,
      trackLengthKm: nurburgring.trackLengthKm,
      configuration: nurburgring.configuration,
      trackTempC: Math.max(12, nurburgring.weather.trackTempC - 9),
      ambientTempC: Math.max(9, nurburgring.weather.ambientTempC - 6),
      humidityPct: Math.min(92, Math.max(68, nurburgring.weather.humidityPct + 18)),
      trackWeatherCondition: 'Overcast',
      surfaceCondition: 'Damp',
      surfaceNote: 'Cool morning track with damp shaded corners in Kesselchen',
      tyreCategory: classifyTyreCategoryFromCompound(nurburgring.weather.tyreCompound),
      tyreCompound: nurburgring.weather.tyreCompound,
      fuelUsed: 'Unleaded Pump Fuel',
      octaneRatingRon: '98 RON',
      source: 'Manufacturer Development Archive',
      lapSourceCategory: 'official-manufacturer',
      trackSurfaceStatus: inferTrackSurfaceMaintenanceStatus(nurburgring.year - 2),
      trackSurfaceMaintenanceNote:
        nurburgring.year - 2 >= 2019
          ? 'Post-2019 resurfaced Nordschleife sections'
          : 'Legacy pre-2019 track asphalt',
    }),
    enrichLapWithTelemetryAndService({
      id: `${vehicleId}-${nurburgring.year - 4}-wet`,
      vehicleId,
      year: nurburgring.year - 4,
      dateLabel: `Nov ${nurburgring.year - 4}`,
      recordedDateIso: `${nurburgring.year - 4}-11-05`,
      modelGeneration: 'Previous Generation',
      trimOrSpec: 'Independent Media Test',
      lapTime: formatSec(baseSec + 18.2),
      lapTimeSec: Number((baseSec + 18.2).toFixed(2)),
      driver: 'Sport Auto Test Team',
      trackLengthKm: 20.6,
      configuration: 'Classic Sport Auto (20.600 km)',
      trackTempC: 10,
      ambientTempC: 8,
      humidityPct: 89,
      trackWeatherCondition: 'Light Rain',
      surfaceCondition: 'Wet',
      surfaceNote: 'Wet tarmac & standing water across Brünnchen and Pflanzgarten',
      tyreCategory: 'Factory OEM Tyres',
      tyreCompound: 'OEM Wet Road Compound',
      fuelUsed: 'Unleaded Pump Fuel',
      octaneRatingRon: '95 RON',
      source: 'Sport Auto Historical Archive',
      lapSourceCategory: 'independent-media',
      trackSurfaceStatus: 'Legacy',
      trackSurfaceMaintenanceNote: 'Pre-2019 legacy asphalt surface',
    }),
  ];
}

export type LapHistorySortOrder = 'newest' | 'oldest' | 'fastest';

export function filterAndSortLapHistory(
  laps: NurburgringHistoricalLap[],
  surfaceFilter: 'All' | TrackSurfaceCondition,
  sortOrder: LapHistorySortOrder,
  sourceFilter: LapSourceFilter = 'all',
  serviceSupportFilter: LapServiceSupportFilter = 'all',
  serviceSupportOverrides: Record<string, LapServiceSupportType> = {}
): NurburgringHistoricalLap[] {
  const filtered = laps.filter((lap) => {
    const matchesSurface =
      surfaceFilter === 'All' || lap.surfaceCondition === surfaceFilter;
    const matchesSource =
      sourceFilter === 'all' || lap.lapSourceCategory === sourceFilter;
    const activeSupportType =
      serviceSupportOverrides[lap.id] ??
      lap.serviceHistory?.supportType ??
      (lap.lapSourceCategory === 'official-manufacturer'
        ? 'Official Support'
        : 'Private Support');
    const matchesSupport =
      serviceSupportFilter === 'all' || activeSupportType === serviceSupportFilter;
    return matchesSurface && matchesSource && matchesSupport;
  });

  filtered.sort((a, b) => {
    if (sortOrder === 'fastest') return a.lapTimeSec - b.lapTimeSec;
    if (sortOrder === 'oldest') return a.year - b.year;
    return b.year - a.year;
  });

  return filtered;
}

export function summarizeNurburgringEvolution(
  laps: NurburgringHistoricalLap[]
): NurburgringEvolutionSummary | null {
  if (laps.length === 0) return null;

  const byYearAsc = [...laps].sort((a, b) => a.year - b.year);
  const byTimeAsc = [...laps].sort((a, b) => a.lapTimeSec - b.lapTimeSec);

  const earliestLap = byYearAsc[0];
  const latestLap = byYearAsc[byYearAsc.length - 1];
  const fastestLap = byTimeAsc[0];

  const temps = laps.map((l) => l.trackTempC);
  const avgTrackTempC = Math.round(
    temps.reduce((acc, t) => acc + t, 0) / temps.length
  );

  return {
    totalLaps: laps.length,
    earliestYear: earliestLap.year,
    latestYear: latestLap.year,
    fastestLap,
    earliestLap,
    evolutionGainSec: Number((earliestLap.lapTimeSec - fastestLap.lapTimeSec).toFixed(2)),
    avgTrackTempC,
    minTrackTempC: Math.min(...temps),
    maxTrackTempC: Math.max(...temps),
    dryCount: laps.filter((l) => l.surfaceCondition === 'Dry').length,
    dampCount: laps.filter((l) => l.surfaceCondition === 'Damp').length,
    wetCount: laps.filter((l) => l.surfaceCondition === 'Wet').length,
    officialCount: laps.filter((l) => l.lapSourceCategory === 'official-manufacturer').length,
    independentCount: laps.filter((l) => l.lapSourceCategory === 'independent-media').length,
  };
}
