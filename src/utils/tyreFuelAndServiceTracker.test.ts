import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import { buildOemTyreComparisonSuite } from './oemTyreAndMarketTrend';
import {
  buildServiceIntervalTrackerModel,
  buildVehicleServiceCenterSearchQuery,
  calculateAnnualCommuteFuelCost,
  estimateOemTyreLifecycle,
  getDefaultFuelEnvironmentForVehicle,
} from './tyreFuelAndServiceTracker';

test('estimateOemTyreLifecycle scales remaining tyre life in months by annual mileage, city vs highway style, and tread %', () => {
  const swift = SA_VEHICLES.find((v) => v.id === 'suzuki-swift-sa')!;
  const suite = buildOemTyreComparisonSuite(swift);
  const oemTyre = { ...suite.entries[0], expectedLifeKm: Math.max(40000, suite.entries[0].expectedLifeKm) };

  const cityLife = estimateOemTyreLifecycle(oemTyre, {
    annualMileageKm: 18000,
    drivingStyleId: 'city-heavy',
    usableTreadRemainingPct: 100,
  });
  const highwayLife = estimateOemTyreLifecycle(oemTyre, {
    annualMileageKm: 18000,
    drivingStyleId: 'highway-cruising',
    usableTreadRemainingPct: 100,
  });

  assert.ok(
    highwayLife.remainingMonths > cityLife.remainingMonths,
    `Expected highway cruising (${highwayLife.remainingMonths} mos) to outlast city-heavy driving (${cityLife.remainingMonths} mos)`
  );

  // Doubling annual mileage halves remaining months
  const highMileageLife = estimateOemTyreLifecycle(oemTyre, {
    annualMileageKm: 36000,
    drivingStyleId: 'highway-cruising',
    usableTreadRemainingPct: 100,
  });
  assert.ok(
    Math.abs(highMileageLife.remainingMonths * 2 - highwayLife.remainingMonths) <= 0.3
  );

  // Half remaining usable tread reduces remaining months by ~50%
  const halfWornLife = estimateOemTyreLifecycle(oemTyre, {
    annualMileageKm: 18000,
    drivingStyleId: 'highway-cruising',
    usableTreadRemainingPct: 50,
  });
  assert.ok(
    Math.abs(halfWornLife.remainingMonths * 2 - highwayLife.remainingMonths) <= 0.3
  );
});

test('calculateAnnualCommuteFuelCost computes annual expenditure from daily commute and toggles cleanly between petrol and diesel price environments', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const ranger = SA_VEHICLES.find((v) => v.id === 'ford-ranger-sa')!;
  const ex30 = SA_VEHICLES.find((v) => v.id === 'volvo-ex30-sa')!;

  assert.equal(getDefaultFuelEnvironmentForVehicle(golf), 'petrol');
  assert.equal(getDefaultFuelEnvironmentForVehicle(ranger), 'diesel');

  const petrolEnv = calculateAnnualCommuteFuelCost(golf, {
    dailyCommuteKm: 50,
    commuteDaysPerWeek: 5,
    weekendExtraKmPerWeek: 50,
    priceEnvironment: 'petrol',
    pricingRegion: 'inland-reef',
  });
  const dieselEnv = calculateAnnualCommuteFuelCost(golf, {
    dailyCommuteKm: 50,
    commuteDaysPerWeek: 5,
    weekendExtraKmPerWeek: 50,
    priceEnvironment: 'diesel',
    pricingRegion: 'inland-reef',
  });

  assert.equal(petrolEnv.totalAnnualKm, dieselEnv.totalAnnualKm);
  assert.ok(petrolEnv.annualTotalFuelCostZar > dieselEnv.annualTotalFuelCostZar);
  assert.equal(
    petrolEnv.petrolVsDieselDeltaZar,
    petrolEnv.annualTotalFuelCostZar - dieselEnv.annualTotalFuelCostZar
  );
  assert.equal(petrolEnv.isNativeEnvironmentSelected, true);
  assert.equal(dieselEnv.isNativeEnvironmentSelected, false);

  // EV benchmark computes native electricity cost and compares against both petrol and diesel environments
  const evCalc = calculateAnnualCommuteFuelCost(ex30, {
    dailyCommuteKm: 60,
    priceEnvironment: 'petrol',
  });
  assert.equal(evCalc.isElectricVehicle, true);
  assert.ok((evCalc.evNativeAnnualElectricityZar ?? 0) > 0);
  assert.ok((evCalc.evSavingsVsSelectedFuelZar ?? 0) > 0);
});

test('buildServiceIntervalTrackerModel and buildVehicleServiceCenterSearchQuery cover all SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const tracker = buildServiceIntervalTrackerModel(vehicle, {
      currentOdometerKm: 23500,
      annualKm: 16000,
      lastServiceDateIso: '2026-05-15',
      stampedOdometerMilestones: [vehicle.serviceSchedule.intervalKm],
      referenceDateIso: '2026-12-07',
    });

    assert.equal(tracker.checkpoints.length, 6);
    assert.ok(tracker.nextDueOdometerKm > tracker.lastServiceOdometerKm);
    assert.ok(tracker.intervalProgressPct >= 0 && tracker.intervalProgressPct <= 100);
    assert.ok(
      tracker.checkpoints.some((c) => c.status === 'next-due'),
      `Expected a next-due checkpoint for ${vehicle.id}`
    );

    const query = buildVehicleServiceCenterSearchQuery(vehicle, 'Sandton');
    assert.ok(query.includes(vehicle.brand));
    assert.ok(query.toLowerCase().includes('south africa'));
  }
});
