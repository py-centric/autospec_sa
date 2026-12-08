import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBalloonStress } from './balloonStressTester';
import {
  buildAmortisationWaterfallModel,
  formatCompactZarCents,
  renderAmortisationWaterfallSvg,
} from './amortisationWaterfallSvg';

test('conserves exact integer cents across all waterfall steps', () => {
  const stress = evaluateBalloonStress({
    vehiclePriceCents: 65_000_000n, // R650,000.00
    depositPct: 10,
    balloonPct: 30,
    termMonths: 60,
    basePrimeRatePct: 11.75,
    primeDeltaPct: 0.5,
  });

  const model = buildAmortisationWaterfallModel('VW Golf 8.5 GTI', 60, stress, 'light');
  assert.equal(model.steps.length, 6);

  const componentSum = model.steps
    .filter((s) => !s.isTotal)
    .reduce((acc, s) => acc + s.amountCents, 0n);

  assert.equal(componentSum, model.totalPayableCents);
  assert.equal(model.totalPayableCents, stress.withBalloon.totalPayableCents);
  assert.equal(model.balloonLumpSumCents, stress.withBalloon.balloonLumpSumCents);

  // Monotonic stacking check
  for (let i = 1; i < 5; i += 1) {
    assert.equal(model.steps[i].startCents, model.steps[i - 1].endCents);
  }
});

test('renders deterministic zero-CDN WCAG AAA SVG in light and dark themes', () => {
  const stress = evaluateBalloonStress({
    vehiclePriceCents: 120_000_000n, // R1,200,000.00
    depositPct: 15,
    balloonPct: 35,
    termMonths: 72,
    basePrimeRatePct: 11.75,
    primeDeltaPct: 1.0,
  });

  const svgLight1 = renderAmortisationWaterfallSvg({
    vehicleLabel: 'BMW M2 & Track Pack <ZA>',
    termMonths: 72,
    stress,
    theme: 'light',
  });
  const svgLight2 = renderAmortisationWaterfallSvg({
    vehicleLabel: 'BMW M2 & Track Pack <ZA>',
    termMonths: 72,
    stress,
    theme: 'light',
  });
  assert.equal(svgLight1, svgLight2);
  assert.equal(svgLight1.includes('<svg xmlns="http://www.w3.org/2000/svg"'), true);
  assert.equal(svgLight1.includes('role="img"'), true);
  assert.equal(svgLight1.includes('data-step="balloon_cliff"'), true);
  assert.equal(svgLight1.includes('data-step="total_payable"'), true);
  assert.equal(svgLight1.includes('BMW M2 &amp; Track Pack &lt;ZA&gt;'), true);
  assert.equal(svgLight1.includes('https://'), false);
  assert.equal(svgLight1.includes('cdn.'), false);
  assert.equal(svgLight1.includes('fonts.googleapis'), false);

  const svgDark = renderAmortisationWaterfallSvg({
    vehicleLabel: 'Toyota GR Yaris',
    termMonths: 72,
    stress,
    theme: 'dark',
    width: 680,
    height: 300,
  });
  assert.equal(svgDark.includes('fill="#0F172A"'), true);
  assert.equal(svgDark.includes('viewBox="0 0 680 300"'), true);
});

test('handles zero-price edge case and compact ZAR formatting', () => {
  assert.equal(formatCompactZarCents(150_000_000n), 'R1.50M');
  assert.equal(formatCompactZarCents(45_000_00n), 'R45.0k');
  assert.equal(formatCompactZarCents(50_000n), 'R500');
  assert.equal(formatCompactZarCents(-250_000n), '-R2.5k');

  const zeroStress = evaluateBalloonStress({
    vehiclePriceCents: 0n,
    depositPct: 0,
    balloonPct: 0,
    termMonths: 48,
    basePrimeRatePct: 11.75,
    primeDeltaPct: 0,
    initiationFeeCents: 0n,
    monthlyAdminFeeCents: 0n,
  });
  const model = buildAmortisationWaterfallModel('Zero Edge', 48, zeroStress);
  assert.equal(model.totalPayableCents, 0n);
  assert.equal(model.maxValueCents, 100n);

  const svg = renderAmortisationWaterfallSvg({
    vehicleLabel: 'Zero Edge',
    termMonths: 48,
    stress: zeroStress,
  });
  assert.equal(svg.includes('</svg>'), true);
});
