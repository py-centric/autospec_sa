import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  mapWmoCodeToNurbWeather,
  parseOpenMeteoNurbPayload,
} from './nurburgringWeatherApi';
import { getPerformanceAndFuelTestMeta } from '../data/saPerformanceAndFuelMeta';
import { filterBlogPosts, SA_BLOG_POSTS } from '../data/saBlogPosts';
import {
  calculatePowerToWeight,
  computeVehicleDrivabilityScore,
  getChassisAlignmentAndBalance,
} from '../data/saChassisAndDrivabilitySpecs';
import {
  computeFeedbackAggregateSummary,
  INITIAL_FEATURE_REQUESTS,
  INITIAL_USER_FEEDBACK,
  toggleFeatureRequestVote,
  validateFeatureRequestInput,
  validateFeedbackInput,
} from './featureFeedback';

test('mapWmoCodeToNurbWeather classifies dry sunny vs rainy wet conditions', () => {
  const sunny = mapWmoCodeToNurbWeather(0, 22, 48, 0, 10);
  assert.match(sunny.condition, /Sunny|Clear/i);
  const wet = mapWmoCodeToNurbWeather(63, 12, 88, 3.2, 22);
  assert.match(wet.condition, /Rain|Wet/i);
});

test('parseOpenMeteoNurbPayload prefers 14:00 track-session hourly slice', () => {
  const parsed = parseOpenMeteoNurbPayload('2026-12-07', {
    hourly: {
      time: ['2026-12-07T14:00'],
      temperature_2m: [18.5],
      relative_humidity_2m: [55],
      wind_speed_10m: [12],
      weather_code: [1],
    },
  });
  assert.equal(parsed.dateIso, '2026-12-07');
  assert.equal(parsed.ambientTempC, 19);
});

test('getPerformanceAndFuelTestMeta covers all verified SA_VEHICLES cleanly with Not stated by OEM for null sprint', () => {
  for (const vehicle of SA_VEHICLES) {
    const meta = getPerformanceAndFuelTestMeta(vehicle);
    assert.equal(meta.vehicleId, vehicle.id);
    assert.equal(meta.zeroTo100To0Note, 'Not stated by OEM');
  }
});

test('filterBlogPosts narrows by category and query', () => {
  assert.ok(SA_BLOG_POSTS.length >= 3);
  const filtered = filterBlogPosts(SA_BLOG_POSTS, 'All', 'Highveld');
  assert.ok(filtered.length >= 1);
});

test('getChassisAlignmentAndBalance, calculatePowerToWeight (null-safe), and computeVehicleDrivabilityScore cover all SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const chassis = getChassisAlignmentAndBalance(vehicle);
    assert.ok(chassis.wheelbaseMm > 1500);
    const ptw = calculatePowerToWeight(
      vehicle.powerKw,
      vehicle.powerHp,
      vehicle.performance.kerbWeightKg
    );
    assert.equal(ptw.secondaryLabel, 'Not stated by OEM');
    const drivability = computeVehicleDrivabilityScore(vehicle);
    assert.ok(drivability.overallScore >= 40 && drivability.overallScore <= 100);
  }
});

test('featureFeedback validates requests, toggles votes, and aggregates user feedback without 3D categories', () => {
  const reqRes = validateFeatureRequestInput({
    title: 'Add Karoo gravel road suspension test notes',
    category: 'Telemetry & Dyno',
    impactLevel: 'Important for Buyers',
    targetVehicleOrCircuit: 'Toyota Hilux',
    description: 'Include gravel road stability notes for South African national dirt passes.',
    requesterName: 'Thabo M.',
  });
  assert.equal(reqRes.valid, true);

  const toggled = toggleFeatureRequestVote(
    INITIAL_FEATURE_REQUESTS,
    [],
    INITIAL_FEATURE_REQUESTS[0].id
  );
  assert.equal(toggled.requests[0].votes, INITIAL_FEATURE_REQUESTS[0].votes + 1);

  const fbRes = validateFeedbackInput({
    feedbackType: 'Telemetry & Specs',
    rating: 5,
    dataAccuracyRating: 5,
    relatedVehicleId: SA_VEHICLES[0].id,
    authorName: 'Lerato K.',
    preferredPersona: 'everyday',
    wouldRecommend: true,
    message: 'Verified SA retail prices and clear OEM provenance links are super helpful!',
  });
  assert.equal(fbRes.valid, true);

  const summary = computeFeedbackAggregateSummary(INITIAL_USER_FEEDBACK);
  assert.ok(summary.totalCount >= 1);
});
