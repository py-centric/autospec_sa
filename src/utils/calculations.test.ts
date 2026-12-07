import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCompatibilityScore,
  calculateOwnershipBreakdown,
  calculateSaLicenceFee,
  calculateVehicleFinance,
  computeTrimDeltas,
  DEFAULT_FILTERS,
  DEFAULT_ONBOARDING_PROFILE,
  evaluateEhailingViability,
  filterHistoricalModels,
  filterVehicles,
  formatEfficiency,
  formatPowertrainLabel,
  formatZar,
  formatZarFromCents,
  getEffectivePrice,
} from './calculations';
import { HISTORICAL_MODELS, SA_VEHICLES } from '../data/saVehicles';

test('formatZar and formatZarFromCents format South African Rand amounts cleanly', () => {
  assert.equal(formatZar(228900), 'R 228 900');
  assert.equal(formatZarFromCents(22890000n), 'R 228 900');
  assert.equal(formatZarFromCents(100190000n), 'R 1 001 900');
});

test('filterVehicles filters verified December 2026 SA_VEHICLES by brand, bodyStyle, powertrain, and price', () => {
  const toyotas = filterVehicles(SA_VEHICLES, {
    ...DEFAULT_FILTERS,
    brand: 'Toyota',
  });
  assert.ok(toyotas.length >= 6);
  assert.ok(toyotas.every((v) => v.brand === 'Toyota'));

  const bakkies = filterVehicles(SA_VEHICLES, {
    ...DEFAULT_FILTERS,
    bodyStyle: 'Bakkie 4x4',
  });
  assert.ok(bakkies.length >= 5);

  const evs = filterVehicles(SA_VEHICLES, {
    ...DEFAULT_FILTERS,
    powertrainFilter: 'EV',
  });
  assert.ok(evs.length >= 3);
  assert.ok(evs.every((v) => v.powertrainType === 'EV'));

  const under300k = filterVehicles(SA_VEHICLES, {
    ...DEFAULT_FILTERS,
    maxPriceZar: 300000,
  });
  assert.ok(under300k.length >= 4);
  assert.ok(under300k.every((v) => getEffectivePrice(v) <= 300000));
});

test('filterHistoricalModels searches by model name, engine code, and category', () => {
  const bikes = filterHistoricalModels(HISTORICAL_MODELS, 'R1', 'motorbike');
  assert.ok(bikes.length >= 1);
  assert.equal(bikes[0].id, 'hist-yamaha-r1-2009');
});

test('computeTrimDeltas computes exact price, power, and torque differences across verified trims', () => {
  const hilux = SA_VEHICLES.find((v) => v.id === 'toyota-hilux-sa')!;
  assert.ok(hilux.trims.length >= 2);
  const delta = computeTrimDeltas(hilux.trims[0], hilux.trims[hilux.trims.length - 1]);
  assert.ok(delta.priceDeltaZar > 0);
  assert.ok(delta.powerKwDelta > 0);
  assert.ok(delta.torqueNmDelta > 0);
  // Unstated 0-100 / quarter mile remain safely 0 delta when null
  assert.equal(delta.zeroTo100DeltaSec, 0);
});

test('formatEfficiency and formatPowertrainLabel handle EVs and null fuel economy cleanly', () => {
  const swift = SA_VEHICLES.find((v) => v.id === 'suzuki-swift-sa')!;
  assert.equal(formatEfficiency(swift), '4.4 L/100km');
  assert.equal(formatPowertrainLabel(swift), 'ICE · Petrol');

  const ex30 = SA_VEHICLES.find((v) => v.id === 'volvo-ex30-sa')!;
  assert.equal(formatEfficiency(ex30), 'Not stated by OEM');
  assert.equal(formatPowertrainLabel(ex30), 'EV');
});

test('calculateCompatibilityScore, calculateOwnershipBreakdown, finance, licence, and e-hailing work across all SA_VEHICLES', () => {
  for (const v of SA_VEHICLES) {
    const compat = calculateCompatibilityScore(v, DEFAULT_ONBOARDING_PROFILE);
    assert.ok(compat.scorePct >= 12 && compat.scorePct <= 99);

    const own = calculateOwnershipBreakdown(v, {
      annualKm: 18000,
      ownershipYears: 5,
      selectedAddonIds: [],
    });
    assert.ok(own.monthlyCostDuringPlanZar > 0);
    assert.ok(own.monthlyCostAfterPlanZar >= own.monthlyCostDuringPlanZar);

    const fin = calculateVehicleFinance({
      vehiclePriceZar: getEffectivePrice(v),
      depositZar: Math.round(getEffectivePrice(v) * 0.1),
      tradeInZar: 0,
      balloonPct: 30,
      termMonths: 72,
      interestRatePct: 11.25,
    });
    assert.ok(fin.monthlyInstalmentInclAdminZar > 0);

    const lic = calculateSaLicenceFee(v, 'Gauteng');
    assert.ok(lic.annualFeeZar > 0);

    const ehail = evaluateEhailingViability(v);
    assert.equal(typeof ehail.eligible, 'boolean');
  }
});
