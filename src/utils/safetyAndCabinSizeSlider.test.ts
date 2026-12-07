import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  getSegmentCabinBenchmark,
  getVehicleCabinAndErgonomicsSpec,
} from '../data/saCabinAndErgonomicsSpecs';
import {
  buildCabinClassSizeSliders,
  evaluateVehicleSafetyAndOccupancy,
} from './safetyAndCabinSizeComparison';

test('buildCabinClassSizeSliders maps legroom and headroom onto normalized class slider tracks across all SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const spec = getVehicleCabinAndErgonomicsSpec(vehicle);
    const benchmark = getSegmentCabinBenchmark(vehicle.bodyStyle);
    const model = buildCabinClassSizeSliders(spec, benchmark);
    assert.ok(model.tracks.length >= 2);
    for (const track of model.tracks) {
      assert.ok(track.vehicleMm >= 0 && track.maxScaleMm >= track.minScaleMm);
    }
  }
});

test('evaluateVehicleSafetyAndOccupancy computes safety & ADAS profiles across all verified SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const profile = evaluateVehicleSafetyAndOccupancy(vehicle);
    assert.equal(profile.vehicleId, vehicle.id);
    assert.ok(profile.adasFeatures.length >= 4);
    assert.ok(profile.adasEquipageScorePct >= 0 && profile.adasEquipageScorePct <= 100);
  }
});
