import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const imagesDir = path.resolve(root, 'src/assets/images');

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const IMAGE_REF_PATTERN = /["'`](\/?\.?\/?src\/assets\/images\/[A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp|avif|svg))["'`]/g;

function collectImageReferences(): { file: string; ref: string }[] {
  const refs: { file: string; ref: string }[] = [];
  for (const file of walk(path.resolve(root, 'src'))) {
    if (file.includes('.test.')) continue;
    const source = fs.readFileSync(file, 'utf8');
    for (const match of source.matchAll(IMAGE_REF_PATTERN)) {
      refs.push({ file: path.relative(root, file), ref: match[1] });
    }
  }
  return refs;
}

test('No source file references an image through a root-absolute path', () => {
  const offenders = collectImageReferences().filter((entry) => entry.ref.startsWith('/src/'));
  assert.deepEqual(
    offenders,
    [],
    `Root-absolute image paths break subdirectory deployments: ${JSON.stringify(offenders)}`,
  );
});

test('Every referenced image file exists on disk', () => {
  const missing = collectImageReferences()
    .map((entry) => entry.ref)
    .filter((ref) => {
      const normalised = ref.replace(/^\.\//, '');
      return !fs.existsSync(path.resolve(root, normalised));
    });

  assert.deepEqual(missing, [], `Referenced image files are missing: ${JSON.stringify(missing)}`);
});

test('No local image exceeds the 300 kB shipping budget', () => {
  const budget = 300 * 1024;
  const oversized = fs
    .readdirSync(imagesDir)
    .map((name) => ({ name, bytes: fs.statSync(path.join(imagesDir, name)).size }))
    .filter((entry) => entry.bytes > budget);

  assert.deepEqual(
    oversized,
    [],
    `Images over budget must be recompressed: ${JSON.stringify(oversized)}`,
  );
});

test('Total local image payload stays under 4 MB', () => {
  const total = fs
    .readdirSync(imagesDir)
    .reduce((sum, name) => sum + fs.statSync(path.join(imagesDir, name)).size, 0);

  assert.ok(
    total < 4 * 1024 * 1024,
    `Image payload is ${(total / 1048576).toFixed(2)} MB, expected under 4 MB`,
  );
});

test('Service worker uses a build-scoped cache and a network-first shell strategy', () => {
  const sw = fs.readFileSync(path.resolve(root, 'public/sw.js'), 'utf8');

  assert.ok(
    sw.includes('__AUTOSPEC_BUILD_ID__'),
    'sw.js must keep the __AUTOSPEC_BUILD_ID__ placeholder for build-time injection',
  );

  assert.ok(
    sw.includes('__AUTOSPEC_PRECACHE__'),
    'sw.js must keep the __AUTOSPEC_PRECACHE__ placeholder so hashed bundles are precached at install',
  );

  assert.ok(
    sw.includes('cache.add(asset)'),
    'install must add precache entries individually so one 404 cannot discard the whole shell',
  );

  // The white-screen bug was cache-first navigation plus a fixed cache name.
  // The safe combination is: build-scoped cache name AND network-first navigation.
  assert.ok(
    /autospec-shell-\$\{BUILD_ID\}/.test(sw) && /autospec-assets-\$\{BUILD_ID\}/.test(sw),
    'every cache name must be derived from BUILD_ID so a redeploy purges the previous generation',
  );

  assert.ok(
    sw.includes("request.mode === 'navigate'"),
    'sw.js must special-case navigation requests with a network-first strategy',
  );

  assert.ok(
    !/caches\.match\(request\)\s*\.then\(\(cached\)\s*=>\s*\{?\s*if\s*\(cached\)\s*return cached;?\s*\}\);\s*\}\);\s*self\.addEventListener\('fetch'/.test(
      sw,
    ),
    'navigation must not be served cache-first',
  );

  const shellAssets = sw.match(/const SHELL_ASSETS = \[([\s\S]*?)\];/);
  assert.ok(shellAssets, 'sw.js must declare SHELL_ASSETS');
  assert.ok(
    shellAssets[1].includes('index.html'),
    'the shell document must be precached, otherwise the first offline load after install returns nothing',
  );
});

test('Apache config serves the manifest with an explicit MIME type and never caches the worker', () => {  const htaccess = fs.readFileSync(path.resolve(root, 'public/.htaccess'), 'utf8');

  assert.ok(
    htaccess.includes('AddType application/manifest+json .webmanifest'),
    '.htaccess must map .webmanifest to application/manifest+json',
  );
  assert.ok(
    /<Files "sw\.js">/.test(htaccess),
    '.htaccess must override caching for sw.js specifically',
  );
  assert.ok(
    !/RewriteBase\s+\.\//.test(htaccess),
    'RewriteBase must not be given the placeholder value ./',
  );
  assert.ok(
    htaccess.includes('mod_deflate.c'),
    '.htaccess must enable compression when the module is present',
  );
  assert.ok(
    !/<IfModule mod_autoindex\.c>\s*<\/IfModule>/.test(htaccess),
    'mod_autoindex guard must wrap the Options directive',
  );
});

test('End-to-end harness grants loopback and permits the SPA deep-link path', () => {
  const script = fs.readFileSync(path.resolve(root, 'scripts/run-e2e.sh'), 'utf8');

  // tea 1.2.1 blocks loopback and private addresses through an SSRF guard that
  // sut.yaml cannot configure. Without this switch every HTTP step fails with
  // "no response received" and the suite looks broken for the wrong reason.
  assert.ok(
    script.includes('TEA_ALLOW_LOOPBACK=1'),
    'the e2e harness must grant loopback, otherwise every tea step fails SSRF validation',
  );

  assert.ok(
    script.includes('--parser local'),
    'the e2e harness must use the local parser so the suite does not depend on the NLP service',
  );

  assert.ok(
    script.includes('--bypass-lock'),
    'the e2e harness must bypass the Vite preview lock so it can run beside a manual dev server',
  );

  const sut = fs.readFileSync(path.resolve(root, 'sut.yaml'), 'utf8');
  assert.ok(
    sut.includes('"/catalog/**"'),
    'sut.yaml must allow the SPA deep-link path exercised by the e2e suite',
  );
});

