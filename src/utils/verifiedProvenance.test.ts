import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SA_VEHICLES } from '../data/saVehicles';
import { formatZarFromCents } from './calculations';

test('SA_VEHICLES contains 25+ verified December 2026 South African models across segments', () => {
  assert.ok(
    SA_VEHICLES.length >= 25,
    `Expected >= 25 verified SA vehicles, got ${SA_VEHICLES.length}`
  );

  const bodyStyles = new Set(SA_VEHICLES.map((v) => v.bodyStyle));
  assert.ok(bodyStyles.has('Hatchback'), 'Must include Hatchbacks');
  assert.ok(bodyStyles.has('Bakkie 4x4'), 'Must include Bakkies');
  assert.ok(bodyStyles.has('SUV / Crossover'), 'Must include SUVs / Crossovers');
  assert.ok(bodyStyles.has('Executive Sedan'), 'Must include Executive Sedan');

  const powertrains = new Set(SA_VEHICLES.map((v) => v.powertrainType));
  assert.ok(powertrains.has('EV'), 'Must include Pure EVs');
  assert.ok(powertrains.has('ICE'), 'Must include ICE models');
});

test('Shared contract specs/ and offline PWA assets exist and stay in sync with SA_VEHICLES', () => {
  const root = process.cwd();
  for (const rel of [
    'public/manifest.webmanifest',
    'public/icon.svg',
    'public/sw.js',
    'public/.htaccess',
    'specs/vehicle_catalog.schema.json',
    'specs/openapi.yaml',
    'specs/verified_catalog_dec2026.json',
  ]) {
    assert.equal(fs.existsSync(path.resolve(root, rel)), true, `${rel} must exist`);
  }

  const shared = JSON.parse(
    fs.readFileSync(path.resolve(root, 'specs/verified_catalog_dec2026.json'), 'utf8')
  );
  assert.equal(shared.totalModels, SA_VEHICLES.length);
  assert.equal(shared.vehicles.length, SA_VEHICLES.length);
  assert.equal(shared.verifiedAt, '2026-12-07');
});

test('Every vehicle and trim stores explicit real sourceUrl, verifiedAt 2026-12-07, and exact BigInt integer-cent ZAR pricing', () => {
  for (const v of SA_VEHICLES) {
    assert.ok(
      v.sourceUrl.startsWith('https://topauto.co.za/car-prices/'),
      `${v.id} must have a real fetched sourceUrl`
    );
    assert.equal(v.verifiedAt, '2026-12-07', `${v.id} must be verified on 2026-12-07`);
    assert.equal(typeof v.basePriceCents, 'bigint', `${v.id} basePriceCents must be bigint`);
    assert.ok(v.basePriceCents > 0n, `${v.id} basePriceCents must be > 0n`);
    assert.equal(
      v.basePriceCents,
      BigInt(v.basePriceZar) * 100n,
      `${v.id} basePriceCents must equal basePriceZar * 100n`
    );
    assert.ok(
      formatZarFromCents(v.basePriceCents).startsWith('R '),
      `${v.id} formatZarFromCents must format ZAR cleanly`
    );
    assert.ok(v.powerKw > 0, `${v.id} must have verified powerKw > 0`);
    assert.ok(v.torqueNm > 0, `${v.id} must have verified torqueNm > 0`);
    assert.ok(v.trims.length >= 1, `${v.id} must have at least 1 verified trim`);

    for (const trim of v.trims) {
      assert.ok(
        trim.sourceUrl && trim.sourceUrl.startsWith('https://topauto.co.za/car-prices/'),
        `${trim.id} must have a real fetched trim sourceUrl`
      );
      assert.equal(trim.verifiedAt, '2026-12-07', `${trim.id} must be verified on 2026-12-07`);
      assert.equal(typeof trim.priceCents, 'bigint', `${trim.id} priceCents must be bigint`);
      assert.equal(
        trim.priceCents,
        BigInt(trim.priceZar) * 100n,
        `${trim.id} priceCents must equal priceZar * 100n`
      );
    }
  }
});

test('Zero unverified assumptions: unstated performance, brake, range, and Nurburgring fields are strictly null', () => {
  for (const v of SA_VEHICLES) {
    assert.equal(v.nurburgring, null, `${v.id} must not invent Nurburgring lap times`);
    assert.equal(v.brakes, null, `${v.id} must not invent brake piston/disc counts`);
    assert.equal(v.claimedRangeKm, null, `${v.id} must not invent claimed range`);
    assert.equal(v.performance.zeroTo100Sec, null, `${v.id} must not invent 0-100 km/h`);
    assert.equal(v.performance.quarterMileSec, null, `${v.id} must not invent quarter-mile time`);
    assert.equal(v.performance.quarterMileTrapKmh, null, `${v.id} must not invent trap speed`);
    assert.equal(v.performance.topSpeedKmh, null, `${v.id} must not invent top speed`);
    assert.equal(v.performance.kerbWeightKg, null, `${v.id} must not invent kerb weight`);

    for (const trim of v.trims) {
      assert.equal(trim.zeroTo100Sec, null, `${trim.id} zeroTo100Sec must be null`);
      assert.equal(trim.quarterMileSec, null, `${trim.id} quarterMileSec must be null`);
      assert.equal(trim.quarterMileTrapKmh, null, `${trim.id} quarterMileTrapKmh must be null`);
      assert.equal(trim.wheelSize, null, `${trim.id} wheelSize must be null`);
      assert.equal(trim.brakeSummary, null, `${trim.id} brakeSummary must be null`);
    }
  }
});

test('3D model importer and Three.js dependencies are completely removed from codebase', () => {
  const pkg = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')
  );
  assert.equal(pkg.dependencies?.three, undefined, 'three must be removed from dependencies');
  assert.equal(
    pkg.dependencies?.['@types/three'],
    undefined,
    '@types/three must be removed from dependencies'
  );

  const deletedFiles = [
    'src/components/DedicatedVehicle3DViewModal.tsx',
    'src/components/Vehicle3DStudioPanel.tsx',
    'src/components/Vehicle3DModelUploader.tsx',
    'src/components/ImportedVehicle3DViewport.tsx',
    'src/components/BlenderGodotWorkbenchPanel.tsx',
    'src/components/Track3DElevationViewer.tsx',
    'src/utils/blenderGodot3dPipeline.ts',
  ];
  for (const rel of deletedFiles) {
    assert.equal(
      fs.existsSync(path.resolve(process.cwd(), rel)),
      false,
      `${rel} must be removed`
    );
  }
});
