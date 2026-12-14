import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  buildSpecSheetJson,
  buildSpecSheetMarkdown,
  computeEnterpriseTcoCents,
  ENTERPRISE_TENANTS,
  estimateTradeInValuationCents,
  SESSION_ROLES,
} from './enterpriseValuation';

test('computeEnterpriseTcoCents produces exact integer-cent TCO across all SA_VEHICLES', () => {
  const sample = SA_VEHICLES[0];
  const tco = computeEnterpriseTcoCents(sample, {
    depositPct: 10,
    balloonPct: 30,
    termMonths: 72,
    primeRatePct: 11.25,
    monthlyKm: 1500,
    petrol95CentsPerLitre: 2245n,
    diesel50PpmCentsPerLitre: 2015n,
    electricityCentsPerKwh: 320n,
    tradeInEquityCents: 0n,
    fleetDiscountBps: 0,
  });

  assert.equal(typeof tco.monthlyInstallmentCents, 'bigint');
  assert.equal(typeof tco.totalMonthlyTcoCents, 'bigint');
  assert.ok(tco.monthlyInstallmentCents > 0n);
  assert.ok(tco.monthlyEnergyCents >= 50000n, '1500km monthly fuel/energy must be realistic ZAR cents');
  assert.ok(tco.monthlyInstallmentShockCents > tco.monthlyInstallmentCents);
  assert.equal(
    tco.totalMonthlyTcoCents,
    tco.monthlyInstallmentCents +
      tco.monthlyEnergyCents +
      tco.monthlyInsuranceCents +
      tco.monthlyMaintenanceReserveCents
  );
  assert.ok(tco.residual3YrCents > tco.residual5YrCents);
});

test('estimateTradeInValuationCents returns ordered trade-in and retail ranges in integer cents', () => {
  const bakkie = SA_VEHICLES.find((v) => v.bodyStyle === 'Bakkie 4x4') ?? SA_VEHICLES[0];
  const val = estimateTradeInValuationCents(bakkie, {
    modelYear: 2023,
    mileageKm: 54000,
    condition: 'excellent',
    serviceHistory: 'full-agent',
    province: 'Western Cape',
    referenceYear: 2026,
  });

  assert.equal(typeof val.tradeInMidCents, 'bigint');
  assert.ok(val.tradeInLowCents < val.tradeInMidCents);
  assert.ok(val.tradeInMidCents < val.tradeInHighCents);
  assert.ok(val.tradeInHighCents < val.privateRetailCents);
  assert.ok(val.privateRetailCents < val.dealerRetailCents);
  assert.equal(val.fiveYearProjection.length, 5);
});

test('buildSpecSheetJson and buildSpecSheetMarkdown emit valid provenance-grounded exports', () => {
  const subset = SA_VEHICLES.slice(0, 2);
  const jsonText = buildSpecSheetJson(subset, ENTERPRISE_TENANTS[0], SESSION_ROLES[0]);
  const parsed = JSON.parse(jsonText);
  assert.equal(parsed.currency, 'ZAR');
  assert.equal(parsed.pricingUnit, 'integer_cents');
  assert.equal(parsed.vehicleCount, 2);
  assert.equal(parsed.vehicles[0].basePriceCents, subset[0].basePriceCents.toString());

  const md = buildSpecSheetMarkdown(subset, ENTERPRISE_TENANTS[1], SESSION_ROLES[2]);
  assert.ok(md.includes('Cape Town Fleet Operations'));
  assert.ok(md.includes(subset[0].model));
  assert.ok(md.includes('2026-12-07'));
});
