import { VehicleListing } from '../types/vehicle';

export interface EnthusiastTelemetrySpec {
  vehicleId: string;
  isMotorbike: boolean;
  // Weight & Balance
  kerbWeightKg: number;
  kwPerTonne: number;
  hpPerTonne: number;
  weightDistributionFrontPct: number;
  weightDistributionRearPct: number;
  // Chassis Grip & Deceleration
  lateralSkidpadG: number;
  maxLeanAngleDeg?: number;
  braking100To0Meters: number;
  // Steering & Handling Geometry
  steeringRackType: string;
  steeringRatioLabel: string;
  turnsLockToLock: string;
  rearAxleSteering: string;
  // Transmission & Launch Hardware
  shiftTimeLabel: string;
  launchControlSpec: string;
  finalDriveAndGearing: string;
  clutchOrConverter: string;
  // Exhaust & Acoustics
  exhaustPeakDb: number;
  valvedExhaustSpec: string;
  soundCharacterNote: string;
  // Track Cooling & Setup Readiness
  coolingHardware: string;
  factoryBrakeFluidSpec: string;
  alignmentAdjustability: string;
  trackReadinessRating: 'Track-Ready OEM' | 'Fast Road & Track-Day' | 'Touring / Utility';
  // South African Enthusiast Context
  kyalamiGpBenchmark: string;
  highveldAltitudeNote: string;
  saFuelAndOctaneNote: string;
}

type CuratedEnthusiastFields = Omit<
  EnthusiastTelemetrySpec,
  'vehicleId' | 'isMotorbike' | 'kerbWeightKg' | 'kwPerTonne' | 'hpPerTonne'
>;

const CURATED_ENTHUSIAST_SPECS: Record<string, CuratedEnthusiastFields> = {
  'vw-golf-8-gti-r': {
    weightDistributionFrontPct: 60,
    weightDistributionRearPct: 40,
    lateralSkidpadG: 0.99,
    braking100To0Meters: 33.8,
    steeringRackType: 'Progressive Variable-Ratio Electric Rack (MQB Evo)',
    steeringRatioLabel: '14.1:1 (Progressive to 10.9:1)',
    turnsLockToLock: '2.1 turns',
    rearAxleSteering: 'Not fitted (Passive multi-link toe compliance)',
    shiftTimeLabel: '~85 ms (DQ381 7-Speed Wet DSG)',
    launchControlSpec: 'Standard · 3,800 RPM (GTI) / 4,200 RPM (R 4Motion)',
    finalDriveAndGearing: '3.47:1 (1-4) / 2.75:1 (5-7) dual-output shafts',
    clutchOrConverter: 'Dual concentric wet multi-plate clutches (420 Nm factory rating)',
    exhaustPeakDb: 91,
    valvedExhaustSpec: 'Active butterfly valves (Golf R Akrapovič titanium option +5 dB)',
    soundCharacterNote: 'Crisp EA888 overrun pops in Sport/Race; Soundaktor interior actuator can be coded off',
    coolingHardware: 'Dual auxiliary side radiators + oil-to-water heat exchanger + DSG cooler',
    factoryBrakeFluidSpec: 'DOT 4 LV Class 6 (upgrade to Motul RBF 660 for Kyalami sessions)',
    alignmentAdjustability: 'Front camber fixed (~−1.0°; camber mounts popular); rear camber & toe eccentric bolts',
    trackReadinessRating: 'Fast Road & Track-Day',
    kyalamiGpBenchmark: '2:07.8 (GTI) / 2:01.4 (Golf 8 R) - Highveld verified pace',
    highveldAltitudeNote: 'Turbocharged EA888 Evo4 compensates ~94% of Gauteng 1,700m thin-air loss via higher wastegate duty',
    saFuelAndOctaneNote: '95 RON SA unleaded standard; Stage 1/2 tunes benefit from clean 95 RON + WMI at Highveld',
  },
  'bmw-m4-comp-demo': {
    weightDistributionFrontPct: 52,
    weightDistributionRearPct: 48,
    lateralSkidpadG: 1.07,
    braking100To0Meters: 31.4,
    steeringRackType: 'M Servotronic Variable-Ratio EPS (Rigid front subframe mount)',
    steeringRatioLabel: '15.0:1 (Variable M rack)',
    turnsLockToLock: '2.2 turns',
    rearAxleSteering: 'Not fitted (Rigid ball-jointed 5-link M rear axle)',
    shiftTimeLabel: '~95 ms in Drivelogic Stage 3 (ZF 8HP76 M Steptronic)',
    launchControlSpec: 'Standard · 3,400 RPM with M Traction Control (10-stage wheelspin)',
    finalDriveAndGearing: '3.15:1 M Active Rear Differential (0-100% electronic lock)',
    clutchOrConverter: 'Torque converter with instant 1st-gear lockup & dedicated M cooling loop',
    exhaustPeakDb: 97,
    valvedExhaustSpec: 'Dual electronic flap quad-tip M Sport exhaust (100mm tips)',
    soundCharacterNote: 'Deep S58 straight-six bark; mid-pipe resonance delete popular in SA for sharper upper-RPM howl',
    coolingHardware: 'Track-grade indirect charge cooler + 2 remote oil/coolant coolers + trans cooler',
    factoryBrakeFluidSpec: 'DOT 4 LV (M Carbon Ceramic option handles repeated 250→70 km/h stops)',
    alignmentAdjustability: 'Factory −1.5° front camber; BMW M Performance swivel bearings unlock −2.1°',
    trackReadinessRating: 'Track-Ready OEM',
    kyalamiGpBenchmark: '1:54.2 (M4 Competition M xDrive · Cup 2 tyres)',
    highveldAltitudeNote: 'Twin-turbo S58 holds full 390 kW target boost at 1,700m Johannesburg altitude with zero perceptible fade',
    saFuelAndOctaneNote: 'Requires 95 RON minimum; SA S58 tuners recommend E20-E30 blend for 500+ kW Stage 2 runs',
  },
  'porsche-911-gt3-992': {
    weightDistributionFrontPct: 39,
    weightDistributionRearPct: 61,
    lateralSkidpadG: 1.18,
    braking100To0Meters: 28.9,
    steeringRackType: 'Motorsport-calibrated EPS with double-wishbone front axle',
    steeringRatioLabel: '14.2:1 (Quick-ratio GT3 rack)',
    turnsLockToLock: '2.3 turns',
    rearAxleSteering: 'Standard · Up to 2.0° counter-phase (agility) & in-phase (high-speed stability)',
    shiftTimeLabel: '<50 ms (7-Speed Motorsport PDK · Short mechanical ratios)',
    launchControlSpec: 'Standard · 6,200 RPM PDK Launch + Paddle-Neutral clutch-kick function',
    finalDriveAndGearing: '3.97:1 final drive · Top speed reached in 6th/7th near 9,000 RPM',
    clutchOrConverter: 'Dual wet motorsport clutches (or optional 6-speed GT Sport manual)',
    exhaustPeakDb: 103,
    valvedExhaustSpec: 'Lightweight stainless steel valved dual-centre exhaust (10 kg lighter)',
    soundCharacterNote: 'Six individual throttle bodies scream cleanly from 6,500 to 9,000 RPM without artificial synthesis',
    coolingHardware: 'Triple front radiator stack + dry-sump 7-stage oil scavenge pump + PDK oil cooler',
    factoryBrakeFluidSpec: 'High-boiling-point Porsche Motorsport DOT 4 + dedicated front brake cooling ducts',
    alignmentAdjustability: 'Full motorsport shims for front/rear camber (−2.5°+ track spec), caster, ride height & ARB holes',
    trackReadinessRating: 'Track-Ready OEM',
    kyalamiGpBenchmark: '1:49.1 (992.1 GT3 · Cup 2 R tyres)',
    highveldAltitudeNote: 'Naturally aspirated 4.0L loses ~15-17% peak output at Johannesburg 1,700m (~315 kW effective vs 375 kW coastal Cape Town)',
    saFuelAndOctaneNote: '95 RON SA unleaded supported by knock sensors; 98 RON racing fuel recommended for Red Star / Kyalami track days',
  },
  'vw-polo-gti-modified': {
    weightDistributionFrontPct: 62,
    weightDistributionRearPct: 38,
    lateralSkidpadG: 1.01,
    braking100To0Meters: 33.2,
    steeringRackType: 'MQB A0 Electric Rack with stiffened subframe bushes',
    steeringRatioLabel: '14.3:1',
    turnsLockToLock: '2.4 turns',
    rearAxleSteering: 'Not fitted (Torsion beam + upgraded rear anti-roll bar)',
    shiftTimeLabel: '~75 ms (Stage 2 TCU raised clamping pressure · DQ250 6-DSG)',
    launchControlSpec: 'Custom TCU Launch · 3,600 RPM with boost-by-gear traction ramp',
    finalDriveAndGearing: '3.45:1 final drive (6-speed wet DSG)',
    clutchOrConverter: 'Upgraded TCU clamping pressure on DQ250 wet multi-plate clutches',
    exhaustPeakDb: 96,
    valvedExhaustSpec: '76mm stainless catless/high-flow downpipe + valved cat-back system',
    soundCharacterNote: 'Sharp turbo spool whistle & pronounced DSG upshift farts on full throttle',
    coolingHardware: 'Upgraded front-mount bar-and-plate intercooler + higher-flow aluminium radiator',
    factoryBrakeFluidSpec: 'Motul RBF 660 DOT 4 + braided stainless lines + AP Racing 4-pot calipers',
    alignmentAdjustability: 'Ohlins camber top mounts set to −2.2° front camber for crisp turn-in',
    trackReadinessRating: 'Track-Ready OEM',
    kyalamiGpBenchmark: '2:05.5 (Stage 2 Track Spec on semi-slicks)',
    highveldAltitudeNote: 'Stage 2 turbo mapping holds ~208-212 kW on Gauteng Reef; upgraded FMIC prevents heat-soak after 4 hot laps',
    saFuelAndOctaneNote: 'Tuned for SA 95 RON + optional methanol/octane booster map for summer Zwartkops track days',
  },
  'toyota-hilux-gd6': {
    weightDistributionFrontPct: 57,
    weightDistributionRearPct: 43,
    lateralSkidpadG: 0.74,
    braking100To0Meters: 41.5,
    steeringRackType: 'Variable Flow Control (VFC) Hydraulic Rack & Pinion',
    steeringRatioLabel: '17.6:1',
    turnsLockToLock: '3.3 turns',
    rearAxleSteering: 'Not fitted (Live solid rear axle on leaf springs)',
    shiftTimeLabel: '~320 ms (Aisin AC60F 6-Speed Heavy-Duty Auto)',
    launchControlSpec: 'None (Low-range 2.566:1 transfer case & DAC crawl control instead)',
    finalDriveAndGearing: '3.909:1 axle ratio with 2.566:1 low-range multiplier',
    clutchOrConverter: 'Heavy-duty torque converter with lockup in gears 3-6 for towing',
    exhaustPeakDb: 82,
    valvedExhaustSpec: 'Single side-exit stainless exhaust with DPF regeneration monitor',
    soundCharacterNote: 'Clattery low-end 1GD-FTV diesel torque thrum; quiet at 120 km/h highway cruise',
    coolingHardware: 'Tropical-spec viscous fan + high-capacity transmission cooler for 3.5-tonne SA towing',
    factoryBrakeFluidSpec: 'DOT 3 / DOT 4 heavy-duty spec',
    alignmentAdjustability: 'Front double-wishbone camber/caster eccentrics (supports 50mm overland lift kits)',
    trackReadinessRating: 'Touring / Utility',
    kyalamiGpBenchmark: 'N/A - Overland & 3,500 kg towing chassis (4x4 benchmark)',
    highveldAltitudeNote: 'Variable-geometry turbocharger retains near-full 500 Nm low-end torque over Sani Pass & Gauteng passes',
    saFuelAndOctaneNote: 'Strictly 50 ppm Ultra-Low Sulphur Diesel (ULSD) required to protect DPF & piezo injectors',
  },
  'ford-ranger-nextgen': {
    weightDistributionFrontPct: 56,
    weightDistributionRearPct: 44,
    lateralSkidpadG: 0.78,
    braking100To0Meters: 39.8,
    steeringRackType: 'Heavy-Duty Electric Power-Assisted Steering (EPAS)',
    steeringRatioLabel: '16.8:1',
    turnsLockToLock: '3.1 turns',
    rearAxleSteering: 'Not fitted (Watt’s link coil rear on Raptor / leaf springs on Wildtrak)',
    shiftTimeLabel: '~190 ms (10R60 / 10R80 10-Speed Auto · Baja anti-lag on Raptor)',
    launchControlSpec: 'Raptor Baja Mode turbo anti-lag keeps boost spooled for 3s off-throttle',
    finalDriveAndGearing: '3.73:1 (V6 Diesel) / 4.27:1 (Raptor V6 Petrol) + 3.06:1 Low Range',
    clutchOrConverter: '10-speed adaptive torque converter with direct-shift skip-gear logic',
    exhaustPeakDb: 94,
    valvedExhaustSpec: 'Raptor Active 4-Mode Exhaust (Quiet / Normal / Sport / Baja)',
    soundCharacterNote: 'V6 EcoBoost Raptor delivers throaty twin-turbo roar in Baja; 3.0 V6 diesel is smooth & refined',
    coolingHardware: 'High-airflow intercooler + dedicated 10AT heat exchanger + Fox Live Valve damper thermal management',
    factoryBrakeFluidSpec: 'DOT 4 LV (Upgraded twin-piston ventilated discs front & rear)',
    alignmentAdjustability: 'Front upper/lower control arm eccentrics; aftermarket UCA kits widely stocked in SA',
    trackReadinessRating: 'Touring / Utility',
    kyalamiGpBenchmark: '2:18.0 est. (Ranger Raptor 3.0 V6 on All-Terrain tyres)',
    highveldAltitudeNote: 'Twin-turbo V6 (Raptor) & VGT V6 diesel retain full pulling power across Highveld & Lesotho mountain passes',
    saFuelAndOctaneNote: 'Raptor requires 95 RON unleaded; V6/Bi-Turbo diesels require 50 ppm ULSD',
  },
  'suzuki-swift-sa': {
    weightDistributionFrontPct: 61,
    weightDistributionRearPct: 39,
    lateralSkidpadG: 0.91,
    braking100To0Meters: 35.6,
    steeringRackType: 'Quick-Ratio Direct EPS (HEARTECT Lightweight Platform)',
    steeringRatioLabel: '14.5:1',
    turnsLockToLock: '2.7 turns',
    rearAxleSteering: 'Not fitted (Lightweight torsion beam)',
    shiftTimeLabel: 'Manual 5MT/6MT short-throw cable linkage',
    launchControlSpec: 'None (Manual clutch modulation; featherweight 900-970 kg launch)',
    finalDriveAndGearing: '4.29:1 (1.2) / 3.94:1 (1.4T Sport) close-ratio manual stack',
    clutchOrConverter: 'Light-action single dry plate diaphragm clutch',
    exhaustPeakDb: 84,
    valvedExhaustSpec: 'Dual rear outlets on Swift Sport (popular SA cat-back upgrade)',
    soundCharacterNote: 'Eager, rev-happy buzz on 1.2 NA; punchy midrange turbo whistle on K14C Sport',
    coolingHardware: 'Compact aluminium core; Sport adds side-mount intercooler',
    factoryBrakeFluidSpec: 'DOT 4 (Featherweight sub-1-tonne mass makes pads & rotors last 2× longer on track)',
    alignmentAdjustability: 'Front camber bolts easily installed for −1.8° club-sprint setup',
    trackReadinessRating: 'Fast Road & Track-Day',
    kyalamiGpBenchmark: '2:21.5 (Swift Sport 1.4T) - Giant-killer momentum pace at Zwartkops',
    highveldAltitudeNote: '1.2 NA drops ~16% at Reef (~50 kW effective); 1.4T Sport Boosterjet maintains full 103 kW at 1,700m',
    saFuelAndOctaneNote: 'Runs cleanly on SA 93 or 95 RON unleaded; Sport strongly prefers 95 RON',
  },
  'toyota-corolla-cross-demo': {
    weightDistributionFrontPct: 58,
    weightDistributionRearPct: 42,
    lateralSkidpadG: 0.81,
    braking100To0Meters: 38.4,
    steeringRackType: 'TNGA-C Column-Mounted EPS',
    steeringRatioLabel: '15.2:1',
    turnsLockToLock: '2.8 turns',
    rearAxleSteering: 'Not fitted',
    shiftTimeLabel: 'Seamless planetary e-CVT (zero discrete shift interruption)',
    launchControlSpec: 'None (Instant 163 Nm electric traction motor launch off the line)',
    finalDriveAndGearing: 'Planetary power-split e-CVT reduction gear (3.218:1)',
    clutchOrConverter: 'Dual motor-generator planetary power-split device (no clutches or torque converter)',
    exhaustPeakDb: 74,
    valvedExhaustSpec: 'Whisper-quiet baffled silencer; silent EV creep below 40 km/h',
    soundCharacterNote: 'Ultra-refined urban EV silence transitioning to smooth Atkinson-cycle hum under load',
    coolingHardware: 'Dedicated inverter/PCU coolant loop + cabin-air HV battery cooling fan',
    factoryBrakeFluidSpec: 'DOT 3/4 blended with regenerative braking (front pads often exceed 100,000 km)',
    alignmentAdjustability: 'Standard front toe/camber alignment spec',
    trackReadinessRating: 'Touring / Utility',
    kyalamiGpBenchmark: 'N/A - Daily efficiency & hybrid durability chassis',
    highveldAltitudeNote: 'Electric motor torque is completely unaffected by Gauteng 1,700m altitude; petrol engine loses ~15%',
    saFuelAndOctaneNote: '93 or 95 RON SA unleaded; achieves real-world 4.3-4.8 L/100 km in Joburg stop-start traffic',
  },
  'hyundai-tucson-2025': {
    weightDistributionFrontPct: 57,
    weightDistributionRearPct: 43,
    lateralSkidpadG: 0.83,
    braking100To0Meters: 37.9,
    steeringRackType: 'Rack-Mounted R-MDPS Electric Steering',
    steeringRatioLabel: '14.8:1',
    turnsLockToLock: '2.6 turns',
    rearAxleSteering: 'Not fitted (Independent multi-link rear)',
    shiftTimeLabel: '~210 ms (Hyundai 8-Speed Torque Converter Auto)',
    launchControlSpec: 'None (HTRAC AWD Lock 50:50 traction launch below 60 km/h)',
    finalDriveAndGearing: '3.51:1 final drive with tall 0.635:1 8th cruising gear',
    clutchOrConverter: 'Multi-plate lockup torque converter tuned for 416 Nm diesel torque',
    exhaustPeakDb: 78,
    valvedExhaustSpec: 'Twin chrome N-Line exhaust finishers',
    soundCharacterNote: 'Muted, well-insulated turbodiesel hum with composed highway cruising refinement',
    coolingHardware: 'Intercooled CRDi charge system + automatic transmission fluid warmer/cooler',
    factoryBrakeFluidSpec: 'DOT 4 LV',
    alignmentAdjustability: 'Front MacPherson toe & rear multi-link camber/toe eccentric adjusters',
    trackReadinessRating: 'Touring / Utility',
    kyalamiGpBenchmark: 'N/A - Family SUV / N-Line touring chassis',
    highveldAltitudeNote: '2.0D turbocharger holds full 416 Nm midrange overtaking torque across Highveld highways',
    saFuelAndOctaneNote: '50 ppm Ultra-Low Sulphur Diesel required for DPF longevity',
  },
  'volvo-ex30-ev': {
    weightDistributionFrontPct: 49,
    weightDistributionRearPct: 51,
    lateralSkidpadG: 0.90,
    braking100To0Meters: 35.1,
    steeringRackType: 'SEA2 Electric Rack with 3-Level Steering Feel (Light/Medium/Firm)',
    steeringRatioLabel: '14.6:1',
    turnsLockToLock: '2.6 turns',
    rearAxleSteering: 'Not fitted (5-link independent rear subframe)',
    shiftTimeLabel: '0 ms (Direct single-speed EV reduction drive)',
    launchControlSpec: 'Instant 343 Nm rear-axle e-torque launch (0-100 km/h in 5.3s)',
    finalDriveAndGearing: '9.86:1 single-speed rear permanent-magnet reduction gearbox',
    clutchOrConverter: 'Direct-drive helical gearset (zero clutch wear or shift lag)',
    exhaustPeakDb: 66,
    valvedExhaustSpec: 'Zero tailpipe emissions · AVAS pedestrian acoustic chime under 20 km/h',
    soundCharacterNote: 'Near-silent electric whine paired with crisp rear-wheel-drive chassis balance',
    coolingHardware: 'Liquid-cooled 69 kWh NMC battery pack with heat pump & pre-conditioning',
    factoryBrakeFluidSpec: 'DOT 4 LV + One-Pedal regenerative braking (up to 0.25 G regen deceleration)',
    alignmentAdjustability: 'Rear 5-link camber & toe adjustable; ultra-low battery CoG minimizes body roll',
    trackReadinessRating: 'Fast Road & Track-Day',
    kyalamiGpBenchmark: '2:13.4 est. (Single Motor Extended Range · 180 km/h Vmax cap)',
    highveldAltitudeNote: 'Zero altitude power loss - delivers full 200 kW & 343 Nm equally in Johannesburg (1,700m) and Cape Town (sea level)',
    saFuelAndOctaneNote: '153 kW DC fast charging (10-80% in 26 min at GridCars / Rubicon SA stations)',
  },
  'audi-q8-phev': {
    weightDistributionFrontPct: 53,
    weightDistributionRearPct: 47,
    lateralSkidpadG: 0.92,
    braking100To0Meters: 34.8,
    steeringRackType: 'Progressive Electromechanical Steering',
    steeringRatioLabel: '13.3:1 (Progressive)',
    turnsLockToLock: '2.2 turns',
    rearAxleSteering: 'Optional All-Wheel Steering (up to 5.0° rear turn reduces turning circle by 1.1m)',
    shiftTimeLabel: '~130 ms (ZF 8-Speed Tiptronic + integrated 100 kW e-motor)',
    launchControlSpec: 'Boost Launch (3.0T V6 + e-motor combined 600 Nm torque fill)',
    finalDriveAndGearing: '3.204:1 Torsen centre differential (40:60 default split)',
    clutchOrConverter: 'Torque converter with separating clutch between V6 and electric motor',
    exhaustPeakDb: 83,
    valvedExhaustSpec: 'Acoustic-tuned dual exhaust; silent 135 km/h pure EV cruise mode',
    soundCharacterNote: 'Silky EA839 V6 burble when Hybrid Boost engages; library-quiet in EV mode',
    coolingHardware: 'Dual thermal circuits for V6 turbo + 17.9 kWh HV battery + 8AT cooler',
    factoryBrakeFluidSpec: 'DOT 4 LV + 6-piston Akebono front monoblock calipers (400mm discs)',
    alignmentAdjustability: 'Adaptive air suspension adjusts ride height up to 90mm automatically',
    trackReadinessRating: 'Touring / Utility',
    kyalamiGpBenchmark: '2:11.8 est. (MLB Evo air-suspension dynamic mode)',
    highveldAltitudeNote: 'Turbo V6 + 100 kW electric torque-fill completely eliminates Highveld altitude lag',
    saFuelAndOctaneNote: '95 RON SA unleaded + 7.4 kW AC home charging for daily 45 km pure-EV Joburg commute',
  },
  'ducati-panigale-v4s': {
    weightDistributionFrontPct: 54,
    weightDistributionRearPct: 46,
    lateralSkidpadG: 1.32,
    maxLeanAngleDeg: 61,
    braking100To0Meters: 30.2,
    steeringRackType: '24.5° Rake / 100 mm Trail · Öhlins Smart EC 2.0 Steering Damper',
    steeringRatioLabel: '24.5° Headstock Rake · 100 mm Trail',
    turnsLockToLock: 'Clip-on steering lock (±25°)',
    rearAxleSteering: 'Single-sided aluminium swingarm · Counter-rotating crankshaft',
    shiftTimeLabel: '~35 ms (DQS EVO 2 Bi-Directional Quickshifter)',
    launchControlSpec: 'Ducati Power Launch (DPL) 3-Level + Wheelie Control (DWC EVO)',
    finalDriveAndGearing: '16/41 chain final drive · MotoGP-derived 1st gear ratio',
    clutchOrConverter: 'Hydraulic slipper & self-servo wet multi-plate clutch (Dry STM option)',
    exhaustPeakDb: 107,
    valvedExhaustSpec: 'Twin under-engine valved exhaust (Akrapovič full titanium raises to 168 kW)',
    soundCharacterNote: 'Twin-Pulse 90° V4 firing order produces unmistakable MotoGP Desmosedici growl to 14,500 RPM',
    coolingHardware: 'Stacked water + oil radiator pack with rear-cylinder bank deactivation at idle',
    factoryBrakeFluidSpec: 'Brembo HTC 64T / DOT 4 + Brembo Stylema monoblock calipers + Cornering ABS',
    alignmentAdjustability: 'Öhlins Smart EC 2.0 semi-active compression/rebound + adjustable swingarm pivot height',
    trackReadinessRating: 'Track-Ready OEM',
    kyalamiGpBenchmark: '1:46.8 (Expert rider · Pirelli Supercorsa SP)',
    highveldAltitudeNote: 'Naturally aspirated 1,103 cc V4 loses ~16% at 1,700m Reef (~133 kW effective vs 158.5 kW coastal)',
    saFuelAndOctaneNote: 'Strictly 95 RON unleaded; Ducati SA recommends high-octane additive for Kyalami track sessions',
  },
  'bmw-r1300gs-demo': {
    weightDistributionFrontPct: 51,
    weightDistributionRearPct: 49,
    lateralSkidpadG: 1.05,
    maxLeanAngleDeg: 52,
    braking100To0Meters: 33.6,
    steeringRackType: 'EVO Telelever Front Fork (Anti-Dive) · 26.2° Rake / 112 mm Trail',
    steeringRatioLabel: '26.2° Rake · 112 mm Trail',
    turnsLockToLock: 'Wide tapered adventure bar (±34°)',
    rearAxleSteering: 'EVO Paralever enclosed shaft drive with Adaptive Vehicle Height Control',
    shiftTimeLabel: '~65 ms (Shift Assistant Pro Up/Down Quickshifter)',
    launchControlSpec: 'Dynamic Traction Control (DTC) + Hill Start Control Pro',
    finalDriveAndGearing: '2.91:1 enclosed bevel shaft drive · 6-speed gearbox relocated beneath engine',
    clutchOrConverter: 'Anti-hopping hydraulic wet multi-plate clutch',
    exhaustPeakDb: 92,
    valvedExhaustSpec: 'Acoustic flap stainless steel silencer (Akrapovič double-flow option)',
    soundCharacterNote: 'Punchy ShiftCam flat-twin boxer thump with effortless roll-on torque from 2,500 RPM',
    coolingHardware: 'Precision air/liquid-cooled cylinder heads engineered for slow Karoo & Namibia trails',
    factoryBrakeFluidSpec: 'DOT 4 + Full Integral Pro ABS (links front lever to rear caliper automatically)',
    alignmentAdjustability: 'DSA (Dynamic Suspension Adjustment) adjusts spring rate & damping on the fly',
    trackReadinessRating: 'Touring / Utility',
    kyalamiGpBenchmark: '2:02.0 est. (Shockingly agile EVO Telelever corner-entry stability)',
    highveldAltitudeNote: 'Naturally aspirated 1,300 cc boxer loses ~15% peak at Gauteng 1,700m, offset by massive 149 Nm low-end grunt',
    saFuelAndOctaneNote: 'Knock-sensor protected for 93-95 RON SA rural fuel stations across Northern Cape & Karoo',
  },
  'yamaha-r1m-preowned': {
    weightDistributionFrontPct: 53,
    weightDistributionRearPct: 47,
    lateralSkidpadG: 1.30,
    maxLeanAngleDeg: 60,
    braking100To0Meters: 30.8,
    steeringRackType: '24.0° Rake / 102 mm Trail · Öhlins NPX Electronic Gas Forks',
    steeringRatioLabel: '24.0° Headstock Rake · 102 mm Trail',
    turnsLockToLock: 'Track clip-ons (±24°)',
    rearAxleSteering: 'Magnesium subframe · Under-braced aluminium Deltabox swingarm',
    shiftTimeLabel: '~40 ms (QSS Bi-Directional Quickshifter + 6-Axis IMU)',
    launchControlSpec: 'Yamaha Launch Control System (LCS) 2-Mode + Slide Control (SCS)',
    finalDriveAndGearing: '16/41 chain final drive · Close-ratio 6-speed cassette gearbox',
    clutchOrConverter: 'Assist & Slipper wet clutch with Engine Brake Management (EBM)',
    exhaustPeakDb: 105,
    valvedExhaustSpec: 'Titanium EXUP mid-pipe valve + titanium end-can',
    soundCharacterNote: 'Uneven 270°-180°-90°-180° Crossplane CP4 inline-four sounds like a miniature V8 at 14,000 RPM',
    coolingHardware: 'Curved high-capacity radiator + integrated oil cooler + CCU GPS datalogger',
    factoryBrakeFluidSpec: 'DOT 4 + Brake Control (BC) cornering ABS + stainless front brake lines',
    alignmentAdjustability: 'Öhlins Electronic Racing Suspension (ERS) via Y-TRAC tablet/phone telemetry app',
    trackReadinessRating: 'Track-Ready OEM',
    kyalamiGpBenchmark: '1:47.9 (Track-day pace on Bridgestone RS11 / Slicks)',
    highveldAltitudeNote: 'High-revving NA 998 cc CP4 drops ~16% at 1,700m Reef (~123 kW effective vs 147 kW at Killarney Cape Town)',
    saFuelAndOctaneNote: '95 RON SA unleaded minimum; CCU GPS telemetry maps Kyalami & Red Star laps natively',
  },
};

export function getEnthusiastTelemetrySpec(
  vehicle: VehicleListing
): EnthusiastTelemetrySpec {
  const isMotorbike = vehicle.category === 'motorbike';
  const kerbWeightKg = Math.max(120, vehicle.performance.kerbWeightKg || (isMotorbike ? 200 : 1500));
  const peakKw = Math.max(
    vehicle.powerKw,
    vehicle.modifiedBuild?.measuredOutputKw ?? 0
  );
  const peakHp = Math.round(peakKw * 1.34102);

  const kwPerTonne = Number(((peakKw / kerbWeightKg) * 1000).toFixed(1));
  const hpPerTonne = Number(((peakHp / kerbWeightKg) * 1000).toFixed(1));

  const curated = CURATED_ENTHUSIAST_SPECS[vehicle.id];
  if (curated) {
    return {
      vehicleId: vehicle.id,
      isMotorbike,
      kerbWeightKg,
      kwPerTonne,
      hpPerTonne,
      ...curated,
    };
  }

  // Deterministic fallback for dealer-synced or custom vehicles
  const isTurbo = /turbo|supercharg/i.test(vehicle.aspiration);
  const isEv = vehicle.powertrainType === 'EV';
  const isRwd = /rwd/i.test(vehicle.drivetrain);
  const isBakkie = vehicle.bodyStyle === 'Bakkie 4x4';

  const frontPct = isMotorbike ? 52 : isEv ? 50 : isRwd ? 51 : isBakkie ? 57 : 59;
  const rearPct = 100 - frontPct;

  return {
    vehicleId: vehicle.id,
    isMotorbike,
    kerbWeightKg,
    kwPerTonne,
    hpPerTonne,
    weightDistributionFrontPct: frontPct,
    weightDistributionRearPct: rearPct,
    lateralSkidpadG: isMotorbike ? 1.15 : isBakkie ? 0.76 : kwPerTonne > 160 ? 0.98 : 0.85,
    maxLeanAngleDeg: isMotorbike ? 55 : undefined,
    braking100To0Meters: isBakkie ? 40.5 : kwPerTonne > 180 ? 33.0 : 36.8,
    steeringRackType: isMotorbike
      ? 'Sport-tuned Telescopic / Inverted Fork Geometry'
      : 'Speed-Sensitive Electric Power Steering (EPS)',
    steeringRatioLabel: isMotorbike ? '24.5° Rake · 102 mm Trail' : '14.8:1',
    turnsLockToLock: isMotorbike ? 'Standard steering lock' : '2.6 turns',
    rearAxleSteering: 'Not fitted',
    shiftTimeLabel: isEv ? '0 ms (Single-Speed EV)' : `${vehicle.gearbox}`,
    launchControlSpec:
      kwPerTonne > 140
        ? 'Electronic Traction Launch Supported'
        : 'Standard Street Calibration',
    finalDriveAndGearing: vehicle.gearbox,
    clutchOrConverter: isEv
      ? 'Direct Single-Speed Reduction Drive'
      : vehicle.gearbox,
    exhaustPeakDb: isEv ? 67 : isMotorbike ? 98 : 84,
    valvedExhaustSpec: isEv ? 'Zero Tailpipe Emissions (AVAS Chime)' : 'OEM Acoustic Silencer',
    soundCharacterNote: isEv
      ? 'Quiet linear electric drive with zero gearshift interruption'
      : `${vehicle.engineLayout} (${vehicle.aspiration}) mechanical soundtrack`,
    coolingHardware: 'SA Tropical-Spec Ambient Thermal Management',
    factoryBrakeFluidSpec: 'DOT 4 LV Specification',
    alignmentAdjustability: 'OEM Street Camber & Toe Geometry',
    trackReadinessRating:
      kwPerTonne > 180 ? 'Fast Road & Track-Day' : 'Touring / Utility',
    kyalamiGpBenchmark:
      kwPerTonne > 180
        ? 'Estimated sub-2:08 Kyalami GP club pace'
        : 'Road / Touring focused chassis calibration',
    highveldAltitudeNote: isEv
      ? 'Zero Highveld (1,700m) altitude power loss - full electric output across SA'
      : isTurbo
      ? 'Forced induction compensates for ~92-95% of Gauteng 1,700m altitude air-density drop'
      : 'Naturally aspirated engine experiences ~15-17% output reduction at Johannesburg 1,700m elevation vs coast',
    saFuelAndOctaneNote: isEv
      ? 'Compatible with SA Type 2 AC & CCS2 DC public chargers'
      : vehicle.fuelType === 'Diesel'
      ? 'Requires 50 ppm Ultra-Low Sulphur Diesel (ULSD)'
      : 'Calibrated for 95 RON South African unleaded petrol',
  };
}
