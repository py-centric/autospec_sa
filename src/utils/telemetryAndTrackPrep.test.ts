import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  calculateBrakingThermalAnalysis,
  calculateHighveldAltitudeCorrection,
  calculatePitLaneTyreTargets,
  SA_TRACK_CIRCUIT_PRESETS,
} from './trackDayPrepCalculators';

test('SA Track-Day & Highveld Pit-Lane Prep Calculators handle verified SA_VEHICLES cleanly with null-safe fallbacks', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const ex30 = SA_VEHICLES.find((v) => v.id === 'volvo-ex30-sa')!;
  const kyalami = SA_TRACK_CIRCUIT_PRESETS[0];
  assert.ok(kyalami);

  const golfAlt = calculateHighveldAltitudeCorrection(golf, kyalami, 26);
  assert.ok(golfAlt.correctedTrackPowerKw > 0);
  assert.ok(golfAlt.powerLossPct >= 0);

  const evAlt = calculateHighveldAltitudeCorrection(ex30, kyalami, 26);
  assert.equal(evAlt.powerLossPct, 0);

  const brakeThermal = calculateBrakingThermalAnalysis(golf, kyalami, 28);
  assert.ok(brakeThermal.estimatedRotorPeakTempC > 200);

  const tyreTarget = calculatePitLaneTyreTargets({
    compoundType: 'Semi-Slick R-Compound',
    tarmacTempC: 36,
    weightDistributionFrontPct: 58,
  });
  assert.ok(tyreTarget.recommendedColdFrontBar < tyreTarget.optimalHotFrontBar);
});
