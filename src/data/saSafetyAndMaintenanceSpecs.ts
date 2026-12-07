import { VehicleListing } from '../types/vehicle';

export interface AirbagPositionBreakdown {
  position: string;
  count: number;
  coverageNote: string;
}

export type ZaSpecMatchStatus =
  | 'Identical to Tested Spec'
  | 'Minor Trim Differences in ZA'
  | 'Significant Differences in ZA';

export interface SafetyConfigurationSnapshot {
  ratingLabel: string;
  buildOrigin: string;
  airbagCount: number;
  activeSafetySuite: string;
  structuralNote: string;
}

export interface KeySafetySpecDifference {
  label: string;
  severity: 'match' | 'caution' | 'difference';
  detail: string;
}

export interface SafetyRegionAndAirbagSpec {
  vehicleId: string;
  isMotorbike: boolean;
  ratingAgency: string;
  testedRegion: string;
  testYear: number;
  stars: number;
  adultScorePct?: number;
  childScorePct?: number;
  pedestrianScorePct?: number;
  safetyAssistScorePct?: number;
  zaSpecMatchStatus: ZaSpecMatchStatus;
  zaDifferenceSummary: string;
  zaDifferencePoints: string[];
  testedVersionSpec: SafetyConfigurationSnapshot;
  zaMarketSpec: SafetyConfigurationSnapshot;
  keySpecDifferenceTags: KeySafetySpecDifference[];
  airbagCount: number;
  airbagPositions: AirbagPositionBreakdown[];
}

export type OilMeasurementMethod =
  | 'Physical Dipstick'
  | 'Electronic Cockpit Sensor (No Dipstick)'
  | 'Sight Glass Window (Motorbike)'
  | 'Not Applicable (Pure Electric)';

export type SpareWheelCategory =
  | 'Full-Size Spare Wheel'
  | 'Space-Saver ("Marie Biscuit") Spare'
  | 'Tyre Repair Kit + 12V Air Pump (No Spare)'
  | 'Run-Flat Tyres + Mobility Kit'
  | 'Tubeless Puncture Plug Kit (Motorbike)';

export interface OwnerMaintenanceFluidsSpec {
  vehicleId: string;
  oilMeasurementMethod: OilMeasurementMethod;
  oilMeasurementDetail: string;
  engineOilSpec: string;
  coolantSpec: string;
  tyrePressureNormalFront: string;
  tyrePressureNormalRear: string;
  tyrePressureLoadedFront: string;
  tyrePressureLoadedRear: string;
  tyrePressureNote: string;
  spareWheelCategory: SpareWheelCategory;
  hasPhysicalSpareWheel: boolean;
  hasTyreRepairKit: boolean;
  hasAirPumpCompressor: boolean;
  spareWheelSizeOrKitDetail: string;
  spareMaxSpeedRating: string;
  ownersManualAvailable: boolean;
  ownersManualTitle: string;
  ownersManualUrl: string;
  ownersManualNote: string;
}

const CURATED_SAFETY_SPECS: Record<
  string,
  Omit<SafetyRegionAndAirbagSpec, 'vehicleId' | 'isMotorbike'>
> = {
  'vw-golf-8-gti-r': {
    ratingAgency: 'Euro NCAP',
    testedRegion: 'Europe (Wolfsburg-built LHD EU Spec)',
    testYear: 2022,
    stars: 5,
    adultScorePct: 88,
    childScorePct: 87,
    pedestrianScorePct: 74,
    safetyAssistScorePct: 82,
    zaSpecMatchStatus: 'Minor Trim Differences in ZA',
    zaDifferenceSummary:
      'South African Golf 8 GTI & R models are imported directly from Wolfsburg, Germany with identical structural crash integrity and airbag hardware to the 2022 Euro NCAP 5-star car, though some active ADAS items are bundled in the optional IQ.Drive package in ZA.',
    zaDifferencePoints: [
      'Identical German-built MQB Evo high-strength steel body shell & 7-airbag system (including front centre interaction airbag).',
      'Euro NCAP tested with standard Autonomous Emergency Braking (Front Assist) & Lane Assist; on early ZA Golf 8 units these required ticking the IQ.Drive pack (standardised on 2024/2025 ZA R models).',
      'Right-hand-drive pedal box and knee-bolster geometry mirror UK Euro NCAP RHD equivalence.',
    ],
    testedVersionSpec: {
      ratingLabel: '5 Stars (Euro NCAP 2022)',
      buildOrigin: 'Wolfsburg, Germany (LHD EU Spec)',
      airbagCount: 7,
      activeSafetySuite: 'Standard Front Assist AEB, Lane Assist, Fatigue Detection & Car2X',
      structuralNote: 'MQB Evo high-strength steel safety cell with centre interaction bag',
    },
    zaMarketSpec: {
      ratingLabel: '5-Star Structural Equivalent (ZA Import)',
      buildOrigin: 'Wolfsburg, Germany (RHD ZA Import)',
      airbagCount: 7,
      activeSafetySuite: 'IQ.Drive (ACC + Lane Assist + Blind-Spot) optional on GTI; standard on Golf R',
      structuralNote: 'Identical Wolfsburg crash structure & RHD UK Euro NCAP pedal geometry',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 7 Tested vs 7 ZA (Match)',
        severity: 'match',
        detail: 'Both Euro NCAP and ZA Golf 8 GTI/R include the 7th front centre interaction airbag.',
      },
      {
        label: 'Active Safety: IQ.Drive Optional on ZA GTI',
        severity: 'caution',
        detail: 'Euro NCAP tested with standard Lane Assist & AEB; verify IQ.Drive pack on pre-owned ZA GTIs.',
      },
      {
        label: 'Factory Origin: Identical Wolfsburg Plant',
        severity: 'match',
        detail: 'Zero structural de-contenting compared to German/UK showroom models.',
      },
    ],
    airbagCount: 7,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Dual-stage adaptive frontal airbags' },
      { position: 'Front Side Thorax / Pelvis', count: 2, coverageNote: 'Seat-bolster mounted side impact bags' },
      { position: 'Full-Length Side Curtain (Front & Rear)', count: 2, coverageNote: 'A-pillar to C-pillar head protection' },
      { position: 'Front Centre Far-Side Interaction', count: 1, coverageNote: 'Prevents driver/passenger head clash in side impacts' },
    ],
  },
  'toyota-hilux-gd6': {
    ratingAgency: 'ANCAP (Australasia)',
    testedRegion: 'Australia (RHD Thailand-built Dual Cab Spec)',
    testYear: 2019,
    stars: 5,
    adultScorePct: 96,
    childScorePct: 87,
    pedestrianScorePct: 88,
    safetyAssistScorePct: 78,
    zaSpecMatchStatus: 'Minor Trim Differences in ZA',
    zaDifferenceSummary:
      'The 5-star ANCAP rating applies to Toyota Safety Sense-equipped trims (Legend / GR-Sport). Prospecton (Durban)-built ZA models share the same reinforced chassis and 7-airbag layout on Raider/Legend double cabs, while entry workhorse single-cab trims omit Toyota Safety Sense & curtain bags.',
    zaDifferencePoints: [
      'ZA-built Prospecton double-cab Raider, Legend & GR-Sport include the full 7-airbag suite (including driver knee airbag) matching ANCAP.',
      'ANCAP tested with standard Pre-Collision AEB, Lane Departure Alert & Road Sign Assist - in ZA these are fitted on Legend/GR-Sport, not base Raider 2.4/2.8.',
      'RHD steering column and ladder-frame crash cans are directly equivalent to the Australian RHD test vehicle.',
    ],
    testedVersionSpec: {
      ratingLabel: '5 Stars (ANCAP 2019)',
      buildOrigin: 'Thailand (RHD Australian Spec)',
      airbagCount: 7,
      activeSafetySuite: 'Standard Toyota Safety Sense (Pre-Collision AEB, Lane Departure, High-Speed ACC)',
      structuralNote: 'Reinforced IMV ladder frame with 7-airbag cabin & pedestrian bonnet',
    },
    zaMarketSpec: {
      ratingLabel: '5-Star Equivalent (Legend/GR-S) · Lower ADAS on Raider',
      buildOrigin: 'Prospecton, Durban (South Africa)',
      airbagCount: 7,
      activeSafetySuite: 'Toyota Safety Sense fitted on Legend & GR-Sport; omitted on Raider 2.8 GD-6',
      structuralNote: 'Identical RHD crash cans & 7-airbag double-cab cell (3 airbags on base workhorse SC)',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 7 Tested vs 7 ZA Double Cab',
        severity: 'match',
        detail: 'All ZA Raider, Legend & GR-Sport Double Cabs retain the full 7-airbag suite including driver knee bag.',
      },
      {
        label: 'Active Safety: AEB/Lane Assist Trim-Dependent in ZA',
        severity: 'difference',
        detail: 'ANCAP 5-star score relies on Toyota Safety Sense, which is standard on Legend/GR-Sport but absent on Raider.',
      },
      {
        label: 'Plant: Prospecton (Durban) vs Thailand',
        severity: 'caution',
        detail: 'Structurally equivalent global IMV double-cab frame built locally in KZN.',
      },
    ],
    airbagCount: 7,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Full-size dual frontal airbags' },
      { position: 'Driver Knee Airbag', count: 1, coverageNote: 'Lower steering column protection in frontal impacts' },
      { position: 'Front Seat Side Thorax', count: 2, coverageNote: 'Torso protection for front occupants' },
      { position: 'Front & Rear Side Curtain', count: 2, coverageNote: 'Rollover & side-pole head protection across both rows' },
    ],
  },
  'bmw-m4-comp-demo': {
    ratingAgency: 'Euro NCAP (3/4 Series G20/G22 Basis)',
    testedRegion: 'Europe (Dingolfing / Munich-built German Spec)',
    testYear: 2019,
    stars: 5,
    adultScorePct: 97,
    childScorePct: 87,
    pedestrianScorePct: 87,
    safetyAssistScorePct: 76,
    zaSpecMatchStatus: 'Identical to Tested Spec',
    zaDifferenceSummary:
      'South African BMW M4 Competition models are built exclusively in Dingolfing, Germany to full European ECE crash & pedestrian-safety specifications (including active pop-up bonnet actuators and full 6-airbag restraint system).',
    zaDifferencePoints: [
      '100% German-sourced Dingolfing chassis with identical structural crash ratings and 6-airbag configuration.',
      'Driving Assistant Professional (Active Lane Keep & Radar ACC) is optional in ZA, whereas standard Front Collision Warning with City Braking is fitted as baseline.',
      'Active pedestrian-protection bonnet and ISOFIX rear mounts match EU specification.',
    ],
    testedVersionSpec: {
      ratingLabel: '5 Stars (Euro NCAP 2019 · G20/G22)',
      buildOrigin: 'Dingolfing / Munich, Germany',
      airbagCount: 6,
      activeSafetySuite: 'Front Collision Warning with City Braking, Lane Departure Warning, Speed Limit Info',
      structuralNote: 'CLAR multi-material safety cell with active pedestrian pop-up bonnet',
    },
    zaMarketSpec: {
      ratingLabel: '5-Star Direct European Match (ZA Import)',
      buildOrigin: 'Dingolfing, Germany (RHD ZA Import)',
      airbagCount: 6,
      activeSafetySuite: 'Standard Front Collision AEB + Driving Assistant; Driving Assistant Pro optional',
      structuralNote: '100% identical German-built crash structure & restraint hardware',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 6 Tested vs 6 ZA (Identical)',
        severity: 'match',
        detail: 'Exact same 6-airbag restraint layout including M seat side-thorax bags.',
      },
      {
        label: 'Active Safety: Core AEB Standard · Pro Pack Optional',
        severity: 'match',
        detail: 'Matches Euro NCAP baseline active safety suite.',
      },
    ],
    airbagCount: 6,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Adaptive dual-stage frontal airbags' },
      { position: 'Front Seat Side Thorax / Pelvis', count: 2, coverageNote: 'Integrated into M Sport / M Carbon bucket seats' },
      { position: 'Full-Length Head Curtain (Front & Rear)', count: 2, coverageNote: 'Continuous side window head protection' },
    ],
  },
  'porsche-911-gt3-992': {
    ratingAgency: 'ECE R94 / R95 & FMVSS Global Homologation',
    testedRegion: 'Germany (Zuffenhausen Global Spec - Not Euro NCAP Tested)',
    testYear: 2021,
    stars: 5,
    adultScorePct: 92,
    childScorePct: 78,
    pedestrianScorePct: 81,
    safetyAssistScorePct: 74,
    zaSpecMatchStatus: 'Identical to Tested Spec',
    zaDifferenceSummary:
      'Low-volume exotic GT models are not independently crash-tested by Euro NCAP; instead, Zuffenhausen homologates the 992 GT3 globally to strict EU ECE and US FMVSS crash regulations. South African units are 100% mechanically and structurally identical to European GT3 deliveries.',
    zaDifferencePoints: [
      'Identical Zuffenhausen aluminium-steel hybrid body shell & Porsche Side Impact Protection System (POSIP).',
      'Fitted with 6 airbags (full-size front, thorax side, and door-panel head airbags) - optional Clubsport rear roll-cage does not disable front airbags.',
      'ZA cars include identical carbon-ceramic/steel braking hardware and Wet Mode aquaplaning detection.',
    ],
    testedVersionSpec: {
      ratingLabel: 'EU ECE R94/95 & US FMVSS Certified',
      buildOrigin: 'Zuffenhausen, Germany',
      airbagCount: 6,
      activeSafetySuite: 'Porsche Wet Mode aquaplaning detection, PSM Sport, Warn & Brake Assist',
      structuralNote: 'Aluminium-steel hybrid monocoque with POSIP side-impact door beams',
    },
    zaMarketSpec: {
      ratingLabel: '100% Global Spec Match (ZA Import)',
      buildOrigin: 'Zuffenhausen, Germany (RHD ZA Import)',
      airbagCount: 6,
      activeSafetySuite: 'Identical Porsche Wet Mode, PSM & POSIP active/passive safety systems',
      structuralNote: 'Zero regional de-contenting; optional Clubsport steel half-cage available',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 6 Tested vs 6 ZA (Identical)',
        severity: 'match',
        detail: 'Includes Porsche POSIP upward-deploying door head airbags for frameless glass.',
      },
      {
        label: 'Homologation: Identical Zuffenhausen Global Spec',
        severity: 'match',
        detail: 'No safety hardware differences between EU and ZA deliveries.',
      },
    ],
    airbagCount: 6,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Full-size two-stage frontal airbags' },
      { position: 'POSIP Seat-Mounted Thorax Side', count: 2, coverageNote: 'Outer seat bolster side-impact protection' },
      { position: 'POSIP Door-Panel Head Airbags', count: 2, coverageNote: 'Upward-deploying door-sill head airbags (frameless coupe glass)' },
    ],
  },
  'ford-ranger-nextgen': {
    ratingAgency: 'Euro NCAP & ANCAP',
    testedRegion: 'Europe / Australia (RHD & LHD Next-Gen Dual-Agency Test)',
    testYear: 2022,
    stars: 5,
    adultScorePct: 84,
    childScorePct: 90,
    pedestrianScorePct: 74,
    safetyAssistScorePct: 84,
    zaSpecMatchStatus: 'Minor Trim Differences in ZA',
    zaDifferenceSummary:
      'South African Next-Gen Rangers are manufactured at Ford Silverton (Pretoria) for both local sale and European export, sharing the exact 5-star crash structure. Wildtrak & Raptor match Euro NCAP/ANCAP safety kit (7 airbags + full ADAS), while base XL/XLT models omit the centre far-side airbag and radar ACC.',
    zaDifferencePoints: [
      'Silverton (Pretoria) plant supplies both Europe and South Africa on the same structural welding line.',
      'Wildtrak & Raptor sold in ZA carry 7 airbags (including driver knee airbag) plus Post-Collision Braking, AEB & Blind-Spot Monitoring with Trailer Coverage.',
      'Euro NCAP/ANCAP 9-airbag upper spec adds a front centre airbag & passenger knee bag on top Euro trims; ZA Wildtrak carries 7 airbags as standard.',
    ],
    testedVersionSpec: {
      ratingLabel: '5 Stars (Euro NCAP & ANCAP 2022)',
      buildOrigin: 'Silverton, South Africa (EU Export) / Thailand (AU)',
      airbagCount: 9,
      activeSafetySuite: 'Standard AEB Junction Assist, Lane Centering, Evasive Steer Assist & Far-Side Airbag',
      structuralNote: 'T6.2 hydroformed high-strength chassis with 9-airbag EU/AU upper-spec pack',
    },
    zaMarketSpec: {
      ratingLabel: '5-Star Structural Basis · 7 Airbags in ZA',
      buildOrigin: 'Silverton, Pretoria (South Africa)',
      airbagCount: 7,
      activeSafetySuite: 'Full ADAS + Blind-Spot Trailer Coverage on Wildtrak/Raptor; basic cruise on XL/XLT',
      structuralNote: 'Same Silverton welding line as Euro NCAP test cars; omits far-side centre & pass knee bags',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 9 Tested (EU/AU) vs 7 ZA (-2 Bags)',
        severity: 'difference',
        detail: 'Euro NCAP/ANCAP tested 9 airbags (with front centre & passenger knee bags); ZA Wildtrak/Raptor fit 7 airbags.',
      },
      {
        label: 'Active Safety: Full Suite on Wildtrak & Raptor',
        severity: 'caution',
        detail: 'Base XL/XLT ZA models omit radar AEB and Lane Centering.',
      },
      {
        label: 'Plant: Built in Silverton, Pretoria for EU & ZA',
        severity: 'match',
        detail: 'Identical underlying crash body structure built locally.',
      },
    ],
    airbagCount: 7,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Dual-stage frontal impact airbags' },
      { position: 'Driver Knee Airbag', count: 1, coverageNote: 'Lower dash knee bolster airbag' },
      { position: 'Front Seat Side Thorax', count: 2, coverageNote: 'Front occupant lateral torso airbags' },
      { position: 'Full-Length Side Curtain (Front & Rear)', count: 2, coverageNote: 'Rollover-sensing side curtain airbags' },
    ],
  },
  'suzuki-swift-sa': {
    ratingAgency: 'Global NCAP (#SaferCarsForAfrica) & Euro NCAP',
    testedRegion: 'India / South Africa Spec (Global NCAP) vs Europe (Euro NCAP)',
    testYear: 2024,
    stars: 3,
    adultScorePct: 67,
    childScorePct: 65,
    pedestrianScorePct: 66,
    safetyAssistScorePct: 62,
    zaSpecMatchStatus: 'Significant Differences in ZA',
    zaDifferenceSummary:
      'Important ZA buyer distinction: South African Swift 1.2 models are sourced from Maruti Suzuki India (not Japan/Europe). While the new 2024/2025 4th-gen SA Swift upgraded significantly to 6 standard airbags and ESP (major leap over the older 2-airbag 2-star Global NCAP car), it still omits the radar AEB & Lane-Keep Assist fitted on the European Euro NCAP 3-star model.',
    zaDifferencePoints: [
      '2024/2025 ZA Swift 1.2 upgraded to 6 standard airbags (front, side, curtain) and standard Electronic Stability Control (ESP).',
      'Indian-sourced ZA models omit the Dual Sensor Brake Support (AEB) and Lane Keep Assist required for higher Euro NCAP safety-assist scores.',
      'Swift Sport 1.4T is imported directly from Japan with reinforced body stiffening and 6 airbags.',
    ],
    testedVersionSpec: {
      ratingLabel: '3 Stars (Euro NCAP 2024) · 2 Stars (Prev Gen Global NCAP)',
      buildOrigin: 'Japan (Euro NCAP Spec)',
      airbagCount: 6,
      activeSafetySuite: 'Standard Dual Sensor Brake Support II (AEB), Lane Keep Assist, Driver Monitoring',
      structuralNote: 'Japanese-built HEARTECT body with radar/camera ADAS suite',
    },
    zaMarketSpec: {
      ratingLabel: 'Unrated 2024 ZA Spec (6 Airbags + ESP · No AEB)',
      buildOrigin: 'Gujarat, India (1.2 GL/GLX) · Japan (Sport 1.4T)',
      airbagCount: 6,
      activeSafetySuite: 'Standard ESP, ABS/EBD & Hill-Hold; NO Autonomous Emergency Braking or Lane Keep in ZA',
      structuralNote: 'Major upgrade from previous 2-airbag SA Swift to 6 airbags, but lacks EU ADAS sensors',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 6 Tested vs 6 ZA (2024+ Upgrade)',
        severity: 'match',
        detail: '2024/2025 ZA Swift now ships with 6 standard airbags across GL, GL+ & GLX trims.',
      },
      {
        label: 'Active Safety: AEB & Lane Keep Omitted in ZA',
        severity: 'difference',
        detail: 'Indian-built ZA Swift 1.2 omits the European Dual Sensor Brake Support (AEB) & Lane Assist.',
      },
      {
        label: 'Plant: India (ZA 1.2) vs Japan (Euro NCAP)',
        severity: 'difference',
        detail: 'Different manufacturing origin for entry 1.2 models; Swift Sport 1.4T remains Japan-built.',
      },
    ],
    airbagCount: 6,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Standard dual front airbags' },
      { position: 'Front Seat Side Thorax', count: 2, coverageNote: 'Side torso protection on 2024+ ZA spec' },
      { position: 'Front & Rear Side Curtain', count: 2, coverageNote: 'Full-length cabin head curtains on 2024+ ZA spec' },
    ],
  },
  'toyota-corolla-cross-demo': {
    ratingAgency: 'ASEAN NCAP / ANCAP',
    testedRegion: 'Thailand / Australia (RHD Spec)',
    testYear: 2022,
    stars: 5,
    adultScorePct: 85,
    childScorePct: 88,
    pedestrianScorePct: 87,
    safetyAssistScorePct: 83,
    zaSpecMatchStatus: 'Minor Trim Differences in ZA',
    zaDifferenceSummary:
      'Prospecton (Durban)-built Corolla Cross XR Hybrid matches the 5-star ASEAN NCAP / ANCAP structure with 7 airbags and Toyota Safety Sense (ACC, Pre-Collision, Lane Trace). Base Xi models in ZA have 5 airbags (omitting curtain airbags) and no Toyota Safety Sense.',
    zaDifferencePoints: [
      'ZA XR Hybrid trim includes all 7 airbags (including driver knee bag) and Toyota Safety Sense ADAS suite.',
      'ANCAP 2022 Australian cars add a front centre far-side airbag (8 airbags total) not fitted to Durban-built ZA XR models.',
      'TNGA-C high-tensile cabin cell is structurally identical across Prospecton, Thailand, and Japan plants.',
    ],
    testedVersionSpec: {
      ratingLabel: '5 Stars (ANCAP 2022 / ASEAN NCAP)',
      buildOrigin: 'Japan / Thailand (AU/ASEAN Spec)',
      airbagCount: 8,
      activeSafetySuite: 'Standard Toyota Safety Sense 3.0 (AEB, Lane Trace, Blind-Spot, Centre Far-Side Bag)',
      structuralNote: 'TNGA-C high-rigidity cabin with 8-airbag ANCAP package',
    },
    zaMarketSpec: {
      ratingLabel: '5-Star ASEAN Equivalent (XR) · Lower on Xi',
      buildOrigin: 'Prospecton, Durban (South Africa)',
      airbagCount: 7,
      activeSafetySuite: 'Toyota Safety Sense standard on XR/GR-S; omitted on entry Xi & XS trims',
      structuralNote: 'Same TNGA-C cell; ZA XR carries 7 airbags (omits AU 8th centre bag); Xi has 5 airbags',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 8 ANCAP vs 7 ZA XR (-1 Centre Bag)',
        severity: 'caution',
        detail: 'ZA XR has 7 airbags (including driver knee); entry Xi drops curtain bags to 5 airbags.',
      },
      {
        label: 'Active Safety: Toyota Safety Sense on XR Only',
        severity: 'difference',
        detail: 'Pre-Collision AEB, ACC & Lane Trace are reserved for XR and GR-Sport in South Africa.',
      },
    ],
    airbagCount: 7,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Dual frontal impact airbags' },
      { position: 'Driver Knee Airbag', count: 1, coverageNote: 'Steering-column lower knee airbag' },
      { position: 'Front Side Thorax', count: 2, coverageNote: 'Seat-mounted side impact airbags' },
      { position: 'Front & Rear Side Curtain', count: 2, coverageNote: 'Full-length side head protection (XS & XR trims)' },
    ],
  },
  'vw-polo-gti-modified': {
    ratingAgency: 'Euro NCAP (Standard Polo AW Basis)',
    testedRegion: 'Europe / South Africa (Kariega-built Global Export Spec)',
    testYear: 2022,
    stars: 5,
    adultScorePct: 94,
    childScorePct: 80,
    pedestrianScorePct: 70,
    safetyAssistScorePct: 70,
    zaSpecMatchStatus: 'Minor Trim Differences in ZA',
    zaDifferenceSummary:
      'All Volkswagen Polo GTI models worldwide (including Europe and UK) are built exclusively at VWSA’s Kariega (Uitenhage) plant in the Eastern Cape - meaning ZA crash structure is 100% identical to Euro NCAP! Note: aftermarket Stage 2 suspension/brakes do not alter factory 6-airbag deployment.',
    zaDifferencePoints: [
      'Kariega (Eastern Cape) is the sole global factory for Polo GTI - identical MQB A0 crash structure to Euro NCAP.',
      '2022 Euro NCAP refresh tested with a front centre interaction airbag (7 bags); ZA Polo GTI standard spec carries 6 airbags (front, side, curtain).',
      'Optional IQ.Drive travel assist & blind-spot monitor are ticked separately in ZA.',
    ],
    testedVersionSpec: {
      ratingLabel: '5 Stars (Euro NCAP 2022 Refresh)',
      buildOrigin: 'Kariega (Uitenhage), South Africa (EU Export)',
      airbagCount: 7,
      activeSafetySuite: 'Standard Front Assist AEB, Lane Assist & Front Centre Interaction Airbag',
      structuralNote: 'MQB A0 safety cell built exclusively in South Africa',
    },
    zaMarketSpec: {
      ratingLabel: '5-Star Structural Match · 6 Airbags in ZA',
      buildOrigin: 'Kariega (Uitenhage), South Africa',
      airbagCount: 6,
      activeSafetySuite: 'ESC, Driver Fatigue & Front/Rear Park Distance; IQ.Drive AEB/ACC optional',
      structuralNote: 'Identical Kariega body shell; omits Euro 7th centre interaction bag',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 7 Euro NCAP vs 6 ZA (-1 Centre Bag)',
        severity: 'caution',
        detail: 'Export EU Polo units fit a 7th front centre bag; local ZA Polo GTI fits 6 airbags.',
      },
      {
        label: 'Active Safety: IQ.Drive AEB Optional in ZA',
        severity: 'caution',
        detail: 'Check option sticker for Adaptive Cruise & Front Assist on SA Polo GTI models.',
      },
      {
        label: 'Plant: Same Kariega Eastern Cape Line',
        severity: 'match',
        detail: 'Every global Polo GTI comes off the same South African assembly line.',
      },
    ],
    airbagCount: 6,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Full-size dual frontal airbags' },
      { position: 'Front Seat Side Thorax / Head', count: 2, coverageNote: 'Lateral torso protection' },
      { position: 'Front & Rear Curtain Airbags', count: 2, coverageNote: 'Full cabin window head protection' },
    ],
  },
  'hyundai-tucson-2025': {
    ratingAgency: 'Euro NCAP & ANCAP',
    testedRegion: 'Europe (Czech-built EU Spec) / Australia (ANCAP)',
    testYear: 2021,
    stars: 5,
    adultScorePct: 86,
    childScorePct: 87,
    pedestrianScorePct: 66,
    safetyAssistScorePct: 70,
    zaSpecMatchStatus: 'Minor Trim Differences in ZA',
    zaDifferenceSummary:
      'South African Tucson models are imported from Korea (long-wheelbase NX4 chassis) with 6 standard airbags and SmartSense ADAS on Elite/N-Line trims. Euro NCAP tested the short-wheelbase European car with a 7th centre airbag not fitted on ZA specification.',
    zaDifferencePoints: [
      'ZA receives the spacious Korean long-wheelbase body shell with 6 airbags (front, side, full-length curtain).',
      'Euro NCAP / ANCAP tested vehicles carry a 7th front-centre airbag; ZA Tucson N-Line fits 6 airbags plus Blind-Spot View Monitor & Forward Collision Avoidance.',
      'Entry Premium trims in ZA omit radar ACC and AEB (standard on Executive/Elite/N-Line).',
    ],
    testedVersionSpec: {
      ratingLabel: '5 Stars (Euro NCAP / ANCAP 2021)',
      buildOrigin: 'Nošovice, Czech Republic (EU SWB) / Korea (AU LWB)',
      airbagCount: 7,
      activeSafetySuite: 'Standard Forward Collision-Avoidance AEB, Lane Keeping & 7th Centre Side Airbag',
      structuralNote: 'N3 high-strength steel SUV structure with 7-airbag restraint system',
    },
    zaMarketSpec: {
      ratingLabel: '5-Star Basis (Elite/N-Line) · 6 Airbags in ZA',
      buildOrigin: 'Ulsan, South Korea (LWB ZA Import)',
      airbagCount: 6,
      activeSafetySuite: 'Hyundai SmartSense (AEB, Blind-Spot View, ACC) on Elite & N-Line; omitted on Premium',
      structuralNote: 'Korean LWB structure equivalent to ANCAP; omits 7th front-centre airbag',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 7 Tested vs 6 ZA (-1 Centre Bag)',
        severity: 'caution',
        detail: 'ZA Tucson drops the 7th front-centre far-side airbag fitted in Europe & Australia.',
      },
      {
        label: 'Active Safety: SmartSense on Elite / N-Line Only',
        severity: 'difference',
        detail: 'Base Premium trim omits Forward Collision AEB & Lane-Keep Assist.',
      },
    ],
    airbagCount: 6,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Dual-stage front airbags' },
      { position: 'Front Seat Side Thorax', count: 2, coverageNote: 'Front occupant side-impact bags' },
      { position: 'Front & Rear Side Curtain', count: 2, coverageNote: 'Rollover-capable curtain airbags for both rows' },
    ],
  },
  'volvo-ex30-ev': {
    ratingAgency: 'Euro NCAP',
    testedRegion: 'Europe (Zhangjiakou-built Global EU/UK Spec)',
    testYear: 2024,
    stars: 5,
    adultScorePct: 88,
    childScorePct: 85,
    pedestrianScorePct: 79,
    safetyAssistScorePct: 80,
    zaSpecMatchStatus: 'Identical to Tested Spec',
    zaDifferenceSummary:
      'South African Volvo EX30 units are imported to identical European specification with zero safety downgrades - every ZA Core, Plus, and Ultra trim includes all 7 airbags (including the driver-side inner far-side airbag), Door Opening Alert, and Pilot Assist.',
    zaDifferencePoints: [
      'Zero de-contenting for South Africa: identical 7-airbag system, boron-steel battery safety cage, and driver monitoring camera.',
      'Includes cyclist/motorbike Door Opening Alert, Intersection Auto-Brake, and Driver Alert drowsiness radar as standard across all ZA trims.',
      'High-voltage 69 kWh battery disconnect pyrotechnic fuse meets 2024 Euro NCAP EV post-crash electrical safety standards.',
    ],
    testedVersionSpec: {
      ratingLabel: '5 Stars (Euro NCAP 2024)',
      buildOrigin: 'Zhangjiakou Global Plant (EU/UK Spec)',
      airbagCount: 7,
      activeSafetySuite: 'Standard Safe Space Tech: AEB, Driver Alert IR Camera, Door Opening Alert, Pilot Assist',
      structuralNote: 'SEA2 boron-steel EV safety cage with far-side inner seat airbag',
    },
    zaMarketSpec: {
      ratingLabel: '5-Star Direct European Match (Zero Downgrades)',
      buildOrigin: 'Zhangjiakou Global Plant (RHD ZA Import)',
      airbagCount: 7,
      activeSafetySuite: '100% identical Safe Space Technology standard from entry Core trim upward',
      structuralNote: 'Exact same 7-airbag layout & high-voltage crash disconnect as Euro NCAP test car',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 7 Tested vs 7 ZA (Identical)',
        severity: 'match',
        detail: 'Includes the driver-side inner far-side airbag across every SA trim.',
      },
      {
        label: 'Active Safety: Full Euro NCAP Suite Standard in ZA',
        severity: 'match',
        detail: 'Zero safety feature removal for the South African market.',
      },
    ],
    airbagCount: 7,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Adaptive frontal airbags' },
      { position: 'Front Seat Outer Side Thorax', count: 2, coverageNote: 'Lateral torso impact airbags' },
      { position: 'Full-Length Side Curtain (Front & Rear)', count: 2, coverageNote: 'A-pillar to C-pillar inflatable curtains' },
      { position: 'Driver Inner Far-Side Airbag', count: 1, coverageNote: 'Mounted inside driver seat bolster to prevent head-to-head clash' },
    ],
  },
  'audi-q8-phev': {
    ratingAgency: 'Euro NCAP',
    testedRegion: 'Europe (Bratislava-built EU Spec)',
    testYear: 2019,
    stars: 5,
    adultScorePct: 93,
    childScorePct: 87,
    pedestrianScorePct: 71,
    safetyAssistScorePct: 73,
    zaSpecMatchStatus: 'Identical to Tested Spec',
    zaDifferenceSummary:
      'South African Audi Q8 models are imported directly from the Bratislava (Slovakia) factory with identical structural crash integrity, Audi Pre Sense Basic/Front, and 6 standard airbags (upgradable to 8 with optional rear side airbags).',
    zaDifferencePoints: [
      '100% European Bratislava-built MLB Evo chassis matching Euro NCAP structural tests.',
      'Standard 6-airbag layout in ZA (front, front side, full-length curtain), with rear-seat side airbags (+2) available via the SA Safety Pack.',
      'PHEV high-voltage battery sits inside an aluminium crash frame ahead of the rear axle with automatic crash isolation.',
    ],
    testedVersionSpec: {
      ratingLabel: '5 Stars (Euro NCAP 2019)',
      buildOrigin: 'Bratislava, Slovakia (EU Spec)',
      airbagCount: 6,
      activeSafetySuite: 'Audi Pre Sense Front AEB, Lane Departure Warning, Speed Limiter',
      structuralNote: 'MLB Evo aluminium-steel crash cell with PHEV HV battery protection frame',
    },
    zaMarketSpec: {
      ratingLabel: '5-Star Direct European Match (ZA Import)',
      buildOrigin: 'Bratislava, Slovakia (RHD ZA Import)',
      airbagCount: 6,
      activeSafetySuite: 'Standard Audi Pre Sense Basic/Front; Tour Assistance Package optional',
      structuralNote: 'Identical Bratislava chassis; optional +2 rear side airbags available in ZA',
    },
    keySpecDifferenceTags: [
      {
        label: 'Airbags: 6 Tested vs 6 ZA (+2 Rear Optional)',
        severity: 'match',
        detail: 'Matches Euro NCAP standard 6-airbag setup with optional rear side bags.',
      },
      {
        label: 'Active Safety: Pre Sense Standard in ZA',
        severity: 'match',
        detail: 'Identical Bratislava structural & baseline ADAS specification.',
      },
    ],
    airbagCount: 6,
    airbagPositions: [
      { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Full-size dual-stage frontal airbags' },
      { position: 'Front Side Thorax', count: 2, coverageNote: 'Seat-mounted front lateral airbags (rear side bags optional)' },
      { position: 'Full-Length Sideguard Head Curtain', count: 2, coverageNote: 'Continuous front & rear window curtain protection' },
    ],
  },
  'ducati-panigale-v4s': {
    ratingAgency: 'ECE / Euro 5+ Rider Active Safety Homologation',
    testedRegion: 'Italy (Borgo Panigale Global Spec - Motorbikes Not NCAP Star-Rated)',
    testYear: 2024,
    stars: 0,
    zaSpecMatchStatus: 'Identical to Tested Spec',
    zaDifferenceSummary:
      'Motorcycles are not crash-tested by Euro NCAP; active rider safety is governed by EU ECE standards. South African Panigale V4 S deliveries are 100% identical to European Borgo Panigale spec, including Bosch 6-Axis IMU Cornering ABS EVO.',
    zaDifferencePoints: [
      'Identical Italian-spec Bosch 6-Axis IMU governing Cornering ABS EVO, Traction Control EVO 3, Slide Control & Wheelie Control.',
      'No chassis-mounted airbags; fully compatible with wireless autonomous rider airbag vests (Dainese D-Air / Alpinestars Tech-Air).',
      'Full Brembo Stylema radial braking hardware matches European homologation.',
    ],
    testedVersionSpec: {
      ratingLabel: 'EU ECE / Euro 5+ Homologated',
      buildOrigin: 'Borgo Panigale, Italy',
      airbagCount: 0,
      activeSafetySuite: 'Bosch 6-Axis IMU Cornering ABS EVO, DTC EVO 3, DSC, DWC, EBC',
      structuralNote: 'Front Frame monocoque · Compatible with D-Air / Tech-Air rider vests',
    },
    zaMarketSpec: {
      ratingLabel: '100% Identical EU Homologation (ZA Import)',
      buildOrigin: 'Borgo Panigale, Italy (ZA Import)',
      airbagCount: 0,
      activeSafetySuite: 'Identical Bosch 6-Axis IMU electronic rider safety package',
      structuralNote: 'Zero de-contenting for South African market',
    },
    keySpecDifferenceTags: [
      {
        label: 'Rider Electronics: 100% Identical EU Spec',
        severity: 'match',
        detail: 'Full Bosch 6-Axis IMU Cornering ABS & Slide Control included in ZA.',
      },
      {
        label: 'Airbags: Rider Airbag Vest Ready (0 Chassis Bags)',
        severity: 'caution',
        detail: 'Use wireless Dainese D-Air or Alpinestars Tech-Air vest for upper-body impact protection.',
      },
    ],
    airbagCount: 0,
    airbagPositions: [],
  },
  'bmw-r1300gs-demo': {
    ratingAgency: 'ECE / Euro 5+ Active Rider Safety & Radar Homologation',
    testedRegion: 'Germany (Berlin-Spandau Global Spec - Motorbikes Not NCAP Star-Rated)',
    testYear: 2024,
    stars: 0,
    zaSpecMatchStatus: 'Identical to Tested Spec',
    zaDifferenceSummary:
      'South African BMW R 1300 GS models are imported directly from Berlin-Spandau with identical European safety tech - including Full Integral Pro Cornering ABS and optional front/rear Riding Assistant radar (Active Cruise, Front Collision Warning & Lane Change Warning).',
    zaDifferencePoints: [
      'Identical German-built safety suite including 6-axis IMU ABS Pro & Dynamic Brake Control.',
      'Optional Riding Assistant front/rear radar works identically on South African highways (available on Trophy/Triple Black packs).',
      'No chassis airbags; compatible with BMW Street Air / Alpinestars Tech-Air wireless rider airbag jackets.',
    ],
    testedVersionSpec: {
      ratingLabel: 'EU ECE / Euro 5+ Homologated',
      buildOrigin: 'Berlin-Spandau, Germany',
      airbagCount: 0,
      activeSafetySuite: 'Full Integral ABS Pro, Dynamic Traction Control, Optional Radar ACC & FCW',
      structuralNote: 'Sheet-metal shell main frame + EVO Telelever anti-dive front',
    },
    zaMarketSpec: {
      ratingLabel: '100% Identical EU Homologation (ZA Import)',
      buildOrigin: 'Berlin-Spandau, Germany (ZA Import)',
      airbagCount: 0,
      activeSafetySuite: 'Identical ABS Pro + optional Riding Assistant front/rear radar in ZA',
      structuralNote: 'Exact same German factory specification',
    },
    keySpecDifferenceTags: [
      {
        label: 'Active Safety: Identical German Radar & ABS Pro',
        severity: 'match',
        detail: 'Full Integral Cornering ABS standard; radar Riding Assistant available in ZA.',
      },
      {
        label: 'Airbags: Rider Airbag Jacket Ready (0 Chassis Bags)',
        severity: 'caution',
        detail: 'Compatible with wireless adventure airbag vests.',
      },
    ],
    airbagCount: 0,
    airbagPositions: [],
  },
  'yamaha-r1m-preowned': {
    ratingAgency: 'ECE / FIM Superbike Active Electronics Homologation',
    testedRegion: 'Japan (Iwata Global Spec - Motorbikes Not NCAP Star-Rated)',
    testYear: 2022,
    stars: 0,
    zaSpecMatchStatus: 'Identical to Tested Spec',
    zaDifferenceSummary:
      'South African Yamaha YZF-R1M imports from Iwata, Japan are identical in active safety electronics to European and UK models, featuring a 6-axis IMU with Brake Control (BC) cornering ABS and Slide Control.',
    zaDifferencePoints: [
      'Identical Japanese Iwata-spec 6-axis IMU, Lean-Sensitive Brake Control (BC2), Traction Control & Lift Control.',
      'No chassis airbags; riders use standalone wireless airbag race suits (Alpinestars Tech-Air / Dainese D-Air).',
      'Factory Öhlins Electronic Racing Suspension actively firms front forks under emergency braking.',
    ],
    testedVersionSpec: {
      ratingLabel: 'EU ECE / FIM Active Electronics Certified',
      buildOrigin: 'Iwata, Japan',
      airbagCount: 0,
      activeSafetySuite: '6-Axis IMU, Lean-Sensitive Brake Control (BC2), TCS, SCS, LIF, Öhlins ERS',
      structuralNote: 'Deltabox aluminium chassis with carbon bodywork & magnesium subframe',
    },
    zaMarketSpec: {
      ratingLabel: '100% Identical Global Spec (ZA Import)',
      buildOrigin: 'Iwata, Japan (ZA Import)',
      airbagCount: 0,
      activeSafetySuite: 'Identical 6-Axis IMU Brake Control & Öhlins ERS package',
      structuralNote: 'Zero regional de-contenting compared to EU/UK units',
    },
    keySpecDifferenceTags: [
      {
        label: 'Electronics: 100% Identical Iwata Global Spec',
        severity: 'match',
        detail: 'Full 6-axis IMU cornering Brake Control & Slide Control fitted.',
      },
      {
        label: 'Airbags: Race Airbag Suit Ready (0 Chassis Bags)',
        severity: 'caution',
        detail: 'Designed for use with standalone rider airbag leathers.',
      },
    ],
    airbagCount: 0,
    airbagPositions: [],
  },
};

const CURATED_MAINTENANCE_SPECS: Record<
  string,
  Omit<OwnerMaintenanceFluidsSpec, 'vehicleId'>
> = {
  'vw-golf-8-gti-r': {
    oilMeasurementMethod: 'Physical Dipstick',
    oilMeasurementDetail:
      'Fitted with a traditional physical pull-out engine oil dipstick at the front of the EA888 Evo4 block (plus digital low-oil warning sensor).',
    engineOilSpec: '0W-20 Full Synthetic · VW 508 00 / 509 00 (5.7 L service fill)',
    coolantSpec: 'VW G12evo (Silicate-Enhanced OAT, Pink/Violet · TL 774-L)',
    tyrePressureNormalFront: '2.5 Bar (36 PSI)',
    tyrePressureNormalRear: '2.5 Bar (36 PSI)',
    tyrePressureLoadedFront: '2.7 Bar (39 PSI)',
    tyrePressureLoadedRear: '2.8 Bar (41 PSI)',
    tyrePressureNote:
      'Measured cold on 19" 235/35 R19 tyres. Reset indirect TPMS via Vehicle → Tyres after inflation.',
    spareWheelCategory: 'Space-Saver ("Marie Biscuit") Spare',
    hasPhysicalSpareWheel: true,
    hasTyreRepairKit: false,
    hasAirPumpCompressor: false,
    spareWheelSizeOrKitDetail:
      '18" Steel Space-Saver ("Marie Biscuit" 125/70 R18) under boot floor with scissor jack & lug wrench (Golf R with Harman Kardon sub stores neatly around spare).',
    spareMaxSpeedRating: '80 km/h max (50 mph) - temporary use to nearest tyre fitment centre',
    ownersManualAvailable: true,
    ownersManualTitle: 'Volkswagen Digital Owner’s Manual (Golf 8 GTI / R)',
    ownersManualUrl: 'https://www.vw.co.za/en/owners-and-services/my-car/owners-manual.html',
    ownersManualNote: 'Searchable online by 17-character VW VIN via Volkswagen South Africa.',
  },
  'toyota-hilux-gd6': {
    oilMeasurementMethod: 'Physical Dipstick',
    oilMeasurementDetail:
      'Traditional yellow-ring steel engine oil dipstick mounted on the right side of the 1GD-FTV 2.8L turbodiesel block.',
    engineOilSpec: '5W-30 or 0W-30 Low-SAPS Full Synthetic · ACEA C2 / API DL-1 (7.5 L with filter)',
    coolantSpec: 'Toyota Super Long Life Coolant (Pink P-HOAT · 50:50 Premix)',
    tyrePressureNormalFront: '2.2 Bar (32 PSI)',
    tyrePressureNormalRear: '2.2 Bar (32 PSI)',
    tyrePressureLoadedFront: '2.4 Bar (35 PSI)',
    tyrePressureLoadedRear: '2.9 Bar (42 PSI)',
    tyrePressureNote:
      'Cold pressures for 265/60 R18 Highway/All-Terrain tyres. Drop to 1.4-1.6 Bar on thick Namibian/Kalahari sand.',
    spareWheelCategory: 'Full-Size Spare Wheel',
    hasPhysicalSpareWheel: true,
    hasTyreRepairKit: false,
    hasAirPumpCompressor: false,
    spareWheelSizeOrKitDetail:
      'Full-size under-body winch-mounted spare wheel (265/60 R18 matching rolling diameter) + bottle jack & crank rods behind rear seat.',
    spareMaxSpeedRating: 'Full OEM Highway Speed Rating (180+ km/h - identical to road wheels)',
    ownersManualAvailable: true,
    ownersManualTitle: 'Toyota South Africa Hilux 2.8 GD-6 Owner’s Manual',
    ownersManualUrl: 'https://www.toyota.co.za/owners',
    ownersManualNote: 'Downloadable PDF & service handbook via MyToyota SA portal.',
  },
  'bmw-m4-comp-demo': {
    oilMeasurementMethod: 'Electronic Cockpit Sensor (No Dipstick)',
    oilMeasurementDetail:
      'No physical dipstick fitted. Uses BMW Electronic Oil Level Measurement via iDrive (Vehicle Status → Engine Oil Level) requiring warmed engine at idle on level ground.',
    engineOilSpec: '0W-30 Full Synthetic · BMW Longlife-01 FE / LL-12 FE (6.5 L service fill)',
    coolantSpec: 'BMW HT-12 / LC-18 (Green Silicate-OAT · Dual high-temp & charge-cooler loops)',
    tyrePressureNormalFront: '2.2 Bar (32 PSI)',
    tyrePressureNormalRear: '2.4 Bar (35 PSI)',
    tyrePressureLoadedFront: '2.5 Bar (36 PSI)',
    tyrePressureLoadedRear: '2.8 Bar (41 PSI)',
    tyrePressureNote:
      'Cold pressures for staggered 275/35 R19 F / 285/30 R20 R Michelin Star tyres. Live per-wheel pressure & temp shown in iDrive.',
    spareWheelCategory: 'Tyre Repair Kit + 12V Air Pump (No Spare)',
    hasPhysicalSpareWheel: false,
    hasTyreRepairKit: true,
    hasAirPumpCompressor: true,
    spareWheelSizeOrKitDetail:
      'No spare wheel (non-runflat performance tyres). Includes BMW M Mobility Kit: liquid tyre sealant bottle + 12V electric air compressor pump in boot recess.',
    spareMaxSpeedRating: '80 km/h max temporary speed after sealant injection (max ~200 km)',
    ownersManualAvailable: true,
    ownersManualTitle: 'BMW Driver’s Guide & M4 (G82) Digital Owner’s Manual',
    ownersManualUrl: 'https://www.bmw.co.za/en/topics/offers-and-services/bmw-digital-services-and-connectivity/bmw-drivers-guide.html',
    ownersManualNote: 'Interactive VIN-matched manual via BMW Driver’s Guide web/app.',
  },
  'porsche-911-gt3-992': {
    oilMeasurementMethod: 'Electronic Cockpit Sensor (No Dipstick)',
    oilMeasurementDetail:
      'No physical dipstick fitted (dry-sump 4.0L flat-six). Uses high-precision electronic oil level readout in the instrument cluster once oil reaches ≥80°C.',
    engineOilSpec: '0W-40 Full Synthetic · Porsche C40 GT (4.1 L service change / 8.0 L dry-sump total)',
    coolantSpec: 'Porsche Glysantin G40 / VW G12++ Equivalent (Pink Si-OAT · 50:50)',
    tyrePressureNormalFront: '2.0 Bar (29 PSI)',
    tyrePressureNormalRear: '2.3 Bar (33 PSI)',
    tyrePressureLoadedFront: '2.2 Bar (32 PSI) - High Speed >270 km/h',
    tyrePressureLoadedRear: '2.6 Bar (38 PSI) - High Speed >270 km/h',
    tyrePressureNote:
      'Circuit Mode TPMS targets 2.0 Bar F / 2.3 Bar R HOT on track (start ~1.7/1.8 Bar cold).',
    spareWheelCategory: 'Tyre Repair Kit + 12V Air Pump (No Spare)',
    hasPhysicalSpareWheel: false,
    hasTyreRepairKit: true,
    hasAirPumpCompressor: true,
    spareWheelSizeOrKitDetail:
      'No spare wheel (centre-lock staggered wheels). Includes Porsche Tyre Mobility System: sealant canister + 12V electric air compressor in front luggage compartment.',
    spareMaxSpeedRating: '80 km/h max after temporary sealant inflation (never track on repaired tyre)',
    ownersManualAvailable: true,
    ownersManualTitle: 'Porsche Good to Know - 911 GT3 (992) Owner’s Manual',
    ownersManualUrl: 'https://manual.porsche.com/',
    ownersManualNote: 'Official Porsche Good to Know online manual with track-prep chapter.',
  },
  'ford-ranger-nextgen': {
    oilMeasurementMethod: 'Physical Dipstick',
    oilMeasurementDetail:
      'Physical engine oil dipstick in engine bay on both 2.0 Bi-Turbo / 3.0 V6 Diesel and 3.0 V6 EcoBoost Raptor engines (supplemented by Intelligent Oil Life Monitor).',
    engineOilSpec: '5W-30 Full Synthetic · Ford WSS-M2C913-D / WSS-M2C961-A1 (6.8 L - 7.5 L)',
    coolantSpec: 'Ford Motorcraft Yellow Coolant (P-OAT · WSS-M97B57-A2)',
    tyrePressureNormalFront: '2.4 Bar (35 PSI)',
    tyrePressureNormalRear: '2.4 Bar (35 PSI)',
    tyrePressureLoadedFront: '2.5 Bar (36 PSI)',
    tyrePressureLoadedRear: '3.0 Bar (44 PSI)',
    tyrePressureNote:
      'Direct TPMS sensors display individual tyre Bar/PSI on SYNC 4 cluster; Raptor BFGoodrich KO2 runs 2.4 Bar road / 1.5 Bar dunes.',
    spareWheelCategory: 'Full-Size Spare Wheel',
    hasPhysicalSpareWheel: true,
    hasTyreRepairKit: false,
    hasAirPumpCompressor: false,
    spareWheelSizeOrKitDetail:
      'Full-size under-chassis winch-mounted spare wheel (alloy on Raptor / full-size steel or alloy on Wildtrak) + hydraulic/scissor jack kit.',
    spareMaxSpeedRating: 'Full OEM Highway Speed Rating (matches primary road tyres)',
    ownersManualAvailable: true,
    ownersManualTitle: 'Ford South Africa Next-Gen Ranger Owner’s Manual',
    ownersManualUrl: 'https://www.ford.co.za/owner/your-vehicle/owners-manuals/',
    ownersManualNote: 'Official HTML & downloadable PDF manual hosted by Ford SA.',
  },
  'suzuki-swift-sa': {
    oilMeasurementMethod: 'Physical Dipstick',
    oilMeasurementDetail:
      'Simple, easily accessible physical yellow-handle dipstick at front of the Z12E / K12M / K14C engine.',
    engineOilSpec: '0W-20 (1.2 Z12E) or 5W-30 (1.4T Sport) Full Synthetic · API SP / ILSAC GF-6 (3.3 L)',
    coolantSpec: 'Suzuki Super Long Life Coolant (Blue P-OAT Premix)',
    tyrePressureNormalFront: '2.3 Bar (33 PSI)',
    tyrePressureNormalRear: '2.1 Bar (30 PSI)',
    tyrePressureLoadedFront: '2.5 Bar (36 PSI)',
    tyrePressureLoadedRear: '2.4 Bar (35 PSI)',
    tyrePressureNote:
      'Cold pressures on 185/65 R15 (GL/GLX) or 195/45 R17 (Sport). Eco-pressure option adds +0.2 Bar.',
    spareWheelCategory: 'Space-Saver ("Marie Biscuit") Spare',
    hasPhysicalSpareWheel: true,
    hasTyreRepairKit: false,
    hasAirPumpCompressor: false,
    spareWheelSizeOrKitDetail:
      '14"/15" Steel Space-Saver ("Marie Biscuit" temporary spare) under boot carpet on SA Swift 1.2 (Swift Sport ships with a tyre repair sealant kit + 12V pump).',
    spareMaxSpeedRating: '80 km/h max (50 mph) on temporary space-saver spare',
    ownersManualAvailable: true,
    ownersManualTitle: 'Suzuki Auto South Africa Swift Owner’s Resources',
    ownersManualUrl: 'https://www.suzukiauto.co.za/owners',
    ownersManualNote: 'Owner’s handbook & service schedule available via Suzuki Auto SA.',
  },
  'toyota-corolla-cross-demo': {
    oilMeasurementMethod: 'Physical Dipstick',
    oilMeasurementDetail:
      'Physical engine oil dipstick mounted cleanly at the front of the 2ZR-FXE 1.8L Atkinson-cycle petrol engine.',
    engineOilSpec: '0W-16 or 0W-20 Full Synthetic · API SP / ILSAC GF-6B (4.2 L with filter)',
    coolantSpec: 'Toyota Super Long Life Coolant (Pink P-HOAT · Separate Engine & Inverter Reservoirs)',
    tyrePressureNormalFront: '2.3 Bar (33 PSI)',
    tyrePressureNormalRear: '2.3 Bar (33 PSI)',
    tyrePressureLoadedFront: '2.4 Bar (35 PSI)',
    tyrePressureLoadedRear: '2.5 Bar (36 PSI)',
    tyrePressureNote:
      'Cold pressures for 225/50 R18 XR tyres. Maintaining 2.3 Bar optimizes hybrid rolling efficiency.',
    spareWheelCategory: 'Space-Saver ("Marie Biscuit") Spare',
    hasPhysicalSpareWheel: true,
    hasTyreRepairKit: false,
    hasAirPumpCompressor: false,
    spareWheelSizeOrKitDetail:
      '17" Steel Space-Saver ("Marie Biscuit" T155/70 D17) stored under boot floor beside 12V auxiliary battery + scissor jack.',
    spareMaxSpeedRating: '80 km/h max (50 mph) temporary spare speed limit',
    ownersManualAvailable: true,
    ownersManualTitle: 'Toyota South Africa Corolla Cross Hybrid Owner’s Manual',
    ownersManualUrl: 'https://www.toyota.co.za/owners',
    ownersManualNote: 'Includes hybrid battery care & inverter coolant inspection intervals.',
  },
  'vw-polo-gti-modified': {
    oilMeasurementMethod: 'Physical Dipstick',
    oilMeasurementDetail:
      'Physical engine oil dipstick at front of EA888 Gen 3B engine (recommended to check weekly on Stage 2 tuned track cars).',
    engineOilSpec: '5W-40 High-HTHS Full Synthetic (Stage 2 Track Upgrade · VW 502 00; Stock: 0W-20 VW 508 00 · 5.7 L)',
    coolantSpec: 'VW G12evo (Pink/Violet Silicate-OAT · TL 774-L)',
    tyrePressureNormalFront: '2.5 Bar (36 PSI)',
    tyrePressureNormalRear: '2.3 Bar (33 PSI)',
    tyrePressureLoadedFront: '2.7 Bar (39 PSI)',
    tyrePressureLoadedRear: '2.6 Bar (38 PSI)',
    tyrePressureNote:
      'Road cold pressures on 215/40 R18 tyres. Trackday hot target: 2.3 Bar F / 2.2 Bar R.',
    spareWheelCategory: 'Space-Saver ("Marie Biscuit") Spare',
    hasPhysicalSpareWheel: true,
    hasTyreRepairKit: true,
    hasAirPumpCompressor: true,
    spareWheelSizeOrKitDetail:
      '18" Space-Saver ("Marie Biscuit") clears rear brakes (note: front AP Racing 4-pot BBK requires rotating a rear wheel to front if front tyre punctures) + owner-added 12V pump & plug kit.',
    spareMaxSpeedRating: '80 km/h max (50 mph) on space-saver spare',
    ownersManualAvailable: true,
    ownersManualTitle: 'Volkswagen South Africa Polo GTI Owner’s Manual',
    ownersManualUrl: 'https://www.vw.co.za/en/owners-and-services/my-car/owners-manual.html',
    ownersManualNote: 'Factory VW Polo AW digital manual (Stage 2 dyno/build sheet supplements OEM intervals).',
  },
  'hyundai-tucson-2025': {
    oilMeasurementMethod: 'Physical Dipstick',
    oilMeasurementDetail:
      'Traditional yellow-tab physical dipstick located at front of the Smartstream D2.0 CRDi diesel engine.',
    engineOilSpec: '0W-30 or 5W-30 Low-SAPS Full Synthetic · ACEA C2/C3 (7.6 L service fill)',
    coolantSpec: 'Hyundai Pink P-OAT Phosphate Long-Life Coolant (50:50 Ethylene Glycol)',
    tyrePressureNormalFront: '2.4 Bar (35 PSI)',
    tyrePressureNormalRear: '2.4 Bar (35 PSI)',
    tyrePressureLoadedFront: '2.5 Bar (36 PSI)',
    tyrePressureLoadedRear: '2.7 Bar (39 PSI)',
    tyrePressureNote:
      'Cold pressures for 235/55 R19 N-Line tyres. Direct TPMS sensors report individual wheel pressures on cluster.',
    spareWheelCategory: 'Full-Size Spare Wheel',
    hasPhysicalSpareWheel: true,
    hasTyreRepairKit: false,
    hasAirPumpCompressor: false,
    spareWheelSizeOrKitDetail:
      'Full-size matching 19" alloy spare wheel housed inside the deep under-boot well - a major practical advantage on South African long-distance trips.',
    spareMaxSpeedRating: 'Full OEM Highway Speed Rating (identical 19" wheel & tyre)',
    ownersManualAvailable: true,
    ownersManualTitle: 'Hyundai South Africa Tucson (NX4) Owner’s Manual',
    ownersManualUrl: 'https://www.hyundai.co.za/owners',
    ownersManualNote: 'Official Hyundai SA owner handbook & 7-year powertrain warranty guide.',
  },
  'volvo-ex30-ev': {
    oilMeasurementMethod: 'Not Applicable (Pure Electric)',
    oilMeasurementDetail:
      'Zero engine oil - single-speed rear electric reduction gearbox uses sealed long-life synthetic gear oil inspected at 2-year / 30,000 km service intervals.',
    engineOilSpec: 'No Engine Oil (Sealed EV Reduction Gear Fluid: Castrol BOT 352 / Volvo EV Gear Oil · 1.1 L)',
    coolantSpec: 'Volvo Low-Conductivity EV Glycol Battery Thermal Coolant (Blue-Green OAT)',
    tyrePressureNormalFront: '2.6 Bar (38 PSI)',
    tyrePressureNormalRear: '2.6 Bar (38 PSI)',
    tyrePressureLoadedFront: '2.8 Bar (41 PSI)',
    tyrePressureLoadedRear: '3.0 Bar (44 PSI)',
    tyrePressureNote:
      'Higher EV cold pressures support battery weight & maximize WLTP range on 245/40 R20 XL tyres.',
    spareWheelCategory: 'Tyre Repair Kit + 12V Air Pump (No Spare)',
    hasPhysicalSpareWheel: false,
    hasTyreRepairKit: true,
    hasAirPumpCompressor: true,
    spareWheelSizeOrKitDetail:
      'No spare wheel (under-floor occupied by EV drive & battery architecture). Includes Volvo Temporary Mobility Kit: sealant bottle + 12V electric air pump in front frunk/boot.',
    spareMaxSpeedRating: '80 km/h max temporary speed after sealant repair (max 200 km)',
    ownersManualAvailable: true,
    ownersManualTitle: 'Volvo Cars Support - EX30 Digital Owner’s Manual',
    ownersManualUrl: 'https://www.volvocars.com/en-za/support/car/ex30',
    ownersManualNote: 'Live searchable HTML manual & in-car Google Automotive guide.',
  },
  'audi-q8-phev': {
    oilMeasurementMethod: 'Electronic Cockpit Sensor (No Dipstick)',
    oilMeasurementDetail:
      'No physical dipstick installed. Engine oil level is read electronically via Audi MMI (Car → Service & Checks → Oil Level) once engine is warm.',
    engineOilSpec: '0W-20 Full Synthetic · VW 508 00 / 509 00 (7.6 L service fill)',
    coolantSpec: 'VW/Audi G12evo (Pink/Violet Si-OAT · Shared/valved ICE + HV Battery Cooling)',
    tyrePressureNormalFront: '2.5 Bar (36 PSI)',
    tyrePressureNormalRear: '2.5 Bar (36 PSI)',
    tyrePressureLoadedFront: '2.7 Bar (39 PSI)',
    tyrePressureLoadedRear: '3.0 Bar (44 PSI)',
    tyrePressureNote:
      'Cold pressures for 285/45 R21 XL tyres. Direct TPMS monitors both pressure and temperature.',
    spareWheelCategory: 'Tyre Repair Kit + 12V Air Pump (No Spare)',
    hasPhysicalSpareWheel: false,
    hasTyreRepairKit: true,
    hasAirPumpCompressor: true,
    spareWheelSizeOrKitDetail:
      'No spare wheel (17.9 kWh PHEV lithium battery occupies the spare wheel well). Supplied with Audi Tyre Mobility System (sealant + 12V electric compressor).',
    spareMaxSpeedRating: '80 km/h max temporary speed after sealant repair',
    ownersManualAvailable: true,
    ownersManualTitle: 'Audi South Africa Online Owner’s Literature (Q8 TFSI e)',
    ownersManualUrl: 'https://ownersmanual.audi.com/',
    ownersManualNote: 'VIN-based digital manual covering PHEV charging & service checks.',
  },
  'ducati-panigale-v4s': {
    oilMeasurementMethod: 'Sight Glass Window (Motorbike)',
    oilMeasurementDetail:
      'Uses a clear oil-level sight glass window on the lower right clutch-cover fairing (check with bike held vertical on level ground after 5-min warm-up).',
    engineOilSpec: '15W-50 Full Synthetic · Shell Advance Ducati / JASO MA2 (3.4 L with filter)',
    coolantSpec: 'Eni Agip Permanent Spezial (Red OAT Motorcycle Aluminium-Safe Coolant)',
    tyrePressureNormalFront: '2.3 Bar (33 PSI) Road · 2.1 Bar Track',
    tyrePressureNormalRear: '2.1 Bar (30 PSI) Road · 1.7 Bar Track',
    tyrePressureLoadedFront: '2.3 Bar (33 PSI)',
    tyrePressureLoadedRear: '2.3 Bar (33 PSI)',
    tyrePressureNote:
      'Cold road pressures for 120/70 ZR17 F & 200/60 ZR17 R Pirelli Supercorsa SP V4.',
    spareWheelCategory: 'Tubeless Puncture Plug Kit (Motorbike)',
    hasPhysicalSpareWheel: false,
    hasTyreRepairKit: true,
    hasAirPumpCompressor: false,
    spareWheelSizeOrKitDetail:
      'Motorcycles carry no spare wheel; owners carry a compact under-seat/backpack tubeless mushroom plug kit + CO2 canisters.',
    spareMaxSpeedRating: '60 km/h max limp-home on temporary roadside tubeless plug (replace Z-rated tyre immediately)',
    ownersManualAvailable: true,
    ownersManualTitle: 'Ducati Official Owner’s Manual Archive (Panigale V4 S)',
    ownersManualUrl: 'https://www.ducati.com/ww/en/service-maintenance/owner-manuals',
    ownersManualNote: 'Free downloadable PDF manual by model year directly from Ducati.',
  },
  'bmw-r1300gs-demo': {
    oilMeasurementMethod: 'Sight Glass Window (Motorbike)',
    oilMeasurementDetail:
      'Oil sight glass window on lower left crankcase below cylinder head, backed up by TFT cockpit Oil Check indicator.',
    engineOilSpec: '5W-40 Full Synthetic · BMW Advantec Ultimate / API SN / JASO MA2 (4.0 L)',
    coolantSpec: 'BMW Motorrad Radiator Antifreeze (Blue-Green Nitrite-Free HOAT)',
    tyrePressureNormalFront: '2.5 Bar (36 PSI)',
    tyrePressureNormalRear: '2.9 Bar (42 PSI)',
    tyrePressureLoadedFront: '2.5 Bar (36 PSI)',
    tyrePressureLoadedRear: '2.9 Bar (42 PSI) - 2-Up + Panniers',
    tyrePressureNote:
      'Factory RDC live TPMS on TFT screen. Drop to ~1.8-2.0 Bar on Karoo gravel/sand trails.',
    spareWheelCategory: 'Tubeless Puncture Plug Kit (Motorbike)',
    hasPhysicalSpareWheel: false,
    hasTyreRepairKit: true,
    hasAirPumpCompressor: false,
    spareWheelSizeOrKitDetail:
      'Cross-spoke tubeless wheels allow rapid roadside plug repairs using BMW Motorrad Tubeless Repair Kit + CO2 cartridges or mini 12V pump.',
    spareMaxSpeedRating: '60-80 km/h max temporary limp speed on plugged adventure tyre',
    ownersManualAvailable: true,
    ownersManualTitle: 'BMW Motorrad R 1300 GS Rider’s Manual (PDF)',
    ownersManualUrl: 'https://www.bmw-motorrad.co.za/en/service/manuals/rider-manual.html',
    ownersManualNote: 'Official free PDF download from BMW Motorrad South Africa.',
  },
  'yamaha-r1m-preowned': {
    oilMeasurementMethod: 'Sight Glass Window (Motorbike)',
    oilMeasurementDetail:
      'Lower-right crankcase inspection sight glass window (check upright after warming CP4 engine for 3 minutes).',
    engineOilSpec: '10W-40 Full Synthetic · Yamalube RS4GP / JASO MA2 (3.9 L with filter)',
    coolantSpec: 'Yamacool Silicate-Free Ethylene Glycol (Blue-Green OAT)',
    tyrePressureNormalFront: '2.5 Bar (36 PSI) Road · 2.1 Bar Track',
    tyrePressureNormalRear: '2.9 Bar (42 PSI) Road · 1.8 Bar Track',
    tyrePressureLoadedFront: '2.5 Bar (36 PSI)',
    tyrePressureLoadedRear: '2.9 Bar (42 PSI)',
    tyrePressureNote:
      'Cold road pressures for 120/70 ZR17 F & 200/55 ZR17 R Bridgestone Battlax RS11.',
    spareWheelCategory: 'Tubeless Puncture Plug Kit (Motorbike)',
    hasPhysicalSpareWheel: false,
    hasTyreRepairKit: true,
    hasAirPumpCompressor: false,
    spareWheelSizeOrKitDetail:
      'No spare wheel on superbike; track & canyon riders carry a compact tubeless string/plug kit with CO2 inflators.',
    spareMaxSpeedRating: '60 km/h max emergency limp home - replace punctured superbike tyre before high-speed riding',
    ownersManualAvailable: true,
    ownersManualTitle: 'Yamaha Motor YZF-R1M Owner’s Manual Portal',
    ownersManualUrl: 'https://www.yamaha-motor.eu/gb/en/service-support/owner-manuals/',
    ownersManualNote: 'Downloadable official Yamaha owner & Y-TRAC suspension setup manuals.',
  },
};

export function getSafetyRegionAndAirbagSpec(
  vehicle: VehicleListing
): SafetyRegionAndAirbagSpec {
  const isMotorbike = vehicle.category === 'motorbike';
  const curated = CURATED_SAFETY_SPECS[vehicle.id];
  if (curated) {
    return {
      vehicleId: vehicle.id,
      isMotorbike,
      ...curated,
    };
  }

  const airbagCount = isMotorbike ? 0 : vehicle.safetySA.airbags || 6;
  const fallbackPositions: AirbagPositionBreakdown[] = isMotorbike
    ? []
    : airbagCount >= 7
    ? [
        { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Dual frontal impact airbags' },
        { position: 'Front Seat Side Thorax', count: 2, coverageNote: 'Front torso side protection' },
        { position: 'Full-Length Side Curtain', count: 2, coverageNote: 'Front & rear window head curtains' },
        { position: 'Driver Knee / Centre Airbag', count: airbagCount - 6, coverageNote: 'Additional lower/far-side restraint' },
      ]
    : airbagCount >= 6
    ? [
        { position: 'Driver & Front Passenger Frontal', count: 2, coverageNote: 'Dual frontal impact airbags' },
        { position: 'Front Seat Side Thorax', count: 2, coverageNote: 'Front torso side protection' },
        { position: 'Full-Length Side Curtain', count: 2, coverageNote: 'Front & rear window head curtains' },
      ]
    : [
        { position: 'Driver & Front Passenger Frontal', count: airbagCount, coverageNote: 'Front occupant airbags' },
      ];

  const activeSafetySummary =
    vehicle.safetySA.standardSafetyFeatures.length > 0
      ? vehicle.safetySA.standardSafetyFeatures.slice(0, 3).join(', ')
      : isMotorbike
      ? 'ABS & Rider Stability Control'
      : 'ABS, ESC & Multi-Airbag Restraints';

  const ratingSummary =
    vehicle.safetySA.stars > 0
      ? `${vehicle.safetySA.agency} ${vehicle.safetySA.stars}-Star (${Math.min(vehicle.year, 2024)})`
      : `${vehicle.safetySA.agency} Active Rider Safety`;

  return {
    vehicleId: vehicle.id,
    isMotorbike,
    ratingAgency: vehicle.safetySA.agency,
    testedRegion: isMotorbike
      ? 'Global ECE Rider Safety Standard'
      : 'Regional NCAP Equivalence (Check ZA Build Sheet)',
    testYear: Math.min(vehicle.year, 2024),
    stars: vehicle.safetySA.stars,
    adultScorePct: vehicle.safetySA.adultScorePct,
    childScorePct: vehicle.safetySA.childScorePct,
    zaSpecMatchStatus: 'Minor Trim Differences in ZA',
    zaDifferenceSummary: vehicle.safetySA.saSpecCaveat,
    zaDifferencePoints: [vehicle.safetySA.saSpecCaveat],
    testedVersionSpec: {
      ratingLabel: ratingSummary,
      buildOrigin: isMotorbike ? 'Global Homologation Plant' : 'NCAP Test Market Plant',
      airbagCount,
      activeSafetySuite: activeSafetySummary,
      structuralNote: isMotorbike
        ? 'Global ECE R78 braking & chassis compliance.'
        : 'Tested body structure & crash restraint specification for reference NCAP region.',
    },
    zaMarketSpec: {
      ratingLabel:
        vehicle.safetySA.stars > 0
          ? `ZA Spec (Ref: ${vehicle.safetySA.stars}-Star ${vehicle.safetySA.agency})`
          : 'ZA Spec - ECE Rider Safety Standard',
      buildOrigin: 'South Africa Market Import / Assembly',
      airbagCount,
      activeSafetySuite: activeSafetySummary,
      structuralNote: vehicle.safetySA.saSpecCaveat,
    },
    keySpecDifferenceTags: [
      {
        label: isMotorbike ? 'Rider Safety Suite' : `${airbagCount} Airbags (ZA Spec)`,
        severity: 'caution',
        detail: vehicle.safetySA.saSpecCaveat,
      },
    ],
    airbagCount,
    airbagPositions: fallbackPositions,
  };
}

export function getOwnerMaintenanceFluidsSpec(
  vehicle: VehicleListing
): OwnerMaintenanceFluidsSpec {
  const curated = CURATED_MAINTENANCE_SPECS[vehicle.id];
  if (curated) {
    return {
      vehicleId: vehicle.id,
      ...curated,
    };
  }

  const isMotorbike = vehicle.category === 'motorbike';
  const isEv = vehicle.powertrainType === 'EV';
  const isBakkie = vehicle.bodyStyle === 'Bakkie 4x4';

  return {
    vehicleId: vehicle.id,
    oilMeasurementMethod: isEv
      ? 'Not Applicable (Pure Electric)'
      : isMotorbike
      ? 'Sight Glass Window (Motorbike)'
      : 'Physical Dipstick',
    oilMeasurementDetail: isEv
      ? 'Pure electric powertrain uses sealed reduction gearbox lubricant.'
      : isMotorbike
      ? 'Crankcase oil sight glass inspection window.'
      : 'Engine bay oil dipstick + low-oil instrument warning.',
    engineOilSpec: isEv
      ? 'No Engine Oil (Sealed EV Reduction Gear Oil)'
      : vehicle.fuelType === 'Diesel'
      ? '5W-30 Low-SAPS Full Synthetic · ACEA C3'
      : '0W-20 / 5W-30 Full Synthetic · API SP',
    coolantSpec: isEv
      ? 'Low-Conductivity EV Glycol Battery Coolant (OAT)'
      : 'OEM Extended-Life OAT Coolant (50:50 Premix)',
    tyrePressureNormalFront: isBakkie ? '2.3 Bar (33 PSI)' : '2.4 Bar (35 PSI)',
    tyrePressureNormalRear: isBakkie ? '2.3 Bar (33 PSI)' : '2.4 Bar (35 PSI)',
    tyrePressureLoadedFront: '2.5 Bar (36 PSI)',
    tyrePressureLoadedRear: isBakkie ? '2.9 Bar (42 PSI)' : '2.7 Bar (39 PSI)',
    tyrePressureNote: 'Verify exact cold pressures against driver B-pillar placard.',
    spareWheelCategory: isMotorbike
      ? 'Tubeless Puncture Plug Kit (Motorbike)'
      : isBakkie
      ? 'Full-Size Spare Wheel'
      : isEv
      ? 'Tyre Repair Kit + 12V Air Pump (No Spare)'
      : 'Space-Saver ("Marie Biscuit") Spare',
    hasPhysicalSpareWheel: !isMotorbike && !isEv,
    hasTyreRepairKit: isMotorbike || isEv,
    hasAirPumpCompressor: isEv,
    spareWheelSizeOrKitDetail: isBakkie
      ? 'Full-size under-body spare wheel + jack & wheel spanner'
      : isEv
      ? 'Liquid tyre sealant bottle + 12V electric air compressor'
      : isMotorbike
      ? 'Compact tubeless puncture repair plug kit'
      : 'Temporary space-saver ("Marie Biscuit") spare wheel + jack',
    spareMaxSpeedRating: isBakkie
      ? 'Full OEM Highway Speed Rating'
      : '80 km/h max temporary speed limit',
    ownersManualAvailable: true,
    ownersManualTitle: `${vehicle.brand} ${vehicle.model} Owner’s Manual`,
    ownersManualUrl: 'https://www.google.com/search?q=' + encodeURIComponent(`${vehicle.brand} ${vehicle.model} owners manual south africa`),
    ownersManualNote: 'Consult OEM dealer or brand portal with your 17-digit VIN.',
  };
}
