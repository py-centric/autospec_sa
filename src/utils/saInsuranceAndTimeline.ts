import { BodyStyle, VehicleListing } from '../types/vehicle';
import { getEffectivePrice } from './calculations';

// ============================================================================
// 1. Generic Monthly Insurance Estimate (Market Value & Segment) + SA Providers
// ============================================================================

export type InsuranceCoverTier =
  | 'comprehensive'
  | 'third-party-fire-theft'
  | 'third-party-only';

export interface SaInsuranceProvider {
  id: string;
  name: string;
  shortTagline: string;
  fspNote: string;
  quoteUrl: string;
  domainLabel: string;
  bestForSegments: string[];
  highlightBenefit: string;
  isSegmentRecommended?: boolean;
}

export interface GenericInsuranceEstimate {
  marketValueZar: number;
  marketValueBracket:
    | 'Entry / Budget (< R350k)'
    | 'Mainstream Retail (R350k - R750k)'
    | 'Executive & Performance (R750k - R1.5m)'
    | 'Luxury, Exotic & Collector (R1.5m+)';
  coverTier: InsuranceCoverTier;
  coverTierLabel: string;
  segmentLabel: string;
  segmentRiskSummary: string;
  monthlyLowZar: number;
  monthlyHighZar: number;
  monthlyMidpointZar: number;
  annualLowZar: number;
  annualHighZar: number;
  annualRateLowPct: number;
  annualRateHighPct: number;
  indicativeExcessLowZar: number;
  indicativeExcessHighZar: number;
  trackerRequirement: string;
  underwritingNotes: string[];
  providers: SaInsuranceProvider[];
}

export const SA_INSURANCE_PROVIDERS: SaInsuranceProvider[] = [
  {
    id: 'outsurance',
    name: 'OUTsurance',
    shortTagline: 'Fixed excess & 10% OUTbonus cash-back after 3 claim-free years',
    fspNote: 'OUTsurance Insurance Co. (FSP 896)',
    quoteUrl: 'https://www.outsurance.co.za/car-insurance/',
    domainLabel: 'outsurance.co.za',
    bestForSegments: ['Hot Hatch', 'SUV / Crossover', 'Bakkie 4x4', 'Executive Sedan'],
    highlightBenefit: '10% cash OUTbonus + fixed standard excess structure',
  },
  {
    id: 'santam',
    name: 'Santam',
    shortTagline: 'SA’s largest short-term insurer with OEM bodyshop & 4x4 overland cover',
    fspNote: 'Santam Ltd (FSP 3416)',
    quoteUrl: 'https://www.santam.co.za/products/personal/car-insurance/',
    domainLabel: 'santam.co.za',
    bestForSegments: ['Bakkie 4x4', 'Performance Coupe', 'SUV / Crossover', 'Executive Sedan'],
    highlightBenefit: 'Executive motor underwriting + cross-border 4x4 & track-day extensions',
  },
  {
    id: 'discovery-insure',
    name: 'Discovery Insure',
    shortTagline: 'Telematics-linked cover with up to 50% Vitality Drive fuel cash-back',
    fspNote: 'Discovery Insure Ltd (FSP 43064)',
    quoteUrl: 'https://www.discovery.co.za/insure/car-and-home-insurance',
    domainLabel: 'discovery.co.za/insure',
    bestForSegments: ['SUV / Crossover', 'Performance Coupe', 'Hot Hatch', 'Executive Sedan'],
    highlightBenefit: 'Up to R1,500/mo fuel cash-back at bp & Shell + Impact Alert dispatch',
  },
  {
    id: 'king-price',
    name: 'King Price Insurance',
    shortTagline: 'Monthly premiums that decrease automatically as your car depreciates',
    fspNote: 'King Price Insurance Co. (FSP 43862)',
    quoteUrl: 'https://www.kingprice.co.za/car-insurance',
    domainLabel: 'kingprice.co.za',
    bestForSegments: ['Hot Hatch', 'SUV / Crossover', 'Superbike', 'Adventure Bike'],
    highlightBenefit: 'Monthly decreasing premium + R1 motorbike gear/bicycle add-on cover',
  },
  {
    id: 'miway',
    name: 'MiWay Insurance',
    shortTagline: 'Digital self-service cover, flexible excess slider & WeDrive take-me-home',
    fspNote: 'MiWay Insurance Ltd (FSP 33970)',
    quoteUrl: 'https://www.miway.co.za/car-insurance',
    domainLabel: 'miway.co.za',
    bestForSegments: ['Hot Hatch', 'Bakkie 4x4', 'SUV / Crossover', 'Adventure Bike'],
    highlightBenefit: 'Online quote & claim portal + 6 annual WeDrive chauffeur trips',
  },
  {
    id: 'naked-insure',
    name: 'Naked Insurance',
    shortTagline: '90-second AI app quote + CoverPause discount when parked in your garage',
    fspNote: 'Hollard Specialist Ins. (FSP 17698)',
    quoteUrl: 'https://www.naked.insure/car-insurance',
    domainLabel: 'naked.insure',
    bestForSegments: ['Hot Hatch', 'SUV / Crossover', 'Performance Coupe'],
    highlightBenefit: 'Pause accident cover on weekend/second cars with one tap in the app',
  },
];

const SEGMENT_RISK_CONFIG: Record<
  BodyStyle,
  {
    multiplierLow: number;
    multiplierHigh: number;
    riskSummary: string;
  }
> = {
  Hatchback: {
    multiplierLow: 0.96,
    multiplierHigh: 1.14,
    riskSummary: 'Everyday SA hatchback commuter insurance risk band',
  },
  'Hot Hatch': {
    multiplierLow: 1.08,
    multiplierHigh: 1.28,
    riskSummary: 'Performance hatchback repairs & urban metro theft loading',
  },
  'Bakkie 4x4': {
    multiplierLow: 1.06,
    multiplierHigh: 1.26,
    riskSummary: 'High cross-border hijacking demand offset by strong parts supply',
  },
  'Performance Coupe': {
    multiplierLow: 1.14,
    multiplierHigh: 1.38,
    riskSummary: 'Imported OEM aluminium/carbon body parts & high-output rating',
  },
  'SUV / Crossover': {
    multiplierLow: 0.92,
    multiplierHigh: 1.12,
    riskSummary: 'Favourable family & commuter actuarial claim frequency',
  },
  'Executive Sedan': {
    multiplierLow: 0.98,
    multiplierHigh: 1.18,
    riskSummary: 'Balanced highway touring profile with ADAS collision mitigation',
  },
  Superbike: {
    multiplierLow: 1.24,
    multiplierHigh: 1.54,
    riskSummary: 'High power-to-weight two-wheel comprehensive fairing & track exclusion tier',
  },
  'Adventure Bike': {
    multiplierLow: 1.12,
    multiplierHigh: 1.34,
    riskSummary: 'Dual-sport touring & pannier accessory underwriting tier',
  },
  'Naked Sport': {
    multiplierLow: 1.16,
    multiplierHigh: 1.4,
    riskSummary: 'Street sport motorcycle comprehensive underwriting tier',
  },
};

const COVER_TIER_LABELS: Record<InsuranceCoverTier, string> = {
  comprehensive: 'Comprehensive Retail Value Cover',
  'third-party-fire-theft': 'Third-Party, Fire & Theft',
  'third-party-only': 'Third-Party Liability Only',
};

export function calculateGenericInsuranceEstimate(
  vehicle: VehicleListing,
  options?: {
    marketValueOverrideZar?: number;
    coverTier?: InsuranceCoverTier;
  }
): GenericInsuranceEstimate {
  const rawMarketValue = options?.marketValueOverrideZar ?? getEffectivePrice(vehicle);
  const marketValueZar = Math.max(80000, Math.round(rawMarketValue));
  const coverTier: InsuranceCoverTier = options?.coverTier ?? 'comprehensive';

  const marketValueBracket: GenericInsuranceEstimate['marketValueBracket'] =
    marketValueZar < 350000
      ? 'Entry / Budget (< R350k)'
      : marketValueZar <= 750000
      ? 'Mainstream Retail (R350k - R750k)'
      : marketValueZar <= 1500000
      ? 'Executive & Performance (R750k - R1.5m)'
      : 'Luxury, Exotic & Collector (R1.5m+)';

  // Base annual comprehensive rate (% of retail value) decreases slightly at higher sum-insured brackets
  const baseAnnualRateMid =
    marketValueZar < 350000
      ? 0.052
      : marketValueZar <= 750000
      ? 0.042
      : marketValueZar <= 1500000
      ? 0.036
      : 0.031;

  const segCfg = SEGMENT_RISK_CONFIG[vehicle.bodyStyle] ?? {
    multiplierLow: 1.0,
    multiplierHigh: 1.2,
    riskSummary: 'Standard South African passenger vehicle underwriting',
  };

  const theftTier = vehicle.saComplianceMeta?.theftRiskTier ?? 'Moderate';
  const theftAdj =
    theftTier === 'Very High'
      ? 1.14
      : theftTier === 'High'
      ? 1.07
      : theftTier === 'Low'
      ? 0.93
      : 1.0;

  const powerAdj =
    vehicle.powerKw >= 320
      ? 1.1
      : vehicle.powerKw >= 200
      ? 1.04
      : 1.0;

  const evBatteryAdj =
    vehicle.powertrainType === 'EV'
      ? 1.06
      : vehicle.powertrainType === 'PHEV'
      ? 1.03
      : 1.0;

  const modifiedAdj = vehicle.modifiedBuild ? 1.16 : 1.0;

  const coverFactorLow =
    coverTier === 'comprehensive'
      ? 0.84
      : coverTier === 'third-party-fire-theft'
      ? 0.38
      : 0.14;
  const coverFactorHigh =
    coverTier === 'comprehensive'
      ? 1.16
      : coverTier === 'third-party-fire-theft'
      ? 0.54
      : 0.22;

  const combinedFactor = theftAdj * powerAdj * evBatteryAdj * modifiedAdj;

  let annualLowZar: number;
  let annualHighZar: number;

  if (coverTier === 'third-party-only') {
    // Third-party liability in SA is largely flat + modest value/segment scaling
    const baseTp = vehicle.category === 'motorbike' ? 2100 : 2800;
    annualLowZar = Math.round((baseTp + marketValueZar * 0.0012 * segCfg.multiplierLow) / 60) * 60;
    annualHighZar = Math.round((baseTp * 1.45 + marketValueZar * 0.0022 * segCfg.multiplierHigh) / 60) * 60;
  } else {
    const rawLow =
      marketValueZar *
      baseAnnualRateMid *
      segCfg.multiplierLow *
      combinedFactor *
      coverFactorLow;
    const rawHigh =
      marketValueZar *
      baseAnnualRateMid *
      segCfg.multiplierHigh *
      combinedFactor *
      coverFactorHigh;

    const minFloor = coverTier === 'comprehensive' ? 7800 : 3900;
    annualLowZar = Math.max(minFloor, Math.round(rawLow / 120) * 120);
    annualHighZar = Math.max(annualLowZar + 2400, Math.round(rawHigh / 120) * 120);
  }

  const monthlyLowZar = Math.round(annualLowZar / 12 / 10) * 10;
  const monthlyHighZar = Math.max(
    monthlyLowZar + 150,
    Math.round(annualHighZar / 12 / 10) * 10
  );
  const monthlyMidpointZar = Math.round((monthlyLowZar + monthlyHighZar) / 2 / 10) * 10;

  const annualRateLowPct = Number(((annualLowZar / marketValueZar) * 100).toFixed(2));
  const annualRateHighPct = Number(((annualHighZar / marketValueZar) * 100).toFixed(2));

  const indicativeExcessLowZar =
    coverTier === 'third-party-only'
      ? 0
      : Math.min(20000, Math.max(3000, Math.round((marketValueZar * 0.0055) / 500) * 500));
  const indicativeExcessHighZar =
    coverTier === 'third-party-only'
      ? 1500
      : Math.min(45000, Math.max(6000, Math.round((marketValueZar * 0.0125) / 500) * 500));

  const trackerRequirement =
    marketValueZar >= 1100000 || theftTier === 'Very High'
      ? 'Dual SVR + Early-Warning Jamming GPS Tracker Required by Most SA Underwriters'
      : marketValueZar >= 600000 || theftTier === 'High'
      ? 'ICASA-Approved Stolen Vehicle Recovery (SVR) Tracker Required'
      : 'Approved GPS Tracker Optional (Unlocks ~8%-12% Theft Discount)';

  const underwritingNotes: string[] = [
    `Segment (${vehicle.bodyStyle}): ${segCfg.riskSummary}.`,
    `SA Theft & Hijack Underwriting Tier: ${theftTier} (${marketValueBracket}).`,
  ];

  if (vehicle.powertrainType === 'EV' || vehicle.powertrainType === 'PHEV') {
    underwritingNotes.push(
      `High-voltage traction battery (${vehicle.batteryCapacityKwh ?? 18} kWh) & wallbox surge cover included in comprehensive range.`
    );
  } else if (vehicle.category === 'motorbike') {
    underwritingNotes.push(
      'Range assumes road riding with pillion/riding gear exclusion unless specified; track days require specialist endorsement.'
    );
  } else if (vehicle.modifiedBuild) {
    underwritingNotes.push(
      'Includes +16% non-standard performance hardware loading; ECU & turbo upgrades must be declared on policy schedule.'
    );
  } else {
    underwritingNotes.push(
      `Includes credit shortfall / retail replacement benchmarking for ${vehicle.year} ${vehicle.brand} SA dealer stock.`
    );
  }

  const providers = SA_INSURANCE_PROVIDERS.map((p) => ({
    ...p,
    isSegmentRecommended: p.bestForSegments.includes(vehicle.bodyStyle),
  }));

  return {
    marketValueZar,
    marketValueBracket,
    coverTier,
    coverTierLabel: COVER_TIER_LABELS[coverTier],
    segmentLabel: `${vehicle.bodyStyle} (${vehicle.category === 'motorbike' ? 'Motorcycle' : vehicle.powertrainType})`,
    segmentRiskSummary: segCfg.riskSummary,
    monthlyLowZar,
    monthlyHighZar,
    monthlyMidpointZar,
    annualLowZar: monthlyLowZar * 12,
    annualHighZar: monthlyHighZar * 12,
    annualRateLowPct,
    annualRateHighPct,
    indicativeExcessLowZar,
    indicativeExcessHighZar,
    trackerRequirement,
    underwritingNotes,
    providers,
  };
}

// ============================================================================
// 2. Production History, Model Year Updates & Major Facelifts Timeline Data
// ============================================================================

export type TimelineEventCategory =
  | 'production-launch'
  | 'model-year-update'
  | 'major-facelift';

export type TimelineChartMetric = 'powerKw' | 'torqueNm' | 'saPriceZar';

export interface VehicleTimelineEventPoint {
  id: string;
  year: number;
  eventType: TimelineEventCategory;
  generationCode: string;
  title: string;
  powerKw: number;
  torqueNm: number;
  saPriceZar: number;
  summary: string;
  keyUpdates: string[];
  isCurrentVehicleEra?: boolean;
}

export interface VehicleProductionTimeline {
  vehicleId: string;
  nameplateTitle: string;
  productionSpanLabel: string;
  architectureLineage: string;
  events: VehicleTimelineEventPoint[];
}

const CURATED_PRODUCTION_TIMELINES: Record<
  string,
  Omit<VehicleProductionTimeline, 'vehicleId'>
> = {
  'vw-golf-8-gti-r': {
    nameplateTitle: 'Volkswagen Golf GTI & R (MQB / MQB Evo Lineage)',
    productionSpanLabel: '2013 - 2026 · MQB to Mk8.5 LCI Production History',
    architectureLineage: 'MQB Gen-1 → MQB Evo · EA888 Gen 3 & Evo4 2.0L TSI',
    events: [
      {
        id: 'golf-2013-mk7-launch',
        year: 2013,
        eventType: 'production-launch',
        generationCode: 'Mk7 (5G)',
        title: 'Mk7 Golf GTI SA Production Launch',
        powerKw: 162,
        torqueNm: 350,
        saPriceZar: 373300,
        summary: 'All-new lighter MQB chassis debuted in South Africa with +70 Nm torque gain.',
        keyUpdates: [
          'EA888 Gen 3 2.0 TSI (162 kW / 350 Nm) paired with 6-speed DSG',
          '42 kg weight reduction over Mk6 with progressive variable-ratio steering',
        ],
      },
      {
        id: 'golf-2015-perf-my',
        year: 2015,
        eventType: 'model-year-update',
        generationCode: 'Mk7 MY15',
        title: 'Performance Pack & Golf 7 R MY Update',
        powerKw: 169,
        torqueNm: 350,
        saPriceZar: 429400,
        summary: 'Introduced VAQ mechanical front LSD option and MIB2 infotainment to SA.',
        keyUpdates: [
          '340mm ventilated front brakes + electro-hydraulic VAQ differential lock',
          'MIB2 App-Connect CarPlay/Android Auto standard across GTI/R',
        ],
      },
      {
        id: 'golf-2017-mk75-facelift',
        year: 2017,
        eventType: 'major-facelift',
        generationCode: 'Mk7.5 LCI',
        title: 'Mk7.5 Major Mid-Cycle Facelift',
        powerKw: 169,
        torqueNm: 350,
        saPriceZar: 545800,
        summary: 'Comprehensive exterior LED restyle, Active Info Display digital cluster & 169 kW standard.',
        keyUpdates: [
          '12.3" Active Info Display digital cockpit & dynamic sweeping LED tail-lamps',
          'Golf 7.5 R upgraded to 7-speed DQ381 wet-clutch DSG (213-228 kW)',
        ],
      },
      {
        id: 'golf-2020-tcr-my',
        year: 2020,
        eventType: 'model-year-update',
        generationCode: 'Mk7.5 TCR',
        title: 'GTI TCR 213 kW Final Mk7.5 Edition',
        powerKw: 213,
        torqueNm: 380,
        saPriceZar: 669000,
        summary: '300-unit numbered SA run-out special featuring Golf R turbocharger & twin radiators.',
        keyUpdates: [
          'IS38 turbocharger delivering 213 kW & Akrapovic exhaust option',
          'Perforated brake discs, Reifnitz 19" alloys & Alcantara TCR trim',
        ],
      },
      {
        id: 'golf-2021-mk8-launch',
        year: 2021,
        eventType: 'production-launch',
        generationCode: 'Mk8 (CD)',
        title: 'Mk8 Golf GTI MQB Evo Debut',
        powerKw: 180,
        torqueNm: 370,
        saPriceZar: 669300,
        summary: 'Eighth-generation launch bringing Vehicle Dynamics Manager and standard VAQ LSD.',
        keyUpdates: [
          'EA888 Evo4 2.0 TSI (180 kW / 370 Nm) + standard 7-speed DQ381 DSG',
          'Aluminium front subframe & 5-dot honeycomb matrix LED fog signature',
        ],
      },
      {
        id: 'golf-2023-mk8r-my',
        year: 2023,
        eventType: 'model-year-update',
        generationCode: 'Mk8 MY23-25',
        title: 'Golf 8 R 4Motion & Jacara MY Update',
        powerKw: 180,
        torqueNm: 370,
        saPriceZar: 824500,
        summary: 'Delayed SA arrival of 235 kW Magna torque-vectoring Golf 8 R alongside updated GTI spec.',
        keyUpdates: [
          'Center console airbag & faster MIB3 processor revision on MY24/25 GTI',
          '235 kW / 400 Nm Golf 8 R joined SA range with Drift & Special Nürburgring modes',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'golf-2026-mk85-facelift',
        year: 2026,
        eventType: 'major-facelift',
        generationCode: 'Mk8.5 LCI',
        title: 'Mk8.5 Major Facelift (195 kW GTI / 245 kW R)',
        powerKw: 195,
        torqueNm: 370,
        saPriceZar: 908000,
        summary: 'Major LCI facelift restoring physical steering-wheel buttons, MIB4 display & +15 kW power bump.',
        keyUpdates: [
          'Output raised to 195 kW (GTI) and 245 kW (Golf R) with 5.9s 0-100 km/h sprint',
          'Physical multifunction steering buttons, illuminated VW emblem & 12.9" MIB4 screen',
        ],
      },
    ],
  },

  'toyota-hilux-gd6': {
    nameplateTitle: 'Toyota Hilux 2.8 GD-6 (8th Gen AN130 Prospecton Lineage)',
    productionSpanLabel: '2016 - 2026 · Prospecton Durban Production & Facelifts',
    architectureLineage: 'Toyota IMV Heavy-Duty Ladder Frame · 1GD-FTV 2.8L Turbodiesel',
    events: [
      {
        id: 'hilux-2016-launch',
        year: 2016,
        eventType: 'production-launch',
        generationCode: 'AN130 Debut',
        title: '8th-Gen Hilux 2.8 GD-6 SA Launch',
        powerKw: 130,
        torqueNm: 450,
        saPriceZar: 539000,
        summary: 'Replaced iconic 3.0 D-4D Vigo with timing-chain 2.8L GD-6 and 6-speed transmissions.',
        keyUpdates: [
          '130 kW / 450 Nm 1GD-FTV engine + 20% stiffer IMV ladder chassis',
          'iMT rev-matching manual & 6-speed automatic introduced at Prospecton plant',
        ],
      },
      {
        id: 'hilux-2018-dakar-facelift',
        year: 2018,
        eventType: 'major-facelift',
        generationCode: 'AN130 Dakar',
        title: 'Dakar & Raider Hexagonal Grille Facelift',
        powerKw: 130,
        torqueNm: 450,
        saPriceZar: 625000,
        summary: 'Bold Tacoma-inspired hexagonal front bumper facelift celebrating SA Dakar Rally triumph.',
        keyUpdates: [
          'Restyled upright hexagonal nose & LED fog housings on Raider and Dakar editions',
          'First limited-run Hilux GR-Sport I (2019) tuned for gravel compliance',
        ],
      },
      {
        id: 'hilux-2020-legend-facelift',
        year: 2020,
        eventType: 'major-facelift',
        generationCode: 'AN130 Legend',
        title: 'Major 150 kW / 500 Nm Legend Facelift',
        powerKw: 150,
        torqueNm: 500,
        saPriceZar: 794000,
        summary: 'Heavy mechanical upgrade adding larger ball-bearing turbo, revised cooling & CarPlay.',
        keyUpdates: [
          '+20 kW and +50 Nm power leap to 150 kW / 500 Nm on 6-speed auto models',
          'Toyota Safety Sense ADAS, JBL audio & motorised Legend RS roller shutter',
        ],
      },
      {
        id: 'hilux-2022-grs2-my',
        year: 2022,
        eventType: 'model-year-update',
        generationCode: 'MY22 GR-S II',
        title: '165 kW GR-Sport II & Dual-Zone MY Update',
        powerKw: 165,
        torqueNm: 550,
        saPriceZar: 865400,
        summary: 'High-output 165 kW / 550 Nm ECU calibration debuted on narrow-body GR-Sport II.',
        keyUpdates: [
          'KYB monotube shock absorbers & stiffer front coil rates on GR-Sport',
          '360° Panoramic View Monitor expanded across Legend 4x4 models',
        ],
      },
      {
        id: 'hilux-2024-48v-grs3-facelift',
        year: 2024,
        eventType: 'major-facelift',
        generationCode: 'GR-S III / 48V',
        title: 'Wide-Track GR-S III & 48V Mild-Hybrid Facelift',
        powerKw: 165,
        torqueNm: 550,
        saPriceZar: 999000,
        summary: 'Restyled Raider fascia, 48-volt belt-integrated starter generator & +140mm wide-track GR-S III.',
        keyUpdates: [
          '48V mild-hybrid system (+12 kW / +65 Nm electric assist & Multi-Terrain Select)',
          'Wide-track GR-S III gained rear disc brakes & 17" BFGoodrich AT tyres',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'hilux-2026-legend55-my',
        year: 2026,
        eventType: 'model-year-update',
        generationCode: 'MY26 Legend 55',
        title: 'Legend 55 Edition & Connected Telematics Update',
        powerKw: 150,
        torqueNm: 500,
        saPriceZar: 945000,
        summary: 'Commemorative Legend 55 styling pack, standard bash plate & upgraded MyToyota Wi-Fi security.',
        keyUpdates: [
          'Factory underbody skid plates, sports bar & rubberised loadbin on Legend 55',
          'Standardised blind-spot monitoring and rear cross-traffic alert across Raider 4x4',
        ],
      },
    ],
  },

  'bmw-m4-comp-demo': {
    nameplateTitle: 'BMW M4 Coupé (F82 → G82 Competition M xDrive)',
    productionSpanLabel: '2014 - 2026 · S55 to S58 LCI Twin-Turbo Era',
    architectureLineage: 'F82 RWD/M-DCT → G82 CLAR M xDrive · S58B30T0 3.0L Twin-Turbo',
    events: [
      {
        id: 'm4-2014-f82-launch',
        year: 2014,
        eventType: 'production-launch',
        generationCode: 'F82 Debut',
        title: 'First-Gen F82 M4 Twin-Turbo Launch',
        powerKw: 317,
        torqueNm: 550,
        saPriceZar: 1096000,
        summary: 'Replaced atmospheric V8 E92 M3 with CFRP roof, CFRP prop-shaft and S55 twin-turbo I6.',
        keyUpdates: [
          '317 kW / 550 Nm S55 straight-six + 7-speed M-DCT dual-clutch',
          '80 kg lighter than E92 M3 with standard carbon-fibre roof',
        ],
      },
      {
        id: 'm4-2017-f82-lci',
        year: 2017,
        eventType: 'major-facelift',
        generationCode: 'F82 LCI',
        title: 'F82 LCI Facelift & 331 kW Competition Pack',
        powerKw: 331,
        torqueNm: 550,
        saPriceZar: 1352000,
        summary: 'Adaptive hexagonal LED headlamps, recalibrated Active M Diff & forged 666M 20" wheels.',
        keyUpdates: [
          '331 kW Competition output with retuned DSC & forged star-spoke alloys',
          'Spawned collectible 338 kW M4 CS and water-injected 368 kW M4 GTS',
        ],
      },
      {
        id: 'm4-2021-g82-launch',
        year: 2021,
        eventType: 'production-launch',
        generationCode: 'G82 RWD',
        title: 'G82 M4 Competition CLAR Launch',
        powerKw: 375,
        torqueNm: 650,
        saPriceZar: 1938000,
        summary: 'All-new closed-deck S58 engine (+100 Nm torque) paired with 8-speed M Steptronic.',
        keyUpdates: [
          '375 kW / 650 Nm S58B30T0 with 3D-printed cylinder head core',
          '10-stage M Traction Control, M Drift Analyser & optional M Carbon Bucket seats',
        ],
      },
      {
        id: 'm4-2022-mxdrive-my',
        year: 2022,
        eventType: 'model-year-update',
        generationCode: 'G82 M xDrive',
        title: 'M xDrive Switchable AWD SA Standardisation',
        powerKw: 375,
        torqueNm: 650,
        saPriceZar: 2045000,
        summary: 'BMW SA standardised rear-biased M xDrive AWD, cutting 0-100 km/h from 3.9s to 3.5s.',
        keyUpdates: [
          'Selectable 4WD, 4WD Sport, and pure 2WD RWD modes',
          'MY23 added BMW Curved Display (12.3" + 14.9") running iDrive 8',
        ],
      },
      {
        id: 'm4-2024-g82-lci-facelift',
        year: 2024,
        eventType: 'major-facelift',
        generationCode: 'G82 LCI',
        title: 'G82 LCI Major Facelift (390 kW & Laser Tail-Lights)',
        powerKw: 390,
        torqueNm: 650,
        saPriceZar: 2295000,
        summary: 'ECU boost to 390 kW (530 hp) on M xDrive, CSL-derived Laserlight rear lamps & iDrive 8.5.',
        keyUpdates: [
          '+15 kW factory power upgrade to 390 kW between 6,250 and 7,200 RPM',
          'New vertical arrow LED DRLs, CSL fibre-optic laser tail-lamps & flat-bottom steering wheel',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'm4-2026-cs-my',
        year: 2026,
        eventType: 'model-year-update',
        generationCode: 'G82 MY26 / CS',
        title: 'M4 CS 405 kW Allocation & MY26 Trim Refinement',
        powerKw: 405,
        torqueNm: 650,
        saPriceZar: 3050000,
        summary: 'Limited 25-unit SA M4 CS halo allocation alongside refined galvanic interior switchgear on Competition.',
        keyUpdates: [
          '405 kW / 3.4s 0-100 km/h M4 CS specification with titanium silencer & CFRP bonnet',
          'Updated BMW Digital Key Plus UWB security protocol across MY26 G82 production',
        ],
      },
    ],
  },

  'porsche-911-gt3-992': {
    nameplateTitle: 'Porsche 911 GT3 (991.1 → 992.2 Naturally Aspirated Lineage)',
    productionSpanLabel: '2014 - 2026 · 9,000 RPM Motorsport Boxer Evolution',
    architectureLineage: '991 Rear-Steer → 992 Double-Wishbone Front Axle · 4.0L ITB Flat-6',
    events: [
      {
        id: 'gt3-2014-9911-launch',
        year: 2014,
        eventType: 'production-launch',
        generationCode: '991.1 GT3',
        title: '991.1 GT3 Rear-Axle Steer & PDK Debut',
        powerKw: 350,
        torqueNm: 440,
        saPriceZar: 2150000,
        summary: 'First 911 GT3 with active rear-wheel steering, electric power steering & 9,000 RPM 3.8L.',
        keyUpdates: [
          '350 kW (475 PS) 3.8L direct-injection flat-six + lightning-fast 7-speed PDK-S',
          '7:25 Nürburgring lap time with active rear-axle steering',
        ],
      },
      {
        id: 'gt3-2017-9912-facelift',
        year: 2017,
        eventType: 'major-facelift',
        generationCode: '991.2 GT3',
        title: '991.2 Major Facelift (4.0L Solid-Lifter + Manual Return)',
        powerKw: 368,
        torqueNm: 460,
        saPriceZar: 2749000,
        summary: 'Upgraded to 4.0L Cup-derived rigid finger-follower valvetrain and reintroduced 6-speed manual.',
        keyUpdates: [
          '368 kW (500 PS) 4.0L dry-sump flat-six eliminating hydraulic lifter wear',
          'Debuted wingless GT3 Touring Package; 7:12.7 Nürburgring record',
        ],
      },
      {
        id: 'gt3-2021-9921-launch',
        year: 2021,
        eventType: 'production-launch',
        generationCode: '992.1 GT3',
        title: '992.1 GT3 Double-Wishbone & Swan-Neck Launch',
        powerKw: 375,
        torqueNm: 470,
        saPriceZar: 3109000,
        summary: 'First road-going 911 with 911 RSR double-wishbone front suspension and 6 individual throttle bodies.',
        keyUpdates: [
          'Sub-7 minute Nürburgring lap (6:59.927 on 20.832 km layout)',
          'CFRP bonnet, lightweight glass & +150% downforce in Track Aero position',
        ],
      },
      {
        id: 'gt3-2023-992rs-my',
        year: 2023,
        eventType: 'model-year-update',
        generationCode: '992.1 MY23-24',
        title: 'GT3 RS Active DRS & MY24 Track App Update',
        powerKw: 386,
        torqueNm: 465,
        saPriceZar: 4450000,
        summary: '386 kW GT3 RS joined SA allocations with F1-style DRS wing & steering-wheel damper dials.',
        keyUpdates: [
          '860 kg total downforce at 285 km/h on GT3 RS; PCM 6.0 wireless Android Auto on GT3',
          'Centre-lock batch recall inspection completed across SA Porsche Centres in 2024',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'gt3-2025-9922-facelift',
        year: 2025,
        eventType: 'major-facelift',
        generationCode: '992.2 GT3',
        title: '992.2 GT3 Major Facelift (8% Shorter Final Drive)',
        powerKw: 375,
        torqueNm: 450,
        saPriceZar: 4669000,
        summary: 'Revised GT3 RS camshafts, 8% shorter gearing, Matrix LED nose & optional rear seats on Touring.',
        keyUpdates: [
          '8% shorter final drive sharpens in-gear acceleration on Manual & PDK',
          'Teardrop aero front wishbones (+40 kg front downforce) & optional Weissach Pack on GT3',
        ],
      },
      {
        id: 'gt3-2026-9922-my',
        year: 2026,
        eventType: 'model-year-update',
        generationCode: '992.2 MY26',
        title: 'MY26 SA Leichtbau & Magnesium Wheel Allocation',
        powerKw: 375,
        torqueNm: 450,
        saPriceZar: 4820000,
        summary: '2026 SA customer deliveries featuring Leichtbau magnesium wheels (-9 kg unsprung mass) & folding buckets.',
        keyUpdates: [
          '40 Ah LiFePO4 starter battery (-4 kg) & S/T shortened gear linkage on Touring Leichtbau',
          'Updated Porsche Track Precision App telemetry integration for Kyalami GP',
        ],
      },
    ],
  },

  'ford-ranger-nextgen': {
    nameplateTitle: 'Ford Ranger Double Cab (T6 → Next-Gen P703 Silverton Lineage)',
    productionSpanLabel: '2012 - 2026 · Pretoria Silverton Manufacturing & V6 Evolution',
    architectureLineage: 'T6 3.2 TDCi → T6.2 P703 Hydroformed Frame · 2.0 Bi-Turbo & 3.0 V6',
    events: [
      {
        id: 'ranger-2012-t6-launch',
        year: 2012,
        eventType: 'production-launch',
        generationCode: 'T6 (PX1)',
        title: 'Global T6 Ranger SA Production Launch',
        powerKw: 147,
        torqueNm: 470,
        saPriceZar: 456000,
        summary: 'Launched global T6 platform built in Silverton, Pretoria with brawny 3.2L 5-cylinder Duratorq.',
        keyUpdates: [
          '147 kW / 470 Nm 3.2 TDCi 5-cylinder + 800mm class-leading water wading',
          '3,500 kg braked towing capacity established Ranger as SA leisure bakkie leader',
        ],
      },
      {
        id: 'ranger-2016-px2-facelift',
        year: 2016,
        eventType: 'major-facelift',
        generationCode: 'T6 Facelift (PX2)',
        title: 'PX2 Trapezoidal Grille & EPAS Major Facelift',
        powerKw: 147,
        torqueNm: 470,
        saPriceZar: 599900,
        summary: 'Bold Wildtrak trapezoidal nose, electric power steering, SYNC 3 touchscreen & dual-screen dash.',
        keyUpdates: [
          'Electric power-assisted steering (EPAS) cut low-speed parking effort by 35%',
          'Adaptive Cruise Control & Lane Keeping Aid introduced on Wildtrak 4x4',
        ],
      },
      {
        id: 'ranger-2019-biturbo-my',
        year: 2019,
        eventType: 'model-year-update',
        generationCode: 'PX3 Bi-Turbo',
        title: '2.0 Bi-Turbo 10-Speed & First Ranger Raptor',
        powerKw: 157,
        torqueNm: 500,
        saPriceZar: 678000,
        summary: 'Debuted 157 kW 2.0L Bi-Turbo + 10R80 10-speed auto and FOX coil-rear Ranger Raptor.',
        keyUpdates: [
          '157 kW / 500 Nm sequential Bi-Turbo diesel improved Highveld efficiency',
          'First-gen Ranger Raptor brought Watt’s-link coil rear & FOX 2.5" dampers',
        ],
      },
      {
        id: 'ranger-2023-p703-launch',
        year: 2023,
        eventType: 'production-launch',
        generationCode: 'Next-Gen P703',
        title: 'Next-Gen P703 Silverton R15.8bn Launch (V6 & Raptor 3.0T)',
        powerKw: 184,
        torqueNm: 600,
        saPriceZar: 953500,
        summary: '+50mm wheelbase/track P703 platform with 184 kW 3.0L V6 diesel and 292 kW Twin-Turbo V6 Raptor.',
        keyUpdates: [
          '184 kW / 600 Nm Lion V6 turbodiesel + permanent e-4WD on Wildtrak V6',
          '292 kW / 583 Nm EcoBoost V6 + FOX Live Valve active shocks on Raptor',
        ],
      },
      {
        id: 'ranger-2024-platinum-my',
        year: 2024,
        eventType: 'model-year-update',
        generationCode: 'P703 MY24-25',
        title: 'Tremor, Wildtrak X & Platinum Luxury Expansion',
        powerKw: 184,
        torqueNm: 600,
        saPriceZar: 974000,
        summary: 'Added Bilstein position-sensitive dampers + Trail Turn Assist on Tremor/Wildtrak X & luxury Platinum V6.',
        keyUpdates: [
          'Pro Trailer Backup Assist & 12.4" full digital cluster on Platinum',
          'Bilstein monotube dampers + General Grabber AT3 tyres on Tremor/Wildtrak X',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'ranger-2026-phev-update',
        year: 2026,
        eventType: 'major-facelift',
        generationCode: 'P703 PHEV / MY26',
        title: 'Silverton-Built Ranger PHEV (205 kW / 690 Nm) & Pro Power',
        powerKw: 205,
        torqueNm: 690,
        saPriceZar: 1065000,
        summary: 'Pretoria-assembled 2.3L EcoBoost Plug-in Hybrid delivering 690 Nm & 6.9 kW Pro Power Onboard outlets.',
        keyUpdates: [
          '45 km pure-EV range + 6.9 kW loadbin campsite/worksite 230V AC inverter',
          'Retains full 3,500 kg braked towing & mechanical e-4WD low-range transfer case',
        ],
      },
    ],
  },

  'suzuki-swift-sa': {
    nameplateTitle: 'Suzuki Swift & Swift Sport (ZC32S → 4th Gen A2L SA Lineage)',
    productionSpanLabel: '2012 - 2026 · Featherweight SA Budget & Warm-Hatch Champion',
    architectureLineage: 'ZC72 / ZC32 → HEARTECT ZC83 / ZC33 → 4th Gen A2L Z12E',
    events: [
      {
        id: 'swift-2012-zc-launch',
        year: 2012,
        eventType: 'production-launch',
        generationCode: '2nd Gen (ZC72)',
        title: '2nd-Gen Swift 1.4 & ZC32S Sport 1.6 NA',
        powerKw: 70,
        torqueNm: 130,
        saPriceZar: 159900,
        summary: 'Established Suzuki SA’s reputation for keen handling and high-revving 100 kW M16A Sport.',
        keyUpdates: [
          '1.2L & 1.4L K-Series manuals + 100 kW 7,000 RPM Swift Sport 6-speed',
        ],
      },
      {
        id: 'swift-2018-heartect-launch',
        year: 2018,
        eventType: 'production-launch',
        generationCode: '3rd Gen (AZG)',
        title: '3rd-Gen HEARTECT Swift (875 kg) Launch',
        powerKw: 61,
        torqueNm: 113,
        saPriceZar: 159900,
        summary: 'Ultra-light HEARTECT chassis slashed kerb weight to 875 kg, delivering 4.9 L/100km real economy.',
        keyUpdates: [
          '1.2L K12M Dualjet 4-cylinder + 103 kW / 230 Nm 1.4 Boosterjet Swift Sport (2019)',
          'Became South Africa’s #1 passenger hatch in budget retail sales',
        ],
      },
      {
        id: 'swift-2021-esc-facelift',
        year: 2021,
        eventType: 'major-facelift',
        generationCode: 'AZG Facelift',
        title: 'Mesh Grille & Standard ESC Safety Facelift',
        powerKw: 61,
        torqueNm: 113,
        saPriceZar: 184900,
        summary: 'Cross-mesh chrome grille update and standardisation of Electronic Stability Programme (ESP) across GA/GL/GLX.',
        keyUpdates: [
          'ESP stability control made standard from base GA trim in South Africa',
          '7" SmartPlay touchscreen with reverse camera added to GLX',
        ],
      },
      {
        id: 'swift-2024-a2l-launch',
        year: 2024,
        eventType: 'production-launch',
        generationCode: '4th Gen (A2L)',
        title: 'All-New 4th-Gen Swift Z12E (6 Airbags Standard)',
        powerKw: 60,
        torqueNm: 112,
        saPriceZar: 219900,
        summary: 'Major safety & efficiency leap with 6 airbags, 4.4 L/100km Z12E triple, and CVT replacing AMT.',
        keyUpdates: [
          '6 airbags, ESP, Hill-Hold & 3-point belts on all seats from entry GL',
          'Smooth CVT replaced jerky AMT automatic; 9" HD display on GLX',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'swift-2026-my26-update',
        year: 2026,
        eventType: 'model-year-update',
        generationCode: 'A2L MY26',
        title: 'MY26 GL+ Alloy Upgrade & Suzuki Connect Rollout',
        powerKw: 60,
        torqueNm: 112,
        saPriceZar: 224900,
        summary: '2026 SA showroom spec retaining 5-yr/200,000 km promotional warranty and connected service alerts.',
        keyUpdates: [
          '5-year / 200,000 km mechanical warranty standard across retail buyers',
          'Updated wireless Apple CarPlay firmware & acoustic windshield damping on GLX',
        ],
      },
    ],
  },

  'toyota-corolla-cross-demo': {
    nameplateTitle: 'Toyota Corolla Cross (XG10 Prospecton Hybrid Lineage)',
    productionSpanLabel: '2021 - 2026 · Locally Assembled SA Hybrid SUV Leader',
    architectureLineage: 'TNGA-C Global Platform · 2ZR-FXE 1.8L 4th/5th-Gen Series-Parallel HEV',
    events: [
      {
        id: 'cc-2021-launch',
        year: 2021,
        eventType: 'production-launch',
        generationCode: 'XG10 Launch',
        title: 'Prospecton SA Assembly Launch (Xi, Xs & Xr HEV)',
        powerKw: 90,
        torqueNm: 142,
        saPriceZar: 413000,
        summary: 'R2.6bn Durban investment made Corolla Cross South Africa’s first locally built mainstream hybrid SUV.',
        keyUpdates: [
          '4.3 L/100km 1.8L Hybrid e-CVT alongside 103 kW 1.8L petrol derivatives',
          'Toyota Safety Sense 2.5 standard on Xr trim with 7 airbags',
        ],
      },
      {
        id: 'cc-2022-grs-my',
        year: 2022,
        eventType: 'model-year-update',
        generationCode: 'XG10 GR-S',
        title: 'Corolla Cross GR-Sport & Hybrid GR-S Addition',
        powerKw: 90,
        torqueNm: 142,
        saPriceZar: 495200,
        summary: 'Added firmer coil/damper rates, recalibrated EPS steering, and two-tone black roof GR-Sport.',
        keyUpdates: [
          'GR-S Hybrid added in late 2022 combining 4.3 L/100km economy with tauter body control',
        ],
      },
      {
        id: 'cc-2024-my24-safety',
        year: 2024,
        eventType: 'model-year-update',
        generationCode: 'XG10 MY24',
        title: 'Wireless CarPlay & Enhanced Park Distance MY Update',
        powerKw: 90,
        torqueNm: 142,
        saPriceZar: 512000,
        summary: 'Upgraded infotainment responsiveness and front/rear ultrasonic sensor calibration.',
        keyUpdates: [
          '8-year / 195,000 km hybrid traction battery warranty backed locally',
        ],
      },
      {
        id: 'cc-2025-facelift',
        year: 2025,
        eventType: 'major-facelift',
        generationCode: 'XG10 LCI',
        title: '2025 Major Facelift (Honeycomb Grille, EPB & 12.3" Cluster)',
        powerKw: 90,
        torqueNm: 142,
        saPriceZar: 545200,
        summary: 'Replaced foot-operated parking brake with Electronic Parking Brake + Auto-Hold and frameless mesh nose.',
        keyUpdates: [
          'Electronic Parking Brake (EPB) with Auto-Hold finally replaced legacy foot pedal',
          '12.3" full digital instrument cluster, 10.1" infotainment, sequential LED lamps & 360° camera on Xr',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'cc-2026-my26',
        year: 2026,
        eventType: 'model-year-update',
        generationCode: 'XG10 MY26',
        title: 'MY26 5th-Gen Li-Ion Battery Calibration & USB-C Cabin',
        powerKw: 98,
        torqueNm: 142,
        saPriceZar: 558900,
        summary: 'Lighter lithium-ion hybrid transaxle calibration lifting combined response to 98 kW for late-2026 stock.',
        keyUpdates: [
          'Sharper low-speed EV torque pull & quieter high-RPM e-CVT flare management',
          'Powered tailgate kick-sensor & rear USB-C fast charging standard from Xs',
        ],
      },
    ],
  },

  'vw-polo-gti-modified': {
    nameplateTitle: 'Volkswagen Polo GTI (6R/6C → AW1 Kariega / Uitenhage Lineage)',
    productionSpanLabel: '2011 - 2026 · Exclusively Built in South Africa for the World',
    architectureLineage: 'PQ25 → MQB A0 Kariega Plant · EA888 Gen 3B 2.0L TSI',
    events: [
      {
        id: 'polo-2011-6r-launch',
        year: 2011,
        eventType: 'production-launch',
        generationCode: 'Mk5 (6R)',
        title: '6R Polo GTI 1.4 Twincharger Launch',
        powerKw: 132,
        torqueNm: 250,
        saPriceZar: 265000,
        summary: 'Supercharged + turbocharged 1.4 TSI with 7-speed dry-clutch DQ200 DSG.',
        keyUpdates: [
          '132 kW Twincharger delivered 6.9s 0-100 km/h sprint in compact B-hatch shell',
        ],
      },
      {
        id: 'polo-2015-6c-facelift',
        year: 2015,
        eventType: 'major-facelift',
        generationCode: 'Mk5.5 (6C)',
        title: '6C Major Facelift (1.8 TSI & Wet/Manual Upgrade)',
        powerKw: 141,
        torqueNm: 250,
        saPriceZar: 336000,
        summary: 'Replaced fragile 1.4 Twincharger with bulletproof 1.8L EA888 TSI (320 Nm on manual).',
        keyUpdates: [
          '141 kW 1.8 TSI engine dramatically improved reliability and Stage 1 tuning headroom',
        ],
      },
      {
        id: 'polo-2018-aw1-launch',
        year: 2018,
        eventType: 'production-launch',
        generationCode: 'Mk6 (AW1)',
        title: 'AW1 MQB A0 2.0 TSI Kariega Global Launch',
        powerKw: 147,
        torqueNm: 320,
        saPriceZar: 375900,
        summary: '2.0L EA888 engine + wet-clutch 6-speed DQ250 DSG built in Eastern Cape for global export.',
        keyUpdates: [
          '147 kW / 320 Nm 2.0 TSI with immense tuning headroom (+65 kW on Stage 2)',
          'Optional Sport Select switchable dampers & Active Info Display',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'polo-2022-aw2-facelift',
        year: 2022,
        eventType: 'major-facelift',
        generationCode: 'Mk6.5 (AE1)',
        title: 'IQ.LIGHT Matrix LED & Travel Assist Major Facelift',
        powerKw: 147,
        torqueNm: 320,
        saPriceZar: 489400,
        summary: 'Full-width LED grille light bar, split Golf-8-style tail-lamps, IQ.DRIVE Travel Assist & Digital Cockpit Pro.',
        keyUpdates: [
          'IQ.LIGHT Matrix LED headlamps + illuminated grille bar standard on SA Polo GTI',
          ' Kariega became the sole global manufacturing plant for all Polo GTIs worldwide',
        ],
      },
      {
        id: 'polo-2025-my25-update',
        year: 2025,
        eventType: 'model-year-update',
        generationCode: 'AE1 MY25-26',
        title: 'MY25-26 Edition 25 Heritage & Infotainment Refinement',
        powerKw: 147,
        torqueNm: 320,
        saPriceZar: 567800,
        summary: 'Updated steering switchgear options, BeatsAudio pack & Euro-6e export parity at Kariega.',
        keyUpdates: [
          'Continued SA production confirmed beyond 2026 as Europe’s last pure-ICE B-segment hot hatch',
        ],
      },
    ],
  },

  'hyundai-tucson-2025': {
    nameplateTitle: 'Hyundai Tucson (TL → NX4 N-Line AWD SA Lineage)',
    productionSpanLabel: '2016 - 2026 · Smartstream 2.0D Turbodiesel & N-Line Evolution',
    architectureLineage: 'TL 3rd Gen → NX4 N3 Platform · R2.0 Smartstream D 8-Speed Auto',
    events: [
      {
        id: 'tucson-2016-tl-launch',
        year: 2016,
        eventType: 'production-launch',
        generationCode: '3rd Gen (TL)',
        title: '3rd-Gen TL Tucson & 131 kW 2.0 CRDi Launch',
        powerKw: 131,
        torqueNm: 400,
        saPriceZar: 499900,
        summary: 'Replaced ix35 nameplate in SA with Peter Schreyer styling and 400 Nm 2.0L turbodiesel.',
        keyUpdates: [
          '1.6 TGDi Sport (150 kW) and 2.0 CRDi Elite became top SA family SUV sellers',
        ],
      },
      {
        id: 'tucson-2018-tl-facelift',
        year: 2018,
        eventType: 'major-facelift',
        generationCode: 'TL Facelift',
        title: '8-Speed Diesel Auto & Floating Tablet Facelift',
        powerKw: 131,
        torqueNm: 400,
        saPriceZar: 569900,
        summary: 'Upgraded 2.0D from 6-speed to 8-speed automatic alongside cascading grille & floating touchscreen.',
        keyUpdates: [
          '8-speed torque-converter auto cut open-road N1/N3 consumption to 6.8 L/100km',
        ],
      },
      {
        id: 'tucson-2022-nx4-launch',
        year: 2022,
        eventType: 'production-launch',
        generationCode: '4th Gen (NX4)',
        title: 'All-New NX4 Parametric Jewel Grille Launch',
        powerKw: 137,
        torqueNm: 416,
        saPriceZar: 699900,
        summary: 'Long-wheelbase N3 platform (+150mm length) with hidden Parametric Jewel DRLs & 137 kW Smartstream 2.0D.',
        keyUpdates: [
          'Aluminium-block Smartstream D 2.0L (137 kW / 416 Nm) shed 28 kg off front axle',
          '539L boot capacity + ventilated front seats on Elite',
        ],
      },
      {
        id: 'tucson-2023-nline-my',
        year: 2023,
        eventType: 'model-year-update',
        generationCode: 'NX4 N-Line AWD',
        title: 'Tucson 2.0D N-Line HTRAC AWD Flagship Debut',
        powerKw: 137,
        torqueNm: 416,
        saPriceZar: 799900,
        summary: 'Added HTRAC Multi-Terrain AWD (Mud/Sand/Snow), N-Line aero bodykit, 19" alloys & suede bucket seats.',
        keyUpdates: [
          'Only NX4 derivative in SA offering HTRAC all-wheel drive',
          'SmartSense blind-spot collision avoidance & lane-following assist standard',
        ],
      },
      {
        id: 'tucson-2025-nx4-facelift',
        year: 2025,
        eventType: 'major-facelift',
        generationCode: 'NX4 PE Facelift',
        title: 'Panoramic Curved Cockpit & Physical HVAC Major Facelift',
        powerKw: 137,
        torqueNm: 416,
        saPriceZar: 859500,
        summary: 'Completely redesigned cabin with dual 12.3" curved displays, column gear selector & physical rotary climate dials.',
        keyUpdates: [
          'Dual 12.3" Panoramic Curved Display + wireless OTA CarPlay/Android Auto',
          'Restored tactile physical HVAC knobs & column-mounted shift-by-wire freeing centre console',
        ],
        isCurrentVehicleEra: true,
      },
    ],
  },

  'ducati-panigale-v4s': {
    nameplateTitle: 'Ducati Panigale V4 S (Desmosedici Stradale 1,103cc Lineage)',
    productionSpanLabel: '2018 - 2026 · MotoGP Counter-Rotating V4 Superbike Evolution',
    architectureLineage: 'Single-Sided Swingarm Front-Frame → 7th-Gen Hollow Symmetrical Swingarm',
    events: [
      {
        id: 'v4s-2018-launch',
        year: 2018,
        eventType: 'production-launch',
        generationCode: 'Gen-1 V4 S',
        title: 'First-Ever 4-Cylinder Panigale V4 S Launch',
        powerKw: 157.5,
        torqueNm: 124,
        saPriceZar: 359000,
        summary: 'Replaced 1299 L-Twin with MotoGP-derived 1,103cc Twin-Pulse V4, counter-rotating crank & Öhlins Smart EC 2.0.',
        keyUpdates: [
          '214 hp @ 13,000 RPM + forged Marchesini aluminium wheels on V4 S',
        ],
      },
      {
        id: 'v4s-2020-aero-facelift',
        year: 2020,
        eventType: 'major-facelift',
        generationCode: 'MY20 Aero Wing',
        title: 'V4 R Shark-Gill Fairing & Biplane Winglet Facelift',
        powerKw: 157.5,
        torqueNm: 124,
        saPriceZar: 419000,
        summary: 'Adopted V4 R wider aero fairing, +30 kg front downforce winglets & softer front-frame flex for mid-corner feel.',
        keyUpdates: [
          '+30 kg aerodynamic downforce at 270 km/h tamed Highveld straight-line wheelies',
        ],
      },
      {
        id: 'v4s-2022-ergo-facelift',
        year: 2022,
        eventType: 'major-facelift',
        generationCode: 'MY22 Evo',
        title: 'Gearbox Ratio, Öhlins NPX & Ergonomic Facelift',
        powerKw: 158.5,
        torqueNm: 123.6,
        saPriceZar: 515000,
        summary: 'Longer 1st/2nd/6th gears, +5mm travel Öhlins NPX 25/30 pressurised fork, flatter tank & Track Evo dash.',
        keyUpdates: [
          '158.5 kW (215.5 hp) Euro-5 calibration + compact double-profile aero winglets',
        ],
      },
      {
        id: 'v4s-2023-ebc-my',
        year: 2023,
        eventType: 'model-year-update',
        generationCode: 'MY23-24 EBC2',
        title: 'Engine Brake Control EVO 2 & Quickshift Strategy MY Update',
        powerKw: 158.5,
        torqueNm: 123.6,
        saPriceZar: 549000,
        summary: 'Refined gear-dependent EBC EVO 2 electronics, smoother partial-throttle DQS shifts & thermostatic cooling fan update.',
        keyUpdates: [
          '3-level gear-by-gear Engine Brake Control (EBC) EVO 2 + updated DTC traction intervention',
          'Improved rear cylinder bank thermal management for SA summer traffic',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'v4s-2025-7thgen-launch',
        year: 2025,
        eventType: 'production-launch',
        generationCode: '7th Gen (2025)',
        title: 'All-New 7th-Gen Panigale V4 S (Double-Sided Swingarm & Hypure)',
        powerKw: 159,
        torqueNm: 120.9,
        saPriceZar: 615000,
        summary: '916-inspired bodywork, -37% lateral stiffness Hollow Symmetrical Swingarm, Brembo Hypure & Race eCBS.',
        keyUpdates: [
          '187 kg wet no-fuel weight (-2 kg) + Öhlins Smart EC 3.0 spool-valve suspension',
          '6.9" 8:3 optical-bonded TFT + Ducati Vehicle Observer (DVO) 70-sensor algorithm',
        ],
      },
      {
        id: 'v4s-2026-carbon-pro-my',
        year: 2026,
        eventType: 'model-year-update',
        generationCode: '7th Gen MY26',
        title: 'MY26 Carbon Pro Package & DAVC Wheelie Control Update',
        powerKw: 159,
        torqueNm: 120.9,
        saPriceZar: 639000,
        summary: '2026 SA allocation introducing optional 5-spoke carbon wheels (-0.95 kg) & Brembo MCS 19.21 radial master cylinder.',
        keyUpdates: [
          'Carbon Pro aero brake ducts & updated Ducati Data Logger (DDL) Kyalami sector mapping',
        ],
      },
    ],
  },

  'bmw-r1300gs-demo': {
    nameplateTitle: 'BMW R 1200 / R 1250 / R 1300 GS Adventure Boxer Lineage',
    productionSpanLabel: '2013 - 2026 · Liquid-Cooled Boxer to EVO Telelever R 1300 GS',
    architectureLineage: 'K50 Tubular Frame → KA1 Sheet-Metal Shell + Under-Engine Gearbox',
    events: [
      {
        id: 'gs-2013-k50-launch',
        year: 2013,
        eventType: 'production-launch',
        generationCode: 'R 1200 GS (K50)',
        title: 'Precision Liquid-Cooled R 1200 GS Launch',
        powerKw: 92,
        torqueNm: 125,
        saPriceZar: 174500,
        summary: 'First water/air-cooled Boxer with wet slipper clutch & Dynamic ESA semi-active suspension.',
        keyUpdates: [
          '92 kW / 125 Nm vertical-flow Boxer conquered Baviaanskloof and Sani Pass',
        ],
      },
      {
        id: 'gs-2019-1250-facelift',
        year: 2019,
        eventType: 'major-facelift',
        generationCode: 'R 1250 GS',
        title: '1,254cc ShiftCam Variable-Valve Major Evolution',
        powerKw: 100,
        torqueNm: 143,
        saPriceZar: 249000,
        summary: 'BMW ShiftCam variable intake cam timing boosted output to 100 kW / 143 Nm with standard 6.5" TFT.',
        keyUpdates: [
          '+18 Nm low-end gravel grunt + Hill Start Control Pro',
        ],
      },
      {
        id: 'gs-2021-40yr-my',
        year: 2021,
        eventType: 'model-year-update',
        generationCode: 'R 1250 MY21',
        title: 'Adaptive Cornering LED & Dynamic Brake Control MY Update',
        powerKw: 100,
        torqueNm: 143,
        saPriceZar: 289000,
        summary: 'Swivelling adaptive LED headlamp, USB charging socket & Eco mode added for MY21-23.',
        keyUpdates: [
          '40 Years GS Bumblebee & Trophy colourways dominated SA adventure bike sales',
        ],
      },
      {
        id: 'gs-2024-r1300gs-launch',
        year: 2024,
        eventType: 'production-launch',
        generationCode: 'R 1300 GS (KA1)',
        title: 'All-New R 1300 GS (-12 kg, 107 kW & Radar)',
        powerKw: 107,
        torqueNm: 149,
        saPriceZar: 375000,
        summary: 'Clean-sheet 1,300cc Boxer with gearbox relocated beneath crank, EVO Telelever, Matrix X-LED & Adaptive Ride Height.',
        keyUpdates: [
          '107 kW (145 hp) / 149 Nm - most powerful serial BMW Boxer ever built',
          '237 kg wet weight (-12 kg) + front/rear radar Active Cruise Control & SWW',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'gs-2025-asa-gsa-my',
        year: 2025,
        eventType: 'model-year-update',
        generationCode: 'KA1 MY25-26 ASA',
        title: 'Automated Shift Assistant (ASA) & 30L GS Adventure Debut',
        powerKw: 107,
        torqueNm: 149,
        saPriceZar: 412000,
        summary: 'Introduced clutch-lever-free Automated Shift Assistant (ASA) and 30-litre tank R 1300 GS Adventure in SA.',
        keyUpdates: [
          'Dual-actuator ASA enables full automatic D-mode or manual foot-shift without clutch fatigue in technical sand',
        ],
      },
    ],
  },

  'yamaha-r1m-preowned': {
    nameplateTitle: 'Yamaha YZF-R1 & R1M (RN22 → RN65 Crossplane CP4 Lineage)',
    productionSpanLabel: '2009 - 2026 · Crossplane Crankshaft to Carbon Öhlins R1M',
    architectureLineage: 'Deltabox Aluminium Frame · 998cc 270°-180°-90°-180° CP4',
    events: [
      {
        id: 'r1-2009-rn22-launch',
        year: 2009,
        eventType: 'production-launch',
        generationCode: 'RN22 (14B)',
        title: 'Crossplane CP4 Engine Revolution',
        powerKw: 134,
        torqueNm: 115.5,
        saPriceZar: 154900,
        summary: 'MotoGP YZR-M1 uneven 90° crossplane crankshaft eliminated inertial torque spikes.',
        keyUpdates: [
          'Unmistakable V4-like exhaust roar + D-Mode ride-by-wire throttle maps',
        ],
      },
      {
        id: 'r1-2015-rn32-launch',
        year: 2015,
        eventType: 'production-launch',
        generationCode: 'RN32 + First R1M',
        title: '200 hp 6-Axis IMU Generation & Carbon R1M Debut',
        powerKw: 147.1,
        torqueNm: 112.4,
        saPriceZar: 269900,
        summary: 'Titanium fracture-split con-rods, magnesium wheels, 6-axis gyro IMU & Öhlins ERS carbon-bodied R1M.',
        keyUpdates: [
          '199 kg wet weight + Slide Control (SCS), Lift Control (LIF) & GPS CCU data logger on R1M',
        ],
      },
      {
        id: 'r1-2018-rn49-my',
        year: 2018,
        eventType: 'model-year-update',
        generationCode: 'RN49 MY18',
        title: 'Auto-Blipper Quickshift Down & Smart EC 2.0 MY Update',
        powerKw: 147.1,
        torqueNm: 112.4,
        saPriceZar: 319900,
        summary: 'Added clutchless downshift auto-blipper (QSS) and objective-based Öhlins Smart EC 2.0 interface.',
        keyUpdates: [
          'Updated LIF wheelie control for smoother corner-exit drive at Kyalami',
        ],
      },
      {
        id: 'r1-2020-rn65-facelift',
        year: 2020,
        eventType: 'major-facelift',
        generationCode: 'RN65 Facelift',
        title: 'RN65 Aero Fairing, APSG Throttle & Öhlins NPX Facelift',
        powerKw: 147.1,
        torqueNm: 113.3,
        saPriceZar: 399900,
        summary: '+5.3% aerodynamic efficiency M1 cowl, cableless APSG grip, Engine Brake Management (EBM) & gas-pressurised NPX fork.',
        keyUpdates: [
          'Finger-follower rocker arms & new Bosch 10-hole injectors for linear top-end pull',
          'Carbon tail cowl + numbered R1M tank plaque',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'r1-2025-race-wing-update',
        year: 2025,
        eventType: 'model-year-update',
        generationCode: 'MY25-26 Winglet',
        title: 'MotoGP Carbon Winglet & Brembo Stylema Track Evolution',
        powerKw: 147.1,
        torqueNm: 113.3,
        saPriceZar: 465000,
        summary: 'MotoGP carbon downforce winglets and Brembo Stylema monoblock calipers make late-RN65 road bikes collector items.',
        keyUpdates: [
          'Road-registered SA RN65 R1M values firming as Europe shifts R1 to R1 RACE track specification',
        ],
      },
    ],
  },

  'volvo-ex30-ev': {
    nameplateTitle: 'Volvo EX30 (SEA2 Electric Compact SUV Lineage)',
    productionSpanLabel: '2023 - 2026 · Volvo SA’s Fastest-Selling Pure Electric Model',
    architectureLineage: 'Geely SEA2 Dedicated EV Skateboard · 51 kWh LFP & 69 kWh NMC',
    events: [
      {
        id: 'ex30-2023-reveal',
        year: 2023,
        eventType: 'production-launch',
        generationCode: 'EX30 Global / SA Pre-Book',
        title: 'EX30 SEA2 Global Debut & SA Pre-Order Opening',
        powerKw: 200,
        torqueNm: 343,
        saPriceZar: 775900,
        summary: 'Opened SA order books under R800k for Core Single Motor alongside 315 kW Twin Motor Performance.',
        keyUpdates: [
          '200 kW RWD single motor (5.3s) and 315 kW AWD Twin Motor (3.6s - fastest accelerating Volvo ever)',
        ],
      },
      {
        id: 'ex30-2024-sa-deliveries',
        year: 2024,
        eventType: 'model-year-update',
        generationCode: 'EX30 MY24 SA Launch',
        title: 'SA Customer Deliveries, OTA 1.4 CarPlay & GridCars Bundle',
        powerKw: 200,
        torqueNm: 343,
        saPriceZar: 935900,
        summary: 'Captured #1 SA EV market share in 2024; OTA v1.4 unlocked wireless Apple CarPlay & improved steering feel.',
        keyUpdates: [
          '69 kWh NMC Extended Range rated 476 km WLTP with 153 kW DC fast charging (10-80% in 28 min)',
          'Included 7.4 kW home wallbox + GridCars public charging voucher for SA buyers',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'ex30-2025-cc-ghent',
        year: 2025,
        eventType: 'major-facelift',
        generationCode: 'MY25 Cross Country',
        title: 'EX30 Cross Country (+19mm Lift) & Steering Button Update',
        powerKw: 315,
        torqueNm: 543,
        saPriceZar: 1085000,
        summary: 'Debuted rugged EX30 Cross Country AWD with skid plates, higher ground clearance & Ghent European assembly ramp.',
        keyUpdates: [
          '+19mm ground clearance, matte black topographical nose shield & optional 18" all-terrain tyres',
          'Refined steering-wheel button ridge ergonomics & Plug & Charge software v1.5',
        ],
      },
      {
        id: 'ex30-2026-my26',
        year: 2026,
        eventType: 'model-year-update',
        generationCode: 'EX30 MY26',
        title: 'MY26 Digital Key Plus UWB & One-Pedal Crawl Update',
        powerKw: 200,
        torqueNm: 343,
        saPriceZar: 965000,
        summary: '2026 model year adds multi-level regenerative braking profiles and UWB smartphone walk-up unlock.',
        keyUpdates: [
          'Low / High One-Pedal Drive selector in quick-access bar on 12.3" Google Automotive display',
        ],
      },
    ],
  },

  'audi-q8-phev': {
    nameplateTitle: 'Audi Q8 & Q8 TFSI e quattro (MLB Evo Flagship SUV Lineage)',
    productionSpanLabel: '2019 - 2026 · MLB Evo Flagship Coupe-SUV & Plug-in Hybrid Evolution',
    architectureLineage: 'VW Group MLB Evo (Shared with Cayenne / Urus) · EA839 3.0L V6 + PHEV',
    events: [
      {
        id: 'q8-2019-launch',
        year: 2019,
        eventType: 'production-launch',
        generationCode: '4M8 Debut',
        title: 'Audi Q8 55 TFSI & 45 TDI SA Launch',
        powerKw: 250,
        torqueNm: 500,
        saPriceZar: 1388000,
        summary: 'Frameless-door flagship coupe-SUV arrived in SA with 48V mild-hybrid V6 petrol & 183 kW 3.0 V6 TDI.',
        keyUpdates: [
          'Adaptive air suspension, dual MMI Touch Response haptic screens & mechanical Torsen quattro',
        ],
      },
      {
        id: 'q8-2021-rs-phev-my',
        year: 2021,
        eventType: 'model-year-update',
        generationCode: '4M8 PHEV Gen-1 / RS',
        title: 'First Q8 TFSI e PHEV (17.9 kWh) & 441 kW RS Q8 SA Arrival',
        powerKw: 280,
        torqueNm: 600,
        saPriceZar: 1695000,
        summary: 'Global debut of 55/60 TFSI e plug-in hybrid drivetrain alongside 441 kW twin-turbo V8 RS Q8 in SA.',
        keyUpdates: [
          'Integrated 100 kW permanent-magnet motor inside 8-speed Tiptronic bellhousing',
        ],
      },
      {
        id: 'q8-2024-lci-facelift',
        year: 2024,
        eventType: 'major-facelift',
        generationCode: '4M8 LCI + 25.9 kWh',
        title: 'Major LCI Facelift (HD Matrix Laser, OLED & 25.9 kWh PHEV Battery)',
        powerKw: 290,
        torqueNm: 600,
        saPriceZar: 1995000,
        summary: '45% larger 25.9 kWh gross battery pushed EV range to ~85 km alongside octagonal Singleframe & digital OLED tail-lights.',
        keyUpdates: [
          '290 kW / 600 Nm combined 55 TFSI e output with 7.4 kW two-phase AC home charging',
          'Digital OLED rear lamps automatically illuminate proximity warning within 2 metres',
        ],
        isCurrentVehicleEra: true,
      },
      {
        id: 'q8-2026-my26',
        year: 2026,
        eventType: 'model-year-update',
        generationCode: '4M8 MY26',
        title: 'MY26 Black Styling Plus & All-Wheel Steering SA Spec',
        powerKw: 290,
        torqueNm: 600,
        saPriceZar: 2065000,
        summary: '2026 SA showroom spec bundling active all-wheel steering (-1.1m turning circle) & MIB3 App Store.',
        keyUpdates: [
          'Predictive Hybrid efficiency assist optimises battery hold on N1/N2 highway stretches',
        ],
      },
    ],
  },
};

export function getVehicleProductionTimeline(
  vehicle: VehicleListing
): VehicleProductionTimeline {
  const curated = CURATED_PRODUCTION_TIMELINES[vehicle.id];
  if (curated) {
    const sorted = [...curated.events].sort((a, b) => a.year - b.year);
    const hasCurrentFlag = sorted.some((e) => e.isCurrentVehicleEra);
    const normalizedEvents = hasCurrentFlag
      ? sorted
      : sorted.map((ev, idx) => ({
          ...ev,
          isCurrentVehicleEra:
            ev.year === vehicle.year || idx === sorted.length - 1,
        }));
    return {
      vehicleId: vehicle.id,
      ...curated,
      events: normalizedEvents,
    };
  }

  // Deterministic multi-point timeline fallback for custom / dealership-imported vehicles
  const startY = Math.min(vehicle.productionStartYear, vehicle.year - 2);
  const endY = Math.max(vehicle.productionEndYear, vehicle.year, startY + 3);
  const midMyY = Math.min(endY - 1, startY + 1);
  const faceliftY = Math.max(midMyY + 1, Math.round((startY + endY) / 2));
  const basePrice = getEffectivePrice(vehicle);

  const fallbackEvents: VehicleTimelineEventPoint[] = [
    {
      id: `${vehicle.id}-launch`,
      year: startY,
      eventType: 'production-launch',
      generationCode: vehicle.generation,
      title: `${vehicle.brand} ${vehicle.model} (${vehicle.generation}) SA Production Debut`,
      powerKw: Math.round(vehicle.powerKw * 0.92),
      torqueNm: Math.round(vehicle.torqueNm * 0.93),
      saPriceZar: Math.round((basePrice * 0.82) / 1000) * 1000,
      summary: `Initial South African launch of the ${vehicle.generation} ${vehicle.platformInfo.platformCode} architecture.`,
      keyUpdates: [
        `Introduced ${vehicle.engineCode} (${vehicle.powertrainType}) paired with ${vehicle.gearbox}`,
        `Backed by ${vehicle.warranty} warranty and ${vehicle.servicePlan}`,
      ],
    },
    {
      id: `${vehicle.id}-my-update`,
      year: midMyY,
      eventType: 'model-year-update',
      generationCode: `${vehicle.generation} MY${String(midMyY).slice(-2)}`,
      title: `MY${midMyY} Infotainment & Safety Specification Update`,
      powerKw: Math.round(vehicle.powerKw * 0.96),
      torqueNm: Math.round(vehicle.torqueNm * 0.97),
      saPriceZar: Math.round((basePrice * 0.9) / 1000) * 1000,
      summary: 'Running model-year update standardising smartphone projection and driver assistance calibration.',
      keyUpdates: [
        'Standardised updated ADAS sensor calibration for SA road markings',
      ],
    },
    {
      id: `${vehicle.id}-facelift`,
      year: faceliftY,
      eventType: 'major-facelift',
      generationCode: `${vehicle.generation} LCI`,
      title: `${faceliftY} Mid-Cycle Facelift & Powertrain Calibration`,
      powerKw: vehicle.powerKw,
      torqueNm: vehicle.torqueNm,
      saPriceZar: basePrice,
      summary: `Major facelift bringing current ${vehicle.powerKw} kW / ${vehicle.torqueNm} Nm output and LED lighting signature.`,
      keyUpdates: [
        `Upgraded peak output to ${vehicle.powerKw} kW / ${vehicle.torqueNm} Nm`,
        `Revised fascia aerodynamics and interior digital cockpit hardware`,
      ],
      isCurrentVehicleEra: vehicle.year <= faceliftY,
    },
    {
      id: `${vehicle.id}-latest`,
      year: Math.max(faceliftY + 1, endY),
      eventType: 'model-year-update',
      generationCode: `${vehicle.generation} MY${String(Math.max(faceliftY + 1, endY)).slice(-2)}`,
      title: `Current SA Showroom Specification (${vehicle.trims.length} Trim${vehicle.trims.length === 1 ? '' : 's'})`,
      powerKw: Math.max(vehicle.powerKw, ...vehicle.trims.map((t) => t.powerKw)),
      torqueNm: Math.max(vehicle.torqueNm, ...vehicle.trims.map((t) => t.torqueNm)),
      saPriceZar: Math.max(basePrice, ...vehicle.trims.map((t) => t.priceZar)),
      summary: `Latest South African dealer trim lineup spanning ${vehicle.trims.map((t) => t.name).join(' and ')}.`,
      keyUpdates: [
        `Flagship trim reaches ${Math.max(vehicle.powerKw, ...vehicle.trims.map((t) => t.powerKw))} kW`,
      ],
      isCurrentVehicleEra: vehicle.year > faceliftY,
    },
  ];

  return {
    vehicleId: vehicle.id,
    nameplateTitle: `${vehicle.brand} ${vehicle.model} (${vehicle.generation})`,
    productionSpanLabel: `${startY} - ${Math.max(faceliftY + 1, endY)} · SA Production & Model Year History`,
    architectureLineage: `${vehicle.platformInfo.platformCode} · ${vehicle.engineCode}`,
    events: fallbackEvents.sort((a, b) => a.year - b.year),
  };
}
