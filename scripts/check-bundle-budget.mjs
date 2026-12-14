#!/usr/bin/env node
// Shipping budget gate for the Afrihost static bundle.
//
// Run after `bun run build`. Fails the pipeline when the deployable artefact grows
// past what a South African 3G connection can absorb on first load.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST = path.resolve(process.cwd(), 'dist-afrihost');

const LIMITS = {
  initialJsGzipBytes: 160 * 1024,
  cssGzipBytes: 30 * 1024,
  totalDeployBytes: 6 * 1024 * 1024,
  largestImageBytes: 300 * 1024,
};

if (!fs.existsSync(DIST)) {
  console.error(`check-bundle-budget: ${DIST} does not exist. Run "bun run build" first.`);
  process.exit(1);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const files = walk(DIST);
const gzipSize = (file) => zlib.gzipSync(fs.readFileSync(file), { level: 9 }).length;

const jsFiles = files.filter((file) => file.endsWith('.js'));
const cssFiles = files.filter((file) => file.endsWith('.css'));
const imageFiles = files.filter((file) => /\.(jpg|jpeg|png|webp|avif|svg)$/i.test(file));

const jsGzip = jsFiles.reduce((sum, file) => sum + gzipSize(file), 0);
const cssGzip = cssFiles.reduce((sum, file) => sum + gzipSize(file), 0);
const total = files.reduce((sum, file) => sum + fs.statSync(file).size, 0);
const largestImage = imageFiles
  .map((file) => ({ file: path.relative(DIST, file), bytes: fs.statSync(file).size }))
  .sort((a, b) => b.bytes - a.bytes)[0];

const failures = [];

if (jsGzip > LIMITS.initialJsGzipBytes) {
  failures.push(
    `JavaScript gzip total ${(jsGzip / 1024).toFixed(1)} kB exceeds ${(LIMITS.initialJsGzipBytes / 1024).toFixed(0)} kB`,
  );
}
if (cssGzip > LIMITS.cssGzipBytes) {
  failures.push(
    `CSS gzip total ${(cssGzip / 1024).toFixed(1)} kB exceeds ${(LIMITS.cssGzipBytes / 1024).toFixed(0)} kB`,
  );
}
if (total > LIMITS.totalDeployBytes) {
  failures.push(
    `Deployable total ${(total / 1048576).toFixed(2)} MB exceeds ${(LIMITS.totalDeployBytes / 1048576).toFixed(0)} MB`,
  );
}
if (largestImage && largestImage.bytes > LIMITS.largestImageBytes) {
  failures.push(
    `Largest image ${largestImage.file} is ${(largestImage.bytes / 1024).toFixed(0)} kB, limit ${(LIMITS.largestImageBytes / 1024).toFixed(0)} kB`,
  );
}

const swPath = path.join(DIST, 'sw.js');
if (!fs.existsSync(swPath)) {
  failures.push('sw.js is missing from the bundle');
} else if (fs.readFileSync(swPath, 'utf8').includes('__AUTOSPEC_BUILD_ID__')) {
  failures.push('sw.js still contains the __AUTOSPEC_BUILD_ID__ placeholder and was not stamped');
} else if (fs.readFileSync(swPath, 'utf8').includes('__AUTOSPEC_PRECACHE__')) {
  failures.push('sw.js still contains the __AUTOSPEC_PRECACHE__ placeholder; offline shell would be empty');
}

console.log('check-bundle-budget');
console.log(`  js  gzip      ${(jsGzip / 1024).toFixed(1)} kB / ${(LIMITS.initialJsGzipBytes / 1024).toFixed(0)} kB`);
console.log(`  css gzip      ${(cssGzip / 1024).toFixed(1)} kB / ${(LIMITS.cssGzipBytes / 1024).toFixed(0)} kB`);
console.log(`  deploy total  ${(total / 1048576).toFixed(2)} MB / ${(LIMITS.totalDeployBytes / 1048576).toFixed(0)} MB`);
if (largestImage) {
  console.log(`  largest image ${largestImage.file} ${(largestImage.bytes / 1024).toFixed(0)} kB`);
}

if (failures.length > 0) {
  console.error('\nBudget failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log('  status        within budget');
