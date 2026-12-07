import { VehicleListing } from '../types/vehicle';

export type SaTrackCircuitPresetId =
  | 'kyalami-gp'
  | 'zwartkops'
  | 'killarney-cpt'
  | 'aldo-scribante'
  | 'dezzi-kzn';

export interface SaTrackCircuitPreset {
  id: SaTrackCircuitPresetId;
  name: string;
  province: string;
  altitudeMetersAsl: number;
  barometricPressureKpa: number;
  trackLengthKm: number;
  defaultAmbientTempC: number;
  defaultTarmacTempC: number;
  peakBrakingZoneLabel: string;
  peakApproachSpeedKmh: number;
  apexCornerSpeedKmh: number;
}

export const SA_TRACK_CIRCUIT_PRESETS: SaTrackCircuitPreset[] = [
  {
    id: 'kyalami-gp',
    name: 'Kyalami Grand Prix Circuit',
    province: 'Midrand, Gauteng (Highveld)',
    altitudeMetersAsl: 1550,
    barometricPressureKpa: 84.5,
    trackLengthKm: 4.522,
    defaultAmbientTempC: 25,
    defaultTarmacTempC: 38,
    peakBrakingZoneLabel: 'T1 Crowthorne Corner (Downhill Main Straight)',
    peakApproachSpeedKmh: 238,
    apexCornerSpeedKmh: 84,
  },
  {
    id: 'zwartkops',
    name: 'Zwartkops Raceway',
    province: 'Pretoria West, Gauteng (Highveld)',
    altitudeMetersAsl: 1460,
    barometricPressureKpa: 85.4,
    trackLengthKm: 2.4,
    defaultAmbientTempC: 26,
    defaultTarmacTempC: 40,
    peakBrakingZoneLabel: 'T5 Tabletop Hairpin Braking Zone',
    peakApproachSpeedKmh: 196,
    apexCornerSpeedKmh: 68,
  },
  {
    id: 'killarney-cpt',
    name: 'Killarney International Raceway',
    province: 'Table View, Western Cape (Sea Level)',
    altitudeMetersAsl: 18,
    barometricPressureKpa: 101.1,
    trackLengthKm: 3.267,
    defaultAmbientTempC: 21,
    defaultTarmacTempC: 31,
    peakBrakingZoneLabel: 'T5 Fastron Corner (End of Back Straight)',
    peakApproachSpeedKmh: 228,
    apexCornerSpeedKmh: 78,
  },
  {
    id: 'aldo-scribante',
    name: 'Aldo Scribante Race Circuit',
    province: 'Gqeberha, Eastern Cape (Coastal)',
    altitudeMetersAsl: 45,
    barometricPressureKpa: 100.8,
    trackLengthKm: 2.48,
    defaultAmbientTempC: 22,
    defaultTarmacTempC: 32,
    peakBrakingZoneLabel: 'T1 Conti Sweep Entry',
    peakApproachSpeedKmh: 205,
    apexCornerSpeedKmh: 82,
  },
  {
    id: 'dezzi-kzn',
    name: 'Dezzi South Coast Raceway',
    province: 'Port Shepstone, KwaZulu-Natal (Sea Level)',
    altitudeMetersAsl: 22,
    barometricPressureKpa: 101.0,
    trackLengthKm: 2.5,
    defaultAmbientTempC: 27,
    defaultTarmacTempC: 41,
    peakBrakingZoneLabel: 'Ocean View Hairpin Braking Zone',
    peakApproachSpeedKmh: 198,
    apexCornerSpeedKmh: 66,
  },
];

export interface HighveldAltitudeCorrectionResult {
  circuitName: string;
  altitudeMetersAsl: number;
  barometricPressureKpa: number;
  inductionCategory: 'Naturally Aspirated' | 'Turbocharged / Forced Induction' | 'Pure Electric (EV)';
  seaLevelPowerKw: number;
  correctedTrackPowerKw: number;
  powerLossKw: number;
  powerLossPct: number;
  seaLevelTorqueNm: number;
  correctedTrackTorqueNm: number;
  seaLevelZeroTo100Sec: number;
  correctedZeroTo100Sec: number;
  estimatedCircuitLapTime: string;
  estimatedCircuitLapSec: number;
  engineeringSummary: string;
}

export interface BrakingThermalAnalysisResult {
  peakEntrySpeedKmh: number;
  apexSpeedKmh: number;
  kineticEnergyDissipatedKj: number;
  peakBrakingPowerKw: number;
  estimatedRotorPeakTempC: number;
  estimatedCaliperFluidTempC: number;
  oemDot4DryBoilC: number;
  racingSrfDryBoilC: number;
  oemFluidSafetyMarginC: number;
  racingFluidSafetyMarginC: number;
  fadeRiskRating: 'Low Thermal Risk' | 'Moderate - Upgrade Brake Fluid' | 'High - Racing DOT 4 & Track Pads Required';
  padAndFluidRecommendation: string;
}

export interface PitLaneTyreTargetResult {
  recommendedColdFrontBar: number;
  recommendedColdRearBar: number;
  recommendedColdFrontPsi: number;
  recommendedColdRearPsi: number;
  optimalHotFrontBar: number;
  optimalHotRearBar: number;
  optimalHotFrontPsi: number;
  optimalHotRearPsi: number;
  expectedThermalRiseBar: number;
  expectedThermalRisePsi: number;
  pitLaneBleedNote: string;
}

const BAR_TO_PSI = 14.5037738;

export function classifyInductionCategory(
  vehicle: Pick<
    VehicleListing,
    'powertrainType' | 'aspiration' | 'engineLayout' | 'engineCode'
  >
): 'Naturally Aspirated' | 'Turbocharged / Forced Induction' | 'Pure Electric (EV)' {
  if (vehicle.powertrainType === 'EV') {
    return 'Pure Electric (EV)';
  }
  const desc = `${vehicle.aspiration} ${vehicle.engineLayout} ${vehicle.engineCode}`.toLowerCase();
  if (
    desc.includes('turbo') ||
    desc.includes('supercharg') ||
    desc.includes('tsi') ||
    desc.includes('tfsi') ||
    desc.includes('bi-turbo') ||
    desc.includes('twin-turbo') ||
    desc.includes('gd-6') ||
    desc.includes('crdi') ||
    desc.includes('ecoboost') ||
    desc.includes('s58') ||
    desc.includes('ea888')
  ) {
    return 'Turbocharged / Forced Induction';
  }
  return 'Naturally Aspirated';
}

export function calculateHighveldAltitudeCorrection(
  vehicle: Pick<
    VehicleListing,
    | 'powertrainType'
    | 'aspiration'
    | 'engineLayout'
    | 'engineCode'
    | 'powerKw'
    | 'torqueNm'
    | 'performance'
  >,
  circuit: SaTrackCircuitPreset,
  ambientTempC: number
): HighveldAltitudeCorrectionResult {
  const inductionCategory = classifyInductionCategory(vehicle);
  const altKm = Math.max(0, circuit.altitudeMetersAsl / 1000);
  const tempPenaltyPct = Math.max(0, (ambientTempC - 18) * 0.18);

  let powerLossPct = 0;
  if (inductionCategory === 'Pure Electric (EV)') {
    // EVs have zero atmospheric oxygen loss; thinner air slightly reduces aero drag!
    powerLossPct = ambientTempC > 34 ? 1.2 : 0;
  } else if (inductionCategory === 'Turbocharged / Forced Induction') {
    // Modern electronic wastegates compensate partially at 1,550m ASL (~2.2% per 1,000m + IAT heat soak)
    powerLossPct = Number((altKm * 2.25 + tempPenaltyPct * 0.7).toFixed(1));
  } else {
    // Naturally aspirated engines lose ~10.2% per 1,000m ASL due to lower air density
    powerLossPct = Number((altKm * 10.2 + tempPenaltyPct).toFixed(1));
  }

  powerLossPct = Math.min(28, Math.max(0, powerLossPct));
  const retentionFactor = (100 - powerLossPct) / 100;

  const correctedTrackPowerKw = Math.round(vehicle.powerKw * retentionFactor);
  const powerLossKw = Math.max(0, vehicle.powerKw - correctedTrackPowerKw);
  const torqueRetention =
    inductionCategory === 'Turbocharged / Forced Induction'
      ? Math.min(1, retentionFactor + 0.015)
      : retentionFactor;
  const correctedTrackTorqueNm = Math.round(vehicle.torqueNm * torqueRetention);

  // Sprint time impact (lower power increases 0-100 time proportionally)
  const sprintPenaltyFactor =
    inductionCategory === 'Pure Electric (EV)'
      ? 1.0
      : 1 + (powerLossPct / 100) * 0.58;
  const baseZeroTo100 = vehicle.performance.zeroTo100Sec ?? 9.5;
  const correctedZeroTo100Sec = Number(
    (baseZeroTo100 * sprintPenaltyFactor).toFixed(2)
  );

  // Estimate circuit lap time based on power-to-weight and track length
  const effectiveWeightKg = vehicle.performance.kerbWeightKg ?? 1500;
  const ptwKwPerTonne =
    (correctedTrackPowerKw / Math.max(180, effectiveWeightKg)) * 1000;
  const avgCircuitSpeedKmh = Math.min(
    162,
    Math.max(108, 102 + Math.pow(ptwKwPerTonne, 0.58) * 2.15)
  );
  const estimatedCircuitLapSec = Number(
    ((circuit.trackLengthKm / avgCircuitSpeedKmh) * 3600).toFixed(2)
  );
  const mins = Math.floor(estimatedCircuitLapSec / 60);
  const remSec = (estimatedCircuitLapSec - mins * 60).toFixed(2).padStart(5, '0');
  const estimatedCircuitLapTime = `${mins}:${remSec}`;

  const engineeringSummary =
    inductionCategory === 'Pure Electric (EV)'
      ? `At ${circuit.altitudeMetersAsl}m ASL (${circuit.barometricPressureKpa} kPa), the EV traction inverter suffers 0% oxygen-density power loss - and thinner Highveld air cuts aerodynamic drag on the main straight by ~15%.`
      : inductionCategory === 'Turbocharged / Forced Induction'
      ? `At ${circuit.altitudeMetersAsl}m ASL (${circuit.barometricPressureKpa} kPa), electronic boost control raises turbocharger compressor speed to retain ${
          100 - powerLossPct
        }% of coastal output (-${powerLossKw} kW / +${(
          correctedZeroTo100Sec - baseZeroTo100
        ).toFixed(2)}s 0-100 km/h).`
      : `Naturally aspirated induction loses ${powerLossPct}% (-${powerLossKw} kW) at ${circuit.altitudeMetersAsl}m ASL (${circuit.barometricPressureKpa} kPa) due to reduced oxygen partial pressure, adding +${(
          correctedZeroTo100Sec - baseZeroTo100
        ).toFixed(2)}s to 0-100 km/h.`;

  return {
    circuitName: circuit.name,
    altitudeMetersAsl: circuit.altitudeMetersAsl,
    barometricPressureKpa: circuit.barometricPressureKpa,
    inductionCategory,
    seaLevelPowerKw: vehicle.powerKw,
    correctedTrackPowerKw,
    powerLossKw,
    powerLossPct,
    seaLevelTorqueNm: vehicle.torqueNm,
    correctedTrackTorqueNm,
    seaLevelZeroTo100Sec: baseZeroTo100,
    correctedZeroTo100Sec,
    estimatedCircuitLapTime,
    estimatedCircuitLapSec,
    engineeringSummary,
  };
}

export function calculateBrakingThermalAnalysis(
  vehicle: Pick<VehicleListing, 'performance' | 'brakes'>,
  circuit: SaTrackCircuitPreset,
  ambientTempC: number
): BrakingThermalAnalysisResult {
  const massKg = (vehicle.performance.kerbWeightKg ?? 1500) + 85; // Include 85 kg driver + helmet
  const peakEntrySpeedKmh = Math.min(
    vehicle.performance.topSpeedKmh ?? 190,
    circuit.peakApproachSpeedKmh
  );
  const apexSpeedKmh = circuit.apexCornerSpeedKmh;

  const v1Ms = peakEntrySpeedKmh / 3.6;
  const v2Ms = apexSpeedKmh / 3.6;

  // Kinetic energy ΔE = 0.5 * m * (v1^2 - v2^2) in Joules -> kJ
  const kineticEnergyDissipatedKj = Math.round(
    (0.5 * massKg * Math.max(0, v1Ms * v1Ms - v2Ms * v2Ms)) / 1000
  );

  // Typical heavy braking zone duration ~3.4 seconds
  const peakBrakingPowerKw = Math.round(kineticEnergyDissipatedKj / 3.4);

  // Front discs absorb ~72% of kinetic energy; larger rotor diameter lowers thermal spike
  const frontDiscMm = Math.max(280, vehicle.brakes?.frontDiscMm || 340);
  const rotorMassFactor = Math.pow(350 / frontDiscMm, 0.85);
  const estimatedRotorPeakTempC = Math.round(
    ambientTempC + 210 + kineticEnergyDissipatedKj * 0.42 * rotorMassFactor
  );
  const estimatedCaliperFluidTempC = Math.round(
    ambientTempC + 95 + kineticEnergyDissipatedKj * 0.165 * rotorMassFactor
  );

  const oemDot4DryBoilC = 230;
  const racingSrfDryBoilC = 320;
  const oemFluidSafetyMarginC = oemDot4DryBoilC - estimatedCaliperFluidTempC;
  const racingFluidSafetyMarginC = racingSrfDryBoilC - estimatedCaliperFluidTempC;

  const fadeRiskRating =
    oemFluidSafetyMarginC < 15
      ? 'High - Racing DOT 4 & Track Pads Required'
      : oemFluidSafetyMarginC < 45
      ? 'Moderate - Upgrade Brake Fluid'
      : 'Low Thermal Risk';

  const padAndFluidRecommendation =
    fadeRiskRating === 'High - Racing DOT 4 & Track Pads Required'
      ? `At ${kineticEnergyDissipatedKj} kJ per stop into ${circuit.peakBrakingZoneLabel}, caliper fluid reaches ~${estimatedCaliperFluidTempC}°C (within ${Math.max(
          0,
          oemFluidSafetyMarginC
        )}°C of standard DOT 4 boil). Flush with Castrol React SRF / Motul RBF 660 and fit Ferodo DS2500 / Endless MX72 pads.`
      : fadeRiskRating === 'Moderate - Upgrade Brake Fluid'
      ? `Rotor peak reaches ~${estimatedRotorPeakTempC}°C (${kineticEnergyDissipatedKj} kJ). OEM pads hold for 4-5 flying laps; high-temp DOT 4 fluid bleed is recommended before track sessions.`
      : `Light ${massKg} kg mass and ${frontDiscMm} mm front rotors keep caliper fluid at ~${estimatedCaliperFluidTempC}°C (+${oemFluidSafetyMarginC}°C safety margin below OEM DOT 4 boiling point).`;

  return {
    peakEntrySpeedKmh,
    apexSpeedKmh,
    kineticEnergyDissipatedKj,
    peakBrakingPowerKw,
    estimatedRotorPeakTempC,
    estimatedCaliperFluidTempC,
    oemDot4DryBoilC,
    racingSrfDryBoilC,
    oemFluidSafetyMarginC,
    racingFluidSafetyMarginC,
    fadeRiskRating,
    padAndFluidRecommendation,
  };
}

export function calculatePitLaneTyreTargets(input: {
  compoundType: 'Factory OEM Road' | 'UUHP Street / Sport' | 'Semi-Slick R-Compound';
  tarmacTempC: number;
  weightDistributionFrontPct: number;
}): PitLaneTyreTargetResult {
  const isSemi = input.compoundType === 'Semi-Slick R-Compound';
  const isUuhp = input.compoundType === 'UUHP Street / Sport';

  const frontBiasOffsetBar = input.weightDistributionFrontPct >= 56 ? 0.08 : 0.04;
  const baseHotBar = isSemi ? 2.3 : isUuhp ? 2.42 : 2.52;

  const optimalHotFrontBar = Number((baseHotBar + frontBiasOffsetBar).toFixed(2));
  const optimalHotRearBar = Number(baseHotBar.toFixed(2));

  const expectedThermalRiseBar = Number(
    Math.min(
      0.58,
      Math.max(0.28, (input.tarmacTempC * 0.0085 + (isSemi ? 0.21 : 0.16)))
    ).toFixed(2)
  );

  const recommendedColdFrontBar = Number(
    (optimalHotFrontBar - expectedThermalRiseBar).toFixed(2)
  );
  const recommendedColdRearBar = Number(
    (optimalHotRearBar - expectedThermalRiseBar).toFixed(2)
  );

  return {
    recommendedColdFrontBar,
    recommendedColdRearBar,
    recommendedColdFrontPsi: Number((recommendedColdFrontBar * BAR_TO_PSI).toFixed(1)),
    recommendedColdRearPsi: Number((recommendedColdRearBar * BAR_TO_PSI).toFixed(1)),
    optimalHotFrontBar,
    optimalHotRearBar,
    optimalHotFrontPsi: Number((optimalHotFrontBar * BAR_TO_PSI).toFixed(1)),
    optimalHotRearPsi: Number((optimalHotRearBar * BAR_TO_PSI).toFixed(1)),
    expectedThermalRiseBar,
    expectedThermalRisePsi: Number((expectedThermalRiseBar * BAR_TO_PSI).toFixed(1)),
    pitLaneBleedNote: `Start pit-out at ${recommendedColdFrontBar.toFixed(2)} F / ${recommendedColdRearBar.toFixed(
      2
    )} R bar. After 3 flying laps on ${input.tarmacTempC}°C tarmac, bleed ~${expectedThermalRiseBar.toFixed(
      2
    )} bar (${(expectedThermalRiseBar * BAR_TO_PSI).toFixed(1)} PSI) if hot pressures climb above ${optimalHotFrontBar.toFixed(
      2
    )}/${optimalHotRearBar.toFixed(2)} bar.`,
  };
}
