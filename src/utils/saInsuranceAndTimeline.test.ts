import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  calculateGenericInsuranceEstimate,
  getVehicleProductionTimeline,
  SA_INSURANCE_PROVIDERS,
} from './saInsuranceAndTimeline';

test('calculateGenericInsuranceEstimate derives sensible SA monthly ranges by market value & segment', () => {
  const swift = SA_VEHICLES.find((v) => v.id === 'suzuki-swift-sa');
  const golfGti = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa');
  const hilux = SA_VEHICLES.find((v) => v.id === 'toyota-hilux-sa');
  const ranger = SA_VEHICLES.find((v) => v.id === 'ford-ranger-sa');
  const ex30 = SA_VEHICLES.find((v) => v.id === 'volvo-ex30-sa');
  const bmw3 = SA_VEHICLES.find((v) => v.id === 'bmw-3-series-sa');

  assert.ok(swift && golfGti && hilux && ranger && ex30 && bmw3);

  const swiftEst = calculateGenericInsuranceEstimate(swift);
  const golfEst = calculateGenericInsuranceEstimate(golfGti);
  const hiluxEst = calculateGenericInsuranceEstimate(hilux);
  const rangerEst = calculateGenericInsuranceEstimate(ranger);
  const ex30Est = calculateGenericInsuranceEstimate(ex30);
  const bmw3Est = calculateGenericInsuranceEstimate(bmw3);

  // Range validity: low < midpoint < high, positive ZAR amounts
  for (const est of [swiftEst, golfEst, hiluxEst, rangerEst, ex30Est, bmw3Est]) {
    assert.ok(est.monthlyLowZar >= 600, `Expected monthlyLowZar >= 600, got ${est.monthlyLowZar}`);
    assert.ok(
      est.monthlyHighZar > est.monthlyLowZar,
      `Expected monthlyHighZar (${est.monthlyHighZar}) > monthlyLowZar (${est.monthlyLowZar})`
    );
    assert.ok(
      est.monthlyMidpointZar >= est.monthlyLowZar &&
        est.monthlyMidpointZar <= est.monthlyHighZar
    );
    assert.equal(est.annualLowZar, est.monthlyLowZar * 12);
    assert.equal(est.annualHighZar, est.monthlyHighZar * 12);
  }

  // Market value & segment scaling: Swift < Golf < BMW 3 Series
  assert.equal(swiftEst.marketValueBracket, 'Entry / Budget (< R350k)');
  assert.ok(swiftEst.monthlyMidpointZar < golfEst.monthlyMidpointZar);
  assert.ok(golfEst.monthlyMidpointZar < bmw3Est.monthlyMidpointZar);

  // High-theft bakkie requires dual SVR tracker
  assert.match(hiluxEst.trackerRequirement, /Dual SVR|Tracker/i);

  // EV includes traction battery underwriting note
  assert.ok(ex30Est.underwritingNotes.some((n) => n.includes('traction battery')));
});

test('calculateGenericInsuranceEstimate scales cover tiers and trim market value overrides', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;

  const comp = calculateGenericInsuranceEstimate(golf, { coverTier: 'comprehensive' });
  const tpft = calculateGenericInsuranceEstimate(golf, {
    coverTier: 'third-party-fire-theft',
  });
  const tpo = calculateGenericInsuranceEstimate(golf, {
    coverTier: 'third-party-only',
  });

  assert.ok(comp.monthlyLowZar > tpft.monthlyLowZar);
  assert.ok(tpft.monthlyLowZar > tpo.monthlyLowZar);
  assert.equal(tpo.indicativeExcessLowZar, 0);

  const golfROverride = calculateGenericInsuranceEstimate(golf, {
    marketValueOverrideZar: 1016500,
    coverTier: 'comprehensive',
  });
  assert.ok(golfROverride.monthlyMidpointZar > comp.monthlyMidpointZar);
});

test('SA_INSURANCE_PROVIDERS provides valid HTTPS links to major South African insurers', () => {
  assert.ok(SA_INSURANCE_PROVIDERS.length >= 6);
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const est = calculateGenericInsuranceEstimate(golf);

  const expectedIds = [
    'outsurance',
    'santam',
    'discovery-insure',
    'king-price',
    'miway',
    'naked-insure',
  ];
  for (const id of expectedIds) {
    const provider = est.providers.find((p) => p.id === id);
    assert.ok(provider, `Missing SA insurer ${id}`);
    assert.match(provider.quoteUrl, /^https:\/\/www\./);
    assert.ok(provider.fspNote.includes('FSP'));
  }
  assert.ok(est.providers.some((p) => p.isSegmentRecommended));
});

test('getVehicleProductionTimeline returns sorted milestones with launches, MY updates, and facelifts for every SA vehicle and custom fallbacks', () => {
  for (const vehicle of SA_VEHICLES) {
    const timeline = getVehicleProductionTimeline(vehicle);
    assert.equal(timeline.vehicleId, vehicle.id);
    assert.ok(
      timeline.events.length >= 4,
      `Expected >= 4 timeline milestones for ${vehicle.id}, got ${timeline.events.length}`
    );

    // Chronological order check up through December 2026
    for (let i = 1; i < timeline.events.length; i++) {
      assert.ok(
        timeline.events[i].year >= timeline.events[i - 1].year,
        `Out-of-order years in ${vehicle.id}: ${timeline.events[i - 1].year} -> ${timeline.events[i].year}`
      );
    }

    const categories = new Set(timeline.events.map((e) => e.eventType));
    assert.ok(
      categories.has('production-launch'),
      `${vehicle.id} missing production-launch event`
    );
    assert.ok(
      categories.has('model-year-update'),
      `${vehicle.id} missing model-year-update event`
    );
    assert.ok(
      categories.has('major-facelift'),
      `${vehicle.id} missing major-facelift event`
    );
    assert.ok(
      timeline.events.some((e) => e.isCurrentVehicleEra),
      `${vehicle.id} should flag at least one current vehicle era milestone`
    );
  }

  // Test synthetic custom/dealership-imported vehicle fallback
  const customVehicle = {
    ...SA_VEHICLES[0],
    id: 'custom-dealer-import-2026',
    brand: 'Mazda',
    model: 'CX-60 3.3D Takumi',
    generation: 'KH',
    year: 2025,
    productionStartYear: 2023,
    productionEndYear: 2026,
  };
  const fallbackTimeline = getVehicleProductionTimeline(customVehicle);
  assert.equal(fallbackTimeline.vehicleId, 'custom-dealer-import-2026');
  assert.equal(fallbackTimeline.events.length, 4);
  assert.ok(fallbackTimeline.events.some((e) => e.eventType === 'major-facelift'));
  assert.ok(fallbackTimeline.events.some((e) => e.eventType === 'production-launch'));
  assert.ok(fallbackTimeline.events.some((e) => e.eventType === 'model-year-update'));
});
