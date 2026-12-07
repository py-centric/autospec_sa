import { VehicleListing } from '../types/vehicle';

export type TestTyreClassification =
  | 'Factory OEM Tyres'
  | 'Performance / Semi-Slick Tyres';

export interface VehicleFuelEconomyAndAccelMeta {
  vehicleId: string;
  // Fuel / Energy Economy test context
  fuelUsedLabel: string;
  octaneRatingRon: string;
  economyTestCycle: string;
  economyTyreClassification: TestTyreClassification;
  economyTyreCompound: string;
  // Acceleration (0-100, 0-100-0, 0-200) test context
  accelTestTyreClassification: TestTyreClassification;
  accelTestTyreCompound: string;
  accelTestFuelAndOctane: string;
  zeroTo100To0Sec: number | null;
  zeroTo100To0Note: string;
  zeroTo200Sec: number | null;
  zeroTo200Note: string;
  saHighveldNote: string;
}

const CURATED_PERF_AND_FUEL_META: Record<
  string,
  Omit<VehicleFuelEconomyAndAccelMeta, 'vehicleId'>
> = {
  'vw-golf-8-gti-r': {
    fuelUsedLabel: 'Unleaded Petrol (95 RON Rec · SA Coast/Reef)',
    octaneRatingRon: '95 RON (GTI) · 98 RON (Rec for Golf R Max Output)',
    economyTestCycle: 'SANS 20101 / WLTP Combined Cycle',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Michelin Pilot Sport 5 / Bridgestone Potenza S005 (225/40 R18)',
    accelTestTyreClassification: 'Factory OEM Tyres',
    accelTestTyreCompound: 'Bridgestone Potenza S005 (Golf R Performance option: Potenza Race)',
    accelTestFuelAndOctane: '95 RON Pump Unleaded (98 RON for EU R 20 Years 4.6s benchmark)',
    zeroTo100To0Sec: 9.8,
    zeroTo100To0Note: '6.2s accel + ~3.6s 100-0 braking on 340mm GTI discs (Golf R: 8.3s)',
    zeroTo200Sec: 21.4,
    zeroTo200Note: 'GTI 180 kW sea-level figure (Golf R 235 kW: 16.8s)',
    saHighveldNote: 'At 1,700m Reef altitude, 95 RON pump fuel adds ~0.3s to 0-100 & ~1.5s to 0-200.',
  },
  'toyota-hilux-gd6': {
    fuelUsedLabel: 'Low-Sulphur Diesel (50ppm · Cetane 51+)',
    octaneRatingRon: '50ppm Diesel (Zero Sulphur Max · No Petrol Octane)',
    economyTestCycle: 'SA Combined / CoC ADR 81/02',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Dunlop Grandtrek AT25 / Bridgestone Dueler HT (265/65 R17)',
    accelTestTyreClassification: 'Factory OEM Tyres',
    accelTestTyreCompound: 'BFGoodrich Trail-Terrain / Dunlop Grandtrek AT (265/65 R18)',
    accelTestFuelAndOctane: '50ppm Ultra-Low-Sulphur Diesel (51+ Cetane)',
    zeroTo100To0Sec: 14.9,
    zeroTo100To0Note: '10.1s 0-100 + ~4.8s 100-0 stop on rear drum / GR-S rear disc brakes',
    zeroTo200Sec: null,
    zeroTo200Note: 'N/A - Governed / Aero Limited at 175-180 km/h',
    saHighveldNote: 'Always refuel with 50ppm (never 500ppm) diesel to protect VNT turbo & DPF injectors.',
  },
  'bmw-m4-comp-demo': {
    fuelUsedLabel: 'High-Octane Unleaded Petrol',
    octaneRatingRon: '98 RON Recommended · 95 RON Minimum (SA Approved)',
    economyTestCycle: 'WLTP Combined / CO2 SANS Claimed',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Michelin Pilot Sport 4 S* (275/35 R19 F · 285/30 R20 R)',
    accelTestTyreClassification: 'Performance / Semi-Slick Tyres',
    accelTestTyreCompound: 'Michelin Pilot Sport 4 S* (Optional Track Package: Cup 2 Connect)',
    accelTestFuelAndOctane: '98 RON EU Super Plus (SA 95 RON trims ~6-8 kW top-end timing)',
    zeroTo100To0Sec: 6.4,
    zeroTo100To0Note: '3.5s launch + ~2.9s 100-0 braking on 380mm M Compound / Carbon-Ceramic discs',
    zeroTo200Sec: 11.4,
    zeroTo200Note: 'M xDrive verified 11.4s (M4 CS 405 kW: 11.1s)',
    saHighveldNote: 'Reef altitude (~1,700m) + 95 RON adds ~0.2s to 0-100; twin-turbo S58 compensates boost cleanly.',
  },
  'porsche-911-gt3-992': {
    fuelUsedLabel: 'Super Plus Unleaded Petrol (98 RON Required for Full Advance)',
    octaneRatingRon: '98 RON Required (95 RON Emergency Knock-Retard Only)',
    economyTestCycle: 'WLTP Combined',
    economyTyreClassification: 'Performance / Semi-Slick Tyres',
    economyTyreCompound: 'Michelin Pilot Sport Cup 2 N0 (OEM GT3 Fitment)',
    accelTestTyreClassification: 'Performance / Semi-Slick Tyres',
    accelTestTyreCompound: 'Michelin Pilot Sport Cup 2 R N0 (255/35 ZR20 F · 315/30 ZR21 R)',
    accelTestFuelAndOctane: '98 RON Unleaded Pump Fuel (102 RON on track optional)',
    zeroTo100To0Sec: 5.9,
    zeroTo100To0Note: '3.4s 0-100 + ~2.5s 100-0 stop (PCCB 410mm front ceramic rotors)',
    zeroTo200Sec: 10.8,
    zeroTo200Note: 'PDK 9,000 RPM naturally aspirated flat-six benchmark (sea level)',
    saHighveldNote: 'NA flat-six loses ~16-18% air density at Joburg (1,700m), adding ~0.6s to 0-100 & ~2.4s to 0-200 vs Cape Town.',
  },
  'ford-ranger-nextgen': {
    fuelUsedLabel: '50ppm Diesel (2.0/3.0 V6) · 95 RON Petrol (Raptor V6)',
    octaneRatingRon: 'Diesel: 50ppm (51+ Cetane) · Raptor V6: 95 RON Unleaded',
    economyTestCycle: 'SA Combined ADR / CoC Cycle',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Goodyear Wrangler Territory HT/AT (Raptor: BFGoodrich KO2 All-Terrain)',
    accelTestTyreClassification: 'Factory OEM Tyres',
    accelTestTyreCompound: 'Goodyear Territory HT (Wildtrak) · BFGoodrich KO2 LT285/70 R17 (Raptor)',
    accelTestFuelAndOctane: '50ppm Diesel (Wildtrak 3.0 V6) / 95 RON Unleaded (Raptor V6)',
    zeroTo100To0Sec: 13.4,
    zeroTo100To0Note: '8.7s (3.0 V6 Wildtrak) + ~4.7s stop · Raptor 3.0 EcoBoost: 5.8s 0-100 (~10.9s 0-100-0)',
    zeroTo200Sec: null,
    zeroTo200Note: 'N/A - Electronically Governed at 180 km/h (All-Terrain Tyre Limit)',
    saHighveldNote: 'Raptor 3.0 V6 twin-turbo EcoBoost maintains strong Highveld torque on SA 95 RON petrol.',
  },
  'suzuki-swift-sa': {
    fuelUsedLabel: '95 RON / 93 RON Unleaded Petrol',
    octaneRatingRon: '95 RON Recommended (93 RON Inland Highveld Compatible)',
    economyTestCycle: 'SA Combined Fuel Consumption Standard',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Bridgestone Ecopia EP150 Low-Rolling-Resistance (185/65 R15)',
    accelTestTyreClassification: 'Factory OEM Tyres',
    accelTestTyreCompound: 'Bridgestone Ecopia EP150 (1.2L) · Continental SportContact 5 (Sport 1.4T)',
    accelTestFuelAndOctane: '95 RON Unleaded Petrol',
    zeroTo100To0Sec: 16.4,
    zeroTo100To0Note: '12.5s 0-100 (1.2 Z12E) + ~3.9s 100-0 braking (Swift Sport 1.4T: 11.7s)',
    zeroTo200Sec: null,
    zeroTo200Note: 'N/A - 1.2L Top Speed 170 km/h (Swift Sport 1.4T Top Speed: 210 km/h)',
    saHighveldNote: 'Naturally aspirated 1.2L Z12E benefits from sub-940 kg kerb weight in urban reef traffic.',
  },
  'toyota-corolla-cross-demo': {
    fuelUsedLabel: '95 RON Unleaded Petrol + Self-Charging Hybrid Battery',
    octaneRatingRon: '95 RON Unleaded (93 RON Compatible on Atkinson 2ZR-FXE)',
    economyTestCycle: 'WLTP / SA Combined Hybrid Urban-Extra Cycle',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Michelin Primacy 4 / Yokohama BlueEarth GT (225/50 R18 Eco Compound)',
    accelTestTyreClassification: 'Factory OEM Tyres',
    accelTestTyreCompound: 'Michelin Primacy 4 (Standard OEM Crossover Fitment)',
    accelTestFuelAndOctane: '95 RON Unleaded Petrol + Full HV Charge State',
    zeroTo100To0Sec: 14.9,
    zeroTo100To0Note: '11.2s 0-100 + ~3.7s 100-0 braking with regenerative + hydraulic blend',
    zeroTo200Sec: null,
    zeroTo200Note: 'N/A - Hybrid E-CVT Speed Limited at 170 km/h',
    saHighveldNote: 'Electric motor torque fill offsets ~12% Highveld NA combustion loss off the line.',
  },
  'vw-polo-gti-modified': {
    fuelUsedLabel: '95 RON Pump Unleaded (Ethanol Blend WMI / 98 RON Map Available)',
    octaneRatingRon: '95 RON Pump Stage 2 Map (Optional 98 RON / NF Octane Booster Map)',
    economyTestCycle: 'Real-World Mixed Cruise + Tuned Calibration',
    economyTyreClassification: 'Performance / Semi-Slick Tyres',
    economyTyreCompound: 'Michelin Pilot Sport 4 (215/40 R18) · Track Option: Yokohama AD09',
    accelTestTyreClassification: 'Performance / Semi-Slick Tyres',
    accelTestTyreCompound: 'Michelin Pilot Sport 4 / Yokohama Advan Neova AD09 (215/40 R18)',
    accelTestFuelAndOctane: '95 RON Pump + Methanol-Water Cooling (Stage 2 225 kW)',
    zeroTo100To0Sec: 8.6,
    zeroTo100To0Note: '5.1s Stage 2 launch + ~3.5s 100-0 braking on AP Racing 4-Pot BBK',
    zeroTo200Sec: 17.9,
    zeroTo200Note: 'Reef-verified Stage 2 EA888 Gen3B (Stock Polo GTI 147 kW: 26.8s)',
    saHighveldNote: 'Front AP Racing 4-pot BBK eliminates high-speed fade when repeating 200 km/h stops.',
  },
  'hyundai-tucson-2025': {
    fuelUsedLabel: '50ppm Ultra-Low-Sulphur Diesel (2.0 CRDi)',
    octaneRatingRon: '50ppm Diesel (51+ Cetane · Petrol 2.0L Trim: 95 RON)',
    economyTestCycle: 'SA Combined / CoC Cycle',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Continental PremiumContact 6 / Michelin Primacy 4 (235/55 R19)',
    accelTestTyreClassification: 'Factory OEM Tyres',
    accelTestTyreCompound: 'Continental PremiumContact 6 (19" N-Line OEM)',
    accelTestFuelAndOctane: '50ppm Low-Sulphur Diesel',
    zeroTo100To0Sec: 12.9,
    zeroTo100To0Note: '9.2s 0-100 + ~3.7s 100-0 braking on 325mm ventilated front discs',
    zeroTo200Sec: null,
    zeroTo200Note: 'N/A - SUV Top Speed 201 km/h (exceeds practical 0-200 timing)',
    saHighveldNote: '416 Nm diesel torque remains virtually unaffected by Johannesburg altitude.',
  },
  'volvo-ex30-ev': {
    fuelUsedLabel: 'Pure Electric (Zero Tailpipe Petrol / Diesel)',
    octaneRatingRon: 'N/A (69 kWh NMC HV Battery · 400V DC Fast Charge)',
    economyTestCycle: 'WLTP Combined Electric Efficiency Cycle',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Goodyear EfficientGrip Performance 2 / Michelin Primacy EV (245/40 R20)',
    accelTestTyreClassification: 'Factory OEM Tyres',
    accelTestTyreCompound: 'Michelin Pilot Sport EV (Twin Motor Performance OEM)',
    accelTestFuelAndOctane: '90%+ State of Charge (Ambient 22°C Battery Conditioning)',
    zeroTo100To0Sec: 7.4,
    zeroTo100To0Note: '3.6s dual-motor EV sprint + ~3.8s 100-0 braking (regen + 350mm discs)',
    zeroTo200Sec: 14.8,
    zeroTo200Note: 'Twin Motor reaches governed 180 km/h top speed in ~11.2s (EV governor)',
    saHighveldNote: 'Zero altitude power loss in Gauteng/Highveld; instant 543 Nm torque everywhere.',
  },
  'audi-q8-phev': {
    fuelUsedLabel: '95 RON Unleaded Petrol + 17.9 kWh HV Lithium Battery',
    octaneRatingRon: '95 RON Unleaded Petrol (98 RON Rec) + HV Plug-In Charge',
    economyTestCycle: 'WLTP Weighted PHEV Cycle (1.8 L/100km w/ full charge; ~9.2 L depleted)',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Continental SportContact 6 AO / Pirelli Scorpion Verde (285/45 R21)',
    accelTestTyreClassification: 'Factory OEM Tyres',
    accelTestTyreCompound: 'Continental SportContact 6 AO (Audi Homologated)',
    accelTestFuelAndOctane: '95 RON Unleaded + >70% PHEV Battery Boost',
    zeroTo100To0Sec: 9.2,
    zeroTo100To0Note: '5.6s quattro launch + ~3.6s 100-0 stop (6-piston 400mm front brakes)',
    zeroTo200Sec: 22.6,
    zeroTo200Note: '60 TFSI e combined 340 kW sprint to 200 km/h (sea level)',
    saHighveldNote: 'Keep HV battery charged above 20% to retain full 700 Nm combined electric-turbo assist.',
  },
  'ducati-panigale-v4s': {
    fuelUsedLabel: '95 RON / 98 RON Unleaded Petrol',
    octaneRatingRon: '95 RON Minimum · 98 RON Recommended (EU/Track Spec)',
    economyTestCycle: 'WMTC Motorcycle Combined Cycle',
    economyTyreClassification: 'Performance / Semi-Slick Tyres',
    economyTyreCompound: 'Pirelli Diablo Supercorsa SP V4 (120/70 ZR17 F · 200/60 ZR17 R)',
    accelTestTyreClassification: 'Performance / Semi-Slick Tyres',
    accelTestTyreCompound: 'Pirelli Diablo Supercorsa SP V4 (OEM Track-Spec Superbike Compound)',
    accelTestFuelAndOctane: '98 RON Unleaded Pump Fuel (100+ RON Track Mapping Optional)',
    zeroTo100To0Sec: 5.7,
    zeroTo100To0Note: '2.9s 0-100 + ~2.8s 100-0 braking on Brembo Stylema + Cornering ABS',
    zeroTo200Sec: 6.8,
    zeroTo200Note: '158.5 kW Desmosedici Stradale V4 (299 km/h electronic gentleman’s limit)',
    saHighveldNote: 'Requires smooth throttle / DWC wheelie control; 95 RON triggers mild knock trim at sea level.',
  },
  'bmw-r1300gs-demo': {
    fuelUsedLabel: '95 RON Unleaded Petrol',
    octaneRatingRon: '95 RON Recommended (Knock Sensor Adapts to 93 RON Inland)',
    economyTestCycle: 'WMTC Adventure Motorcycle Combined Cycle',
    economyTyreClassification: 'Factory OEM Tyres',
    economyTyreCompound: 'Metzeler Tourance Next 2 / Michelin Anakee Adventure (120/70 R19 · 170/60 R17)',
    accelTestTyreClassification: 'Factory OEM Tyres',
    accelTestTyreCompound: 'Metzeler Tourance Next 2 (90/10 Road-Biased OEM Adventure Tyre)',
    accelTestFuelAndOctane: '95 RON Unleaded Pump Petrol',
    zeroTo100To0Sec: 6.8,
    zeroTo100To0Note: '3.3s 0-100 + ~3.5s 100-0 braking (EVO Telelever anti-dive + Integral ABS Pro)',
    zeroTo200Sec: 12.6,
    zeroTo200Note: '107 kW ShiftCam Boxer acceleration up to 225 km/h vmax',
    saHighveldNote: 'Adaptive knock sensor handles remote Northern Cape / Karoo 93 RON pumps safely.',
  },
  'yamaha-r1m-preowned': {
    fuelUsedLabel: '95 RON / 98 RON Unleaded Petrol',
    octaneRatingRon: '95 RON Min · 98 RON Recommended (EU/Kyalami Trackdays)',
    economyTestCycle: 'WMTC Superbike Combined Cycle',
    economyTyreClassification: 'Performance / Semi-Slick Tyres',
    economyTyreCompound: 'Bridgestone Battlax Racing Street RS11 (120/70 ZR17 F · 200/55 ZR17 R)',
    accelTestTyreClassification: 'Performance / Semi-Slick Tyres',
    accelTestTyreCompound: 'Bridgestone Battlax RS11 (Factory OEM Hypersport Fitment)',
    accelTestFuelAndOctane: '98 RON Unleaded Pump Petrol',
    zeroTo100To0Sec: 6.0,
    zeroTo100To0Note: '3.0s 0-100 + ~3.0s 100-0 braking on radial 320mm dual front discs',
    zeroTo200Sec: 7.1,
    zeroTo200Note: '147 kW CP4 Crossplane inline-four benchmark (299 km/h limiter)',
    saHighveldNote: 'On Kyalami & Phakisa trackdays, Bridgestone RS11 pressures drop to 2.1 Bar F / 1.8 Bar R hot.',
  },
};

export function getPerformanceAndFuelTestMeta(
  vehicle: VehicleListing
): VehicleFuelEconomyAndAccelMeta {
  const curated =
    vehicle.performance.zeroTo100Sec !== null
      ? CURATED_PERF_AND_FUEL_META[vehicle.id]
      : undefined;
  if (curated) {
    return {
      vehicleId: vehicle.id,
      ...curated,
    };
  }

  const isEv = vehicle.powertrainType === 'EV';
  const isDiesel = vehicle.fuelType === 'Diesel';
  const isPerformance =
    (vehicle.performance.zeroTo100Sec !== null && vehicle.performance.zeroTo100Sec <= 5.5) ||
    vehicle.bodyStyle === 'Superbike' ||
    vehicle.bodyStyle === 'Performance Coupe';

  const zeroTo100 = vehicle.performance.zeroTo100Sec;
  const zeroTo100To0Sec =
    zeroTo100 !== null
      ? Number((zeroTo100 + (vehicle.category === 'motorbike' ? 2.9 : 3.6)).toFixed(1))
      : 0;

  return {
    vehicleId: vehicle.id,
    fuelUsedLabel: isEv
      ? 'Pure Electric (HV Lithium Battery)'
      : isDiesel
      ? '50ppm Ultra-Low-Sulphur Diesel'
      : '95 RON Unleaded Petrol',
    octaneRatingRon: isEv
      ? 'N/A (EV Battery)'
      : isDiesel
      ? '50ppm Diesel (51+ Cetane)'
      : '95 RON (98 RON Optional for High-Comp)',
    economyTestCycle: 'SA SANS / WLTP Combined Cycle',
    economyTyreClassification: isPerformance
      ? 'Performance / Semi-Slick Tyres'
      : 'Factory OEM Tyres',
    economyTyreCompound: vehicle.stockTyres.brandAndModel,
    accelTestTyreClassification: isPerformance
      ? 'Performance / Semi-Slick Tyres'
      : 'Factory OEM Tyres',
    accelTestTyreCompound: vehicle.stockTyres.brandAndModel,
    accelTestFuelAndOctane: isEv
      ? '90%+ Battery SoC'
      : isDiesel
      ? '50ppm Low-Sulphur Diesel'
      : '95 RON Unleaded Petrol',
    zeroTo100To0Sec,
    zeroTo100To0Note:
      zeroTo100 !== null
        ? `${zeroTo100}s 0-100 + ~${(zeroTo100To0Sec - zeroTo100).toFixed(1)}s 100-0 braking`
        : 'Not stated by OEM',
    zeroTo200Sec: vehicle.performance.zeroTo200Sec ?? null,
    zeroTo200Note: vehicle.performance.zeroTo200Sec
      ? `Factory/Media benchmark to 200 km/h`
      : vehicle.performance.topSpeedKmh !== null
      ? `N/A - Top speed ${vehicle.performance.topSpeedKmh} km/h`
      : 'Not stated by OEM',
    saHighveldNote: isEv
      ? 'Zero Highveld altitude loss in Gauteng.'
      : vehicle.aspiration.toLowerCase().includes('turbo')
      ? 'Forced induction compensates strongly for Reef 1,700m altitude.'
      : 'Naturally aspirated engine loses ~15-17% density at Highveld elevation.',
  };
}
