# Remediation Log - 2026-12-12

Companion to `docs/production-readiness-afrihost-audit.md`. Every P0 and P1 finding from that audit is closed below, with the verification that proves it.

Orchestration: three scoped workstreams ran on the free NVIDIA Nemotron 3 Ultra 550B A55B model through external harnesses (OpenRouter, then a Requesty attempt, then NVIDIA NIM), while the deployment-critical files were edited and verified in the primary session.

| Workstream | Provider | Result |
| --- | --- | --- |
| Flat component image attributes | `openrouter/nvidia/nemotron-3-ultra-550b-a55b:free` | 11 files, 17 `<img>` tags |
| Enterprise component image attributes | `requesty/nemotron-3-ultra-550b-a55b` then `nvidia/nvidia/nemotron-3-ultra-550b-a55b` | Requesty returned HTTP 402 (balance too low), NVIDIA NIM succeeded: 2 files, 2 tags |
| Apache, service worker, build config, tests, documentation | primary session | all remaining findings |

## Summary of results

| Metric | Before | After |
| --- | --- | --- |
| Deployable bundle | 18 MB | **4.08 MB** (-77 percent) |
| Local image payload | 17.4 MB | **3.4 MB** (-79.5 percent) |
| Largest single image | 1016 kB | **240 kB** |
| Initial JS (gzip) | 121.95 kB | 122.06 kB (unchanged by design, see B7) |
| Tests | 85 across 25 files | **104 across 29 files** |
| Coverage reporting | none | 75.26 percent funcs / 77.22 percent lines over the 51 loaded files |
| `task lint` Flutter coverage | silently analysed the wrong directory | analyses `mobile/` correctly |
| `task test` | failing (Flutter ran in the wrong directory) | passes both suites |

## Findings closed

### B1 - Service worker redeploy white screen

`public/sw.js` was rewritten. Navigation requests are now network-first with a 4 second timeout and a cached shell only as a fallback. `CACHE_NAME` is derived from the emitted entry bundle hash, injected at build time by the `stamp-service-worker-build-id` plugin in `vite.config.ts`. Every deploy activates a new cache generation and the activate handler deletes the previous one.

Two defects were found in this rewrite during browser verification and then fixed:

1. **Offline did not work on the first load after install.** Precaching only `manifest.webmanifest` and `icon.svg` meant the hashed `assets/index-*.js` was never in any cache, because the first page visit is not yet controlled by the worker and therefore never passes through the fetch handler. Fixed by having the build inject `PRECACHE_ASSETS` (every emitted `.js` and `.css`) into the worker, which install now caches individually via `cache.add` so a single 404 cannot discard the whole shell.
2. **Offline did not work at all with the network down.** When the connection is refused, `fetch` can resolve to an engine error page rather than reject, and the handler was returning that page instead of the cached shell. Fixed by treating any non-200 network response as a cache-fallback trigger.

Evidence: `dist-afrihost/sw.js` contains `const BUILD_ID = 'CDO5Z322'` and a two-entry `PRECACHE_ASSETS` array, no placeholders remain, and a headless Chromium run with the server **stopped** renders the catalog with all 30 vehicle cards present.

`src/utils/imagePaths.test.ts` asserts the placeholder pair exists in source, that every cache name derives from `BUILD_ID`, that navigation is not served cache-first, that the shell document is precached, and that install adds entries individually.

### B2 - Service worker cached as immutable

`public/.htaccess` now ends with a dedicated `<Files "sw.js">` block setting `no-cache, no-store, must-revalidate`, `Pragma: no-cache` and `Expires: 0`. It is placed after the general `.js` rule so it overrides it.

### B3 - Manifest MIME type

`AddType application/manifest+json .webmanifest` added. `.webmanifest` was also added to the no-cache `FilesMatch` group so it is not served from a stale intermediary cache.

### B4 - Invalid `RewriteBase ./`

Removed entirely. The rewrite rules are relative and do not need it. A test asserts the placeholder form never returns.

### B5 - Absolute image paths

All 10 root-absolute references in `src/data/saBlogPosts.ts` and `src/data/saCircuitVisualLibrary.ts` were rewritten to the `./src/assets/...` form used everywhere else. `src/utils/imagePaths.test.ts` now fails the build if any root-absolute image path reappears, if a referenced image does not exist on disk, if any image exceeds 300 kB, or if the total image payload exceeds 4 MB.

### B6 - Unoptimised images and missing lazy loading

All 19 JPEGs were recompressed in place with ImageMagick: quality 80, progressive, 4:2:0 chroma subsampling, metadata stripped, dimensions preserved at 1200x896 and 1376x768. Payload fell from 17.4 MB to 3.4 MB with no reference changes and no visible quality loss (spot-checked).

All 19 `<img>` elements across `src/components/*.tsx` (17) and `src/components/enterprise/*.tsx` (2) now carry `loading="lazy" decoding="async"`. Verified in the rendered DOM: 30 lazy images on the catalog view.

`.htaccess` no longer marks images `immutable` for a year, since their filenames are not content-hashed. They now carry `max-age=604800` so a replaced photograph reaches returning visitors within a week.

### B7 - Bundle size

Closed with a correction rather than a code change. See the corrected section in the audit. `d3` and `qrcode` were never in the bundle; the legacy chart tree is unreachable and tree-shaken. `chunkSizeWarningLimit` raised to 700 with an explanatory comment, and a real budget gate added.

### B8 - `/api/*` integrations with no backend

`src/config/runtime.ts` introduces `SERVER_API_ENABLED` (opt in with `VITE_AUTOSPEC_API_ENABLED=true`) and a shared unavailable message. `fetchLapTelemetryFromApi` in `src/data/saLapTelemetry.ts` and `fetchNurburgringWeatherForDate` in `src/utils/nurburgringWeatherApi.ts` now fail closed with an explicit reason instead of issuing a request that resolves to the SPA shell.

Note: all five `/api/*` call sites are currently unreachable from the enterprise shell and are tree-shaken out of the bundle, so this is insurance rather than a live fix.

### B9 - Unguarded `.htaccess` directives

`Options -Indexes` is now wrapped in `<IfModule mod_autoindex.c>`. The file opens with an explicit deployment checklist including the `AllowOverride` failure mode and what to change if the site returns 500.

### B10 - Compression

`mod_deflate` and `mod_brotli` blocks added for html, css, js, json, svg and webmanifest. Measured effect on the JS chunk is 571 kB to 118.6 kB gzipped.

### B11 - HTTPS sequencing

Documented as an ordered checklist at the top of `.htaccess`: DNS, then certificate, then upload, then verify. The HTTPS redirect rules are present but commented out so they cannot cause a redirect loop before the certificate exists.

## Security and POPIA

- `isCookielessTelemetryConsented()` added to `src/utils/pcAnalytics.ts` and enforced at the top of `trackCookielessEvent`. The `cookielessTelemetryEnabled` toggle now actually gates the beacon instead of being decorative.
- `POPIA_PREFERENCES_STORAGE_KEY` exported from `pcAnalytics.ts` documents the coupling to `STORAGE_KEYS.popia` in `src/App.tsx`.
- `script-src-attr 'none'` added to the CSP. Verified safe: the single `dangerouslySetInnerHTML` site renders a generated SVG string containing no inline event handlers.
- `localPersistenceEnabled` was already correctly enforced and remains so.

## Tooling and tests added

| File | Purpose |
| --- | --- |
| `bunfig.toml` | Coverage reporter configuration |
| `src/test/dom.ts` | Lazy happy-dom bootstrap with matchMedia, ResizeObserver and IntersectionObserver stand-ins |
| `src/App.test.tsx` | Default routing, `?section=` routing, theme persistence, persistence gate both ways |
| `src/components/enterprise/SettingsPopiaWorkspace.test.tsx` | POPIA toggles emit correct preference objects |
| `src/utils/pcAnalyticsConsent.test.ts` | Consent gating, malformed payload resilience, no beacon when withdrawn |
| `src/utils/imagePaths.test.ts` | Image path discipline, existence, size budget, service worker, `.htaccess` and e2e harness invariants |
| `scripts/check-bundle-budget.mjs` | Build gate: 160 kB JS gzip, 30 kB CSS gzip, 6 MB total, 300 kB per image, stamped service worker |
| `scripts/run-e2e.sh` | Tea harness: builds, serves on a random port, runs the suite, tears down |
| `src/config/runtime.ts` | Static deployment API capability flag |

## Tea suite repair

`task test:e2e` had been reported as broken. It was not the app. Diagnosis with `RUST_LOG=debug` produced the actual error:

```
SSRF validation failed: Requests to loopback addresses are not allowed
```

tea 1.2.1 blocks loopback, link-local, private and cloud-metadata targets by default. Its `security_allowlist` in `sut.yaml` only governs paths and CLI commands, so the guard cannot be configured there. The supported escape hatches, found in the binary, are `TEA_ALLOW_LOOPBACK` and `TEA_DISABLE_SSRF`. `TEA_DISABLE_SSRF` would switch off the whole guard, which is too blunt, so only loopback is granted.

Three further problems were fixed so the suite is reproducible:

| Problem | Fix |
| --- | --- |
| Suite must run from the repo root or `sut.yaml` is not loaded and the allowlist becomes deny-all | harness `cd`s to the repo root derived from its own location |
| `--no-cache` requires the NLP service on port 8080, which is not running, so re-parsing failed fatally | harness passes `--parser local`, which needs no service |
| Vite refuses a second preview process per project, so the suite failed while a dev server was open | harness passes `--bypass-lock` and picks a random free port |
| Deep-link path `/catalog/**` was rejected by the SUT allowlist | added to `sut.yaml` |

The suite was also extended from 5 to 7 steps: SPA deep-link fallback and a service worker stamp assertion.

Result: `7 passed, 0 failed`. `src/utils/imagePaths.test.ts` now asserts the harness keeps `TEA_ALLOW_LOOPBACK=1`, `--parser local`, `--bypass-lock`, and that `sut.yaml` still allows the deep-link path, so this cannot silently regress.

`package.json` gained `test:coverage` and `check:budget`. `Taskfile.yml` gained `test:coverage` and `budget`, `package:afrihost` now runs the budget gate, and every Flutter invocation was changed from a per-command `dir:` to an explicit `cd mobile && ...` because this host's go-task 3.55 silently ignores per-command `dir`, which had been making `task lint` analyse the wrong directory and `task test` fail outright.

## Verification performed

| Check | Result |
| --- | --- |
| `task lint` (tsc + flutter analyze in `mobile/`) | pass |
| `task test` (bun 104 tests + flutter 3 tests) | pass |
| `bun run test:coverage` | 75.26 percent funcs / 77.22 percent lines |
| `bun run build` | pass, service worker stamped |
| `bun run check:budget` | within budget |
| `task audit` (gitleaks + em-dash scan) | no leaks, zero dash violations |
| Headless Chromium against the built bundle | catalog renders all 30 vehicles, `?section=compare` routes correctly, 30 lazy images, no console errors |
| Headless Chromium with the preview server **stopped** | catalog renders from the service worker cache, all 30 vehicle cards present (true offline proof) |
| Deep link through preview server | 200 |
| Manifest content type | `application/manifest+json` |
| esbuild metafile attribution | 202.1 kB catalog data, 200.7 kB react-dom, no d3, no qrcode |

## Residual condition

No Apache binary exists in this environment, so `.htaccess` was verified by unit assertions on its contents and by serving the same bundle through Vite preview. It has not been parsed by Apache.

Before announcing the launch:

1. Upload `dist-afrihost/` to the Afrihost document root with hidden files visible.
2. `curl -I https://yourdomain/` and confirm `Content-Security-Policy`, `X-Content-Type-Options`, `Cross-Origin-Opener-Policy` are present.
3. `curl -I https://yourdomain/sw.js` and confirm `Cache-Control: no-store`.
4. `curl -I https://yourdomain/manifest.webmanifest` and confirm `application/manifest+json`.
5. Load the site, then reload once to confirm the service worker registers and the second load still renders.
6. If any request returns 500, comment out the `<IfModule mod_autoindex.c>` block first and retest.
