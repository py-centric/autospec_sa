import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBalloonStress, formatZarCents } from './balloonStressTester';
import { VERIFIED_SA_VEHICLES_DEC2026 } from '../data/verifiedSaVehicles';
import { buildThreeWayComparisonMatrix } from './threeWayCompare';

test('balloon lowers monthly instalment but increases total interest strictly in integer cents', () => {
  const res = evaluateBalloonStress({
    vehiclePriceCents: 50_000_000n,
    depositPct: 10,
    balloonPct: 35,
    termMonths: 60,
    basePrimeRatePct: 11.75,
    primeDeltaPct: 0,
  });

  assert.equal(typeof res.withBalloon.monthlyInstalmentInclAdminCents, 'bigint');
  assert.equal(typeof res.withBalloon.totalInterestCents, 'bigint');
  assert.equal(res.withBalloon.balloonLumpSumCents, 17_500_000n);
  assert.equal(res.monthlyReliefCents > 0n, true);
  assert.equal(res.extraInterestPenaltyCents > 0n, true);
  assert.equal(res.shockLevel, 'severe');
});

test('Prime +2% rate shock increases monthly instalment and total interest vs base prime', () => {
  const shockUp = evaluateBalloonStress({
    vehiclePriceCents: 37_970_000n,
    depositPct: 10,
    balloonPct: 25,
    termMonths: 72,
    basePrimeRatePct: 11.75,
    primeDeltaPct: 2,
  });

  assert.equal(shockUp.effectiveRatePct, 13.75);
  assert.equal(shockUp.rateShockMonthlyDeltaCents > 0n, true);
  assert.equal(shockUp.shockLevel, 'severe');

  const shockDown = evaluateBalloonStress({
    vehiclePriceCents: 37_970_000n,
    depositPct: 10,
    balloonPct: 25,
    termMonths: 48,
    basePrimeRatePct: 11.75,
    primeDeltaPct: -2,
  });

  assert.equal(shockDown.effectiveRatePct, 9.75);
  assert.equal(shockDown.rateShockMonthlyDeltaCents < 0n, true);
  assert.equal(shockDown.shockLevel, 'moderate');
});

test('0% balloon yields zero extra interest penalty and no shock warning', () => {
  const res = evaluateBalloonStress({
    vehiclePriceCents: 25_000_000n,
    depositPct: 15,
    balloonPct: 0,
    termMonths: 60,
    basePrimeRatePct: 11.75,
    primeDeltaPct: 0,
  });

  assert.equal(res.withBalloon.balloonLumpSumCents, 0n);
  assert.equal(res.extraInterestPenaltyCents, 0n);
  assert.equal(res.shockLevel, 'none');
  assert.equal(formatZarCents(25_000_000n), 'R 250 000.00');
});

test('3-way comparison matrix caps at 3 vehicles and preserves verified provenance across 30 SA models', () => {
  assert.equal(VERIFIED_SA_VEHICLES_DEC2026.length, 30);
  const sample = VERIFIED_SA_VEHICLES_DEC2026.slice(0, 4);
  const matrix = buildThreeWayComparisonMatrix(sample);

  assert.equal(matrix.entries.length, 3);
  assert.notEqual(matrix.lowestPriceId, null);
  assert.notEqual(matrix.highestPowerId, null);
  assert.notEqual(matrix.highestTorqueId, null);
  assert.notEqual(matrix.lowestMonthlyId, null);

  for (const entry of matrix.entries) {
    assert.match(entry.sourceUrl ?? '', /^https?:\/\//);
    assert.ok(entry.verifiedAt);
    assert.equal(entry.priceCents > 0n, true);
    assert.equal(entry.estimatedMonthlyCents > 0n, true);
  }
});
