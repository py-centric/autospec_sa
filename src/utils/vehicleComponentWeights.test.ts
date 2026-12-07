import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  buildVehicleComponentWeightBreakdown,
  formatWeightValue,
  simulateLightweightingPackage,
} from './vehicleComponentWeights';

test('buildVehicleComponentWeightBreakdown conserves exact kerb weight across every SA vehicle', () => {
  for (const vehicle of SA_VEHICLES) {
    const breakdown = buildVehicleComponentWeightBreakdown(vehicle);
    assert.equal(
      breakdown.totalAccountedKg,
      breakdown.kerbWeightKg,
      `${vehicle.id}: accounted mass must equal kerb weight`
    );
    assert.ok(breakdown.items.length >= 10, `${vehicle.id} should list at least 10 elements`);
    assert.ok(breakdown.unsprungMassKg > 0 && breakdown.sprungMassKg > 0);
    assert.equal(
      Math.round((breakdown.sprungMassKg + breakdown.unsprungMassKg) * 10) / 10,
      breakdown.kerbWeightKg
    );

    if (vehicle.category === 'car') {
      const names = breakdown.items.map((i) => i.name.toLowerCase());
      assert.ok(
        names.some((n) => n.includes('hood') || n.includes('bonnet')),
        `${vehicle.id} must include hood/bonnet weight`
      );
      assert.ok(
        names.some((n) => n.includes('front doors')),
        `${vehicle.id} must include front doors weight`
      );
      assert.ok(
        names.some((n) => n.includes('transmission')),
        `${vehicle.id} must include transmission weight`
      );
      if (vehicle.powertrainType !== 'EV') {
        assert.ok(
          names.some((n) => n.includes('engine block')),
          `${vehicle.id} must include engine block weight`
        );
      }
      assert.ok(
        names.some((n) => n.includes('wheels')),
        `${vehicle.id} must include wheels & tyres weight`
      );
    }
  }
});

test('buildVehicleComponentWeightBreakdown tailors EV vs Bakkie vs Sedan architectures', () => {
  const volvoEv = SA_VEHICLES.find((v) => v.powertrainType === 'EV')!;
  const hilux = SA_VEHICLES.find((v) => v.model.toLowerCase().includes('hilux'))!;
  const bmw3 = SA_VEHICLES.find((v) => v.id === 'bmw-3-series-sa')!;

  const evBreakdown = buildVehicleComponentWeightBreakdown(volvoEv);
  assert.ok(
    evBreakdown.items.some((i) => i.id === 'hv-battery-pack' && i.weightKg > 350),
    'EV breakdown must itemize heavy HV traction battery pack'
  );

  const bakkieBreakdown = buildVehicleComponentWeightBreakdown(hilux);
  assert.ok(
    bakkieBreakdown.items.some((i) => i.name.toLowerCase().includes('ladder-frame')),
    'Bakkie breakdown must reflect ladder-frame chassis'
  );

  const sedanBreakdown = buildVehicleComponentWeightBreakdown(bmw3);
  assert.ok(
    sedanBreakdown.items.length >= 6,
    'Sedan breakdown must itemize major vehicle assemblies'
  );
});

test('simulateLightweightingPackage lowers kerb weight and boosts kW/tonne', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const breakdown = buildVehicleComponentWeightBreakdown(golf);
  const upgradableIds = breakdown.items
    .filter((i) => i.lightweightUpgrade)
    .map((i) => i.id);
  assert.ok(upgradableIds.length >= 3, 'Golf should have multiple lightweighting upgrades');

  const sim = simulateLightweightingPackage(breakdown, golf.powerKw, upgradableIds);
  assert.ok(sim.totalSavingsKg > 20);
  assert.ok(sim.unsprungSavingsKg > 0);
  assert.equal(sim.newKerbWeightKg, Math.round((breakdown.kerbWeightKg - sim.totalSavingsKg) * 10) / 10);
  assert.ok(sim.newKwPerTonne > sim.baseKwPerTonne);
  assert.ok(sim.estimatedZeroTo100DeltaSec < 0);
  assert.equal(formatWeightValue(100, false), '100 kg');
  assert.ok(formatWeightValue(100, true).includes('lbs'));
});
