import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import { getVehicleParkingAndAutonomousSpec } from '../data/saParkingAndAutonomousSpecs';

test('getVehicleParkingAndAutonomousSpec returns valid SA parking and telematics spec for every verified SA vehicle', () => {
  for (const vehicle of SA_VEHICLES) {
    const spec = getVehicleParkingAndAutonomousSpec(vehicle);
    assert.ok(spec.autonomyLevel.length > 0, `Expected autonomyLevel for ${vehicle.id}`);
    assert.ok(spec.parkAssistSystemName.length > 0, `Expected parkAssistSystemName for ${vehicle.id}`);
    assert.ok(spec.appName.length > 0, `Expected appName for ${vehicle.id}`);
  }
});
