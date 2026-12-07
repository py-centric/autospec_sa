import { VehicleListing } from '../types/vehicle';

export type CommunityModCategory =
  | 'Engine & ECU'
  | 'Exhaust & Intake'
  | 'Suspension & Brakes'
  | '4x4, Aero & Protection';

export type CommunityModFilterCategory = 'all' | CommunityModCategory;

export type CommunityModSortMode = 'popular' | 'price-asc' | 'impact-desc';

export type WarrantyImpactTier =
  | 'Warranty-Friendly'
  | 'Grey-Zone (Dealer Discretion)'
  | 'Drivetrain Plan Risk';

export interface SaTuningShop {
  id: string;
  name: string;
  city: string;
  province: 'Gauteng' | 'Western Cape' | 'KwaZulu-Natal' | 'Nationwide SA';
  websiteUrl: string;
  specialtySummary: string;
  equipmentAndAccreditations: string;
  supportedCategories: Array<'car' | 'motorbike'>;
  brandFocus: string[];
}

export interface CommunityModItem {
  id: string;
  vehicleId: string;
  title: string;
  partBrands: string;
  category: CommunityModCategory;
  estimatedPartsAndFitmentZar: number;
  fitmentHours: number;
  gainKw: number;
  gainNm: number;
  weightDeltaKg: number;
  measurableBenefitLabel: string;
  warrantyImpact: WarrantyImpactTier;
  saFuelAndAltitudeNote: string;
  communitySummary: string;
  ownerUpvotes: number;
  verifiedOwnerHandle: string;
  verifiedOwnerRegion: string;
  recommendedShopIds: string[];
  isUserSubmitted?: boolean;
}

export interface CommunityModsSuite {
  vehicleId: string;
  vehicleLabel: string;
  platformLabel: string;
  mods: CommunityModItem[];
  recommendedShops: SaTuningShop[];
  mostPopularModId: string;
  warrantySafeCount: number;
}

export interface NewCommunityModDraft {
  title: string;
  partBrands: string;
  category: CommunityModCategory;
  estimatedCostZarInput: string;
  measurableBenefitLabel: string;
  communitySummary: string;
  warrantyImpact: WarrantyImpactTier;
  recommendedShopId: string;
  ownerHandle: string;
  ownerRegion: string;
}

export interface CommunityModValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  parsedCostZar?: number;
}

export const COMMUNITY_MODS_STORAGE_KEY = 'autospec_sa_community_mods_state_v1';

export const SA_REPUTABLE_TUNING_SHOPS: Record<string, SaTuningShop> = {
  'vag-cafe': {
    id: 'vag-cafe',
    name: 'VAG Cafe',
    city: 'Centurion',
    province: 'Gauteng',
    websiteUrl: 'https://www.vagcafe.com',
    specialtySummary:
      'Authorized South African distributor and fitment specialist for RacingLine OEM+, APR, Wagner Tuning, and Bilstein VAG hardware.',
    equipmentAndAccreditations: 'OEM+ VAG Diagnostics · ODIS Coding · Suspension Setup',
    supportedCategories: ['car'],
    brandFocus: ['Volkswagen', 'Audi'],
  },
  'stealth-tuned': {
    id: 'stealth-tuned',
    name: 'Stealth Tuned South Africa',
    city: 'Durban, Midrand & Cape Town',
    province: 'Nationwide SA',
    websiteUrl: 'https://www.stealthtuned.co.za',
    specialtySummary:
      'Custom 95 RON Highveld and coastal ECU/TCU calibration, DSG/ZF8 gearbox mapping, and data-logged flex-fuel tunes.',
    equipmentAndAccreditations: '4WD Linked Load Dyno · Custom 95 RON Knock Calibration',
    supportedCategories: ['car'],
    brandFocus: ['Volkswagen', 'Audi', 'BMW', 'Ford'],
  },
  'kar-performance': {
    id: 'kar-performance',
    name: 'KAR Performance',
    city: 'Kempton Park',
    province: 'Gauteng',
    websiteUrl: 'https://www.karperformance.co.za',
    specialtySummary:
      'Independent Gauteng dyno benchmark workshop specializing in turbocharged VAG, BMW M, and Japanese performance hardware.',
    equipmentAndAccreditations: 'Maha 4WD Dyno · Highveld 1,680m ASL Boost & AFR Logging',
    supportedCategories: ['car'],
    brandFocus: ['Volkswagen', 'BMW', 'Audi', 'Suzuki'],
  },
  'race-sa': {
    id: 'race-sa',
    name: 'Race! South Africa',
    city: 'Kyalami / Midrand',
    province: 'Gauteng',
    websiteUrl: 'https://www.race1.co.za',
    specialtySummary:
      'Premier SA exotic and M-car atelier supplying Akrapovič, Eventuri, KW Suspensions, HRE Forged Wheels, and Novitec/Techart upgrades.',
    equipmentAndAccreditations: 'Official Akrapovič & Eventuri SA Partner · Corner Weighting',
    supportedCategories: ['car'],
    brandFocus: ['BMW', 'Porsche', 'Audi'],
  },
  'rogue-performance': {
    id: 'rogue-performance',
    name: 'Rogue Performance SA',
    city: 'Edenvale',
    province: 'Gauteng',
    websiteUrl: 'https://www.rogueperformancesa.co.za',
    specialtySummary:
      'In-house TIG-welded 304 stainless steel valved cat-back exhausts, equal-length midpipes, and ceramic-coated high-flow downpipes.',
    equipmentAndAccreditations: 'Mandrel & Purge TIG Fabrication · Valved OEM-Actuator Integration',
    supportedCategories: ['car'],
    brandFocus: ['BMW', 'Volkswagen', 'Toyota', 'Ford', 'Audi'],
  },
  'evo2-motorsport': {
    id: 'evo2-motorsport',
    name: 'Evolution 2 Motorsport',
    city: 'Kyalami Business Park',
    province: 'Gauteng',
    websiteUrl: 'https://www.evo2.co.za',
    specialtySummary:
      'Porsche GT and German track-day preparation specialist offering Manthey-spec kinematics, AP Racing brakes, and circuit support.',
    equipmentAndAccreditations: '3D Hunter Motorsport Kinematics · Digital Corner Scales',
    supportedCategories: ['car'],
    brandFocus: ['Porsche', 'BMW'],
  },
  '4x4-mega-world': {
    id: '4x4-mega-world',
    name: '4x4 Mega World',
    city: 'Johannesburg, Pretoria, Cape Town & Durban',
    province: 'Nationwide SA',
    websiteUrl: 'https://www.4x4megaworld.co.za',
    specialtySummary:
      'Official South African ARB and Old Man Emu partner for BP-51 bypass suspension, bullbars, Safari ARMAX snorkels, and long-range tanks.',
    equipmentAndAccreditations: 'ARB Certified Fitment · GVM & Braked-Towing Suspension Setup',
    supportedCategories: ['car'],
    brandFocus: ['Toyota', 'Ford'],
  },
  'alu-cab-sa': {
    id: 'alu-cab-sa',
    name: 'Alu-Cab South Africa',
    city: 'Ottery, Cape Town (& National Dealers)',
    province: 'Western Cape',
    websiteUrl: 'https://www.alu-cab.com',
    specialtySummary:
      'Cape Town-engineered structural aluminium expedition canopies, load-bin drawer systems, and overland roof conversions.',
    equipmentAndAccreditations: 'ISO Structural Load Rated · Dust-Sealed Positive Pressure',
    supportedCategories: ['car'],
    brandFocus: ['Toyota', 'Ford'],
  },
  'dastek-power': {
    id: 'dastek-power',
    name: 'Dastek Power (Unichip SA)',
    city: 'Centurion',
    province: 'Gauteng',
    websiteUrl: 'https://www.dastekpower.co.za',
    specialtySummary:
      'South African pioneers of switchable 5-map Unichip X plug-and-play diesel and turbo-petrol tuning for towing, economy, and altitude.',
    equipmentAndAccreditations: 'In-House Load-Cell Dyno · Reversible OEM-Harness Plug & Play',
    supportedCategories: ['car'],
    brandFocus: ['Toyota', 'Ford', 'Hyundai', 'Suzuki'],
  },
  'ats-motorsport': {
    id: 'ats-motorsport',
    name: 'ATS Motorsport',
    city: 'Randburg',
    province: 'Gauteng',
    websiteUrl: 'https://www.ats-motorsport.co.za',
    specialtySummary:
      'South Africa’s longest-standing motorsport supplier for Ferodo DS2500/Endless pads, DBA slotted rotors, H&R springs, and braided lines.',
    equipmentAndAccreditations: 'FIA Motorsport Hardware · Track & Fast-Road Brake Sizing',
    supportedCategories: ['car'],
    brandFocus: ['Suzuki', 'Volkswagen', 'Toyota', 'BMW', 'Porsche', 'Hyundai'],
  },
  'xpel-sa': {
    id: 'xpel-sa',
    name: 'XPEL South Africa',
    city: 'Sandton, Cape Town & Umhlanga',
    province: 'Nationwide SA',
    websiteUrl: 'https://www.xpelsa.co.za',
    specialtySummary:
      'DAP precision-cut self-healing paint protection film (PPF), Stealth satin conversions, and XR Plus nano-ceramic heat-rejection glazing.',
    equipmentAndAccreditations: '10-Yr SA Warranty · Sensor-Safe EV/ADAS Film Templates',
    supportedCategories: ['car'],
    brandFocus: ['Volvo', 'Porsche', 'BMW', 'Audi', 'Toyota'],
  },
  'superbike-solutions': {
    id: 'superbike-solutions',
    name: 'Superbike Solutions',
    city: 'Somerset West',
    province: 'Western Cape',
    websiteUrl: 'https://www.superbikesolutions.co.za',
    specialtySummary:
      'Dedicated superbike performance lab offering Woolich Racing & UpMap ECU flashing, Akrapovič/SC-Project AFR mapping, and Öhlins setup.',
    equipmentAndAccreditations: 'Dynojet 250i Eddy-Current Bike Dyno · Custom Cylinder-Trim AFR',
    supportedCategories: ['motorbike'],
    brandFocus: ['Ducati', 'Yamaha', 'BMW Motorrad'],
  },
  'flying-brick': {
    id: 'flying-brick',
    name: 'Flying Brick Motorcycle Accessories',
    city: 'Paarden Eiland, Cape Town',
    province: 'Western Cape',
    websiteUrl: 'https://www.flyingbrick.co.za',
    specialtySummary:
      'Adventure motorcycle outfitters stocking crash protection, rally bash plates, Barkbusters, Denali CANsmart lighting, and soft luggage.',
    equipmentAndAccreditations: 'Adventure & Karoo Overland Bike Fitment Bay',
    supportedCategories: ['motorbike'],
    brandFocus: ['BMW Motorrad'],
  },
  'trac-mac': {
    id: 'trac-mac',
    name: 'Trac-Mac Motorcycle Accessories',
    city: 'Bellville & Paarden Eiland',
    province: 'Western Cape',
    websiteUrl: 'https://www.trac-mac.com',
    specialtySummary:
      'Track and street motorcycle hardware specialist for Brembo master cylinders, SBS dual-carbon pads, Puig race screens, and 520 chain kits.',
    equipmentAndAccreditations: 'Killarney Track-Day Technical Partner · Brake & Drive Fitment',
    supportedCategories: ['motorbike'],
    brandFocus: ['Ducati', 'Yamaha', 'BMW Motorrad'],
  },
};

const VEHICLE_COMMUNITY_MODS_CATALOG: Record<string, Omit<CommunityModItem, 'vehicleId'>[]> = {
  'vw-golf-8-gti-r': [
    {
      id: 'mk8-r600-intake',
      title: 'RacingLine R600 Closed Carbon Dual-Feed Intake',
      partBrands: 'RacingLine OEM+',
      category: 'Exhaust & Intake',
      estimatedPartsAndFitmentZar: 13800,
      fitmentHours: 1.5,
      gainKw: 9,
      gainNm: 15,
      weightDeltaKg: -0.8,
      measurableBenefitLabel: '+9 kW top-end breathing · Crisp turbo spool',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Lowers intake air restriction at Gauteng 1,650m altitude while keeping OEM factory-look engine bay appearance.',
      communitySummary:
        'The #1 first bolt-on in the SA Golf 8 GTI & R community - mounts onto factory air-duct points with zero check-engine lights.',
      ownerUpvotes: 214,
      verifiedOwnerHandle: 'Ruan_MK8R',
      verifiedOwnerRegion: 'Centurion, GP',
      recommendedShopIds: ['vag-cafe', 'kar-performance'],
    },
    {
      id: 'mk8-wagner-intercooler',
      title: 'Competition Front-Mount Intercooler Core Upgrade',
      partBrands: 'Wagner Tuning / RacingLine',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 24500,
      fitmentHours: 4.0,
      gainKw: 12,
      gainNm: 22,
      weightDeltaKg: 2.4,
      measurableBenefitLabel: '-18°C charge air temp · Zero summer timing pull',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Prevents EA888 Gen 4 ignition retard on 34°C Highveld afternoons when running South African 95 RON unleaded.',
      communitySummary:
        'Essential before any Zwartkops or Kyalami session - eliminates back-to-back pull power loss without increasing turbo lag.',
      ownerUpvotes: 179,
      verifiedOwnerHandle: 'Zayd_EA888',
      verifiedOwnerRegion: 'Midrand, GP',
      recommendedShopIds: ['vag-cafe', 'stealth-tuned'],
    },
    {
      id: 'mk8-stage1-ecu-tcu',
      title: 'Stage 1 ECU + DQ381 DSG TCU 95 RON Calibration',
      partBrands: 'APR / Stealth Tuned Custom',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 16900,
      fitmentHours: 2.0,
      gainKw: 42,
      gainNm: 95,
      weightDeltaKg: 0,
      measurableBenefitLabel: '+42 kW / +95 Nm · 0-100 km/h down by ~0.7s',
      warrantyImpact: 'Drivetrain Plan Risk',
      saFuelAndAltitudeNote:
        'Calibrated specifically for SA 95 RON pump octane with conservative knock targets and raised DQ381 clutch clamping pressure.',
      communitySummary:
        'Transforms mid-range roll-on punch and removes factory DSG upshift hesitation; triggers TD1 flag so best suited post-plan or with tuner warranty.',
      ownerUpvotes: 248,
      verifiedOwnerHandle: 'Kabelo_GTI',
      verifiedOwnerRegion: 'Umhlanga, KZN',
      recommendedShopIds: ['stealth-tuned', 'kar-performance'],
    },
    {
      id: 'mk8-hr-dcc-springs',
      title: '25mm Progressive Sport Springs + DCC Recalibration',
      partBrands: 'H&R / Eibach Pro-Kit',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 9800,
      fitmentHours: 3.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -1.2,
      measurableBenefitLabel: '-25 mm ride height · Sharper turn-in response',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Retains full 15-stage Adaptive Chassis Control (DCC) travel when paired with ODIS ride-height sensor zeroing for SA speed bumps.',
      communitySummary:
        'Closes the factory arch gap without ruining daily comfort in Comfort mode as long as DCC basic settings are recalibrated.',
      ownerUpvotes: 163,
      verifiedOwnerHandle: 'Liam_VAG',
      verifiedOwnerRegion: 'Durbanville, WC',
      recommendedShopIds: ['vag-cafe', 'ats-motorsport'],
    },
  ],

  'toyota-hilux-gd6': [
    {
      id: 'hilux-ome-bp51',
      title: 'BP-51 Internal Bypass 50mm Suspension & Leaf Kit',
      partBrands: 'Old Man Emu (ARB)',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 64500,
      fitmentHours: 5.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 14,
      measurableBenefitLabel: '+50 mm lift · Adjustable rebound/compression',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Tuned for corrugated Richtersveld, Karoo, and Namibian gravel roads while eliminating unladen double-cab rear bounce.',
      communitySummary:
        'Widely regarded by SA Hilux owners as the single biggest ride-comfort and gravel-control transformation available.',
      ownerUpvotes: 312,
      verifiedOwnerHandle: 'Pieter_Karoo4x4',
      verifiedOwnerRegion: 'Pretoria East, GP',
      recommendedShopIds: ['4x4-mega-world'],
    },
    {
      id: 'hilux-alucab-contour',
      title: 'Contour Aluminium Expedition Canopy & Load Drawer Rig',
      partBrands: 'Alu-Cab',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 42900,
      fitmentHours: 3.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 58,
      measurableBenefitLabel: '400 kg static roof load · Positive dust vent',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'No-drill load-bin mounting with integrated positive-pressure air vent keeps Kalahari dust out of recovery and fridge gear.',
      communitySummary:
        'Cape Town-built benchmark canopy that holds 75-80% of its value on the SA second-hand overland market.',
      ownerUpvotes: 289,
      verifiedOwnerHandle: 'Sibusiso_Overland',
      verifiedOwnerRegion: 'Nelspruit, MP',
      recommendedShopIds: ['alu-cab-sa', '4x4-mega-world'],
    },
    {
      id: 'hilux-unichip-x',
      title: 'Unichip X 5-Map Plug-and-Play 1GD-FTV Calibration',
      partBrands: 'Dastek Power Unichip',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 12500,
      fitmentHours: 2.5,
      gainKw: 24,
      gainNm: 85,
      weightDeltaKg: 0.4,
      measurableBenefitLabel: '+24 kW / +85 Nm · Dedicated Caravan Tow & Immobiliser maps',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Includes EGT safety protection for climbing Van Reenen’s Pass with a 2-tonne caravan on 50 ppm SA diesel, plus an anti-theft immobiliser map.',
      communitySummary:
        'Popular because the OEM ECU remains unopened and Map 5 acts as a secondary immobiliser against Gauteng bakkie theft.',
      ownerUpvotes: 241,
      verifiedOwnerHandle: 'Hannes_GD6',
      verifiedOwnerRegion: 'Centurion, GP',
      recommendedShopIds: ['dastek-power'],
    },
    {
      id: 'hilux-pre-filter-snorkel',
      title: 'Safari ARMAX Snorkel + Secondary 30-Micron Diesel Pre-Filter',
      partBrands: 'Safari 4x4 / Flashlube Diesel',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 15900,
      fitmentHours: 3.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 4.5,
      measurableBenefitLabel: 'Water separation + clean roof-level dust intake',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Protects expensive 1GD-FTV piezo injectors from water-contaminated diesel at remote rural pumps and cross-border Mozambique/Botswana stops.',
      communitySummary:
        'Cheap insurance against a R65,000 injector bill when touring outside major metro filling stations.',
      ownerUpvotes: 196,
      verifiedOwnerHandle: 'Annelize_Bushveld',
      verifiedOwnerRegion: 'Polokwane, LP',
      recommendedShopIds: ['4x4-mega-world'],
    },
  ],

  'bmw-m4-comp-demo': [
    {
      id: 'g82-rogue-equal-midpipe',
      title: 'Equal-Length 304 Stainless Single Midpipe (OPF/Resonator Delete)',
      partBrands: 'Rogue Performance / Active Autowerke',
      category: 'Exhaust & Intake',
      estimatedPartsAndFitmentZar: 21500,
      fitmentHours: 2.5,
      gainKw: 8,
      gainNm: 14,
      weightDeltaKg: -5.2,
      measurableBenefitLabel: 'Eliminates S58 rasp · Deep inline-6 exotic pitch',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Retains factory primary cats and OEM exhaust valve control (M Sound button) with zero CEL on SA-spec G82 models.',
      communitySummary:
        'Universally voted the single best acoustic upgrade for the S58 engine - turns the tinny mid-range bark into a clean straight-six howl.',
      ownerUpvotes: 206,
      verifiedOwnerHandle: 'Tariq_G82',
      verifiedOwnerRegion: 'Sandton, GP',
      recommendedShopIds: ['rogue-performance', 'race-sa'],
    },
    {
      id: 'g82-eventuri-intake',
      title: 'Twin Carbon-Kevlar Sealed Intake System',
      partBrands: 'Eventuri',
      category: 'Exhaust & Intake',
      estimatedPartsAndFitmentZar: 54900,
      fitmentHours: 2.0,
      gainKw: 11,
      gainNm: 16,
      weightDeltaKg: -1.8,
      measurableBenefitLabel: '+11 kW dyno-verified · +40% filter surface area',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Reduces turbocharger wastegate duty cycle in thin Johannesburg air while showcasing motorsport carbon weave.',
      communitySummary:
        'A staple at Cars & Coffee Sandton and Kyalami M-festivals - audible twin-turbo induction surge with OEM-grade fitment.',
      ownerUpvotes: 174,
      verifiedOwnerHandle: 'M_Division_CPT',
      verifiedOwnerRegion: 'Sea Point, WC',
      recommendedShopIds: ['race-sa'],
    },
    {
      id: 'g82-kw-has-kit',
      title: 'Height-Adjustable Spring (HAS) Kit for Adaptive M Suspension',
      partBrands: 'KW Suspensions',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 26800,
      fitmentHours: 4.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.6,
      measurableBenefitLabel: '10-25 mm front/rear drop · Retains M electronic dampers',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Dials out the G82 front-arch gap while preserving Comfort damper compliance over expansion joints on the N1 and M1.',
      communitySummary:
        'Pairs seamlessly with 12mm/15mm hub-centric spacers for an M4 CS stance without sacrificing daily ground clearance.',
      ownerUpvotes: 158,
      verifiedOwnerHandle: 'Deon_Kyalami',
      verifiedOwnerRegion: 'Waterfall, GP',
      recommendedShopIds: ['race-sa', 'evo2-motorsport'],
    },
    {
      id: 'g82-endless-mx72-pads',
      title: 'Low-Dust Fast-Road & Track Brake Pad Set + RBF660 Fluid',
      partBrands: 'Endless MX72 Plus / Motul',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 15400,
      fitmentHours: 2.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0,
      measurableBenefitLabel: '50-700°C operating window · -65% brake squeal & dust',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Eliminates the notorious OEM M-Compound low-speed traffic squeal while surviving 260 km/h braking into Kyalami Crowthorne corner.',
      communitySummary:
        'Saves forged 826M wheels from corrosive brown brake dust and holds a rock-solid pedal on hot Gauteng track days.',
      ownerUpvotes: 189,
      verifiedOwnerHandle: 'Shaan_S58',
      verifiedOwnerRegion: 'Bedfordview, GP',
      recommendedShopIds: ['evo2-motorsport', 'ats-motorsport'],
    },
  ],

  'porsche-911-gt3-992': [
    {
      id: 'gt3-akrapovic-slipon',
      title: 'Slip-On Race Line Titanium Rear Silencer',
      partBrands: 'Akrapovič',
      category: 'Exhaust & Intake',
      estimatedPartsAndFitmentZar: 128000,
      fitmentHours: 3.5,
      gainKw: 7,
      gainNm: 11,
      weightDeltaKg: -8.7,
      measurableBenefitLabel: '-8.7 kg behind rear axle · 9,000 RPM RSR pitch',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Sheds unsprung/rear-overhang mass and sharpens throttle response up to 9,000 RPM without drone at 120 km/h cruise.',
      communitySummary:
        'Most coveted 992 GT3 acoustic upgrade in the SA Porsche Club paddock - retains factory valve logic.',
      ownerUpvotes: 132,
      verifiedOwnerHandle: 'GT3_Kyalami',
      verifiedOwnerRegion: 'Bryanston, GP',
      recommendedShopIds: ['race-sa', 'evo2-motorsport'],
    },
    {
      id: 'gt3-manthey-geo-pads',
      title: 'Manthey-Spec Fast-Track Kinematics, Braided Lines & Endless N39S Pads',
      partBrands: 'Evolution 2 / Endless / Goodridge',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 28900,
      fitmentHours: 4.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.4,
      measurableBenefitLabel: '-1.8s at Kyalami GP · Even Cup 2 outer-shoulder wear',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Increases front negative camber to -2.4° using factory shims on the 992 double-wishbone front axle, doubling Michelin Cup 2 outer-edge life.',
      communitySummary:
        'Unlocks the true front-end bite of the 992 GT3 double-wishbone suspension without buying a single non-OEM suspension arm.',
      ownerUpvotes: 164,
      verifiedOwnerHandle: 'Francois_992',
      verifiedOwnerRegion: 'Stellenbosch, WC',
      recommendedShopIds: ['evo2-motorsport'],
    },
    {
      id: 'gt3-xpel-track-ppf',
      title: 'Full-Body Track-Pack Self-Healing PPF + Double Rear-Arch Armour',
      partBrands: 'XPEL Ultimate Plus 10-Mil',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 69500,
      fitmentHours: 16.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 1.8,
      measurableBenefitLabel: '10-mil heavy-impact protection · Preserves DrivePlan resale',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Protects wide 992 rear haunches and CFRP bonnet vents from sticky semi-slick stone rash on Franschhoek Pass and Kyalami.',
      communitySummary:
        'Considered mandatory before taking delivery by almost every SA GT-car buyer.',
      ownerUpvotes: 147,
      verifiedOwnerHandle: 'Vinesh_RS',
      verifiedOwnerRegion: 'Umhlanga Ridge, KZN',
      recommendedShopIds: ['xpel-sa', 'race-sa'],
    },
    {
      id: 'gt3-girodisc-rotors',
      title: '2-Piece Floating Slotted Iron Rotor Conversion (PCCB Saver)',
      partBrands: 'GiroDisc / AP Racing',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 52000,
      fitmentHours: 2.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0,
      measurableBenefitLabel: '72 curved cooling vanes · Protects R380k PCCB discs',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Popular among PCCB-equipped SA GT3 owners who store their ceramic discs pristine for resale and run slotted iron discs on track.',
      communitySummary:
        'Pays for itself in a single season of Porsche Club SA time trials.',
      ownerUpvotes: 118,
      verifiedOwnerHandle: 'Cobus_Track911',
      verifiedOwnerRegion: 'Midstream, GP',
      recommendedShopIds: ['evo2-motorsport', 'ats-motorsport'],
    },
  ],

  'ford-ranger-nextgen': [
    {
      id: 'ranger-intercooler-chargepipes',
      title: 'High-Capacity Front Intercooler & Hard Charge-Pipe Kit',
      partBrands: 'Process West / Wagner Tuning',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 27900,
      fitmentHours: 4.0,
      gainKw: 14,
      gainNm: 32,
      weightDeltaKg: 3.1,
      measurableBenefitLabel: '-21°C intake temp under dune/towing boost',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Replaces plastic boost pipes prone to heat expansion and keeps V6 diesel & Raptor 3.0T EcoBoost cool in 38°C Northern Cape dunes.',
      communitySummary:
        'Top reliability + sustained-power upgrade for Silverton-built Wildtrak V6 and Raptor owners.',
      ownerUpvotes: 224,
      verifiedOwnerHandle: 'Gareth_P703',
      verifiedOwnerRegion: 'Fourways, GP',
      recommendedShopIds: ['4x4-mega-world', 'stealth-tuned'],
    },
    {
      id: 'ranger-arb-summit-mk2',
      title: 'Summit MKII SmartBar / Steel Bullbar & Underbody Bash Plates',
      partBrands: 'ARB 4x4 Accessories',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 49500,
      fitmentHours: 6.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 64,
      measurableBenefitLabel: 'ADAS radar & 360° camera compatible · Winch ready',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Crash-tested airbag pulse compatibility and full retention of Next-Gen Ranger Adaptive Cruise radar and front parking sensors.',
      communitySummary:
        'Cleanest integration with the C-clamp Matrix LED headlamps and factory safety suite.',
      ownerUpvotes: 198,
      verifiedOwnerHandle: 'Thabo_WildtrakV6',
      verifiedOwnerRegion: 'Bloemfontein, FS',
      recommendedShopIds: ['4x4-mega-world'],
    },
    {
      id: 'ranger-long-range-tank',
      title: '140-Litre Aluminised Steel Long-Range Replacement Fuel Tank',
      partBrands: 'ARB Frontier / Long Ranger',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 24800,
      fitmentHours: 3.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 26,
      measurableBenefitLabel: '+60 L capacity · ~1,250+ km touring range',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Solves the Ranger Raptor 3.0 V6 petrol range limitation across the Richtersveld, Transkei, and Botswana pans.',
      communitySummary:
        'Mounts entirely in the OEM tank cavity while leaving the full-size spare wheel in place.',
      ownerUpvotes: 267,
      verifiedOwnerHandle: 'Dirk_RaptorSA',
      verifiedOwnerRegion: 'Bellville, WC',
      recommendedShopIds: ['4x4-mega-world', 'alu-cab-sa'],
    },
    {
      id: 'ranger-dastek-v6-tune',
      title: 'Switchable Multi-Map Towing & Throttle Response Calibration',
      partBrands: 'Dastek Unichip X / Stealth Tuned',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 13900,
      fitmentHours: 2.5,
      gainKw: 26,
      gainNm: 75,
      weightDeltaKg: 0.4,
      measurableBenefitLabel: '+26 kW / +75 Nm · Smoother 10R80/10R60 gear holding',
      warrantyImpact: 'Drivetrain Plan Risk',
      saFuelAndAltitudeNote:
        'Reduces 10-speed automatic gear hunting on long N3 climbs when towing heavy double-axle boats or off-road trailers.',
      communitySummary:
        'Delivers effortless low-RPM torque from 1,600 RPM without smoky diesel mapping.',
      ownerUpvotes: 171,
      verifiedOwnerHandle: 'Marius_V6',
      verifiedOwnerRegion: 'eMalahleni, MP',
      recommendedShopIds: ['dastek-power', 'stealth-tuned'],
    },
  ],

  'suzuki-swift-sa': [
    {
      id: 'swift-ultralight-wheels',
      title: '15" / 17" Flow-Formed Lightweight Alloy Wheel Set',
      partBrands: 'OZ Ultraleggera / Lenso Project-D',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 14900,
      fitmentHours: 1.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -8.8,
      measurableBenefitLabel: '-2.2 kg unsprung mass/corner · Crisper steering',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'On a sub-970 kg Swift or Swift Sport, trimming rotational mass sharpens Highveld acceleration without touching engine warranty.',
      communitySummary:
        'Favourite SA Swift club mod - noticeably livelier throttle pick-up and pothole resilience with 195/55 or 205/45 tyres.',
      ownerUpvotes: 184,
      verifiedOwnerHandle: 'Keenan_ZC33S',
      verifiedOwnerRegion: 'Roodepoort, GP',
      recommendedShopIds: ['ats-motorsport'],
    },
    {
      id: 'swift-hr-springs-swaybar',
      title: '30mm Progressive Lowering Springs & Rear Anti-Roll Bar',
      partBrands: 'H&R / Whiteline',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 8900,
      fitmentHours: 3.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 1.2,
      measurableBenefitLabel: '-30 mm CoG drop · Neutral lift-off rotation',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Tames highway crosswind wander on coastal N2 stretches while turning the lightweight chassis into a giant-killer on mountain passes.',
      communitySummary:
        'Budget-friendly handling package that keeps daily ride quality compliant.',
      ownerUpvotes: 162,
      verifiedOwnerHandle: 'Nadia_SwiftSport',
      verifiedOwnerRegion: 'Somerset West, WC',
      recommendedShopIds: ['ats-motorsport', 'kar-performance'],
    },
    {
      id: 'swift-ds2500-braided',
      title: 'Fast-Road Brake Pads, Braided Lines & RBF600 Fluid Pack',
      partBrands: 'Ferodo DS2500 / HEL Performance',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 6800,
      fitmentHours: 2.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.3,
      measurableBenefitLabel: 'Zero pedal fade on gymkhana & Red Star Raceway days',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Because the Swift weighs under a tonne, upgraded pads and fluid let you out-brake cars with triple the power all afternoon.',
      communitySummary:
        'Must-do prep before entering Suzuki club track days at Zwartkops or Dezzi.',
      ownerUpvotes: 149,
      verifiedOwnerHandle: 'Tshepo_Gymkhana',
      verifiedOwnerRegion: 'Benoni, GP',
      recommendedShopIds: ['ats-motorsport'],
    },
    {
      id: 'swift-sport-intake-catback',
      title: 'Silicone Induction Intake & 63mm Stainless Touring Cat-Back',
      partBrands: 'Monster Sport / Rogue Performance',
      category: 'Exhaust & Intake',
      estimatedPartsAndFitmentZar: 11800,
      fitmentHours: 2.5,
      gainKw: 6,
      gainNm: 14,
      weightDeltaKg: -3.5,
      measurableBenefitLabel: '+6 kW / +14 Nm (1.4T Boosterjet) · Deep sporty note',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Resonated centre section prevents 120 km/h highway drone on daily commutes while waking up the quiet factory tailpipes.',
      communitySummary:
        'Gives the Swift Sport the hot-hatch character it lacked from the showroom floor.',
      ownerUpvotes: 171,
      verifiedOwnerHandle: 'Dylan_Boosterjet',
      verifiedOwnerRegion: 'Durban North, KZN',
      recommendedShopIds: ['rogue-performance', 'kar-performance'],
    },
  ],

  'toyota-corolla-cross-demo': [
    {
      id: 'ccross-ceramic-solar-film',
      title: 'Nano-Ceramic Solar Heat-Rejection Smash & Grab + PPF Bonnet Kit',
      partBrands: 'XPEL Prime XR / Llumar',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 11500,
      fitmentHours: 4.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0.9,
      measurableBenefitLabel: '88% IR heat rejection · Lower hybrid A/C compressor load',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Reducing cabin heat soak in SA summer allows the 1.8 Hybrid system to stay in EV engine-off mode longer in stop-start traffic.',
      communitySummary:
        'Combines urban smash-and-grab security with measurable urban hybrid fuel savings (~0.3 L/100km in peak summer).',
      ownerUpvotes: 193,
      verifiedOwnerHandle: 'Sipho_HybridXR',
      verifiedOwnerRegion: 'Midrand, GP',
      recommendedShopIds: ['xpel-sa'],
    },
    {
      id: 'ccross-dba-brake-upgrade',
      title: 'Street Series T2 Bi-Symmetrical Slotted Rotors & Low-Dust Ceramic Pads',
      partBrands: 'DBA Australia / Bendix',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 7900,
      fitmentHours: 2.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.6,
      measurableBenefitLabel: 'Firmer emergency bite after regen-to-friction handoff',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Clears surface glaze that builds up on lightly used hybrid friction discs during wet Gauteng storm braking.',
      communitySummary:
        'Popular 60,000 km replacement upgrade over standard dealer rotors at a lower total cost.',
      ownerUpvotes: 128,
      verifiedOwnerHandle: 'Priya_CrossXR',
      verifiedOwnerRegion: 'Westville, KZN',
      recommendedShopIds: ['ats-motorsport'],
    },
    {
      id: 'ccross-eibach-stabiliser',
      title: 'Comfort-Rated Touring Springs & Rear Chassis Brace',
      partBrands: 'Eibach / Ultra Racing',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 9200,
      fitmentHours: 3.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 2.1,
      measurableBenefitLabel: 'Flatter cornering body roll · Preserves 161 mm urban clearance',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Reduces torsion-beam rear axle unsettledness over mid-corner bumps on regional SA tar roads.',
      communitySummary:
        'Tightens highway lane-change composure for family road trips without harshness.',
      ownerUpvotes: 104,
      verifiedOwnerHandle: 'Craig_Prospecton',
      verifiedOwnerRegion: 'Table View, WC',
      recommendedShopIds: ['ats-motorsport'],
    },
    {
      id: 'ccross-lightweight-eco-wheels',
      title: '17" Downsized Flow-Formed Touring Wheel & Quiet Touring Tyre Setup',
      partBrands: 'TSW / Michelin Primacy 4+',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 18400,
      fitmentHours: 1.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -6.4,
      measurableBenefitLabel: '-2.5 dBA road roar · Cushioned 60-profile pothole sidewall',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Many XR owners step from 18" alloys down to forged/flow-formed 17" rims to survive post-rain Gauteng potholes unscathed.',
      communitySummary:
        'Noticeably quieter cabin on coarse chip-seal N1/N3 tarmac and cheaper tyre replacements.',
      ownerUpvotes: 142,
      verifiedOwnerHandle: 'Lindiwe_GP',
      verifiedOwnerRegion: 'Randburg, GP',
      recommendedShopIds: ['ats-motorsport'],
    },
  ],

  'vw-polo-gti-modified': [
    {
      id: 'polo-is38-hybrid-kit',
      title: 'OEM+ IS38 Golf R Turbocharger Retrofit & Stage 3 95 RON Tune',
      partBrands: 'IHI OEM IS38 / Stealth Tuned',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 38500,
      fitmentHours: 6.5,
      gainKw: 65,
      gainNm: 110,
      weightDeltaKg: 1.2,
      measurableBenefitLabel: '~235-245 wKW on Reef dyno · Pulls cleanly to 6,600 RPM',
      warrantyImpact: 'Drivetrain Plan Risk',
      saFuelAndAltitudeNote:
        'Mapped for 95 RON pump map + optional octane-booster/E20 track map for Tarlton & Red Star events.',
      communitySummary:
        'The legendary SA giant-killer recipe on the AW 2.0 TSI Polo GTI - embarrasses supercars from 60-200 km/h.',
      ownerUpvotes: 276,
      verifiedOwnerHandle: 'Yusuf_AW20TSI',
      verifiedOwnerRegion: 'Lenasia, GP',
      recommendedShopIds: ['stealth-tuned', 'kar-performance', 'vag-cafe'],
    },
    {
      id: 'polo-bilstein-b14',
      title: 'B14 PSS Monotube Height-Adjustable Coilover Suspension',
      partBrands: 'Bilstein',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 24900,
      fitmentHours: 4.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -2.5,
      measurableBenefitLabel: 'Eliminates FWD wheel-hop · Track-tested Nürburgring valving',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Pairs with a dogbone pendulum mount insert to put 450+ Nm cleanly onto South African tarmac without axle tramp.',
      communitySummary:
        'Gold-standard fast-road coilover in the local VAG community - rebuildable and never crashy.',
      ownerUpvotes: 192,
      verifiedOwnerHandle: 'Marco_PoloTrack',
      verifiedOwnerRegion: 'Boksburg, GP',
      recommendedShopIds: ['vag-cafe', 'ats-motorsport'],
    },
    {
      id: 'polo-dba-ds2500-brakes',
      title: '312mm T3 4000 Slotted Rotors, DS2500 Pads & RS3 Cooling Ducts',
      partBrands: 'DBA / Ferodo / Audi OEM',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 11400,
      fitmentHours: 2.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.5,
      measurableBenefitLabel: '-85°C peak disc temp via clip-on Audi RS3 control-arm ducts',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Clever OEM+ trick using genuine Audi control-arm air guides to channel cooling air directly onto the Polo GTI inner rotor face.',
      communitySummary:
        'Best rand-for-rand brake stamina upgrade before jumping to a 4-pot big brake kit.',
      ownerUpvotes: 211,
      verifiedOwnerHandle: 'Kieran_Zwartkops',
      verifiedOwnerRegion: 'Pretoria North, GP',
      recommendedShopIds: ['vag-cafe', 'ats-motorsport'],
    },
    {
      id: 'polo-rogue-downpipe-catback',
      title: 'Ceramic-Coated High-Flow Catted Downpipe & 76mm Valved Cat-Back',
      partBrands: 'Rogue Performance SA',
      category: 'Exhaust & Intake',
      estimatedPartsAndFitmentZar: 22800,
      fitmentHours: 3.5,
      gainKw: 18,
      gainNm: 38,
      weightDeltaKg: -4.1,
      measurableBenefitLabel: '-140°C turbine EGT · Zero cabin drone with valve closed',
      warrantyImpact: 'Drivetrain Plan Risk',
      saFuelAndAltitudeNote:
        '200-cell Euro-grade sports catalyst keeps exhaust smell civil in basement parking while freeing EA888 spool.',
      communitySummary:
        'Locally fabricated in Edenvale with lifetime weld warranty and crisp DSG shift acoustics.',
      ownerUpvotes: 185,
      verifiedOwnerHandle: 'ashwin_boost',
      verifiedOwnerRegion: 'Edenvale, GP',
      recommendedShopIds: ['rogue-performance', 'kar-performance'],
    },
  ],

  'hyundai-tucson-2025': [
    {
      id: 'tucson-unichip-crdi',
      title: '2.0 CRDi Plug-and-Play Multi-Map Torque & Economy Calibration',
      partBrands: 'Dastek Power Unichip X',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 11900,
      fitmentHours: 2.5,
      gainKw: 21,
      gainNm: 68,
      weightDeltaKg: 0.4,
      measurableBenefitLabel: '+21 kW / +68 Nm · -0.5 L/100km open-road cruise',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Optimised for 50 ppm SA diesel to boost effortless 8-speed automatic overtaking on single-carriageway N-routes.',
      communitySummary:
        'Favourite long-distance cruiser upgrade for Tucson 2.0D N-Line owners towing trailers to the coast.',
      ownerUpvotes: 134,
      verifiedOwnerHandle: 'Johan_NLineAWD',
      verifiedOwnerRegion: 'Centurion, GP',
      recommendedShopIds: ['dastek-power'],
    },
    {
      id: 'tucson-eibach-pro-lift',
      title: 'Pro-Lift-Kit +25mm All-Road Touring Springs',
      partBrands: 'Eibach',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 10800,
      fitmentHours: 3.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 1.6,
      measurableBenefitLabel: '+25 mm ground clearance (206 mm total) for reserve gravel',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Gives the AWD N-Line genuine Kruger Park, Drakensberg, and Cederberg gravel-road belly clearance without altering HTRAC geometry.',
      communitySummary:
        'Pairs brilliantly with 235/55 R19 all-weather SUV tyres for family holiday versatility.',
      ownerUpvotes: 119,
      verifiedOwnerHandle: 'Mbali_Touring',
      verifiedOwnerRegion: 'Bryanston, GP',
      recommendedShopIds: ['ats-motorsport'],
    },
    {
      id: 'tucson-dba-tow-brakes',
      title: 'Heavy-Duty Slotted Touring Rotors & High-Friction SUV Pads',
      partBrands: 'DBA T2 / Ferodo Premier Eco',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 8600,
      fitmentHours: 2.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0,
      measurableBenefitLabel: 'Consistent brake torque descending Sir Lowry’s & Outeniqua Pass',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Prevents front rotor warping when descending steep escarpment passes fully loaded with family luggage.',
      communitySummary:
        'Smart preventative upgrade at first pad change.',
      ownerUpvotes: 97,
      verifiedOwnerHandle: 'Andre_GardenRoute',
      verifiedOwnerRegion: 'George, WC',
      recommendedShopIds: ['ats-motorsport'],
    },
    {
      id: 'tucson-xpel-front-tint',
      title: 'Gloss Black N-Line Trim PPF + Ceramic UV Family Glazing',
      partBrands: 'XPEL SA',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 16500,
      fitmentHours: 5.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 1.0,
      measurableBenefitLabel: 'Protects dark-chrome Parametric grille from N1 stone chips',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Dark chrome N-Line front grilles are expensive to replace if stone-chipped - self-healing film keeps the nose showroom fresh.',
      communitySummary:
        'High ROI cosmetic protection on Hyundai’s flagship SUV styling.',
      ownerUpvotes: 112,
      verifiedOwnerHandle: 'Nomsa_NLine',
      verifiedOwnerRegion: 'Waterfall, GP',
      recommendedShopIds: ['xpel-sa'],
    },
  ],

  'ducati-panigale-v4s': [
    {
      id: 'v4s-akrapovic-upmap',
      title: 'Titanium Underbelly Racing Exhaust + Dedicated Desmosedici UpMap',
      partBrands: 'Akrapovič / Termignoni UpMap',
      category: 'Exhaust & Intake',
      estimatedPartsAndFitmentZar: 96500,
      fitmentHours: 5.0,
      gainKw: 10,
      gainNm: 9,
      weightDeltaKg: -5.5,
      measurableBenefitLabel: '+10 kW · -5.5 kg · Much cooler under-seat rider temps',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Removing the heat-soaking Euro catalytic collector dramatically cuts inner-thigh heat in SA summer traffic and unlocks smooth 95 RON fueling.',
      communitySummary:
        'Transforms both the MotoGP soundtrack and rider thermal comfort on warm Western Cape & Gauteng rides.',
      ownerUpvotes: 168,
      verifiedOwnerHandle: 'Luca_V4S',
      verifiedOwnerRegion: 'Constantia, WC',
      recommendedShopIds: ['superbike-solutions'],
    },
    {
      id: 'v4s-brembo-corsa-corta',
      title: '19RCS Corsa Corta Master Cylinder + Z04 Sintered Endurance Pads',
      partBrands: 'Brembo Racing',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 14200,
      fitmentHours: 1.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.2,
      measurableBenefitLabel: '3 bite-point modes (N/S/R) · Zero lever creep at 295 km/h',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Rock-solid two-finger modulation braking from 290+ km/h down the Kyalami main straight into Turn 1.',
      communitySummary:
        'Favourite control-feel upgrade among SA A-group track-day riders.',
      ownerUpvotes: 143,
      verifiedOwnerHandle: 'Zane_KyalamiBike',
      verifiedOwnerRegion: 'lonehill, GP',
      recommendedShopIds: ['trac-mac', 'superbike-solutions'],
    },
    {
      id: 'v4s-rizoma-rearsets-guard',
      title: 'CNC Billet Adjustable Rearsets & FIM Front Brake Lever Guard',
      partBrands: 'Ducati by Rizoma / Spider',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 21800,
      fitmentHours: 2.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.6,
      measurableBenefitLabel: 'GP/Road shift reversible · Mandatory MSA track-day guard',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Knurled billet pegs prevent boot slip in wet coastal drizzle and allow quick GP-shift conversion for Killarney or Red Star.',
      communitySummary:
        'Jewel-like CNC finish with direct Ducati Quick Shift (DQS) sensor compatibility.',
      ownerUpvotes: 126,
      verifiedOwnerHandle: 'Marco_DesmoSA',
      verifiedOwnerRegion: 'Bedfordview, GP',
      recommendedShopIds: ['superbike-solutions', 'trac-mac'],
    },
    {
      id: 'v4s-puig-rad-guards',
      title: 'R-Racer Tall Bubble Screen + Dual Oil/Water Radiator Stone Guards',
      partBrands: 'Puig / Evotech Performance',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 6900,
      fitmentHours: 1.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0.4,
      measurableBenefitLabel: 'Prevents R28,000 lower oil-cooler puncture from road grit',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'The V4 lower oil cooler sits directly behind the front slick/hypersport tyre - Evotech hex mesh is non-negotiable on loose SA chip-seal tar.',
      communitySummary:
        'First-day purchase for every Panigale V4 leaving the dealership.',
      ownerUpvotes: 194,
      verifiedOwnerHandle: 'Gavin_Killarney',
      verifiedOwnerRegion: 'Durbanville, WC',
      recommendedShopIds: ['trac-mac', 'superbike-solutions'],
    },
  ],

  'bmw-r1300gs-demo': [
    {
      id: 'gs1300-crashbars-bashplate',
      title: 'Upper/Lower Stainless Crash Bar Cage & 4mm Rally Sump Guard',
      partBrands: 'Outback Motortek / Touratech',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 23500,
      fitmentHours: 3.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 7.8,
      measurableBenefitLabel: 'Protects magnesium Boxer heads on Baviaanskloof & Sani Pass',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Engineered around the 1,300cc ShiftCam cylinder geometry so valve-cover servicing remains unobstructed.',
      communitySummary:
        'Essential protection before pointing an R 1300 GS down Tankwa Karoo or Lesotho rocky passes.',
      ownerUpvotes: 238,
      verifiedOwnerHandle: 'Schalk_KarooGS',
      verifiedOwnerRegion: 'Paarl, WC',
      recommendedShopIds: ['flying-brick'],
    },
    {
      id: 'gs1300-denali-cansmart',
      title: 'D7 Pro Auxiliary Trail Lights + Plug-and-Play CANsmart Controller',
      partBrands: 'Denali Electronics / HEX ezCAN',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 19800,
      fitmentHours: 2.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 1.5,
      measurableBenefitLabel: '23,000 lumens · Controlled natively via BMW Wonder Wheel',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Pairs with South African-developed HEX ezCAN/CANsmart logic - zero wire splicing, zero CAN-bus faults, and high-visibility amber daytime running pods.',
      communitySummary:
        'Dramatically improves kudu/livestock visibility at dusk and commuter conspicuity on the N1.',
      ownerUpvotes: 215,
      verifiedOwnerHandle: 'Werner_AdvSA',
      verifiedOwnerRegion: 'Centurion, GP',
      recommendedShopIds: ['flying-brick'],
    },
    {
      id: 'gs1300-akrapovic-ece',
      title: 'Dual-Outlet Titanium Slip-On Silencer with Carbon End-Cap (ECE)',
      partBrands: 'Akrapovič',
      category: 'Exhaust & Intake',
      estimatedPartsAndFitmentZar: 24900,
      fitmentHours: 1.0,
      gainKw: 2,
      gainNm: 4,
      weightDeltaKg: -1.9,
      measurableBenefitLabel: '-1.9 kg · Richer boxer pulse without touring helmet fatigue',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Direct bolt-on compatible with factory Vario and aluminium pannier frames.',
      communitySummary:
        'Refined deeper boxer thrum that won’t fatigue rider or pillion on a 900 km day from Joburg to Cape Town.',
      ownerUpvotes: 149,
      verifiedOwnerHandle: 'Rob_Motorrad',
      verifiedOwnerRegion: 'Kloof, KZN',
      recommendedShopIds: ['superbike-solutions', 'flying-brick'],
    },
    {
      id: 'gs1300-barkbusters-risers',
      title: 'Aluminium Backbone Handguards & 25mm Standing Enduro Bar Risers',
      partBrands: 'Barkbusters / Wunderlich',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 6400,
      fitmentHours: 1.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0.7,
      measurableBenefitLabel: 'Natural standing ergonomics · Saves clutch/brake perches in sand',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Replaces the plastic factory brush guards that snap on a stationary gravel drop.',
      communitySummary:
        'Simple 1-hour fitment that saves a ride-ending broken lever 200 km from the nearest tar road.',
      ownerUpvotes: 204,
      verifiedOwnerHandle: 'Jacques_Cederberg',
      verifiedOwnerRegion: 'Claremont, WC',
      recommendedShopIds: ['flying-brick', 'trac-mac'],
    },
  ],

  'yamaha-r1m-preowned': [
    {
      id: 'r1m-scproject-woolich',
      title: 'Titanium 3/4 Link-Pipe Exhaust + Woolich Racing Dyno ECU Flash',
      partBrands: 'SC-Project CR-T / Woolich Racing',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 32500,
      fitmentHours: 4.5,
      gainKw: 9,
      gainNm: 10,
      weightDeltaKg: -6.1,
      measurableBenefitLabel: '+9 kW · Unlocks smooth low-RPM throttle & MotoGP CP4 roar',
      warrantyImpact: 'Drivetrain Plan Risk',
      saFuelAndAltitudeNote:
        'Eliminates aggressive Euro-emissions fuel-cut snatch on corner entry and maps cylinder AFR accurately for SA 95 RON.',
      communitySummary:
        'Turns the crossplane R1M into arguably the best-sounding motorcycle on any South African race circuit.',
      ownerUpvotes: 187,
      verifiedOwnerHandle: 'Brad_CP4',
      verifiedOwnerRegion: 'Somerset West, WC',
      recommendedShopIds: ['superbike-solutions'],
    },
    {
      id: 'r1m-gbracing-covers',
      title: 'FIM-Approved Secondary Engine Case Cover Set & Paddock Bobbins',
      partBrands: 'GB Racing UK',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 6200,
      fitmentHours: 1.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0.8,
      measurableBenefitLabel: '60% long-glass-nylon abrasion protection · MSA race legal',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Required for MSA club racing and prevents magnesium cover oil leaks in a low-side slide.',
      communitySummary:
        'Clean bolt-over protection trusted by every national superbike team.',
      ownerUpvotes: 152,
      verifiedOwnerHandle: 'Kyle_RedStarR1',
      verifiedOwnerRegion: 'Boksburg, GP',
      recommendedShopIds: ['trac-mac', 'superbike-solutions'],
    },
    {
      id: 'r1m-braided-sbs-master',
      title: 'ABS-Delete / Direct Braided Steel Brake Lines + SBS Dual-Carbon Pads',
      partBrands: 'HEL Performance / SBS Racing',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 8900,
      fitmentHours: 3.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.9,
      measurableBenefitLabel: 'Eliminates R1 OEM rubber-line lever sponge under hot laps',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Addresses the well-known R1 rubber front hose expansion in 32°C SA track sessions.',
      communitySummary:
        'Restores razor-sharp front brake lever consistency lap after lap.',
      ownerUpvotes: 169,
      verifiedOwnerHandle: 'Shaun_1000cc',
      verifiedOwnerRegion: 'Pinetown, KZN',
      recommendedShopIds: ['superbike-solutions', 'trac-mac'],
    },
    {
      id: 'r1m-520-chain-kit',
      title: '520 Pitch ERV7 Race Chain & Hard-Anodised Quick-Change Sprocket Kit',
      partBrands: 'DID ERV7 / Renthal',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 6800,
      fitmentHours: 1.5,
      gainKw: 2,
      gainNm: 0,
      weightDeltaKg: -1.4,
      measurableBenefitLabel: '-1 tooth front / +1 rear gearing for punchier corner exit',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Tailors tall factory 1st/2nd gearing nicely for tighter technical SA circuits like Zwartkops and Killarney.',
      communitySummary:
        'Reduces driveline friction and puts the CP4 right in the meat of its torque band.',
      ownerUpvotes: 131,
      verifiedOwnerHandle: 'Damon_R1M',
      verifiedOwnerRegion: 'Milnerton, WC',
      recommendedShopIds: ['trac-mac'],
    },
  ],

  'volvo-ex30-ev': [
    {
      id: 'ex30-xpel-ceramic-ppf',
      title: 'XR Plus Nano-Ceramic Solar Glazing (Incl. Panoramic Roof) + Front PPF',
      partBrands: 'XPEL South Africa',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 21500,
      fitmentHours: 6.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 1.2,
      measurableBenefitLabel: '-4.5°C parked cabin temp · +12-18 km summer EV range retention',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Because the EX30 panoramic glass roof has no mechanical sunblind, high-IR ceramic film is essential under intense Highveld UV and reduces HVAC battery drain.',
      communitySummary:
        'Voted the #1 quality-of-life and range-preserving mod by South African EX30 owners.',
      ownerUpvotes: 176,
      verifiedOwnerHandle: 'Claire_EX30',
      verifiedOwnerRegion: 'Rosebank, GP',
      recommendedShopIds: ['xpel-sa'],
    },
    {
      id: 'ex30-aero-forged-19',
      title: '19" Lightweight Aero-Ring Forged Wheel Set (EV Load-Rated)',
      partBrands: 'OZ Aero-E / Rotiform Aero',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 34800,
      fitmentHours: 1.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -10.4,
      measurableBenefitLabel: '-2.6 kg/corner · -0.7 kWh/100km N1 highway consumption',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Reduces rotational inertia and aerodynamic wheel-arch turbulence on long N1/N3 GridCars DC fast-charge legs.',
      communitySummary:
        'Sharpens ride compliance over 20" Ultra wheels while adding real open-road range.',
      ownerUpvotes: 118,
      verifiedOwnerHandle: 'Lunga_EVSA',
      verifiedOwnerRegion: 'Century City, WC',
      recommendedShopIds: ['ats-motorsport', 'race-sa'],
    },
    {
      id: 'ex30-eibach-prokit-ev',
      title: 'Pro-Kit EV Axle-Load Progressive Lowering Springs (-25mm)',
      partBrands: 'Eibach Germany (Heico-Spec)',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 11200,
      fitmentHours: 3.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.5,
      measurableBenefitLabel: '-25 mm stance · Tames squat under instant 3.6s/5.3s EV launch',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Specifically spring-rated for battery pack kerb mass so rear bump-stops aren’t engaged over SA dips.',
      communitySummary:
        'Controls rear-end squat under full electric torque and improves high-speed stability.',
      ownerUpvotes: 94,
      verifiedOwnerHandle: 'Henrik_ScandiEV',
      verifiedOwnerRegion: 'Pretoria East, GP',
      recommendedShopIds: ['ats-motorsport'],
    },
    {
      id: 'ex30-regen-corrosion-pads',
      title: 'EV Galvanised Low-Corrosion Brake Pads & High-Boiling DOT 5.1 Fluid',
      partBrands: 'Brembo EV Beyond / Textar epad',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 5900,
      fitmentHours: 1.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0,
      measurableBenefitLabel: 'Rust-resistant backing plates for one-pedal regen driving',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Coastal Cape Town & Durban salt air corrodes under-used EV friction brakes; Brembo EV pads prevent stiction and squeak.',
      communitySummary:
        'Smart coastal ownership upgrade for silent, corrosion-free braking.',
      ownerUpvotes: 89,
      verifiedOwnerHandle: 'Taryn_UmhlangaEV',
      verifiedOwnerRegion: 'Umhlanga, KZN',
      recommendedShopIds: ['ats-motorsport'],
    },
  ],

  'audi-q8-phev': [
    {
      id: 'q8-cete-air-module',
      title: 'Active Air Suspension App-Controlled Lowering & Show-Mode Module',
      partBrands: 'CETE Automotive / ABT',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 24900,
      fitmentHours: 2.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0.3,
      measurableBenefitLabel: 'Custom -15 to -35 mm Dynamic profile via smartphone Bluetooth',
      warrantyImpact: 'Grey-Zone (Dealer Discretion)',
      saFuelAndAltitudeNote:
        'Plug-and-play inline harness automatically reverts to OEM Allroad height above 70 km/h or on steep Sandton driveway ramps.',
      communitySummary:
        'Gives the Q8 55 TFSI e an RS Q8 stance in Dynamic mode while keeping full Lift clearance at the touch of a button.',
      ownerUpvotes: 136,
      verifiedOwnerHandle: 'Zaid_QuattroSA',
      verifiedOwnerRegion: 'Hyde Park, GP',
      recommendedShopIds: ['vag-cafe', 'race-sa'],
    },
    {
      id: 'q8-abt-30tfsi-aec',
      title: 'Auxiliary Engine Control (AEC) 3.0 TFSI V6 Power Module',
      partBrands: 'ABT Sportsline / APR',
      category: 'Engine & ECU',
      estimatedPartsAndFitmentZar: 46500,
      fitmentHours: 3.0,
      gainKw: 44,
      gainNm: 80,
      weightDeltaKg: 0.9,
      measurableBenefitLabel: '+44 kW / +80 Nm combined PHEV output on 95 RON',
      warrantyImpact: 'Drivetrain Plan Risk',
      saFuelAndAltitudeNote:
        'Integrates CAN-bus cold-engine and EGT safeguards so power boosts only once oil temperature reaches 80°C.',
      communitySummary:
        'Pushes combined hybrid V6 output into SQ8 territory for effortless open-road grand touring.',
      ownerUpvotes: 112,
      verifiedOwnerHandle: 'Grant_Q8e',
      verifiedOwnerRegion: 'Constantia, WC',
      recommendedShopIds: ['vag-cafe', 'race-sa', 'stealth-tuned'],
    },
    {
      id: 'q8-xpel-stealth-pack',
      title: 'Full-Body Satin Stealth PPF Conversion & 22" Wheel Ceramic Coat',
      partBrands: 'XPEL Stealth 8-Mil',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 74000,
      fitmentHours: 18.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 2.2,
      measurableBenefitLabel: 'Factory matte-frozen aesthetic + self-healing stone-chip barrier',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Transforms gloss Daytona Grey or Mythos Black paint into a satin RS finish while protecting against Karoo highway grit.',
      communitySummary:
        'Most popular visual transformation in the SA luxury SUV community - completely reversible at resale.',
      ownerUpvotes: 148,
      verifiedOwnerHandle: 'Nadia_LuxurySUV',
      verifiedOwnerRegion: 'Ballito, KZN',
      recommendedShopIds: ['xpel-sa', 'race-sa'],
    },
    {
      id: 'q8-maxton-oem-aero',
      title: 'OEM+ Gloss Black Front Splitter, Side Skirts & Rear Diffuser Set',
      partBrands: 'Maxton Design / ABT',
      category: '4x4, Aero & Protection',
      estimatedPartsAndFitmentZar: 18900,
      fitmentHours: 3.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 3.4,
      measurableBenefitLabel: 'S-Line / RS Q8 visual aggression · ABS impact-flexible polymer',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'ABS polymer construction shrugs off minor kerb grazes far better than brittle wet-lay carbon splitters.',
      communitySummary:
        'Sharpens the Q8 S-Line bodywork cleanly without affecting PHEV charging port or towbar deployment.',
      ownerUpvotes: 103,
      verifiedOwnerHandle: 'Riaz_MLB',
      verifiedOwnerRegion: 'waterfall, GP',
      recommendedShopIds: ['vag-cafe', 'race-sa'],
    },
  ],
};

function buildFallbackModsForVehicle(
  vehicle: VehicleListing
): Omit<CommunityModItem, 'vehicleId'>[] {
  if (vehicle.category === 'motorbike') {
    return [
      {
        id: `${vehicle.id}-fb-exhaust`,
        title: 'Titanium Slip-On Silencer & Dynojet 95 RON AFR Calibration',
        partBrands: 'Akrapovič / Woolich Racing',
        category: 'Exhaust & Intake',
        estimatedPartsAndFitmentZar: 24500,
        fitmentHours: 3.0,
        gainKw: 6,
        gainNm: 7,
        weightDeltaKg: -3.8,
        measurableBenefitLabel: '+6 kW · -3.8 kg · Smoother closed-to-open throttle transition',
        warrantyImpact: 'Grey-Zone (Dealer Discretion)',
        saFuelAndAltitudeNote:
          'Custom AFR trim ensures crisp fueling on South African 95 RON unleaded from sea level to Highveld passes.',
        communitySummary:
          'Top rider-recommended upgrade combining lighter unsprung feel with refined exhaust acoustics.',
        ownerUpvotes: 124,
        verifiedOwnerHandle: 'SA_TrackRider',
        verifiedOwnerRegion: 'Somerset West, WC',
        recommendedShopIds: ['superbike-solutions', 'trac-mac'],
      },
      {
        id: `${vehicle.id}-fb-brakes`,
        title: 'Braided Steel Brake Lines, Sintered Fast-Road Pads & Rad Guard',
        partBrands: 'HEL / SBS / Evotech',
        category: 'Suspension & Brakes',
        estimatedPartsAndFitmentZar: 8200,
        fitmentHours: 2.0,
        gainKw: 0,
        gainNm: 0,
        weightDeltaKg: -0.4,
        measurableBenefitLabel: 'Consistent two-finger brake bite + radiator stone protection',
        warrantyImpact: 'Warranty-Friendly',
        saFuelAndAltitudeNote:
          'Protects delicate radiator fins from SA road chip-seal stones while firming hot brake lever feel.',
        communitySummary:
          'Essential protective and braking bundle for Sunday breakfast runs and track days.',
        ownerUpvotes: 109,
        verifiedOwnerHandle: 'CapeApex_Moto',
        verifiedOwnerRegion: 'Bellville, WC',
        recommendedShopIds: ['trac-mac', 'flying-brick'],
      },
      {
        id: `${vehicle.id}-fb-protection`,
        title: 'CNC Crash Bobbins, Engine Case Covers & Tank Grip Pads',
        partBrands: 'GB Racing / TechSpec',
        category: '4x4, Aero & Protection',
        estimatedPartsAndFitmentZar: 6500,
        fitmentHours: 1.5,
        gainKw: 0,
        gainNm: 0,
        weightDeltaKg: 0.9,
        measurableBenefitLabel: 'FIM-grade engine case protection & firmer knee lock under braking',
        warrantyImpact: 'Warranty-Friendly',
        saFuelAndAltitudeNote:
          'High-temp adhesive tank grips hold firm even in 35°C South African summer riding heat.',
        communitySummary:
          'Reversible bolt-on protection recommended across SA bike clubs.',
        ownerUpvotes: 96,
        verifiedOwnerHandle: 'GautengSuperbike',
        verifiedOwnerRegion: 'Midrand, GP',
        recommendedShopIds: ['trac-mac', 'superbike-solutions'],
      },
    ];
  }

  if (vehicle.bodyStyle.toLowerCase().includes('bakkie')) {
    return [
      {
        id: `${vehicle.id}-fb-4x4-susp`,
        title: 'Heavy-Duty 45mm Overland Suspension Lift & Constant-Load Springs',
        partBrands: 'Old Man Emu / Tough Dog',
        category: 'Suspension & Brakes',
        estimatedPartsAndFitmentZar: 39500,
        fitmentHours: 5.0,
        gainKw: 0,
        gainNm: 0,
        weightDeltaKg: 12,
        measurableBenefitLabel: '+45 mm clearance · Composed corrugated gravel damping',
        warrantyImpact: 'Warranty-Friendly',
        saFuelAndAltitudeNote:
          'Valved specifically for Southern African gravel corrugations and loaded expedition touring.',
        communitySummary:
          'eliminates rear leaf sag when carrying a canopy, fridge, and recovery equipment.',
        ownerUpvotes: 178,
        verifiedOwnerHandle: 'Bushveld_4x4',
        verifiedOwnerRegion: 'Pretoria, GP',
        recommendedShopIds: ['4x4-mega-world'],
      },
      {
        id: `${vehicle.id}-fb-canopy`,
        title: 'Aluminium Expedition Canopy & Dual-Battery 12V Load System',
        partBrands: 'Alu-Cab',
        category: '4x4, Aero & Protection',
        estimatedPartsAndFitmentZar: 41000,
        fitmentHours: 3.5,
        gainKw: 0,
        gainNm: 0,
        weightDeltaKg: 55,
        measurableBenefitLabel: 'Dust-sealed cargo bay · Rooftop tent load-rated',
        warrantyImpact: 'Warranty-Friendly',
        saFuelAndAltitudeNote:
          'Built in South Africa for dusty Kgalagadi and Kruger Park trails.',
        communitySummary:
          'Bulletproof overland utility with outstanding resale value.',
        ownerUpvotes: 164,
        verifiedOwnerHandle: 'Overland_ZA',
        verifiedOwnerRegion: 'Cape Town, WC',
        recommendedShopIds: ['alu-cab-sa', '4x4-mega-world'],
      },
      {
        id: `${vehicle.id}-fb-unichip`,
        title: 'Plug-and-Play 5-Map Towing & Torque Calibration',
        partBrands: 'Dastek Power Unichip X',
        category: 'Engine & ECU',
        estimatedPartsAndFitmentZar: 12800,
        fitmentHours: 2.5,
        gainKw: 20,
        gainNm: 70,
        weightDeltaKg: 0.4,
        measurableBenefitLabel: '+20 kW / +70 Nm · EGT-monitored towing & immobiliser maps',
        warrantyImpact: 'Grey-Zone (Dealer Discretion)',
        saFuelAndAltitudeNote:
          'Optimised for 50 ppm SA diesel and Highveld altitude towing.',
        communitySummary:
          'Reversible harness installation with handy anti-theft map.',
        ownerUpvotes: 141,
        verifiedOwnerHandle: 'Highveld_Towing',
        verifiedOwnerRegion: 'Centurion, GP',
        recommendedShopIds: ['dastek-power'],
      },
    ];
  }

  const isElectricOrHybrid =
    vehicle.powertrainType === 'EV' ||
    vehicle.powertrainType === 'PHEV' ||
    vehicle.powertrainType === 'HEV';

  return [
    {
      id: `${vehicle.id}-fb-brakes-susp`,
      title: 'Fast-Road Slotted Brake Rotors, Low-Dust Pads & Braided Lines',
      partBrands: 'DBA T2 / Ferodo DS2500 / HEL',
      category: 'Suspension & Brakes',
      estimatedPartsAndFitmentZar: 11800,
      fitmentHours: 2.5,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: -0.8,
      measurableBenefitLabel: 'Shorter repeated 100-0 km/h stops · Fade-free pass driving',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'High-boiling brake fluid and slotted rotors handle spirited Franschhoek and Long Tom Pass runs.',
      communitySummary:
        'Universal first upgrade recommended by South African fast-road and track-day clubs.',
      ownerUpvotes: 146,
      verifiedOwnerHandle: 'Apex_ZA',
      verifiedOwnerRegion: 'Randburg, GP',
      recommendedShopIds: ['ats-motorsport', 'evo2-motorsport'],
    },
    isElectricOrHybrid
      ? {
          id: `${vehicle.id}-fb-aero-wheels`,
          title: 'Flow-Formed Lightweight Alloy Wheels & Ceramic UV Heat Glazing',
          partBrands: 'OZ Racing / XPEL SA',
          category: '4x4, Aero & Protection',
          estimatedPartsAndFitmentZar: 26500,
          fitmentHours: 4.0,
          gainKw: 0,
          gainNm: 0,
          weightDeltaKg: -7.6,
          measurableBenefitLabel: '-1.9 kg/corner · Lower summer A/C load & extended range',
          warrantyImpact: 'Warranty-Friendly',
          saFuelAndAltitudeNote:
            'Reduces solar cabin heat soak in SA summers and trims unsprung mass over urban potholes.',
          communitySummary:
            'Warranty-safe efficiency and ride-quality upgrade.',
          ownerUpvotes: 122,
          verifiedOwnerHandle: 'CleanTorque_SA',
          verifiedOwnerRegion: 'Sandton, GP',
          recommendedShopIds: ['xpel-sa', 'ats-motorsport'],
        }
      : {
          id: `${vehicle.id}-fb-stage1`,
          title: 'Custom 95 RON Dyno Calibration & High-Flow Panel Intake',
          partBrands: 'Stealth Tuned / BMC',
          category: 'Engine & ECU',
          estimatedPartsAndFitmentZar: 13500,
          fitmentHours: 2.5,
          gainKw: Math.max(8, Math.round(vehicle.powerKw * 0.12)),
          gainNm: Math.max(15, Math.round(vehicle.torqueNm * 0.14)),
          weightDeltaKg: -0.3,
          measurableBenefitLabel: `+${Math.max(8, Math.round(vehicle.powerKw * 0.12))} kW / +${Math.max(15, Math.round(vehicle.torqueNm * 0.14))} Nm calibrated for SA 95 RON`,
          warrantyImpact: 'Drivetrain Plan Risk',
          saFuelAndAltitudeNote:
            'Road- and dyno-logged for Highveld 1,650m altitude and coastal 95 RON octane.',
          communitySummary:
            'Sharpens mid-range throttle response and overtaking reserve.',
          ownerUpvotes: 158,
          verifiedOwnerHandle: 'ReefDyno_Club',
          verifiedOwnerRegion: 'Kempton Park, GP',
          recommendedShopIds: ['stealth-tuned', 'kar-performance'],
        },
    {
      id: `${vehicle.id}-fb-exhaust-ppf`,
      title: '304 Stainless Touring Cat-Back Exhaust & Front-Clip PPF',
      partBrands: 'Rogue Performance / XPEL SA',
      category: 'Exhaust & Intake',
      estimatedPartsAndFitmentZar: 21900,
      fitmentHours: 4.5,
      gainKw: isElectricOrHybrid ? 0 : 6,
      gainNm: isElectricOrHybrid ? 0 : 12,
      weightDeltaKg: -3.2,
      measurableBenefitLabel: 'Drone-free touring note + self-healing stone-chip nose film',
      warrantyImpact: 'Warranty-Friendly',
      saFuelAndAltitudeNote:
        'Protects front paintwork on N1/N3 inter-provincial runs while adding subtle enthusiast character.',
      communitySummary:
        'Balanced ownership upgrade preserving pristine body condition.',
      ownerUpvotes: 119,
      verifiedOwnerHandle: 'GT_CruiserSA',
      verifiedOwnerRegion: 'Umhlanga, KZN',
      recommendedShopIds: ['rogue-performance', 'xpel-sa'],
    },
  ];
}

export function getCommunityModsForVehicle(
  vehicle: VehicleListing,
  customUserMods: CommunityModItem[] = []
): CommunityModsSuite {
  const catalogEntries =
    VEHICLE_COMMUNITY_MODS_CATALOG[vehicle.id] ?? buildFallbackModsForVehicle(vehicle);

  const seededMods: CommunityModItem[] = catalogEntries.map((item) => ({
    ...item,
    vehicleId: vehicle.id,
  }));

  const userModsForVehicle = customUserMods.filter((m) => m.vehicleId === vehicle.id);
  const allMods = [...userModsForVehicle, ...seededMods];

  // Collect all unique recommended SA tuning shops for this make & model
  const shopIds = new Set<string>();
  for (const mod of allMods) {
    for (const sid of mod.recommendedShopIds) {
      if (SA_REPUTABLE_TUNING_SHOPS[sid]) {
        shopIds.add(sid);
      }
    }
  }

  // Also include brand-matched specialist shops so every make/model shows 3-5 reputable SA shops
  for (const shop of Object.values(SA_REPUTABLE_TUNING_SHOPS)) {
    if (
      shop.supportedCategories.includes(vehicle.category) &&
      shop.brandFocus.some((b) => b.toLowerCase() === vehicle.brand.toLowerCase())
    ) {
      shopIds.add(shop.id);
    }
  }

  const recommendedShops = Array.from(shopIds)
    .map((id) => SA_REPUTABLE_TUNING_SHOPS[id])
    .filter(Boolean)
    .slice(0, 5);

  const mostPopularMod = [...allMods].sort((a, b) => b.ownerUpvotes - a.ownerUpvotes)[0];
  const warrantySafeCount = allMods.filter(
    (m) => m.warrantyImpact === 'Warranty-Friendly'
  ).length;

  return {
    vehicleId: vehicle.id,
    vehicleLabel: `${vehicle.brand} ${vehicle.model}`,
    platformLabel: vehicle.platformInfo?.platformCode ?? vehicle.generation,
    mods: allMods,
    recommendedShops,
    mostPopularModId: mostPopularMod?.id ?? allMods[0]?.id ?? '',
    warrantySafeCount,
  };
}

export function filterAndSortCommunityMods(
  mods: CommunityModItem[],
  options: {
    category: CommunityModFilterCategory;
    sortMode: CommunityModSortMode;
    warrantySafeOnly: boolean;
    upvoteOverrides?: Record<string, number>;
  }
): CommunityModItem[] {
  const { category, sortMode, warrantySafeOnly, upvoteOverrides = {} } = options;

  const filtered = mods.filter((mod) => {
    if (category !== 'all' && mod.category !== category) {
      return false;
    }
    if (warrantySafeOnly && mod.warrantyImpact !== 'Warranty-Friendly') {
      return false;
    }
    return true;
  });

  const getVotes = (m: CommunityModItem) => upvoteOverrides[m.id] ?? m.ownerUpvotes;
  const getImpactScore = (m: CommunityModItem) =>
    m.gainKw * 2.5 + m.gainNm * 0.8 + Math.abs(m.weightDeltaKg) * 1.5 + (getVotes(m) * 0.05);

  return [...filtered].sort((a, b) => {
    if (sortMode === 'price-asc') {
      return a.estimatedPartsAndFitmentZar - b.estimatedPartsAndFitmentZar;
    }
    if (sortMode === 'impact-desc') {
      return getImpactScore(b) - getImpactScore(a);
    }
    return getVotes(b) - getVotes(a);
  });
}

export function computeSelectedModsBuildSummary(
  mods: CommunityModItem[],
  selectedModIds: string[]
): {
  selectedCount: number;
  totalZar: number;
  totalFitmentHours: number;
  totalGainKw: number;
  totalGainNm: number;
  totalWeightDeltaKg: number;
  hasWarrantyRisk: boolean;
} {
  const idSet = new Set(selectedModIds);
  const picked = mods.filter((m) => idSet.has(m.id));

  let totalZar = 0;
  let totalFitmentHours = 0;
  let totalGainKw = 0;
  let totalGainNm = 0;
  let totalWeightDeltaKg = 0;
  let hasWarrantyRisk = false;

  for (const mod of picked) {
    totalZar += mod.estimatedPartsAndFitmentZar;
    totalFitmentHours += mod.fitmentHours;
    totalGainKw += mod.gainKw;
    totalGainNm += mod.gainNm;
    totalWeightDeltaKg += mod.weightDeltaKg;
    if (mod.warrantyImpact !== 'Warranty-Friendly') {
      hasWarrantyRisk = true;
    }
  }

  return {
    selectedCount: picked.length,
    totalZar,
    totalFitmentHours: Number(totalFitmentHours.toFixed(1)),
    totalGainKw,
    totalGainNm,
    totalWeightDeltaKg: Number(totalWeightDeltaKg.toFixed(1)),
    hasWarrantyRisk,
  };
}

export function validateNewCommunityModDraft(
  draft: NewCommunityModDraft
): CommunityModValidationResult {
  const errors: Record<string, string> = {};

  if (!draft.title || draft.title.trim().length < 4) {
    errors.title = 'Enter a specific modification name (at least 4 characters).';
  }
  if (!draft.partBrands || draft.partBrands.trim().length < 2) {
    errors.partBrands = 'Specify the aftermarket brand or manufacturer.';
  }
  const numericCost = Number(draft.estimatedCostZarInput.replace(/[^\d.]/g, ''));
  if (
    !draft.estimatedCostZarInput.trim() ||
    !Number.isFinite(numericCost) ||
    numericCost < 500 ||
    numericCost > 1_500_000
  ) {
    errors.estimatedCostZarInput =
      'Enter a realistic SA parts + fitment cost between R 500 and R 1 500 000.';
  }
  if (!draft.measurableBenefitLabel || draft.measurableBenefitLabel.trim().length < 4) {
    errors.measurableBenefitLabel =
      'Describe the measurable gain or ownership benefit (e.g., +15 kW or -20°C IAT).';
  }
  if (!draft.communitySummary || draft.communitySummary.trim().length < 10) {
    errors.communitySummary =
      'Share at least 10 characters of SA real-world fitment or driving feedback.';
  }
  if (!draft.recommendedShopId || !SA_REPUTABLE_TUNING_SHOPS[draft.recommendedShopId]) {
    errors.recommendedShopId = 'Select a reputable South African tuning or fitment shop.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    parsedCostZar: Number.isFinite(numericCost) ? Math.round(numericCost) : undefined,
  };
}
