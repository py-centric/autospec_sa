import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  buildFiveYearMarketValueTrend,
  buildOemTyreComparisonSuite,
} from './oemTyreAndMarketTrend';

function getVehicle(id: string) {
  const found = SA_VEHICLES.find((v) => v.id === id);
  assert.ok(found, `Expected vehicle ${id} in SA_VEHICLES`);
  return found;
}

test('buildOemTyreComparisonSuite provides multi-supplier OEM tyres with dry/wet grip, UTQG wear, dB noise & fuel efficiency for all SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const suite = buildOemTyreComparisonSuite(vehicle, vehicle.trims[0]?.id);
    assert.equal(suite.vehicleId, vehicle.id);
    assert.ok(
      suite.standardFitmentCount >= 2,
      `Expected at least 2 standard OEM fitment tyres for ${vehicle.id}, got ${suite.standardFitmentCount}`
    );
    assert.ok(
      suite.entries.length >= 2,
      `Expected multiple tyre entries for ${vehicle.id}`
    );

    const ids = new Set(suite.entries.map((e) => e.id));
    assert.ok(ids.has(suite.leaders.bestDryGripId));
    assert.ok(ids.has(suite.leaders.bestWetGripId));
    assert.ok(ids.has(suite.leaders.highestTreadWearId));
    assert.ok(ids.has(suite.leaders.quietestNoiseId));
    assert.ok(ids.has(suite.leaders.bestFuelEfficiencyId));

    for (const entry of suite.entries) {
      assert.ok(entry.dryGripScore >= 5 && entry.dryGripScore <= 10);
      assert.ok(entry.wetGripScore >= 5 && entry.wetGripScore <= 10);
      assert.ok(entry.treadWearIndexUtqg >= 80 && entry.treadWearIndexUtqg <= 800);
      assert.ok(entry.passByNoiseDb >= 66 && entry.passByNoiseDb <= 78);
      assert.ok(entry.fuelEfficiencyScore >= 4 && entry.fuelEfficiencyScore <= 10);
      assert.ok(['A', 'B', 'C', 'D', 'E'].includes(entry.fuelEfficiencyClass));
    }
  }
});

test('buildOemTyreComparisonSuite reflects trim-specific OEM tyre homologations', () => {
  const golf = getVehicle('volkswagen-golf-sa');
  const suite = buildOemTyreComparisonSuite(golf, golf.trims[0].id);
  assert.ok(suite.entries.length >= 1);

  const swift = getVehicle('suzuki-swift-sa');
  const swiftSuite = buildOemTyreComparisonSuite(swift);
  const ecopia = swiftSuite.entries.find((e) => e.model.includes('Ecopia'));
  assert.ok(ecopia);
  assert.equal(ecopia.fuelEfficiencyClass, 'A');
  assert.ok(ecopia.treadWearIndexUtqg >= 420);
});

test('buildFiveYearMarketValueTrend generates 2021-2026 5-year SA depreciation curves across all SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const trend = buildFiveYearMarketValueTrend(vehicle);
    assert.equal(trend.referenceAnchorYear, 2026);
    assert.equal(trend.startCalendarYear, 2021);
    assert.equal(trend.points.length, 6);
    assert.equal(trend.points[0].calendarYear, 2021);
    assert.equal(trend.points[5].calendarYear, 2026);
    assert.equal(trend.points[0].retentionPct, 100);

    for (let i = 1; i < trend.points.length; i++) {
      assert.ok(
        trend.points[i].retailValueZar <= trend.points[i - 1].retailValueZar,
        `Retail value should depreciate monotonically on ${vehicle.id}`
      );
      assert.ok(
        trend.points[i].tradeValueZar < trend.points[i].retailValueZar,
        `Trade value should sit below retail value on ${vehicle.id}`
      );
    }

    assert.equal(
      trend.total5YearDepreciationZar,
      trend.startingRetailZar - trend.year5RetailZar
    );
  }
});

test('buildFiveYearMarketValueTrend reflects SA bakkie resale strength and annual mileage sensitivity', () => {
  const hilux = getVehicle('toyota-hilux-sa');
  const lowKmTrend = buildFiveYearMarketValueTrend(hilux, {
    annualMileageKm: 12000,
  });
  const highKmTrend = buildFiveYearMarketValueTrend(hilux, {
    annualMileageKm: 25000,
  });

  assert.ok(
    lowKmTrend.year5RetailZar > highKmTrend.year5RetailZar,
    'Lower annual mileage (12,000 km/yr) should command higher 5-year SA resale than 25,000 km/yr'
  );
});
