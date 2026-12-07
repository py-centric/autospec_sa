import { BodyStyle, VehicleAddonOption, VehicleListing } from '../types/vehicle';
import { UnitSystemConfig } from './saChassisAndDrivabilitySpecs';

// ============================================================================
// Interior Utility (Storage Metrics), Comfort Profile & Lifestyle/Remote Add-ons
// ============================================================================

export interface InteriorUtilitySpec {
  vehicleId: string;
  isTwoWheeler: boolean;
  gloveboxVolumeLitres: number;
  gloveboxChilledOrLockableNote: string;
  frontDoorBinBottleMl: number;
  rearDoorBinBottleMl: number;
  doorBinCapacitySummary: string;
  cupholderCountTotal: number;
  cupholderFrontCount: number;
  cupholderRearCount: number;
  cupholderRetentionNote: string;
  centerConsoleVolumeLitres: number;
  centerConsoleSummary: string;
  totalSmallItemStorageLitres: number;
  powerAndFridgeOutletsSummary: string;
  cleverUtilityFeatures: string[];
}

export type ComfortSuitabilityTier =
  | 'Grand Touring Benchmark'
  | 'Long-Distance Cruiser Ready'
  | 'Balanced Daily & Highway'
  | 'Firm Sport / Track-Biased'
  | 'Committed Superbike Posture';

export interface UserComfortBenchmark {
  id: string;
  vehicleId: string;
  contributorName: string;
  routeTested: string;
  stintDistanceKm: number;
  seatMaterialScore: number; // 1 - 10
  bolsterSupportScore: number; // 1 - 10
  longDistanceScore: number; // 1 - 10
  rideComplianceScore: number; // 1 - 10
  comment: string;
  createdAtIso: string;
  isUserSubmitted?: boolean;
}

export interface UserComfortBenchmarkFormInput {
  contributorName: string;
  routeTested: string;
  stintDistanceKm: number;
  seatMaterialScore: number;
  bolsterSupportScore: number;
  longDistanceScore: number;
  rideComplianceScore: number;
  comment: string;
}

export interface ComfortProfileBaseline {
  seatMaterialSpec: string;
  bolsterProfileSpec: string;
  lumbarAndCushionNote: string;
  longDistanceSummary: string;
  factorySeatMaterialScore: number;
  factoryBolsterComfortScore: number;
  factoryLongDistanceScore: number;
  factoryRideComplianceScore: number;
}

export interface EvaluatedComfortProfile {
  vehicleId: string;
  overallScore: number; // 0.0 - 10.0
  suitabilityTier: ComfortSuitabilityTier;
  seatMaterialSpec: string;
  bolsterProfileSpec: string;
  lumbarAndCushionNote: string;
  longDistanceSummary: string;
  seatMaterialAvg: number;
  bolsterComfortAvg: number;
  longDistanceAvg: number;
  rideComplianceAvg: number;
  benchmarkCount: number;
  benchmarks: UserComfortBenchmark[];
}

export type LifestyleAddonGroup =
  | 'Cooling, Fridge & Cabin Utility'
  | 'Keyless, App, Remote Start & Movement';

export type LifestyleAddonDomain =
  | 'Fridge & Cooler'
  | 'Cabin Storage & Power'
  | 'Keyless Entry'
  | 'Smartphone App'
  | 'Remote Start & Climate'
  | 'Remote Movement Control';

export type LifestyleAddonFitmentStatus =
  | 'Standard Included'
  | 'Optional Add-On'
  | 'Not Supported';

export interface LifestyleAndConnectedAddon {
  id: string;
  name: string;
  group: LifestyleAddonGroup;
  domain: LifestyleAddonDomain;
  fitmentStatus: LifestyleAddonFitmentStatus;
  costZar: number; // 0 when Standard Included or Not Supported
  powerOrHardwareSpec: string;
  description: string;
}

export const SA_COMFORT_BENCHMARK_ROUTES: string[] = [
  'JHB → Cape Town N1 (1,400 km)',
  'JHB → Durban N3 (570 km)',
  'Garden Route & Outeniqua Passes (420 km)',
  'Kruger & Panorama Overland Loop (680 km)',
  'Gauteng / Cape Town Metro Daily Commute (85 km)',
  'Road-to-Track Return Stint (Kyalami / Zwartkops)',
];

const USER_COMFORT_STORAGE_KEY = 'autospec_sa_comfort_benchmarks_v1';

// ----------------------------------------------------------------------------
// Unit Formatting Helpers (Metric Litres/mL vs Imperial cu in / fl oz)
// ----------------------------------------------------------------------------

export function formatSmallStorageVolume(
  litres: number,
  unitSystem: UnitSystemConfig
): string {
  if (litres <= 0) return '0 L';
  if (unitSystem.speedDistanceUnit === 'imperial') {
    const cubicInches = litres * 61.0237;
    return `${Math.round(cubicInches).toLocaleString()} cu in (${litres.toFixed(1)} L)`;
  }
  return `${litres.toFixed(1)} L`;
}

export function formatBottleCapacity(
  millilitres: number,
  unitSystem: UnitSystemConfig
): string {
  if (millilitres <= 0) return 'None';
  if (unitSystem.speedDistanceUnit === 'imperial') {
    const flOz = millilitres / 29.5735;
    return `${Math.round(flOz)} fl oz`;
  }
  if (millilitres >= 1000) {
    return `${(millilitres / 1000).toFixed(2).replace(/\.?0+$/, '')} L bottle`;
  }
  return `${Math.round(millilitres)} mL`;
}

// ----------------------------------------------------------------------------
// Curated Interior Utility Metrics for All 14 SA_VEHICLES
// ----------------------------------------------------------------------------

const CURATED_INTERIOR_UTILITY: Record<
  string,
  Omit<InteriorUtilitySpec, 'vehicleId'>
> = {
  'vw-golf-8-gti-r': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 8.4,
    gloveboxChilledOrLockableNote:
      'Felt-lined, lockable & rotary AC chilled-air damper (keeps two 500 mL drinks cool)',
    frontDoorBinBottleMl: 1500,
    rearDoorBinBottleMl: 1000,
    doorBinCapacitySummary:
      'Felt-carpeted front & rear pockets prevent bottle rattles; sculpted 1.5 L front recess',
    cupholderCountTotal: 4,
    cupholderFrontCount: 2,
    cupholderRearCount: 2,
    cupholderRetentionNote:
      'Push-button deployable spring-arm front grip + fold-down rear centre armrest twin holders',
    centerConsoleVolumeLitres: 4.8,
    centerConsoleSummary:
      'Ratcheting height/reach armrest over 4.8 L cubby + cooled Qi wireless phone shelf',
    totalSmallItemStorageLitres: 26.5,
    powerAndFridgeOutletsSummary:
      '4× 45W USB-C PD ports + 12V 120W boot accessory socket (ready for 12V travel cooler)',
    cleverUtilityFeatures: [
      'Dual seatback smartphone pockets above main magazine pouches',
      ' Rear-seat ski-hatch pass-through & dual bag hooks in boot',
      '2-level variable boot floor hides flat items cleanly',
    ],
  },
  'vw-polo-gti-modified': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 6.8,
    gloveboxChilledOrLockableNote: 'Illuminated passenger glovebox with document shelf',
    frontDoorBinBottleMl: 1500,
    rearDoorBinBottleMl: 500,
    doorBinCapacitySummary:
      'Moulded 1.5 L upright bottle recess in front doors; compact 500 mL rear pockets',
    cupholderCountTotal: 2,
    cupholderFrontCount: 2,
    cupholderRearCount: 0,
    cupholderRetentionNote:
      'Twin lower-console cupholders with rubberized anti-slip tabs ahead of DSG selector',
    centerConsoleVolumeLitres: 3.1,
    centerConsoleSummary:
      'Sliding front armrest cubby + inductive wireless charging pad',
    totalSmallItemStorageLitres: 18.4,
    powerAndFridgeOutletsSummary:
      '2× front + 2× rear USB-C ports + 12V front console socket',
    cleverUtilityFeatures: [
      'Dual-height removable cargo floor board',
      'Under-seat compact umbrella / safety vest tray',
      'curry-hook shopping bag hangers on boot sidewalls',
    ],
  },
  'suzuki-swift-sa': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 5.9,
    gloveboxChilledOrLockableNote: 'Damped drop-down lid with A5 service-book slot',
    frontDoorBinBottleMl: 1000,
    rearDoorBinBottleMl: 600,
    doorBinCapacitySummary:
      '1.0 L bottle mouldings in front doors + single-bottle holders integrated in rear doors',
    cupholderCountTotal: 3,
    cupholderFrontCount: 2,
    cupholderRearCount: 1,
    cupholderRetentionNote:
      '2 deep front console cupholders + 1 central rear-console bottle well between front seatbacks',
    centerConsoleVolumeLitres: 1.8,
    centerConsoleSummary:
      'Open smartphone tray + compact handbrake console tray (optional dealer armrest cubby)',
    totalSmallItemStorageLitres: 15.2,
    powerAndFridgeOutletsSummary:
      '12V 120W front accessory socket + USB-A & USB-C charging ports',
    cleverUtilityFeatures: [
      'Lightweight single-pull 60:40 split rear bench',
      'Deep lower dashboard coin & toll-card shelf',
      'Bag hook on passenger cargo trim',
    ],
  },
  'bmw-m4-comp-demo': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 6.4,
    gloveboxChilledOrLockableNote: 'Velour-lined, LED-lit & electronically lockable with central locking',
    frontDoorBinBottleMl: 1000,
    rearDoorBinBottleMl: 500,
    doorBinCapacitySummary:
      'Long coupe door bins hold 1.0 L bottles + sculpted rear quarter-panel storage trays',
    cupholderCountTotal: 4,
    cupholderFrontCount: 2,
    cupholderRearCount: 2,
    cupholderRetentionNote:
      'Concealed damped sliding carbon-fibre lid covers 2 front spring-loaded cupholders + 2 rear armrest holders',
    centerConsoleVolumeLitres: 4.2,
    centerConsoleSummary:
      'Leather-padded butterfly armrest with illuminated USB-C data/charge bay + NFC/Qi tray',
    totalSmallItemStorageLitres: 21.0,
    powerAndFridgeOutletsSummary:
      '12V front & 12V boot power sockets (140W continuous fridge-ready) + 2× USB-C ports',
    cleverUtilityFeatures: [
      'Driver-side knee-level secret coin/gate-remote cubby',
      '40:20:40 electric-release folding rear backrests from boot',
      ' recessed mesh side well in boot for detailing kit or compact cooler',
    ],
  },
  'porsche-911-gt3-992': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 5.2,
    gloveboxChilledOrLockableNote: 'Flocked lockable glovebox with pen & tyre-gauge clips',
    frontDoorBinBottleMl: 500,
    rearDoorBinBottleMl: 0,
    doorBinCapacitySummary:
      'Slim rigid door pockets sized for 500 mL bottle or racing gloves (strict 2-seat cockpit)',
    cupholderCountTotal: 2,
    cupholderFrontCount: 2,
    cupholderRearCount: 0,
    cupholderRetentionNote:
      '1 centre-tunnel cupholder + 1 signature pop-out passenger dashboard cupholder',
    centerConsoleVolumeLitres: 2.4,
    centerConsoleSummary:
      'Alcantara/Race-Tex lidded console bin with dedicated smartphone signal-booster cradle',
    totalSmallItemStorageLitres: 12.6,
    powerAndFridgeOutletsSummary:
      'Passenger-footwell 12V socket (trickle-charger & compact cooler compatible) + 2× USB-C inside console',
    cleverUtilityFeatures: [
      '132 L deep nose frunk swallows a full weekend soft-luggage set or helmet bag',
      'Parcel shelf behind buckets fits race suits & soft duffel secured to roll-cage/tie-downs',
      'Dedicated passenger-footwell luggage net',
    ],
  },
  'toyota-hilux-gd6': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 11.2,
    gloveboxChilledOrLockableNote:
      'Split twin-compartment gloveboxes: upper AC-cooled chiller box (holds two 600 mL bottles icy cold) + lower lockable bin',
    frontDoorBinBottleMl: 1500,
    rearDoorBinBottleMl: 1000,
    doorBinCapacitySummary:
      'Deep overland door bins easily fit 1.5 L water bottles upright front & 1.0 L rear',
    cupholderCountTotal: 6,
    cupholderFrontCount: 4,
    cupholderRearCount: 2,
    cupholderRetentionNote:
      '2 pop-out dashboard vent-cooled cupholders (chilled/warmed by outer AC vents!) + 2 centre console + 2 rear armrest holders',
    centerConsoleVolumeLitres: 7.6,
    centerConsoleSummary:
      'Deep expedition armrest vault + 220V 100W AC inverter outlet on rear of console',
    totalSmallItemStorageLitres: 34.8,
    powerAndFridgeOutletsSummary:
      'Dual 12V 120W cab sockets + 220V AC three-pin cabin plug + pre-wired loadbin 12V auxiliary fridge harness ready',
    cleverUtilityFeatures: [
      '60:40 tip-up rear seat cushions reveal hidden lockable under-seat tool & recovery-strap vaults',
      'Vent-aligned pop-out dash cupholders actively chill cans on Karoo summer drives',
      'Fold-out heavy-duty shopping/hydration bag hooks on front seatbacks (4 kg rated)',
    ],
  },
  'ford-ranger-nextgen': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 12.0,
    gloveboxChilledOrLockableNote:
      'Dual upper dash cubby + lockable lower damped glovebox (fits tablet & recovery paperwork)',
    frontDoorBinBottleMl: 1500,
    rearDoorBinBottleMl: 1250,
    doorBinCapacitySummary:
      'Wide sculpted overland door pockets swallow 1.5 L bottles plus handheld two-way radios',
    cupholderCountTotal: 6,
    cupholderFrontCount: 4,
    cupholderRearCount: 2,
    cupholderRetentionNote:
      '2 pop-out outer-dash cupholders + 2 deep spring-tab centre tunnel holders + 2 fold-down rear armrest holders',
    centerConsoleVolumeLitres: 8.2,
    centerConsoleSummary:
      'Massive deep centre bin + ventilated Qi wireless charger pad + overhead auxiliary upfitter switches (Raptor/Wildtrak)',
    totalSmallItemStorageLitres: 37.5,
    powerAndFridgeOutletsSummary:
      'Loadbin 12V 180W + 400W 230V inverter outlet (runs Dometic/NL compressor fridge directly!) + USB-A/C in windscreen mirror housing for dashcam',
    cleverUtilityFeatures: [
      'Rearview-mirror USB port eliminates dangling dashcam cables across windscreen',
      'Under-rear-seat partitioned dry storage tubs + fold-flat rear backrest work surface',
      'Integrated loadbin box-step & clamp pockets with built-in bottle opener in tailgate',
    ],
  },
  'toyota-corolla-cross-demo': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 7.6,
    gloveboxChilledOrLockableNote: 'Soft-damped illuminated glovebox with owner folder divider',
    frontDoorBinBottleMl: 1000,
    rearDoorBinBottleMl: 750,
    doorBinCapacitySummary:
      '1.0 L front door bottle pockets + 750 mL rear door bottle holders',
    cupholderCountTotal: 4,
    cupholderFrontCount: 2,
    cupholderRearCount: 2,
    cupholderRetentionNote:
      '2 illuminated front console cupholders + 2 rear fold-out centre armrest cupholders',
    centerConsoleVolumeLitres: 4.5,
    centerConsoleSummary:
      'Sliding padded armrest bin with internal 12V & USB-C port + front wireless Qi shelf',
    totalSmallItemStorageLitres: 24.0,
    powerAndFridgeOutletsSummary:
      '12V 120W console power outlet + 3× USB-C charging ports across front & rear rows',
    cleverUtilityFeatures: [
      'Wide flat-sill 440 L family boot easily fits upright 24 L camping cooler box',
      'Overhead drop-down felt-lined sunglasses holder',
      '6-degree reclining rear seatbacks for child-seat & highway nap comfort',
    ],
  },
  'hyundai-tucson-2025': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 8.8,
    gloveboxChilledOrLockableNote: 'Large damped passenger glovebox with LED illumination',
    frontDoorBinBottleMl: 1500,
    rearDoorBinBottleMl: 1000,
    doorBinCapacitySummary:
      '1.5 L angled front door bottle slots + 1.0 L rear family door pockets',
    cupholderCountTotal: 4,
    cupholderFrontCount: 2,
    cupholderRearCount: 2,
    cupholderRetentionNote:
      'Push-retractable spring fingers in floating bridge console + twin rear armrest cupholders',
    centerConsoleVolumeLitres: 6.4,
    centerConsoleSummary:
      'Floating column-shifter architecture frees a huge lower pass-through bag tray + 6.4 L armrest bin',
    totalSmallItemStorageLitres: 31.2,
    powerAndFridgeOutletsSummary:
      'Front 12V 180W socket + dedicated boot 12V 180W fridge/cooler socket + 4× high-speed USB-C ports',
    cleverUtilityFeatures: [
      'Passenger-side dashboard full-width accessory shelf above glovebox',
      'Remote pull-levers in boot drop 40:20:40 rear seats flat in one second',
      'Under-floor stowage slot stores retracted cargo blind cleanly',
    ],
  },
  'volvo-ex30-ev': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 7.2,
    gloveboxChilledOrLockableNote:
      'Centralized electric-release dashboard glovebox (touchscreen or customizable steering button opens it equally smoothly for driver & passenger)',
    frontDoorBinBottleMl: 1500,
    rearDoorBinBottleMl: 1000,
    doorBinCapacitySummary:
      'Soundbar-on-dash removes door woofers completely, unlocking extra-wide full-length 1.5 L front door troughs!',
    cupholderCountTotal: 4,
    cupholderFrontCount: 2,
    cupholderRearCount: 2,
    cupholderRetentionNote:
      'Ingenious slide-out modular multi-stage drawer in armrest retracts for 1 coffee, 2 cups, or hides completely flat',
    centerConsoleVolumeLitres: 9.4,
    centerConsoleSummary:
      'Open-floor floating tunnel trough with protective rubber flap + removable rear slide-out waste/snack bin',
    totalSmallItemStorageLitres: 32.6,
    powerAndFridgeOutletsSummary:
      '4× 18W-45W USB-C ports + 12V 120W boot power socket (remains active in Camping/Stay Climate mode for electric coolers) + 7 L nose frunk for charge cable',
    cleverUtilityFeatures: [
      'Door-speaker elimination doubles usable front door-bin volume vs rivals',
      'Boot lid features printed "Will It Fit?" dimension diagram for suitcases & cooler boxes',
      'Removable washable rear tunnel storage box',
    ],
  },
  'audi-q8-phev': {
    isTwoWheeler: false,
    gloveboxVolumeLitres: 9.6,
    gloveboxChilledOrLockableNote:
      'Air-conditioned cooled & lockable flocked glovebox with fragrance/SIM cartridge bay',
    frontDoorBinBottleMl: 1500,
    rearDoorBinBottleMl: 1500,
    doorBinCapacitySummary:
      'Felt-lined front AND rear door bins accommodate full 1.5 L bottles upright without rattle',
    cupholderCountTotal: 4,
    cupholderFrontCount: 2,
    cupholderRearCount: 2,
    cupholderRetentionNote:
      'Self-centering sprung front cupholders + damped pop-out dual holders in luxury rear centre armrest',
    centerConsoleVolumeLitres: 5.8,
    centerConsoleSummary:
      'Split-adjustable leather centre armrest with Audi Phone Box inductive charger & exterior antenna coupling',
    totalSmallItemStorageLitres: 33.4,
    powerAndFridgeOutletsSummary:
      '2× 12V 180W sockets (cabin + boot) powered smoothly by high-voltage DC-DC converter + 4× USB-C Power Delivery ports',
    cleverUtilityFeatures: [
      'Air suspension rear-sill loading button in boot drops tail by 50 mm to lift heavy fridges/luggage effortlessly',
      '40:20:40 fore-aft sliding & reclining rear bench',
      'Driver knee-side flocked cubby deep enough for a 600 mL bottle or wallet',
    ],
  },
  'ducati-panigale-v4s': {
    isTwoWheeler: true,
    gloveboxVolumeLitres: 0.4,
    gloveboxChilledOrLockableNote:
      'Key-locked under-pillion tail cowl micro-tray (fits license card, Disc lock key & tyre plug kit)',
    frontDoorBinBottleMl: 0,
    rearDoorBinBottleMl: 0,
    doorBinCapacitySummary: 'N/A - Sculpted 17 L aluminium fuel tank (supports clip-on tanklock bag)',
    cupholderCountTotal: 0,
    cupholderFrontCount: 0,
    cupholderRearCount: 0,
    cupholderRetentionNote: 'Open race cockpit - uses rider hydration pack or quick-lock tank bag',
    centerConsoleVolumeLitres: 0,
    centerConsoleSummary: 'N/A - Monoscocca race chassis',
    totalSmallItemStorageLitres: 0.4,
    powerAndFridgeOutletsSummary:
      'Under-seat SAE lithium battery tender / 12V accessory lead (optional handlebar USB port)',
    cleverUtilityFeatures: [
      'Quick-release pillion seat conversion to monoposto race tail',
      'Pre-wired DDA+ GPS lap telemetry & USB data connector under tail',
    ],
  },
  'bmw-r1300gs-demo': {
    isTwoWheeler: true,
    gloveboxVolumeLitres: 1.4,
    gloveboxChilledOrLockableNote:
      'Weather-sealed top-of-tank smartphone compartment with active USB-C charging & card clip',
    frontDoorBinBottleMl: 750,
    rearDoorBinBottleMl: 750,
    doorBinCapacitySummary:
      'Optional crash-bar bottle cages & electrified Vario pannier mounts (68 L-105 L expandable luggage)',
    cupholderCountTotal: 1,
    cupholderFrontCount: 1,
    cupholderRearCount: 0,
    cupholderRetentionNote:
      'Adventure crash-bar / handlebar insulated flask mount ready (750 mL stainless bottle)',
    centerConsoleVolumeLitres: 1.2,
    centerConsoleSummary:
      'Under-rider-seat tool & puncture-kit tray + electrified central-locking Vario case interface',
    totalSmallItemStorageLitres: 2.6,
    powerAndFridgeOutletsSummary:
      '12V DIN cockpit socket + active USB-C inside tank box + USB-C port built inside electrified Vario left pannier!',
    cleverUtilityFeatures: [
      'Electrified Vario panniers lock with bike keyless central locking & include internal LED lighting',
      '2-step rider seat height mechanism adjusts in 30 seconds without tools',
      'Integrated luggage rack tie-down slots for dry-bags or soft overland cooler',
    ],
  },
  'yamaha-r1m-preowned': {
    isTwoWheeler: true,
    gloveboxVolumeLitres: 0.35,
    gloveboxChilledOrLockableNote:
      'Carbon tail-section key-locked document & fuse/CCU pocket',
    frontDoorBinBottleMl: 0,
    rearDoorBinBottleMl: 0,
    doorBinCapacitySummary: 'N/A - Brushed aluminium endurance fuel tank',
    cupholderCountTotal: 0,
    cupholderFrontCount: 0,
    cupholderRearCount: 0,
    cupholderRetentionNote: 'Homologation superbike cockpit - compatible with tank-ring daypack',
    centerConsoleVolumeLitres: 0,
    centerConsoleSummary: 'N/A - CCU GPS telemetry logger housed in tail cowl',
    totalSmallItemStorageLitres: 0.35,
    powerAndFridgeOutletsSummary:
      'Battery tender tail lead (supports 12V-to-USB adapter for pit-lane phone/GoPro charging)',
    cleverUtilityFeatures: [
      'Built-in Yamaha CCU wireless telemetry Wi-Fi module downloads lap traces to iOS/Android app',
      'Fold-out luggage strap hooks beneath pillion pad',
    ],
  },
};

export function getVehicleInteriorUtilitySpec(
  vehicle: VehicleListing
): InteriorUtilitySpec {
  const curated = CURATED_INTERIOR_UTILITY[vehicle.id];
  if (curated) {
    return {
      vehicleId: vehicle.id,
      ...curated,
    };
  }

  if (vehicle.category === 'motorbike') {
    const isAdv = vehicle.bodyStyle === 'Adventure Bike';
    return {
      vehicleId: vehicle.id,
      isTwoWheeler: true,
      gloveboxVolumeLitres: isAdv ? 1.2 : 0.4,
      gloveboxChilledOrLockableNote: isAdv
        ? 'Weatherproof fairing/tank smartphone pocket with USB-C port'
        : 'Key-locked under-pillion micro-tray for wallet & disc-lock key',
      frontDoorBinBottleMl: isAdv ? 750 : 0,
      rearDoorBinBottleMl: 0,
      doorBinCapacitySummary: isAdv
        ? 'Supports pannier & crash-bar hydration bottle mounts'
        : 'N/A - Open motorcycle tank & fairing',
      cupholderCountTotal: isAdv ? 1 : 0,
      cupholderFrontCount: isAdv ? 1 : 0,
      cupholderRearCount: 0,
      cupholderRetentionNote: isAdv
        ? 'Crash-bar / handlebar hydration flask mount compatible'
        : 'Rider hydration pack or tank-ring daypack',
      centerConsoleVolumeLitres: isAdv ? 1.0 : 0,
      centerConsoleSummary: isAdv
        ? 'Under-seat tool roll & puncture repair tray'
        : 'N/A - Compact sport tail section',
      totalSmallItemStorageLitres: isAdv ? 2.2 : 0.4,
      powerAndFridgeOutletsSummary:
        '12V accessory / battery tender lead + cockpit USB charging socket',
      cleverUtilityFeatures: [
        'Quick-release pillion pad access',
        'Tank-ring quick-lock daypack compatibility',
      ],
    };
  }

  const isLarge =
    vehicle.bodyStyle === 'Bakkie 4x4' ||
    vehicle.bodyStyle === 'SUV / Crossover' ||
    vehicle.bodyStyle === 'Executive Sedan';

  return {
    vehicleId: vehicle.id,
    isTwoWheeler: false,
    gloveboxVolumeLitres: isLarge ? 9.0 : 7.0,
    gloveboxChilledOrLockableNote: 'Damped illuminated passenger glovebox',
    frontDoorBinBottleMl: isLarge ? 1500 : 1000,
    rearDoorBinBottleMl: isLarge ? 1000 : 600,
    doorBinCapacitySummary: isLarge
      ? '1.5 L front & 1.0 L rear moulded door bottle pockets'
      : '1.0 L front & 600 mL rear door pockets',
    cupholderCountTotal: 4,
    cupholderFrontCount: 2,
    cupholderRearCount: 2,
    cupholderRetentionNote:
      '2 centre-console anti-tip cupholders + 2 fold-down rear armrest cupholders',
    centerConsoleVolumeLitres: isLarge ? 6.0 : 4.0,
    centerConsoleSummary: 'Padded centre armrest bin with wireless smartphone shelf',
    totalSmallItemStorageLitres: isLarge ? 29.5 : 21.5,
    powerAndFridgeOutletsSummary:
      '12V 120W cabin & boot accessory sockets + front/rear USB-C ports',
    cleverUtilityFeatures: [
      '60:40 split-folding rear backrests',
      'Dual boot shopping bag hooks & tie-down lashing rings',
    ],
  };
}

// ----------------------------------------------------------------------------
// Comfort Profile Baseline & Seeded SA User-Contributed Comfort Benchmarks
// ----------------------------------------------------------------------------

const CURATED_COMFORT_BASELINES: Record<string, ComfortProfileBaseline> = {
  'vw-golf-8-gti-r': {
    seatMaterialSpec:
      'GTI Vienna Perforated Leather (heated/optional ventilated) or Breathable Jacara Tartan / R Nappa Carbon-Look Leather',
    bolsterProfileSpec:
      'Integrated-headrest Top-Sport bolsters: firm shoulder/rib support without pinching wider frames on long stints',
    lumbarAndCushionNote:
      '4-way power pneumatic lumbar + supportive high-density foam prevents lower-back slouch after 5+ hours.',
    longDistanceSummary:
      'In Comfort DCC mode (particularly with 15-stage adaptive dampers), the Golf 8 eats up JHB-to-Durban N3 expansion joints effortlessly while keeping wind noise muted.',
    factorySeatMaterialScore: 8.6,
    factoryBolsterComfortScore: 8.7,
    factoryLongDistanceScore: 8.8,
    factoryRideComplianceScore: 8.3,
  },
  'vw-polo-gti-modified': {
    seatMaterialSpec:
      'Signature Clark Jacara Tartan Cloth or Vienna Leather Sport Trim',
    bolsterProfileSpec:
      'Medium-deep sport bolsters: easy daily step-in with confident cornering thigh grip',
    lumbarAndCushionNote:
      '2-way manual lumbar; breathable tartan cloth stays noticeably cooler than black leather after parking in Pretoria sun.',
    longDistanceSummary:
      'Stage 2 lowered sport springs firm up urban pothole response, though highway cruising at 120 km/h remains planted and fatigue-free for 400+ km stints.',
    factorySeatMaterialScore: 8.1,
    factoryBolsterComfortScore: 8.3,
    factoryLongDistanceScore: 7.7,
    factoryRideComplianceScore: 7.1,
  },
  'suzuki-swift-sa': {
    seatMaterialSpec:
      'Hard-wearing breathable woven charcoal fabric (GL/GLX) or red-stitched semi-bucket sport weave (Swift Sport)',
    bolsterProfileSpec:
      'Relaxed commuter bolsters on 1.2L (generous entry/exit); deeper figure-hugging foam bolsters on 1.4T Sport',
    lumbarAndCushionNote:
      'Light cushion padding favors 1-2 hour urban commutes; adding a thin mesh lumbar pillow helps on cross-province drives.',
    longDistanceSummary:
      '14/15-inch tall-sidewall tyres soak up township speed bumps brilliantly; highway crosswinds & 70 dBA wind noise make 1,000+ km trips busier than C-segment hatches.',
    factorySeatMaterialScore: 7.3,
    factoryBolsterComfortScore: 7.6,
    factoryLongDistanceScore: 6.9,
    factoryRideComplianceScore: 7.9,
  },
  'bmw-m4-comp-demo': {
    seatMaterialSpec:
      'Extended Merino Fine-Grain Leather (Standard M Sport ventilated seats; optional M Carbon Bucket seats)',
    bolsterProfileSpec:
      'Power-inflatable side bolsters on M Sport seats hug any torso; optional Carbon Buckets have high carbon thigh sills requiring careful ingress',
    lumbarAndCushionNote:
      'Standard M Sport seats earn rave Grand Touring marks; optional Carbon Buckets trade ingress convenience for unmatched 1.3G lateral lock-in.',
    longDistanceSummary:
      'Adaptive M Suspension in Comfort + 8-speed ZF overdrive turns the 390 kW coupe into a genuinely relaxed Cape-to-Karoo high-speed GT.',
    factorySeatMaterialScore: 9.2,
    factoryBolsterComfortScore: 8.2,
    factoryLongDistanceScore: 8.5,
    factoryRideComplianceScore: 7.8,
  },
  'porsche-911-gt3-992': {
    seatMaterialSpec:
      'Black Leather / Race-Tex Microfibre Centres ( breathable non-slip grip in summer & under braking)',
    bolsterProfileSpec:
      'CFRP Full Bucket Seats (fixed ultra-deep carbon side walls) or no-cost 18-Way Adaptive Sports Seats Plus',
    lumbarAndCushionNote:
      'CFRP buckets have fixed upright spine geometry built for HANS & helmets; choose 18-Way Sports Plus if touring Garden Route regularly.',
    longDistanceSummary:
      'Motorsport rose-jointed double-wishbone front axle & 95 dBA flat-six soundtrack prioritize razor-sharp circuit feedback over long-haul serenity.',
    factorySeatMaterialScore: 8.7,
    factoryBolsterComfortScore: 6.4,
    factoryLongDistanceScore: 6.1,
    factoryRideComplianceScore: 5.6,
  },
  'toyota-hilux-gd6': {
    seatMaterialSpec:
      'Perforated Black Leather (Legend / RS) or GR Suede-Alcantara & Leather Trim (GR-Sport III)',
    bolsterProfileSpec:
      'Broad, accommodating bakkie bolsters designed for effortless climb-in with work boots or touring gear',
    lumbarAndCushionNote:
      'Commanding upright chair posture relieves hamstring tension; GR-S III wide-track monotube dampers transform gravel compliance.',
    longDistanceSummary:
      'Unladen leaf-spring rear jiggles mildly over sharp urban bridge joints, but loaded with 150 kg of camping gear & a fridge, it settles into an unstoppable Kalahari cruiser.',
    factorySeatMaterialScore: 8.2,
    factoryBolsterComfortScore: 8.4,
    factoryLongDistanceScore: 8.5,
    factoryRideComplianceScore: 7.8,
  },
  'ford-ranger-nextgen': {
    seatMaterialSpec:
      'Ebony Leather with Wildtrak Cyber-Orange Contrast Stitching / Raptor Jet-Fighter Suede & Leather Performance Seats',
    bolsterProfileSpec:
      'Class-leading bakkie ergonomics; Raptor FOX-inspired bolsters cradle ribs through high-speed dirt washboards',
    lumbarAndCushionNote:
      'Plush multi-density foam & power lumbar rival mid-size luxury SUVs on 10-hour Northern Cape hauls.',
    longDistanceSummary:
      'Outboard rear dampers (and FOX 2.5" Live Valve coils on Raptor) set the SA double-cab benchmark for serene, SUV-like long-distance comfort.',
    factorySeatMaterialScore: 8.9,
    factoryBolsterComfortScore: 9.0,
    factoryLongDistanceScore: 9.2,
    factoryRideComplianceScore: 9.1,
  },
  'toyota-corolla-cross-demo': {
    seatMaterialSpec:
      'Terra Rossa / Black Perforated Leather (XR/GR-S) or Durable Fabric (Xi/XS)',
    bolsterProfileSpec:
      'Gentle, wide crossover bolsters with effortless hip-height step-in (zero crouch or climb)',
    lumbarAndCushionNote:
      'Soft upper-cushion foam immediately feels plush in Sandton & N1 stop-start traffic.',
    longDistanceSummary:
      'Torsion-beam rear suspension & 55/60-profile tyres iron out scarred provincial roads cleanly, delivering low-stress family holiday travel.',
    factorySeatMaterialScore: 8.1,
    factoryBolsterComfortScore: 8.5,
    factoryLongDistanceScore: 8.4,
    factoryRideComplianceScore: 8.6,
  },
  'hyundai-tucson-2025': {
    seatMaterialSpec:
      'Perforated Leather with 3-Stage Heating AND Active Cooling Ventilation (Executive / N-Line)',
    bolsterProfileSpec:
      'Supportive lounge-contoured bolsters with generous shoulder width and reclining rear bench',
    lumbarAndCushionNote:
      'Ventilated chilled front seats are a game-changer in 36°C Lowveld & Durban humidity.',
    longDistanceSummary:
      'Multi-link rear suspension, 66.0 dBA highway hush, and reclining 2nd-row backrests make the Tucson one of SA’s best family N1/N3 tourers under R900k.',
    factorySeatMaterialScore: 8.9,
    factoryBolsterComfortScore: 8.8,
    factoryLongDistanceScore: 9.0,
    factoryRideComplianceScore: 8.8,
  },
  'volvo-ex30-ev': {
    seatMaterialSpec:
      'Breathable Tailored Wool Blend, Pine-Oil Nordico Bio-Upholstery, or Breeze Pixel-Knit',
    bolsterProfileSpec:
      'Scandinavian ergonomic sculpting with slimmed seatbacks maximizing rear knee space',
    lumbarAndCushionNote:
      'Volvo orthopaedic spine support keeps shoulders & pelvis aligned cleanly even without extendable thigh squabs.',
    longDistanceSummary:
      'Whisper-quiet 65.2 dBA EV glide & compliant spring rates excel on 300 km regional hops; 340-380 km real highway range spaces DC fast-charge coffee breaks naturally.',
    factorySeatMaterialScore: 8.8,
    factoryBolsterComfortScore: 8.5,
    factoryLongDistanceScore: 8.2,
    factoryRideComplianceScore: 8.6,
  },
  'audi-q8-phev': {
    seatMaterialSpec:
      'Valcona Quilted Perforated Leather with Heating, Ventilation & Optional Pneumatic Massage',
    bolsterProfileSpec:
      '18-way Customized Contour / S-Sport pneumatic side & thigh bolsters adjust from wide armchair to snug cornering hold',
    lumbarAndCushionNote:
      '4-way pneumatic lumbar + extendable thigh cushion + double-glazed 62.9 dBA silence isolate occupants completely.',
    longDistanceSummary:
      'Adaptive air suspension & effortless 340 kW hybrid wave of torque make 1,400 km JHB-to-Cape Town runs feel half the distance.',
    factorySeatMaterialScore: 9.6,
    factoryBolsterComfortScore: 9.4,
    factoryLongDistanceScore: 9.6,
    factoryRideComplianceScore: 9.4,
  },
  'ducati-panigale-v4s': {
    seatMaterialSpec:
      'High-Grip Micro-Suede Technical Race Saddle Pad (anti-slide under 1.5G braking)',
    bolsterProfileSpec:
      'Sculpted tank knee recesses & flared tail lock outer thigh in full hang-off cornering',
    lumbarAndCushionNote:
      'Committed wrist-heavy clip-on lean & V4 rear-cylinder thigh warmth demand brisk airflow above 80 km/h.',
    longDistanceSummary:
      'Öhlins Smart EC 3.0 Road mode softens compression surprisingly well, but ergonomics are pure 200 km Sunday-pass & track-day weapon rather than cross-country tourer.',
    factorySeatMaterialScore: 7.4,
    factoryBolsterComfortScore: 7.8,
    factoryLongDistanceScore: 4.6,
    factoryRideComplianceScore: 6.5,
  },
  'bmw-r1300gs-demo': {
    seatMaterialSpec:
      'Dual-Density Heated Comfort Rider & Pillion Touring Saddle (weatherproof breathable skin)',
    bolsterProfileSpec:
      'Narrow stand-over waist transitions into wide rear sit-bone support platform for 700+ km days',
    lumbarAndCushionNote:
      'Neutral upright spine posture, wide tapered alloy bars, and electric touring screen eliminate wrist and neck strain.',
    longDistanceSummary:
      ' EVO Telelever/Paralever DSA dynamic suspension & radar cruise control make this the undisputed two-wheel continent-crosser for SA tar and Karoo gravel.',
    factorySeatMaterialScore: 9.0,
    factoryBolsterComfortScore: 9.1,
    factoryLongDistanceScore: 9.3,
    factoryRideComplianceScore: 9.4,
  },
  'yamaha-r1m-preowned': {
    seatMaterialSpec:
      'Firm High-Density Supersport Foam Saddle with YZR-M1 Tank Knee-Pocket Geometry',
    bolsterProfileSpec:
      'Deep fuel-tank scallops anchor outer knee & forearm during circuit trail-braking',
    lumbarAndCushionNote:
      'High rearsets & low clip-ons fold tall riders tightly; grippy tank pads are essential to keep weight off wrists.',
    longDistanceSummary:
      'Öhlins ERS electronic suspension smooths out Franschhoek/Sabie pass ripples at speed, best enjoyed in 150-250 km mountain bursts.',
    factorySeatMaterialScore: 7.1,
    factoryBolsterComfortScore: 7.6,
    factoryLongDistanceScore: 4.5,
    factoryRideComplianceScore: 6.2,
  },
};

const SEEDED_USER_COMFORT_BENCHMARKS: Record<string, UserComfortBenchmark[]> = {
  'vw-golf-8-gti-r': [
    {
      id: 'seed-comfort-golf-1',
      vehicleId: 'vw-golf-8-gti-r',
      contributorName: 'Kabelo M. (Midrand)',
      routeTested: 'JHB → Durban N3 (570 km)',
      stintDistanceKm: 575,
      seatMaterialScore: 9,
      bolsterSupportScore: 9,
      longDistanceScore: 9,
      rideComplianceScore: 8,
      comment:
        'Did Midrand to Umhlanga with only one 15-min coffee stop at Montrose. Top-Sport seats hold your ribs through Van Reenen’s Pass with zero lower-back ache, and DCC in Comfort softens the 19-inch tyres.',
      createdAtIso: '2026-11-19T09:30:00Z',
    },
    {
      id: 'seed-comfort-golf-2',
      vehicleId: 'vw-golf-8-gti-r',
      contributorName: 'Riaan v.d. Merwe',
      routeTested: 'JHB → Cape Town N1 (1,400 km)',
      stintDistanceKm: 1390,
      seatMaterialScore: 8,
      bolsterSupportScore: 9,
      longDistanceScore: 9,
      rideComplianceScore: 8,
      comment:
        'Chilled glovebox kept two waters cold across the Karoo. Bolsters are firm but wide enough for a 95 kg frame.',
      createdAtIso: '2026-11-28T16:10:00Z',
    },
  ],
  'toyota-hilux-gd6': [
    {
      id: 'seed-comfort-hilux-1',
      vehicleId: 'toyota-hilux-gd6',
      contributorName: 'Johan & Petro S.',
      routeTested: 'Kruger & Panorama Overland Loop (680 km)',
      stintDistanceKm: 690,
      seatMaterialScore: 8,
      bolsterSupportScore: 8,
      longDistanceScore: 9,
      rideComplianceScore: 8,
      comment:
        'With our 50L National Luna fridge and camping load in the bin, the Legend RS settles beautifully. Upper chilled glovebox + AC vent cupholders are brilliant in 38°C Hoedspruit heat.',
      createdAtIso: '2026-11-22T11:45:00Z',
    },
  ],
  'ford-ranger-nextgen': [
    {
      id: 'seed-comfort-ranger-1',
      vehicleId: 'ford-ranger-nextgen',
      contributorName: 'Thabo N. (Pretoria East)',
      routeTested: 'JHB → Cape Town N1 (1,400 km)',
      stintDistanceKm: 1410,
      seatMaterialScore: 9,
      bolsterSupportScore: 9,
      longDistanceScore: 9,
      rideComplianceScore: 9,
      comment:
        'Rides more like an Everest SUV than a double-cab bakkie. Ran our Dometic fridge off the built-in loadbin 230V/12V panel the whole way down to Stellenbosch.',
      createdAtIso: '2026-11-25T14:00:00Z',
    },
  ],
  'bmw-m4-comp-demo': [
    {
      id: 'seed-comfort-m4-1',
      vehicleId: 'bmw-m4-comp-demo',
      contributorName: 'Zayd K. (Sea Point)',
      routeTested: 'Garden Route & Outeniqua Passes (420 km)',
      stintDistanceKm: 435,
      seatMaterialScore: 9,
      bolsterSupportScore: 8,
      longDistanceScore: 9,
      rideComplianceScore: 8,
      comment:
        'Merino M Sport ventilated seats are sublime - dial bolsters tight for Robinson Pass, then deflate them for the N2 cruise into Plett.',
      createdAtIso: '2026-11-30T18:20:00Z',
    },
  ],
  'porsche-911-gt3-992': [
    {
      id: 'seed-comfort-gt3-1',
      vehicleId: 'porsche-911-gt3-992',
      contributorName: 'Marco B.',
      routeTested: 'Road-to-Track Return Stint (Kyalami / Zwartkops)',
      stintDistanceKm: 180,
      seatMaterialScore: 9,
      bolsterSupportScore: 7,
      longDistanceScore: 6,
      rideComplianceScore: 6,
      comment:
        'Race-Tex carbon buckets lock your hips like a race car at Kyalami Sunset bend, though climbing over the high carbon side sill at petrol stations takes practice.',
      createdAtIso: '2026-12-01T08:15:00Z',
    },
  ],
  'suzuki-swift-sa': [
    {
      id: 'seed-comfort-swift-1',
      vehicleId: 'suzuki-swift-sa',
      contributorName: 'Naledi P. (Randburg)',
      routeTested: 'Gauteng / Cape Town Metro Daily Commute (85 km)',
      stintDistanceKm: 90,
      seatMaterialScore: 7,
      bolsterSupportScore: 8,
      longDistanceScore: 7,
      rideComplianceScore: 8,
      comment:
        'Cloth seats never burn your legs in summer and the soft suspension shrugs off Randburg speed humps. Super easy to hop in and out.',
      createdAtIso: '2026-11-27T07:50:00Z',
    },
  ],
  'volvo-ex30-ev': [
    {
      id: 'seed-comfort-ex30-1',
      vehicleId: 'volvo-ex30-ev',
      contributorName: 'Claire D. (Constantia)',
      routeTested: 'Garden Route & Outeniqua Passes (420 km)',
      stintDistanceKm: 410,
      seatMaterialScore: 9,
      bolsterSupportScore: 8,
      longDistanceScore: 8,
      rideComplianceScore: 9,
      comment:
        'Wool-blend upholstery and near-silent cabin make 3-hour stints effortless. Huge open door bins fit my 1.5L Stanley flask easily.',
      createdAtIso: '2026-12-02T12:40:00Z',
    },
  ],
  'audi-q8-phev': [
    {
      id: 'seed-comfort-q8-1',
      vehicleId: 'audi-q8-phev',
      contributorName: 'Dr. M. Naidoo (Umhlanga)',
      routeTested: 'JHB → Durban N3 (570 km)',
      stintDistanceKm: 580,
      seatMaterialScore: 10,
      bolsterSupportScore: 9,
      longDistanceScore: 10,
      rideComplianceScore: 9,
      comment:
        'Business-class air suspension + Valcona ventilated seats + double-pane acoustic glass. Stepped out after 5.5 hours fresher than when I left.',
      createdAtIso: '2026-12-03T15:05:00Z',
    },
  ],
  'bmw-r1300gs-demo': [
    {
      id: 'seed-comfort-gs-1',
      vehicleId: 'bmw-r1300gs-demo',
      contributorName: 'Schalk W. (Bloemfontein)',
      routeTested: 'JHB → Cape Town N1 (1,400 km)',
      stintDistanceKm: 1020,
      seatMaterialScore: 9,
      bolsterSupportScore: 9,
      longDistanceScore: 9,
      rideComplianceScore: 10,
      comment:
        '1,020 km in a single day through the Karoo with heated comfort saddle and electric screen raised - zero wrist or knee cramp.',
      createdAtIso: '2026-11-29T19:00:00Z',
    },
  ],
};

function getFallbackComfortBaseline(vehicle: VehicleListing): ComfortProfileBaseline {
  if (vehicle.category === 'motorbike') {
    const isAdv = vehicle.bodyStyle === 'Adventure Bike';
    return {
      seatMaterialSpec: isAdv
        ? 'Weather-Resistant Dual-Density Adventure Touring Saddle'
        : 'High-Grip Technical Micro-Texture Supersport Saddle Pad',
      bolsterProfileSpec: isAdv
        ? 'Narrow stand-over front waist flaring into wide touring sit-bone pad'
        : 'Sculpted tank knee pockets for cornering hang-off anchor',
      lumbarAndCushionNote: isAdv
        ? 'Upright neutral spine angle supports full-day touring stints.'
        : 'Forward-cant race posture prioritizes front-tyre feel at speed.',
      longDistanceSummary: isAdv
        ? 'Long-travel suspension and wind protection excel across SA tar and gravel passes.'
        : 'Best suited to 150-250 km mountain pass sprints and circuit sessions.',
      factorySeatMaterialScore: isAdv ? 8.8 : 7.2,
      factoryBolsterComfortScore: isAdv ? 8.9 : 7.6,
      factoryLongDistanceScore: isAdv ? 9.0 : 4.8,
      factoryRideComplianceScore: isAdv ? 9.1 : 6.3,
    };
  }

  const byStyle: Record<
    BodyStyle,
    Pick<
      ComfortProfileBaseline,
      | 'factorySeatMaterialScore'
      | 'factoryBolsterComfortScore'
      | 'factoryLongDistanceScore'
      | 'factoryRideComplianceScore'
    >
  > = {
    Hatchback: {
      factorySeatMaterialScore: 7.4,
      factoryBolsterComfortScore: 7.2,
      factoryLongDistanceScore: 7.5,
      factoryRideComplianceScore: 7.8,
    },
    'Hot Hatch': {
      factorySeatMaterialScore: 8.3,
      factoryBolsterComfortScore: 8.4,
      factoryLongDistanceScore: 8.1,
      factoryRideComplianceScore: 7.7,
    },
    'Performance Coupe': {
      factorySeatMaterialScore: 8.8,
      factoryBolsterComfortScore: 7.8,
      factoryLongDistanceScore: 7.6,
      factoryRideComplianceScore: 7.0,
    },
    'SUV / Crossover': {
      factorySeatMaterialScore: 8.6,
      factoryBolsterComfortScore: 8.7,
      factoryLongDistanceScore: 8.8,
      factoryRideComplianceScore: 8.7,
    },
    'Executive Sedan': {
      factorySeatMaterialScore: 9.1,
      factoryBolsterComfortScore: 9.0,
      factoryLongDistanceScore: 9.2,
      factoryRideComplianceScore: 9.0,
    },
    'Bakkie 4x4': {
      factorySeatMaterialScore: 8.4,
      factoryBolsterComfortScore: 8.6,
      factoryLongDistanceScore: 8.7,
      factoryRideComplianceScore: 8.3,
    },
    Superbike: {
      factorySeatMaterialScore: 7.2,
      factoryBolsterComfortScore: 7.6,
      factoryLongDistanceScore: 4.7,
      factoryRideComplianceScore: 6.3,
    },
    'Adventure Bike': {
      factorySeatMaterialScore: 8.9,
      factoryBolsterComfortScore: 9.0,
      factoryLongDistanceScore: 9.1,
      factoryRideComplianceScore: 9.2,
    },
    'Naked Sport': {
      factorySeatMaterialScore: 7.6,
      factoryBolsterComfortScore: 7.9,
      factoryLongDistanceScore: 6.2,
      factoryRideComplianceScore: 7.1,
    },
  };

  const scores = byStyle[vehicle.bodyStyle] ?? byStyle['SUV / Crossover'];
  return {
    seatMaterialSpec:
      vehicle.basePriceZar >= 800000
        ? 'Perforated Leather Upholstery with Multi-Density Touring Foam'
        : 'Breathable Contoured Upholstery with High-Resilience Cushioning',
    bolsterProfileSpec:
      'Balanced lateral shoulder & thigh bolsters tuned for easy ingress and highway support',
    lumbarAndCushionNote:
      'Ergonomic lumbar contour minimizes lower-back fatigue on multi-hour South African highway drives.',
    longDistanceSummary:
      'Tuned for composed 120 km/h national highway cruising and predictable damping over coarse SA tarmac.',
    ...scores,
  };
}

function getSeededBenchmarksForVehicle(vehicle: VehicleListing): UserComfortBenchmark[] {
  const existing = SEEDED_USER_COMFORT_BENCHMARKS[vehicle.id];
  if (existing && existing.length > 0) return existing;

  const base = CURATED_COMFORT_BASELINES[vehicle.id] ?? getFallbackComfortBaseline(vehicle);
  return [
    {
      id: `seed-comfort-auto-${vehicle.id}`,
      vehicleId: vehicle.id,
      contributorName: 'SA Owner Benchmark Panel',
      routeTested:
        vehicle.category === 'motorbike'
          ? 'Garden Route & Outeniqua Passes (420 km)'
          : 'JHB → Durban N3 (570 km)',
      stintDistanceKm: vehicle.category === 'motorbike' ? 320 : 570,
      seatMaterialScore: Math.round(base.factorySeatMaterialScore),
      bolsterSupportScore: Math.round(base.factoryBolsterComfortScore),
      longDistanceScore: Math.round(base.factoryLongDistanceScore),
      rideComplianceScore: Math.round(base.factoryRideComplianceScore),
      comment: base.longDistanceSummary,
      createdAtIso: '2026-11-24T10:00:00Z',
    },
  ];
}

export function loadStoredUserComfortBenchmarks(): UserComfortBenchmark[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(USER_COMFORT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredUserComfortBenchmarks(
  entries: UserComfortBenchmark[]
): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(USER_COMFORT_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota restrictions silently
  }
}

export function validateUserComfortBenchmarkInput(
  vehicleId: string,
  input: UserComfortBenchmarkFormInput
): { valid: boolean; error?: string; item?: UserComfortBenchmark } {
  const trimmedName = input.contributorName.trim();
  if (trimmedName.length < 2) {
    return {
      valid: false,
      error: 'Please enter your name or handle (at least 2 characters).',
    };
  }

  const trimmedRoute = input.routeTested.trim();
  if (trimmedRoute.length < 3) {
    return {
      valid: false,
      error: 'Please select or enter the South African route tested.',
    };
  }

  if (
    !Number.isFinite(input.stintDistanceKm) ||
    input.stintDistanceKm < 15 ||
    input.stintDistanceKm > 5000
  ) {
    return {
      valid: false,
      error: 'Stint distance must be between 15 km and 5,000 km.',
    };
  }

  const scores = [
    input.seatMaterialScore,
    input.bolsterSupportScore,
    input.longDistanceScore,
    input.rideComplianceScore,
  ];
  if (scores.some((s) => !Number.isFinite(s) || s < 1 || s > 10)) {
    return {
      valid: false,
      error: 'All comfort factor ratings must be between 1 and 10.',
    };
  }

  const trimmedComment = input.comment.trim();
  if (trimmedComment.length < 10) {
    return {
      valid: false,
      error: 'Please share at least 10 characters of seat/travel comfort notes.',
    };
  }

  const item: UserComfortBenchmark = {
    id: `user-comfort-${vehicleId}-${Date.now()}`,
    vehicleId,
    contributorName: trimmedName,
    routeTested: trimmedRoute,
    stintDistanceKm: Math.round(input.stintDistanceKm),
    seatMaterialScore: Number(input.seatMaterialScore.toFixed(1)),
    bolsterSupportScore: Number(input.bolsterSupportScore.toFixed(1)),
    longDistanceScore: Number(input.longDistanceScore.toFixed(1)),
    rideComplianceScore: Number(input.rideComplianceScore.toFixed(1)),
    comment: trimmedComment,
    createdAtIso: new Date().toISOString(),
    isUserSubmitted: true,
  };

  return { valid: true, item };
}

function classifyComfortSuitabilityTier(
  overallScore: number,
  isTwoWheeler: boolean
): ComfortSuitabilityTier {
  if (isTwoWheeler && overallScore < 7.0) {
    return 'Committed Superbike Posture';
  }
  if (overallScore >= 8.9) return 'Grand Touring Benchmark';
  if (overallScore >= 8.2) return 'Long-Distance Cruiser Ready';
  if (overallScore >= 7.2) return 'Balanced Daily & Highway';
  return 'Firm Sport / Track-Biased';
}

export function evaluateVehicleComfortProfile(
  vehicle: VehicleListing,
  customUserBenchmarks: UserComfortBenchmark[] = []
): EvaluatedComfortProfile {
  const base =
    CURATED_COMFORT_BASELINES[vehicle.id] ?? getFallbackComfortBaseline(vehicle);
  const seeded = getSeededBenchmarksForVehicle(vehicle);
  const matchingUser = customUserBenchmarks.filter(
    (b) => b.vehicleId === vehicle.id
  );
  const allBenchmarks = [...matchingUser, ...seeded];

  // Blend factory engineering audit (weight = 2) with each owner benchmark (weight = 1 each)
  const factoryWeight = 2;
  const totalWeight = factoryWeight + allBenchmarks.length;

  const sumMaterial =
    base.factorySeatMaterialScore * factoryWeight +
    allBenchmarks.reduce((acc, b) => acc + b.seatMaterialScore, 0);
  const sumBolster =
    base.factoryBolsterComfortScore * factoryWeight +
    allBenchmarks.reduce((acc, b) => acc + b.bolsterSupportScore, 0);
  const sumLongDist =
    base.factoryLongDistanceScore * factoryWeight +
    allBenchmarks.reduce((acc, b) => acc + b.longDistanceScore, 0);
  const sumRide =
    base.factoryRideComplianceScore * factoryWeight +
    allBenchmarks.reduce((acc, b) => acc + b.rideComplianceScore, 0);

  const seatMaterialAvg = Number((sumMaterial / totalWeight).toFixed(1));
  const bolsterComfortAvg = Number((sumBolster / totalWeight).toFixed(1));
  const longDistanceAvg = Number((sumLongDist / totalWeight).toFixed(1));
  const rideComplianceAvg = Number((sumRide / totalWeight).toFixed(1));

  // Weighted overall Comfort Profile score emphasizing Long-Distance Suitability (35%) + Seat/Bolster/Ride
  const rawOverall =
    seatMaterialAvg * 0.22 +
    bolsterComfortAvg * 0.21 +
    longDistanceAvg * 0.35 +
    rideComplianceAvg * 0.22;
  const overallScore = Number(rawOverall.toFixed(1));

  return {
    vehicleId: vehicle.id,
    overallScore,
    suitabilityTier: classifyComfortSuitabilityTier(
      overallScore,
      vehicle.category === 'motorbike'
    ),
    seatMaterialSpec: base.seatMaterialSpec,
    bolsterProfileSpec: base.bolsterProfileSpec,
    lumbarAndCushionNote: base.lumbarAndCushionNote,
    longDistanceSummary: base.longDistanceSummary,
    seatMaterialAvg,
    bolsterComfortAvg,
    longDistanceAvg,
    rideComplianceAvg,
    benchmarkCount: allBenchmarks.length,
    benchmarks: allBenchmarks,
  };
}

// ----------------------------------------------------------------------------
// Lifestyle Cooling (Fridge / Cooler) & Connected Keyless / App / Remote Add-Ons
// ----------------------------------------------------------------------------

export function getLifestyleAndConnectedAddons(
  vehicle: VehicleListing
): LifestyleAndConnectedAddon[] {
  const id = vehicle.id;

  if (vehicle.category === 'motorbike') {
    const isAdv = vehicle.bodyStyle === 'Adventure Bike' || id === 'bmw-r1300gs-demo';
    return [
      {
        id: `${id}-addon-moto-cooler`,
        name: isAdv
          ? 'Insulated Pannier Cooler Liner (16 L) & 3 L Hydration System'
          : 'Quick-Lock Tank Bag & Insulated Paddock Drink Cooler Pack',
        group: 'Cooling, Fridge & Cabin Utility',
        domain: 'Fridge & Cooler',
        fitmentStatus: 'Optional Add-On',
        costZar: isAdv ? 6450 : 4850,
        powerOrHardwareSpec: isAdv
          ? '12V USB-C Thermo-Peltier Chill Pouch + Ice-Cell Liner'
          : 'Tanklock Ring + Thermal Gel Insulated Sleeve',
        description: isAdv
          ? 'Drops into left Vario/aluminium pannier to keep camp food & drinks chilled on Karoo passes.'
          : 'Quick-release tank-ring daypack with thermal insulated liner for track days and Sunday breakfasts.',
      },
      {
        id: `${id}-addon-moto-power`,
        name: 'Dual-Port Weatherproof Handlebar 45W USB-C & 12V Aux Socket',
        group: 'Cooling, Fridge & Cabin Utility',
        domain: 'Cabin Storage & Power',
        fitmentStatus: id === 'bmw-r1300gs-demo' ? 'Standard Included' : 'Optional Add-On',
        costZar: id === 'bmw-r1300gs-demo' ? 0 : 2950,
        powerOrHardwareSpec: 'Switched CAN-bus 12V / USB-C PD (zero parasitic drain)',
        description:
          'Powers smartphone nav, action camera, or heated vest cleanly off switched ignition.',
      },
      {
        id: `${id}-addon-moto-keyless`,
        name: isAdv
          ? 'BMW Keyless Ride Proximity Ignition, Steering Lock & Fuel Cap'
          : 'Proximity Smart-Key Transponder / Immobiliser Upgrade',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Keyless Entry',
        fitmentStatus: id === 'bmw-r1300gs-demo' ? 'Standard Included' : 'Optional Add-On',
        costZar: id === 'bmw-r1300gs-demo' ? 0 : 7500,
        powerOrHardwareSpec: 'Encrypted RF Proximity Fob + Central Pannier Lock (GS)',
        description:
          id === 'bmw-r1300gs-demo'
            ? 'Factory standard proximity ignition, electric steering lock, keyless fuel cap, and Vario pannier central locking.'
            : 'Hands-free proximity immobiliser tag disarm with anti-relay motion sleep mode.',
      },
      {
        id: `${id}-addon-moto-app`,
        name:
          id === 'bmw-r1300gs-demo'
            ? 'BMW Motorrad Connected App & Ride Telemetry Cradle'
            : id === 'ducati-panigale-v4s'
            ? 'Ducati Multimedia System (DMS) & MyDucati App Module'
            : 'Yamaha MyRide / Y-TRAC Wireless CCU App Suite',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Smartphone App',
        fitmentStatus:
          id === 'bmw-r1300gs-demo' || id === 'yamaha-r1m-preowned'
            ? 'Standard Included'
            : 'Optional Add-On',
        costZar:
          id === 'bmw-r1300gs-demo' || id === 'yamaha-r1m-preowned' ? 0 : 6900,
        powerOrHardwareSpec: 'BLE + Wi-Fi TFT Cluster Pairing',
        description:
          'Logs lean angle, braking bar, GPS route replay, service alerts, and turn-by-turn TFT navigation.',
      },
      {
        id: `${id}-addon-moto-remotestart`,
        name: 'Remote Engine Start',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Remote Start & Climate',
        fitmentStatus: 'Not Supported',
        costZar: 0,
        powerOrHardwareSpec: 'Safety Sidestand & Gear-In-Neutral Interlock',
        description:
          'Omitted on homologated motorcycles to prevent unattended tip-over or in-gear movement.',
      },
      {
        id: `${id}-addon-moto-movement`,
        name: 'Motorized Garage Dolly / Low-Speed Walk-Assist Mode',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Remote Movement Control',
        fitmentStatus: 'Optional Add-On',
        costZar: 8900,
        powerOrHardwareSpec: '360° Heavy-Duty Locking Paddock Mover',
        description:
          'Allows single-handed 360° pivoting and tight garage positioning alongside cars.',
      },
    ];
  }

  // Bakkie 4x4 Overland Platforms (Toyota Hilux / Ford Ranger)
  if (vehicle.bodyStyle === 'Bakkie 4x4') {
    const isRanger = id === 'ford-ranger-nextgen';
    return [
      {
        id: `${id}-addon-overland-fridge`,
        name: '50 L Dual-Zone 12V/230V Compressor Fridge-Freezer + Drop-Slide & 105Ah Aux Lithium Kit',
        group: 'Cooling, Fridge & Cabin Utility',
        domain: 'Fridge & Cooler',
        fitmentStatus: 'Optional Add-On',
        costZar: 26800,
        powerOrHardwareSpec: 'Secop Compressor (-22°C to +10°C Bluetooth App Controlled) + DC-DC 25A Charger',
        description:
          'Complete SA overland fridge/freezer setup (National Luna / Dometic CFX3 spec) with loadbin tilt-slide and isolated LiFePO4 battery for 4-day camp standbys.',
      },
      {
        id: `${id}-addon-console-cooler`,
        name: '14 L Between-Seat / Rear-Footwell 12V Rapid Drink Cooler & Food Warmer',
        group: 'Cooling, Fridge & Cabin Utility',
        domain: 'Cabin Storage & Power',
        fitmentStatus: 'Optional Add-On',
        costZar: 4950,
        powerOrHardwareSpec: '12V 48W Peltier Cooler (Chills 18°C below ambient; warms to 55°C)',
        description:
          'Straps securely to centre rear seatbelt or front passenger floor for cold road-trip drinks inside the double cab.',
      },
      {
        id: `${id}-addon-keyless`,
        name: 'Smart Keyless Entry (Front Doors + Central-Locking Tailgate Integration)',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Keyless Entry',
        fitmentStatus: 'Standard Included',
        costZar: 0,
        powerOrHardwareSpec: 'Capacitive Door Handle Sensors + Push-Button Start (Tailgate Central Lock Add-on R3,200 on Hilux)',
        description:
          'Unlock cab and start engine with key fob in pocket; locks automatically if nobody opens a door within 30s.',
      },
      {
        id: `${id}-addon-app`,
        name: isRanger
          ? 'FordPass Connect Smartphone App & Embedded 4G SA eSIM'
          : 'MyToyota Connect App, Wi-Fi Hotspot (15GB) & Netstar GPS Telematics',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Smartphone App',
        fitmentStatus: 'Standard Included',
        costZar: 0,
        powerOrHardwareSpec: 'Factory Cellular eSIM Modem (iOS & Android)',
        description:
          isRanger
            ? 'Live vehicle health, fuel range, zone lighting control, trailer light check, and remote lock/unlock.'
            : 'Live GPS trip logbook, battery health, geofence alerts, and dealer service booking via MyToyota SA.',
      },
      {
        id: `${id}-addon-remotestart`,
        name: isRanger
          ? 'FordPass Remote Engine Start & Automatic 21°C Cabin Pre-Cooling'
          : 'Dealer-Approved OEM CAN-Bus Remote Start & Summer Cab Pre-Cool Module',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Remote Start & Climate',
        fitmentStatus: isRanger ? 'Standard Included' : 'Optional Add-On',
        costZar: isRanger ? 0 : 11500,
        powerOrHardwareSpec: isRanger
          ? 'App Remote Start (5-15 min timer, doors remain locked)'
          : 'Plug-and-Play Encrypted 3x Lock-Press & Smartphone GSM Start',
        description:
          isRanger
            ? 'Start the V6/Bi-Turbo engine from your phone to cool a sun-baked bakkie cabin before walking out.'
            : 'Adds remote engine pre-cooling/warming while preserving immobiliser security and locked doors.',
      },
      {
        id: `${id}-addon-movement`,
        name: isRanger
          ? 'Active Park Assist 2.0 Automated Bay Movement & Pro Trailer Backup Knob'
          : 'Wireless Remote-Control 9,500 lb Recovery Winch & Low-Speed Crawl Assist Pack',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Remote Movement Control',
        fitmentStatus: 'Optional Add-On',
        costZar: isRanger ? 19500 : 22400,
        powerOrHardwareSpec: isRanger
          ? 'Hands- & Feet-Free Steering/Gear/Throttle Bay Maneuvering'
          : 'IP68 Synthetic-Rope Winch with Wireless Handheld Movement Remote',
        description:
          isRanger
            ? 'Automatically shifts between Drive and Reverse, steers, accelerates, and brakes into tight bays at the hold of one console button, plus rotary trailer steering.'
            : 'Provides external wireless remote control for inch-precise self-recovery movement on technical 4x4 obstacles.',
      },
    ];
  }

  // Pure EV & Luxury PHEV SUVs (Volvo EX30 / Audi Q8 PHEV)
  if (id === 'volvo-ex30-ev' || id === 'audi-q8-phev') {
    const isQ8 = id === 'audi-q8-phev';
    return [
      {
        id: `${id}-addon-fridge`,
        name: isQ8
          ? 'Audi Genuine 20 L Espresso & 12V Thermoelectric Cabin Fridge-Cooler Pack'
          : 'Volvo Genuine 22 L Boot 12V Travel Fridge-Cooler & Frunk Cable Organiser',
        group: 'Cooling, Fridge & Cabin Utility',
        domain: 'Fridge & Cooler',
        fitmentStatus: 'Optional Add-On',
        costZar: isQ8 ? 14800 : 8900,
        powerOrHardwareSpec: '12V High-Efficiency Cooler powered by HV-to-12V DC Converter',
        description:
          isQ8
            ? 'OEM Audi cooler bag/fridge latches securely to rear ISOFIX/lashing points plus mobile 12V espresso maker.'
            : 'Runs off the EX30 12V boot socket including during Stationary Parking Comfort climate mode without 12V battery flatten risk.',
      },
      {
        id: `${id}-addon-storage-kit`,
        name: isQ8
          ? 'Telescopic Aluminium Rail Load-Partition & Rear Seatback Tablet/Bag System'
          : 'All-Weather Load Liner, Foldable Boot Crate & Sunshade Roof Visor',
        group: 'Cooling, Fridge & Cabin Utility',
        domain: 'Cabin Storage & Power',
        fitmentStatus: 'Optional Add-On',
        costZar: isQ8 ? 9600 : 6200,
        powerOrHardwareSpec: 'OEM Quick-Lock Boot Rail / Recycled TPE Custom Fit',
        description:
          'Prevents coolers, groceries, and luggage from sliding under brisk regenerative braking.',
      },
      {
        id: `${id}-addon-keyless`,
        name: isQ8
          ? 'Audi Comfort Key Proximity Access + Kick-Sensor Power Tailgate'
          : 'Volvo Digital Key Plus (Ultra-Wideband UWB Apple/Google Wallet + NFC Card)',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Keyless Entry',
        fitmentStatus: 'Standard Included',
        costZar: 0,
        powerOrHardwareSpec: isQ8
          ? '4-Door Capacitive Proximity + Virtual Pedal Boot'
          : 'UWB Spatial Ranging + Instant WhatsApp/iMessage Digital Key Sharing',
        description:
          'Walk up to unlock automatically and walk away to auto-lock; share time-limited digital keys with family.',
      },
      {
        id: `${id}-addon-app`,
        name: isQ8
          ? 'myAudi Connect Smartphone App & e-tron Charge/Route Planner'
          : 'Volvo EX30 Dedicated Smartphone App & OTA Connected Plus',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Smartphone App',
        fitmentStatus: 'Standard Included',
        costZar: 0,
        powerOrHardwareSpec: '5G / 4G LTE SA Embedded eSIM',
        description:
          'Monitor live state-of-charge %, lock/unlock doors, flash lights/horn, and push Google Maps destinations.',
      },
      {
        id: `${id}-addon-remotestart`,
        name: 'Zero-Emission Electric Heat-Pump Cabin Pre-Cooling & Seat Heating via App',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Remote Start & Climate',
        fitmentStatus: 'Standard Included',
        costZar: 0,
        powerOrHardwareSpec: 'High-Voltage Electric HVAC Compressor (Safe Inside Closed Garage!)',
        description:
          'Cools or warms the cabin to 21°C remotely from your phone using zero petrol fumes - even inside a closed home garage.',
      },
      {
        id: `${id}-addon-movement`,
        name: isQ8
          ? 'Audi Remote Park Assist Plus (Smartphone External Forward/Reverse & Bay Steering)'
          : 'Park Pilot Assist + Low-Speed 3D Surround Remote Maneuver Pack',
        group: 'Keyless, App, Remote Start & Movement',
        domain: 'Remote Movement Control',
        fitmentStatus: isQ8 ? 'Optional Add-On' : 'Standard Included',
        costZar: isQ8 ? 24500 : 0,
        powerOrHardwareSpec: isQ8
          ? 'Hold-to-Move myAudi App BLE Dead-Man Control (Max 6 m range)'
          : 'Automated Steering, Throttle & Braking into Parallel/Bay Spaces',
        description:
          isQ8
            ? 'Step out of the Q8 before a narrow garage or tight Sandton pillar bay and roll/steer the SUV in and out smoothly using your smartphone screen.'
            : 'Automated 360° ultrasonic + 3D camera self-parking controls steering, drive/reverse selection, and braking automatically.',
      },
    ];
  }

  // Performance Coupe & Hot Hatches & Family Crossovers
  const isM4 = id === 'bmw-m4-comp-demo';
  const isGT3 = id === 'porsche-911-gt3-992';
  const isGolf = id === 'vw-golf-8-gti-r';
  const isTucson = id === 'hyundai-tucson-2025';
  const isSwift = id === 'suzuki-swift-sa';

  return [
    {
      id: `${id}-addon-fridge-cooler`,
      name: isGT3
        ? 'Porsche Tequipment 14 L Passenger-Footwell / Frunk 12V Travel Cooler'
        : isTucson || id === 'toyota-corolla-cross-demo'
        ? '24 L Family 12V/230V Portable Compressor Fridge-Cooler (-18°C Capable)'
        : 'OEM 20 L 12V Boot & Rear-Seat Thermoelectric Cooler / Warmer Box',
      group: 'Cooling, Fridge & Cabin Utility',
      domain: 'Fridge & Cooler',
      fitmentStatus: 'Optional Add-On',
      costZar: isTucson || id === 'toyota-corolla-cross-demo' ? 11900 : 6800,
      powerOrHardwareSpec:
        isTucson || id === 'toyota-corolla-cross-demo'
          ? '12V 45W Micro-Compressor with Low-Voltage Battery Cutout Protection'
          : '12V Accessory Socket Powered + Seatbelt Anchor Strap',
      description: isGT3
        ? 'Sized specifically to drop neatly into the 132 L 992 nose frunk or clip to the passenger footwell net for cold track-day drinks.'
        : 'Plugs directly into the 12V boot/console outlet with automatic battery-saver cutout so road-trip drinks and groceries stay chilled across SA summer drives.',
    },
    {
      id: `${id}-addon-cabin-organiser`,
      name: isM4 || isGolf
        ? 'Travel & Comfort Modular Headrest Dock (Coat Hanger, Bag Hook & USB-C Tablet Mount)'
        : 'Modular Boot Cargo Organiser, Cooler Tie-Down Net & All-Weather Mat Kit',
      group: 'Cooling, Fridge & Cabin Utility',
      domain: 'Cabin Storage & Power',
      fitmentStatus: 'Optional Add-On',
      costZar: isM4 || isGolf ? 5400 : 3850,
      powerOrHardwareSpec: 'OEM Crash-Tested Headrest Pillar / Cargo Lashing System',
      description:
        'Expands cabin storage with rattle-free rear tablet docking, suit carrier, and non-slip cargo partitioning.',
    },
    {
      id: `${id}-addon-keyless`,
      name: isM4
        ? 'BMW Comfort Access Proximity Entry + Apple/Google Wallet UWB Digital Key'
        : isSwift
        ? 'Smart Keyless Push-Start & Request-Switch Door Entry (GLX / Sport Spec)'
        : 'Proximity Keyless Entry (KESSY / Smart Key) with Walk-Away Auto-Lock',
      group: 'Keyless, App, Remote Start & Movement',
      domain: 'Keyless Entry',
      fitmentStatus: isGT3 ? 'Optional Add-On' : 'Standard Included',
      costZar: isGT3 ? 11200 : 0,
      powerOrHardwareSpec: isM4
        ? 'Ultra-Wideband Smartphone Key + NFC Key Card'
        : 'Encrypted Rolling-Code Proximity Antennas',
      description: isGT3
        ? 'Adds hands-free proximity door unlock alongside Porsche’s signature left-of-column rotary ignition switch.'
        : 'Unlock doors by touching the handle with key in pocket and start with a single push button.',
    },
    {
      id: `${id}-addon-app`,
      name: isM4
        ? 'My BMW ConnectedDrive App (3D Remote Camera View, Lock, Horn & GPS)'
        : isGolf
        ? 'VW We Connect Plus Smartphone Telematics & Live Vehicle Status'
        : isGT3
        ? 'My Porsche App (Track Precision Telemetry, Tyre Temp & Security Alerts)'
        : isSwift
        ? 'Suzuki Connect SA Smartphone Telematics & Tow/Geofence Alert Module'
        : 'Connected OEM Smartphone Telematics App (Lock/Unlock, Trip & Health)',
      group: 'Keyless, App, Remote Start & Movement',
      domain: 'Smartphone App',
      fitmentStatus: isSwift ? 'Optional Add-On' : 'Standard Included',
      costZar: isSwift ? 4950 : 0,
      powerOrHardwareSpec: '4G LTE SA Telematics eSIM + Encrypted Owner Account',
      description:
        'Check door/window lock state, fuel/range, live GPS parked location, and send destinations from your smartphone.',
    },
    {
      id: `${id}-addon-remotestart`,
      name: isM4
        ? 'BMW Remote Engine Start & Cabin Climate Pre-Conditioning (My BMW App / 3x Lock)'
        : isTucson
        ? 'Smart-Key Fob Hold-to-Start Remote Ignition & AC Pre-Cool'
        : isSwift || isGT3
        ? 'Remote Engine Start'
        : 'Dealer-Coded Telematics Remote Start & Auxiliary Cabin Ventilation Pack',
      group: 'Keyless, App, Remote Start & Movement',
      domain: 'Remote Start & Climate',
      fitmentStatus:
        isM4 || isTucson
          ? 'Standard Included'
          : isSwift || isGT3
          ? 'Not Supported'
          : 'Optional Add-On',
      costZar:
        isM4 || isTucson || isSwift || isGT3 ? 0 : 9800,
      powerOrHardwareSpec:
        isM4 || isTucson
          ? '15-Minute Locked-Cabin Runtime with Target Temp Memory'
          : isSwift || isGT3
          ? 'Manual Gearbox / Motorsport ECU Interlock'
          : 'Encrypted CAN-Bus Telematics Climate & Start Integration',
      description:
        isM4 || isTucson
          ? 'Pre-cools the leather cabin before you step outside in summer while keeping all doors securely deadlocked.'
          : isSwift || isGT3
          ? 'Not supported on manual-transmission or motorsport GT homologation ECUs.'
          : 'Enables remote pre-ventilation and engine start via encrypted app/fob command on automatic/DSG trims.',
    },
    {
      id: `${id}-addon-remote-movement`,
      name: isM4
        ? 'Parking Assistant Professional - Smartphone Remote Control Movement & 200 m Manoeuvre Memory'
        : isTucson
        ? 'Hyundai Remote Smart Parking Assist (RSPA Key-Fob Forward & Reverse Movement)'
        : isGolf
        ? 'VW Park Assist Pro with Smartphone App Remote Forward/Reverse & Bay Movement'
        : 'Remote Smartphone / Key-Fob Vehicle Movement Control',
      group: 'Keyless, App, Remote Start & Movement',
      domain: 'Remote Movement Control',
      fitmentStatus:
        isTucson
          ? 'Standard Included'
          : isM4 || isGolf
          ? 'Optional Add-On'
          : 'Not Supported',
      costZar: isM4 ? 26500 : isGolf ? 18400 : 0,
      powerOrHardwareSpec:
        isM4 || isTucson || isGolf
          ? '360° Ultrasonic + BLE Dead-Man Hold Switch (Auto-Brakes for Obstacles)'
          : 'Mechanical Steering / Handbrake Architecture',
      description:
        isTucson
          ? 'Stand outside the Tucson and hold the Forward or Reverse buttons on the key fob to roll straight in or out of tight shopping-mall bays!'
          : isM4 || isGolf
          ? 'Control low-speed forward, reverse, and bay steering movement from outside the car via smartphone app - ideal when adjacent cars park too close to open wide doors.'
          : 'External remote-controlled driving/summon movement is not offered on this platform.',
    },
  ];
}

/**
 * Converts optional LifestyleAndConnectedAddon items (`Optional Add-On` with costZar > 0)
 * into `VehicleAddonOption` entries so they integrate seamlessly with `calculateOwnershipBreakdown`
 * and `VehicleDetailModal`'s Total Acquisition calculator without duplicating IDs.
 */
export function getCombinedVehicleAddons(
  vehicle: VehicleListing
): VehicleAddonOption[] {
  const existingIds = new Set(vehicle.addons.map((a) => a.id));
  const lifestyleOptional: VehicleAddonOption[] = getLifestyleAndConnectedAddons(
    vehicle
  )
    .filter(
      (item) =>
        item.fitmentStatus === 'Optional Add-On' &&
        item.costZar > 0 &&
        !existingIds.has(item.id)
    )
    .map((item) => ({
      id: item.id,
      name: item.name,
      costZar: item.costZar,
      category:
        item.group === 'Cooling, Fridge & Cabin Utility'
          ? 'Interior & Cooling'
          : 'Connected & Remote Control',
    }));

  return [...vehicle.addons, ...lifestyleOptional];
}
