import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import { DEFAULT_UNIT_SYSTEM } from '../data/saChassisAndDrivabilitySpecs';
import {
  buildQuickCompareRows,
  ensureComparePair,
  pickDefaultComparisonRival,
} from './quickViewCompare';

test('pickDefaultComparisonRival prefers another already-compared vehicle', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const bmw3 = SA_VEHICLES.find((v) => v.id === 'bmw-3-series-sa')!;
  const rival = pickDefaultComparisonRival(golf, SA_VEHICLES, [golf.id, bmw3.id]);
  assert.equal(rival?.id, bmw3.id);
});

test('pickDefaultComparisonRival picks closest same-category peer when compare list has no rival', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const rival = pickDefaultComparisonRival(golf, SA_VEHICLES, [golf.id]);
  assert.ok(rival);
  assert.notEqual(rival.id, golf.id);
  assert.equal(rival.category, golf.category);
});

test('ensureComparePair places primary and rival first without duplicates and respects maxCount', () => {
  const result = ensureComparePair(
    ['a', 'b', 'c', 'd'],
    'x',
    'b',
    4
  );
  assert.deepEqual(result, ['x', 'b', 'a', 'c']);
  assert.equal(result.length, 4);

  const single = ensureComparePair(['a', 'b'], 'a', 'a', 4);
  assert.deepEqual(single, ['a', 'b']);
});

test('buildQuickCompareRows reflects active trim power/price and computes clear winners', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const bmw3 = SA_VEHICLES.find((v) => v.id === 'bmw-3-series-sa')!;
  const baseTrim = golf.trims[0];
  const rows = buildQuickCompareRows(golf, bmw3, baseTrim, DEFAULT_UNIT_SYSTEM);

  assert.equal(rows.length, 6);
  const priceRow = rows.find((r) => r.id === 'price')!;
  assert.equal(priceRow.winner, 'primary');
  assert.match(priceRow.deltaLabel, /less/);

  const powerRow = rows.find((r) => r.id === 'power')!;
  assert.equal(powerRow.winner, 'rival');
  assert.match(powerRow.deltaLabel, /kW vs rival/);

  const weightRow = rows.find((r) => r.id === 'weight')!;
  assert.equal(weightRow.primaryDisplay, 'Not stated by OEM');
  assert.equal(weightRow.deltaLabel, 'N/A');
});
