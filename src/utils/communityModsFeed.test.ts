import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  computeSelectedModsBuildSummary,
  filterAndSortCommunityMods,
  getCommunityModsForVehicle,
  validateNewCommunityModDraft,
} from './communityModsFeed';

test('getCommunityModsForVehicle populates make/model-specific mods and valid HTTPS SA tuning shops across all SA_VEHICLES', () => {
  for (const vehicle of SA_VEHICLES) {
    const suite = getCommunityModsForVehicle(vehicle);
    assert.ok(suite.mods.length >= 2, `Expected >= 2 community mods for ${vehicle.id}`);
    assert.ok(suite.recommendedShops.length >= 1);
    for (const shop of suite.recommendedShops) {
      assert.ok(shop.websiteUrl.startsWith('https://'));
    }
    for (const mod of suite.mods) {
      assert.ok(mod.title.length >= 4);
      assert.ok(mod.estimatedPartsAndFitmentZar > 0);
      assert.ok(mod.recommendedShopIds.length >= 1);
    }
  }
});

test('filterAndSortCommunityMods and computeSelectedModsBuildSummary filter, sort, and sum selected builds', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const suite = getCommunityModsForVehicle(golf);
  const sorted = filterAndSortCommunityMods(suite.mods, {
    category: 'all',
    sortMode: 'price-asc',
    warrantySafeOnly: false,
  });
  assert.equal(sorted.length, suite.mods.length);
  for (let i = 1; i < sorted.length; i++) {
    assert.ok(sorted[i].estimatedPartsAndFitmentZar >= sorted[i - 1].estimatedPartsAndFitmentZar);
  }

  const summary = computeSelectedModsBuildSummary(suite.mods, [suite.mods[0].id]);
  assert.equal(summary.selectedCount, 1);
  assert.equal(summary.totalZar, suite.mods[0].estimatedPartsAndFitmentZar);
});

test('validateNewCommunityModDraft enforces strict input validation without silent fallbacks', () => {
  const bad = validateNewCommunityModDraft({
    title: 'ab',
    partBrands: '',
    category: 'Engine & ECU',
    estimatedCostZarInput: '-100',
    measurableBenefitLabel: '',
    communitySummary: 'short',
    warrantyImpact: 'Warranty-Friendly',
    recommendedShopId: '',
    ownerHandle: '',
    ownerRegion: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(Object.keys(bad.errors).length >= 1);
});
