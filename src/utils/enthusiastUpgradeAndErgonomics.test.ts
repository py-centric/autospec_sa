import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  buildBenchmarkFromVehicle,
  compareCabinDimensionsAgainstBenchmark,
  evaluateDriverErgonomicFit,
  getVehicleCabinAndErgonomicsSpec,
} from '../data/saCabinAndErgonomicsSpecs';
import {
  computeUpgradeRoadmapTotals,
  getVehicleUpgradeRoadmap,
} from './carUpgradeRoadmap';
import { buildQuizDeck, scoreEnthusiastQuiz } from './enthusiastQuiz';

test('getVehicleCabinAndErgonomicsSpec covers all verified SA_VEHICLES cleanly', () => {
  for (const vehicle of SA_VEHICLES) {
    const spec = getVehicleCabinAndErgonomicsSpec(vehicle);
    assert.ok(spec.cabin.frontHeadroomMm > 800);
    assert.ok(spec.cabin.frontLegroomMm > 800);
    assert.ok(spec.acoustics.highway120KmhDba > 50);
  }
});

test('compareCabinDimensionsAgainstBenchmark and evaluateDriverErgonomicFit work across verified SA_VEHICLES', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const hilux = SA_VEHICLES.find((v) => v.id === 'toyota-hilux-sa')!;
  const golfSpec = getVehicleCabinAndErgonomicsSpec(golf);
  const hiluxBench = buildBenchmarkFromVehicle(hilux);
  const rows = compareCabinDimensionsAgainstBenchmark(golfSpec, hiluxBench);
  assert.ok(rows.length >= 4);

  const fit = evaluateDriverErgonomicFit(golfSpec, 182, false);
  assert.ok(fit.verdictStatus.length > 0);
});

test('carUpgradeRoadmap builds 4 progressive stages, computes totals & flags skipped Stage 0 prerequisites', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const roadmap = getVehicleUpgradeRoadmap(golf);
  assert.equal(roadmap.stages.length, 4);
  const stage1Step = roadmap.stages[1].steps[0];
  const skippedTotals = computeUpgradeRoadmapTotals(golf, roadmap, [stage1Step.id]);
  assert.ok(skippedTotals.totalInvestedZar > 0);
  assert.ok(skippedTotals.dependencyWarnings.length >= 1);
});

test('enthusiastQuiz builds decks and scores answers accurately', () => {
  const carDeck = buildQuizDeck('cars', 'sprint-6');
  assert.ok(carDeck.length >= 5);
  const answers: Record<string, number> = {};
  for (const q of carDeck) {
    answers[q.id] = q.correctIndex;
  }
  const result = scoreEnthusiastQuiz(carDeck, answers);
  assert.equal(result.score, carDeck.length);
  assert.equal(result.accuracyPct, 100);
});
