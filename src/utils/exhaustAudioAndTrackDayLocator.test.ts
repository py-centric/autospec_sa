import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  buildFactoryExhaustAudioProfile,
  generateExhaustNotePcmSamples,
  locateAndRankSaTrackDays,
} from './exhaustAudioAndTrackDayLocator';

test('buildFactoryExhaustAudioProfile builds valid acoustic profiles across all verified SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const profile = buildFactoryExhaustAudioProfile(vehicle);
    assert.equal(profile.vehicleId, vehicle.id);
    assert.ok(profile.idleRpm >= 0);
    assert.ok(profile.peakRevRpm > profile.idleRpm);
    assert.equal(typeof profile.isSynthesisedInCabin, 'boolean');
  }
});

test('generateExhaustNotePcmSamples produces non-silent bounded PCM audio', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const profile = buildFactoryExhaustAudioProfile(golf);
  const samples = generateExhaustNotePcmSamples(profile, 8000, 'external-tailpipe');
  assert.ok(samples.length > 1000);
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  assert.ok(peak > 0.05 && peak <= 1.01, `Expected bounded non-silent PCM, got peak ${peak}`);
});

test('locateAndRankSaTrackDays covers Kyalami, Zwartkops, Killarney & Aldo Scribante and ranks by city/GPS', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const res = locateAndRankSaTrackDays(golf, { searchQuery: 'Johannesburg' });
  assert.ok(res.circuitDistances.length >= 4);
  assert.ok(res.nearestCircuit !== null);

  const cptRes = locateAndRankSaTrackDays(golf, {
    userCoordinates: { lat: -33.9249, lng: 18.4241 },
  });
  assert.ok(cptRes.nearestCircuit?.name.includes('Killarney'));
});
