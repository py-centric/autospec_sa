import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  decodeVin,
  isPotentialVinQuery,
  isStrictVinFormat,
  normalizeVinInput,
  SAMPLE_SA_VINS,
} from './vinDecoder';

test('normalizeVinInput and strict ISO 3779 validation reject invalid length and I/O/Q characters', () => {
  assert.equal(normalizeVinInput(' wvw-zzzcdzsw041822 '), 'WVWZZZCDZSW041822');
  assert.equal(isStrictVinFormat('WVWZZZCDZSW041822'), true);
  assert.equal(isStrictVinFormat('WVWZZZCDZSW04182O'), false); // letter O forbidden
  assert.equal(isStrictVinFormat('WVWZZZCDZSW04182I'), false); // letter I forbidden
  assert.equal(isStrictVinFormat('WVWZZZCDZSW04182Q'), false); // letter Q forbidden
  assert.equal(isPotentialVinQuery('WVWZZZCDZSW04182O'), true); // still detected as attempted VIN
  assert.equal(isPotentialVinQuery('Volkswagen Golf 8'), false);

  const badChar = decodeVin('WVWZZZCDZSW04182O', SA_VEHICLES);
  assert.equal(badChar.valid, false);
  assert.ok(badChar.error?.includes('I, O, or Q'));

  const shortVin = decodeVin('WVWZZZCDZSW0418', SA_VEHICLES);
  assert.equal(shortVin.valid, false);
  assert.ok(shortVin.error?.includes('17 characters'));
});

test('decodeVin accurately resolves all sample SA VINs to exact vehicle model, production year, and trim level', () => {
  for (const preset of SAMPLE_SA_VINS) {
    const res = decodeVin(preset.vin, SA_VEHICLES);
    assert.equal(res.valid, true, `Sample VIN ${preset.vin} should be valid`);
    assert.equal(res.matchConfidence, 'exact-trim', `Expected exact-trim match for ${preset.vin}`);
    assert.ok(res.matchedVehicle, `Matched vehicle expected for ${preset.vin}`);
    assert.ok(res.matchedTrim, `Matched trim expected for ${preset.vin}`);
    assert.equal(res.year, 2026, `Sample VIN ${preset.vin} year char T -> 2026`);
  }

  const golf = decodeVin('WVWZZZCDZTW041822', SA_VEHICLES);
  assert.equal(golf.matchedVehicle?.id, 'volkswagen-golf-sa');
  assert.equal(golf.matchedTrim?.id, 'volkswagen-golf-sa-gti');

  const hilux = decodeVin('AHTKB3CD2T9052144', SA_VEHICLES);
  assert.equal(hilux.matchedVehicle?.id, 'toyota-hilux-sa');
  assert.equal(hilux.matchedTrim?.id, 'toyota-hilux-sa-2-8gd-6-double-cab-legend-4x4');
  assert.ok(hilux.plantOrigin.includes('Prospecton'));

  const ex30 = decodeVin('YV12Z9E1XTM104512', SA_VEHICLES);
  assert.equal(ex30.matchedVehicle?.id, 'volvo-ex30-sa');
  assert.equal(ex30.matchedTrim?.id, 'volvo-ex30-sa-cross-country-p8-awd-ultra');
});

test('decodeVin handles generic manufacturer WMI fallback with ISO year decoding', () => {
  // 2026 (T) BMW WMI with generic VDS
  const genericBmw = decodeVin('WBA999999TS123456', SA_VEHICLES);
  assert.equal(genericBmw.valid, true);
  assert.equal(genericBmw.year, 2026);
  assert.equal(genericBmw.matchedVehicle?.id, 'bmw-3-series-sa');
  assert.equal(genericBmw.matchConfidence, 'model-year');
});
