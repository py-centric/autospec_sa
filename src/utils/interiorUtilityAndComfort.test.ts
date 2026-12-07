import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  DEFAULT_UNIT_SYSTEM,
  getUnitSystemFromPreset,
} from '../data/saChassisAndDrivabilitySpecs';
import {
  evaluateVehicleComfortProfile,
  formatBottleCapacity,
  formatSmallStorageVolume,
  getCombinedVehicleAddons,
  getLifestyleAndConnectedAddons,
  getVehicleInteriorUtilitySpec,
  validateUserComfortBenchmarkInput,
} from '../data/saInteriorUtilityAndComfortSpecs';
import { calculateOwnershipBreakdown } from './calculations';

test('getVehicleInteriorUtilitySpec populates glovebox volume, door bin capacity, cupholder count, and power outlets across all SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const spec = getVehicleInteriorUtilitySpec(vehicle);
    assert.equal(spec.vehicleId, vehicle.id);
    assert.ok(spec.gloveboxVolumeLitres > 0, `Expected glovebox/compartment > 0 for ${vehicle.id}`);
    assert.ok(spec.totalSmallItemStorageLitres >= spec.gloveboxVolumeLitres);
    assert.ok(spec.powerAndFridgeOutletsSummary.length > 10);

    if (vehicle.category === 'car') {
      assert.equal(spec.isTwoWheeler, false);
      assert.ok(spec.gloveboxVolumeLitres >= 5.0);
      assert.ok(spec.frontDoorBinBottleMl >= 500);
      assert.ok(spec.cupholderCountTotal >= 2);
      assert.equal(
        spec.cupholderCountTotal,
        spec.cupholderFrontCount + spec.cupholderRearCount
      );
    } else {
      assert.equal(spec.isTwoWheeler, true);
    }
  }

  assert.equal(formatSmallStorageVolume(8.4, DEFAULT_UNIT_SYSTEM), '8.4 L');
  assert.equal(formatBottleCapacity(1500, DEFAULT_UNIT_SYSTEM), '1.5 L bottle');
  const imperial = getUnitSystemFromPreset('imperial-hp');
  assert.ok(formatSmallStorageVolume(8.4, imperial).includes('cu in'));
  assert.ok(formatBottleCapacity(1500, imperial).includes('fl oz'));
});

test('evaluateVehicleComfortProfile computes 0-10 score from seat material, bolsters, long-distance suitability & recalculates dynamically with user benchmarks', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const hilux = SA_VEHICLES.find((v) => v.id === 'toyota-hilux-sa')!;
  const bmw3 = SA_VEHICLES.find((v) => v.id === 'bmw-3-series-sa')!;

  const golfProfile = evaluateVehicleComfortProfile(golf);
  const hiluxProfile = evaluateVehicleComfortProfile(hilux);
  const bmw3Profile = evaluateVehicleComfortProfile(bmw3);

  assert.ok(golfProfile.overallScore >= 6.0 && golfProfile.overallScore <= 9.5);
  assert.ok(bmw3Profile.overallScore >= 6.0 && bmw3Profile.overallScore <= 9.5);
  assert.ok(hiluxProfile.overallScore >= 5.0 && hiluxProfile.overallScore <= 9.5);
  assert.ok(golfProfile.benchmarkCount >= 1);

  // Strict validation rejects invalid/empty contributor input without silent fallback
  const badName = validateUserComfortBenchmarkInput(golf.id, {
    contributorName: ' ',
    routeTested: 'JHB → Durban N3 (570 km)',
    stintDistanceKm: 570,
    seatMaterialScore: 9,
    bolsterSupportScore: 9,
    longDistanceScore: 9,
    rideComplianceScore: 9,
    comment: 'Great comfort all the way down.',
  });
  assert.equal(badName.valid, false);

  const badComment = validateUserComfortBenchmarkInput(golf.id, {
    contributorName: 'Sipho',
    routeTested: 'JHB → Durban N3 (570 km)',
    stintDistanceKm: 570,
    seatMaterialScore: 9,
    bolsterSupportScore: 9,
    longDistanceScore: 9,
    rideComplianceScore: 9,
    comment: 'Too short',
  });
  assert.equal(badComment.valid, false);

  // Valid user benchmark updates score & increments benchmarkCount
  const validSubmission = validateUserComfortBenchmarkInput(hilux.id, {
    contributorName: 'Anrich K.',
    routeTested: 'Garden Route & Outeniqua Passes (420 km)',
    stintDistanceKm: 420,
    seatMaterialScore: 10,
    bolsterSupportScore: 10,
    longDistanceScore: 10,
    rideComplianceScore: 10,
    comment: 'Very comfortable highway tourer on long SA trips with supportive seats!',
  });
  assert.equal(validSubmission.valid, true);
  assert.ok(validSubmission.item);

  const updatedHiluxProfile = evaluateVehicleComfortProfile(hilux, [validSubmission.item!]);
  assert.equal(updatedHiluxProfile.benchmarkCount, hiluxProfile.benchmarkCount + 1);
  assert.ok(updatedHiluxProfile.overallScore > hiluxProfile.overallScore);
});

test('getLifestyleAndConnectedAddons covers Fridge/Cooler, Keyless Entry, App, Remote Start & Remote Movement Control and wires into calculateOwnershipBreakdown', () => {
  for (const vehicle of SA_VEHICLES) {
    const items = getLifestyleAndConnectedAddons(vehicle);
    const domains = new Set(items.map((i) => i.domain));
    assert.ok(domains.has('Fridge & Cooler'), `Missing Fridge & Cooler on ${vehicle.id}`);
    assert.ok(domains.has('Keyless Entry'), `Missing Keyless Entry on ${vehicle.id}`);
    assert.ok(domains.has('Smartphone App'), `Missing Smartphone App on ${vehicle.id}`);
    assert.ok(domains.has('Remote Start & Climate'), `Missing Remote Start on ${vehicle.id}`);
    assert.ok(
      domains.has('Remote Movement Control'),
      `Missing Remote Movement Control on ${vehicle.id}`
    );
  }

  // Verify Hilux 50L Dual-Zone Fridge + Remote Start add-ons update calculateOwnershipBreakdown Total Acquisition
  const hilux = SA_VEHICLES.find((v) => v.id === 'toyota-hilux-sa')!;
  const hiluxLifestyle = getLifestyleAndConnectedAddons(hilux);
  const fridgeAddon = hiluxLifestyle.find((a) => a.domain === 'Fridge & Cooler')!;
  const remoteStartAddon = hiluxLifestyle.find((a) => a.domain === 'Remote Start & Climate')!;
  assert.equal(fridgeAddon.fitmentStatus, 'Optional Add-On');
  assert.ok(fridgeAddon.costZar > 10000);
  assert.equal(remoteStartAddon.fitmentStatus, 'Optional Add-On');

  const combined = getCombinedVehicleAddons(hilux);
  assert.ok(combined.some((a) => a.id === fridgeAddon.id));

  const baseOwnership = calculateOwnershipBreakdown(hilux, {
    annualKm: 18000,
    ownershipYears: 5,
    selectedAddonIds: [],
  });
  const withFridgeAndRemoteStart = calculateOwnershipBreakdown(hilux, {
    annualKm: 18000,
    ownershipYears: 5,
    selectedAddonIds: [fridgeAddon.id, remoteStartAddon.id],
  });

  assert.equal(
    withFridgeAndRemoteStart.addonsTotalZar,
    fridgeAddon.costZar + remoteStartAddon.costZar
  );
  assert.equal(
    withFridgeAndRemoteStart.totalAcquisitionZar,
    baseOwnership.totalAcquisitionZar + fridgeAddon.costZar + remoteStartAddon.costZar
  );
});
