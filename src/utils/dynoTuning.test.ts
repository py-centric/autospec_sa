import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import { computeStockVsRetunedDyno } from './dynoTuning';
import { getVehicleGroundClearance } from '../data/saGroundClearance';

test('computeStockVsRetunedDyno generates valid stock vs re-tuned curves for all verified SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const result = computeStockVsRetunedDyno(vehicle, vehicle.trims[0]);
    assert.ok(result.stockCurve.length >= 2, `Expected stock curve points for ${vehicle.id}`);
    assert.equal(result.retunedCurve.length, result.stockCurve.length);
    assert.ok(result.retunedPeakKw >= result.stockPeakKw);
    assert.ok(result.retunedPeakTorqueNm >= result.stockPeakTorqueNm);
  }
});

test('getVehicleGroundClearance covers every verified SA vehicle cleanly', () => {
  for (const vehicle of SA_VEHICLES) {
    const gc = getVehicleGroundClearance(vehicle);
    assert.ok(gc.groundClearanceMm >= 100, `Expected valid ground clearance for ${vehicle.id}`);
    if (vehicle.bodyStyle === 'Bakkie 4x4') {
      assert.equal(gc.isOffroadCapable, true, `${vehicle.id} bakkie must be flagged offroad capable`);
    }
  }
});
