import { TorquePowerPoint, VehicleListing, VehicleTrim } from '../types/vehicle';
import { getTrimRedlineRpm } from '../data/saBuyerFeatures';

export interface RetuneDynoProfile {
  trimId: string;
  trimName: string;
  tuneStageLabel: string;
  fuelRequirement: string;
  saEstimatedCostZar: number;
  stockPeakKw: number;
  stockPeakHp: number;
  stockPeakTorqueNm: number;
  stockRedlineRpm: number | null;
  retunedPeakKw: number;
  retunedPeakHp: number;
  retunedPeakTorqueNm: number;
  retunedRedlineRpm: number | null;
  gainKw: number;
  gainHp: number;
  gainTorqueNm: number;
  gainPctKw: number;
  gainPctNm: number;
  stockCurve: TorquePowerPoint[];
  retunedCurve: TorquePowerPoint[];
  tunerNotes: string;
}

function kwToHp(kw: number): number {
  return Math.round(kw * 1.34102);
}

/**
 * Generates an authentic, RPM-shaped 'Factory Stock' vs 'Re-Tuned' dyno comparison
 * for any selected vehicle trim level. Accounts for forced induction (turbo petrol/diesel),
 * high-revving naturally aspirated engines, hybrid/PHEV systems, and EV software calibrations.
 */
export function computeStockVsRetunedDyno(
  vehicle: VehicleListing,
  trim?: VehicleTrim | null
): RetuneDynoProfile {
  const activeTrim = trim ?? vehicle.trims[0];
  const trimId = activeTrim?.id ?? vehicle.id;
  const trimName = activeTrim?.name ?? `${vehicle.brand} ${vehicle.model}`;

  const rawStockCurve =
    activeTrim && activeTrim.torquePowerCurve.length > 0
      ? activeTrim.torquePowerCurve
      : vehicle.torquePowerCurve;

  const stockCurve: TorquePowerPoint[] = [...rawStockCurve]
    .sort((a, b) => a.rpm - b.rpm)
    .map((pt) => ({
      rpm: pt.rpm,
      powerKw: pt.powerKw,
      torqueNm: pt.torqueNm,
    }));

  const stockRedlineRpm = getTrimRedlineRpm(vehicle, activeTrim);
  const stockPeakKw = activeTrim?.powerKw ?? vehicle.powerKw;
  const stockPeakTorqueNm = activeTrim?.torqueNm ?? vehicle.torqueNm;

  const isEv = vehicle.powertrainType === 'EV';
  const isPhev = vehicle.powertrainType === 'PHEV';
  const isHev = vehicle.powertrainType === 'HEV';
  const isDiesel = vehicle.fuelType === 'Diesel';
  const isTurbo =
    /turbo|twin-turbo|bi-turbo|supercharg|tsi|tfsi|ecoboost|gd-6|crdi/i.test(
      `${vehicle.aspiration} ${vehicle.engineCode} ${trimName}`
    );

  // Determine trim-proportional gain figures grounded in SA aftermarket benchmarks
  const baseKw = Math.max(1, vehicle.powerKw);
  const baseNm = Math.max(1, vehicle.torqueNm);
  const trimKwRatio = stockPeakKw / baseKw;
  const trimNmRatio = stockPeakTorqueNm / baseNm;

  let gainKw: number;
  let gainTorqueNm: number;
  let tuneStageLabel: string;
  let fuelRequirement: string;
  let saEstimatedCostZar: number;
  let redlineBumpRpm = 0;
  let tunerNotes: string;

  if (vehicle.aftermarketSupport.stage1GainKw && !isEv) {
    gainKw = Math.max(
      6,
      Math.round(vehicle.aftermarketSupport.stage1GainKw * Math.min(1.35, Math.max(0.75, trimKwRatio)))
    );
    const rawNmGain =
      vehicle.aftermarketSupport.stage1GainNm ?? Math.round(stockPeakTorqueNm * 0.2);
    gainTorqueNm = Math.max(
      6,
      Math.round(rawNmGain * Math.min(1.35, Math.max(0.75, trimNmRatio)))
    );

    if (vehicle.modifiedBuild) {
      tuneStageLabel = 'Stage 2+ Custom Track Calibration';
      fuelRequirement = 'SA 95 RON + Ethanol Blend / Water-Meth';
      saEstimatedCostZar = 14500;
      redlineBumpRpm = 200;
      tunerNotes =
        'Re-tuned high-boost map with raised torque limiter, sharpened midrange spool, and DSG TCU clamp pressure recalibration.';
    } else if (isDiesel) {
      tuneStageLabel = 'Stage 1 SA Diesel ECU + Torque Calibration';
      fuelRequirement = '50ppm Low-Sulphur SA Diesel';
      saEstimatedCostZar = 9800;
      redlineBumpRpm = 0;
      tunerNotes =
        'Optimised injection timing and rail pressure for safe EGT margins when towing at Gauteng Highveld altitude (1,700m).';
    } else if (vehicle.category === 'motorbike') {
      tuneStageLabel = 'Race ECU Flash + Akrapovič Map';
      fuelRequirement = 'SA 95 RON Unleaded';
      saEstimatedCostZar = 11500;
      redlineBumpRpm = 300;
      tunerNotes =
        'Removes Euro 5 midrange throttle restrictions, smooths ride-by-wire tip-in, and extends top-end over-rev at Kyalami.';
    } else {
      tuneStageLabel = 'Stage 1 ECU + TCU Performance Remap';
      fuelRequirement = 'SA 95 RON Unleaded';
      saEstimatedCostZar = 12500;
      redlineBumpRpm = isTurbo ? 200 : 150;
      tunerNotes =
        'Calibrated by SA specialist tuners (e.g. CPI / Revo / Stealth) for Highveld 95 RON knock thresholds with stock hardware.';
    }
  } else if (isEv) {
    gainKw = Math.round(stockPeakKw * 0.14);
    gainTorqueNm = Math.round(stockPeakTorqueNm * 0.12);
    tuneStageLabel = 'Inverter Software Performance Unlock';
    fuelRequirement = 'High-Voltage Traction Battery (≥70% SoC)';
    saEstimatedCostZar = 18900;
    redlineBumpRpm = 0;
    tunerNotes =
      'OTA inverter current-limit unlock extending peak torque hold deeper into mid-speed highway overtaking.';
  } else if (isPhev) {
    gainKw = Math.round(stockPeakKw * 0.16);
    gainTorqueNm = Math.round(stockPeakTorqueNm * 0.15);
    tuneStageLabel = 'Stage 1 Hybrid ICE + e-Boost ECU Map';
    fuelRequirement = 'SA 95 RON + Charged Hybrid Pack';
    saEstimatedCostZar = 16500;
    redlineBumpRpm = 150;
    tunerNotes =
      'Remaps the turbocharged petrol engine boost curve while retaining factory e-motor torque fill at low RPM.';
  } else if (isHev) {
    gainKw = Math.max(8, Math.round(stockPeakKw * 0.08));
    gainTorqueNm = Math.max(15, Math.round(stockPeakTorqueNm * 0.09));
    tuneStageLabel = 'Throttle & Atkinson ECU Optimisation';
    fuelRequirement = 'SA 95 RON Unleaded';
    saEstimatedCostZar = 7900;
    redlineBumpRpm = 0;
    tunerNotes =
      'Mild ECU ignition and throttle-response optimisation tailored for hybrid planetary e-CVT drivability.';
  } else if (isDiesel) {
    gainKw = Math.max(18, Math.round(stockPeakKw * 0.19));
    gainTorqueNm = Math.max(55, Math.round(stockPeakTorqueNm * 0.21));
    tuneStageLabel = 'Stage 1 SA Diesel ECU Remap';
    fuelRequirement = '50ppm Low-Sulphur SA Diesel';
    saEstimatedCostZar = 9500;
    redlineBumpRpm = 0;
    tunerNotes =
      'Delivers stronger low-to-midrange overtaking pull while staying within factory DPF and gearbox thermal limits.';
  } else if (isTurbo) {
    gainKw = Math.max(20, Math.round(stockPeakKw * 0.22));
    gainTorqueNm = Math.max(45, Math.round(stockPeakTorqueNm * 0.24));
    tuneStageLabel = 'Stage 1 ECU Performance Remap';
    fuelRequirement = 'SA 95 RON Unleaded';
    saEstimatedCostZar = 11800;
    redlineBumpRpm = 200;
    tunerNotes =
      'Raised boost target and revised ignition advance for substantial midrange torque and top-end power gains.';
  } else {
    // High-revving naturally aspirated (e.g. Porsche 911 GT3, Suzuki Swift 1.2, R 1300 GS)
    gainKw = Math.max(6, Math.round(stockPeakKw * 0.055));
    gainTorqueNm = Math.max(10, Math.round(stockPeakTorqueNm * 0.06));
    tuneStageLabel =
      stockPeakKw >= 300
        ? 'Motorsport ECU + Valved Headers Calibration'
        : 'NA Intake, Exhaust & ECU Calibration';
    fuelRequirement = 'SA 95 RON Unleaded';
    saEstimatedCostZar = stockPeakKw >= 300 ? 34500 : 8500;
    redlineBumpRpm = stockRedlineRpm ? 200 : 0;
    tunerNotes =
      stockPeakKw >= 300
        ? 'Refines upper-RPM cam phasing and air-fuel ratio above 6,000 RPM for sharper throttle response and stronger top-end pull.'
        : 'Modest naturally aspirated ignition and cam-timing calibration improving midrange throttle linearity.';
  }

  const retunedPeakKw = stockPeakKw + gainKw;
  const retunedPeakTorqueNm = stockPeakTorqueNm + gainTorqueNm;
  const retunedRedlineRpm =
    stockRedlineRpm !== null ? stockRedlineRpm + redlineBumpRpm : null;

  // Shape the re-tuned curve authentically across the RPM range:
  // Low idle RPMs gain less; midrange torque plateau and upper-RPM power band gain full multiplier.
  const minRpm = stockCurve[0]?.rpm ?? 1000;
  const maxRpm = stockCurve[stockCurve.length - 1]?.rpm ?? 7000;
  const rpmSpan = Math.max(1, maxRpm - minRpm);

  const kwRatio = retunedPeakKw / Math.max(1, stockPeakKw);
  const nmRatio = retunedPeakTorqueNm / Math.max(1, stockPeakTorqueNm);

  const retunedCurve: TorquePowerPoint[] = stockCurve.map((pt, idx) => {
    const progress = (pt.rpm - minRpm) / rpmSpan; // 0 at lowest RPM -> 1 at peak RPM
    let kwShapeFactor: number;
    let nmShapeFactor: number;

    if (isEv) {
      // EVs gain mostly from mid-to-upper speed inverter hold
      kwShapeFactor = 0.55 + 0.45 * Math.min(1, progress * 1.35);
      nmShapeFactor = 0.65 + 0.35 * Math.min(1, progress * 1.25);
    } else if (isTurbo || isDiesel || isPhev) {
      // Turbo/diesel tunes swell strongly through midrange (progress 0.25..0.85) and carry top end
      const midBoost = Math.sin(Math.min(1, Math.max(0.15, progress)) * Math.PI);
      nmShapeFactor = 0.52 + 0.48 * Math.min(1, 0.35 + midBoost * 0.72);
      kwShapeFactor = 0.48 + 0.52 * Math.min(1, progress * 1.18 + 0.15);
    } else {
      // Naturally aspirated tunes build progressively toward high RPM
      kwShapeFactor = 0.35 + 0.65 * Math.pow(progress, 0.85);
      nmShapeFactor = 0.4 + 0.6 * Math.pow(progress, 0.8);
    }

    // Ensure at least the peak point achieves full target scaling cleanly
    const isPeakKwPoint =
      pt.powerKw === Math.max(...stockCurve.map((p) => p.powerKw));
    const isPeakNmPoint =
      pt.torqueNm === Math.max(...stockCurve.map((p) => p.torqueNm));

    const effectiveKwMult = isPeakKwPoint
      ? kwRatio
      : 1 + (kwRatio - 1) * kwShapeFactor;
    const effectiveNmMult = isPeakNmPoint
      ? nmRatio
      : 1 + (nmRatio - 1) * nmShapeFactor;

    const scaledKw = Math.round(pt.powerKw * effectiveKwMult);
    const scaledNm = Math.round(pt.torqueNm * effectiveNmMult);

    // Guarantee re-tuned curve never drops below stock due to rounding
    return {
      rpm: pt.rpm,
      powerKw: Math.max(pt.powerKw + (idx > 0 ? 1 : 0), scaledKw),
      torqueNm: Math.max(pt.torqueNm + (idx > 0 ? 1 : 0), scaledNm),
    };
  });

  const actualRetunedPeakKw = Math.max(
    retunedPeakKw,
    ...retunedCurve.map((p) => p.powerKw)
  );
  const actualRetunedPeakNm = Math.max(
    retunedPeakTorqueNm,
    ...retunedCurve.map((p) => p.torqueNm)
  );
  const actualGainKw = actualRetunedPeakKw - stockPeakKw;
  const actualGainNm = actualRetunedPeakNm - stockPeakTorqueNm;

  return {
    trimId,
    trimName,
    tuneStageLabel,
    fuelRequirement,
    saEstimatedCostZar,
    stockPeakKw,
    stockPeakHp: kwToHp(stockPeakKw),
    stockPeakTorqueNm,
    stockRedlineRpm,
    retunedPeakKw: actualRetunedPeakKw,
    retunedPeakHp: kwToHp(actualRetunedPeakKw),
    retunedPeakTorqueNm: actualRetunedPeakNm,
    retunedRedlineRpm,
    gainKw: actualGainKw,
    gainHp: kwToHp(actualRetunedPeakKw) - kwToHp(stockPeakKw),
    gainTorqueNm: actualGainNm,
    gainPctKw: Number(((actualGainKw / Math.max(1, stockPeakKw)) * 100).toFixed(1)),
    gainPctNm: Number(((actualGainNm / Math.max(1, stockPeakTorqueNm)) * 100).toFixed(1)),
    stockCurve,
    retunedCurve,
    tunerNotes,
  };
}
