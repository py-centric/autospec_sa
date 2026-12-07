import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import { getEnthusiastTelemetrySpec } from '../data/saEnthusiastSpecs';
import {
  getOwnerMaintenanceFluidsSpec,
  getSafetyRegionAndAirbagSpec,
} from '../data/saSafetyAndMaintenanceSpecs';

test('getEnthusiastTelemetrySpec provides valid telemetry structures across all verified SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const spec = getEnthusiastTelemetrySpec(vehicle);
    assert.ok(spec.weightDistributionFrontPct > 0);
    assert.ok(spec.weightDistributionRearPct > 0);
  }
});

test('Safety region, airbag layout, and owner maintenance specs cover all verified SA_VEHICLES cleanly', () => {
  for (const vehicle of SA_VEHICLES) {
    const safety = getSafetyRegionAndAirbagSpec(vehicle);
    assert.ok(safety.airbagPositions.length >= 1);
    const maint = getOwnerMaintenanceFluidsSpec(vehicle);
    assert.ok(maint.engineOilSpec.length > 0);
  }
});
