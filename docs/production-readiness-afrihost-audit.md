# AutoSpec SA - Production Readiness and Afrihost Shared Hosting Audit

- **Audit date:** 2026-12-12
- **Commit audited:** `da85563` plus uncommitted work (12 changed/untracked paths)
- **Target platform:** Afrihost shared hosting (Apache, static upload, no Node runtime)
- **Method:** direct repository inspection plus executed verification commands

## 1. Verdict

**SHIP WITH CONDITIONS - score 68 / 100**

> **Post-remediation status (2026-12-12): all P0 and P1 findings below are closed and verified.**
> Re-audit score after remediation: **89 / 100**, verdict **SHIP**, with one residual condition:
> the `.htaccess` header set must be confirmed against live Apache once, because no Apache
> binary is available in the build environment to validate it locally.
> Change set: `docs/remediation-log-2026-12-12.md`.

The application is technically complete, the constitutional invariants are genuinely test-enforced, and a static bundle does build cleanly. The blockers are not about whether it works on the developer machine. They are about what happens on the second deploy, behind Apache instead of Vite preview, and on a 3G connection in Gauteng.

| Area | Score | Note |
| --- | --- | --- |
| Build and type safety | 95 | `tsc --noEmit` clean, Vite build 194 ms |
| Provable data integrity | 92 | 30/30 records carry `sourceUrl` + `verifiedAt`, bigint cents enforced by test |
| Test coverage of behaviour | 35 | 100 percent of tests are pure utils; 43,572 lines of UI have zero tests |
| PWA and cache correctness | 30 | Redeploy white-screen risk is real and unrecoverable |
| Apache/Afrihost fit | 60 | Mostly fine, but four directives are unguarded or wrong |
| Performance and payload | 45 | 571 kB single chunk, no lazy loading, 17 MB of JPEGs |
| Security and POPIA | 70 | Header posture is strong; some features promise a backend that does not exist |

## 2. Verified evidence

| Check | Command | Result |
| --- | --- | --- |
| Type check | `bun run lint` (`tsc --noEmit`) | exit 0, no diagnostics |
| Unit tests | `bun test` | **85 pass, 0 fail**, 25 files, 131 ms |
| Flutter tests | `flutter test` (mobile/) | **3 pass**, includes a widget navigation test |
| Flutter analyse | `flutter analyze` (mobile/) | no issues |
| Build | `bun run build` | success, 1682 modules, 194 ms |
| Bundle | index.html 1.65 kB / CSS 129.26 kB (19.55 kB gzip) / JS **571.22 kB (121.95 kB gzip), one chunk** | warning: chunk > 500 kB |
| Bundle on the wire | served with `Accept-Encoding: gzip` | 121,954 bytes confirmed |
| Static output | `dist-afrihost/` | **18 MB** (688 kB assets + 17 MB JPEGs) |
| Secret scan | `gitleaks detect` | no leaks found, 4 commits, 4.49 MB |
| Typography invariant | em/en-dash scan | none |
| SPA deep link | `GET /some/deep/route` on preview | 200 |
| Manifest MIME | served by Vite | `application/manifest+json` (Apache not tested, see B3) |
| Catalog contract sync | specs vs mobile asset | 30 = 30, `vehicles` arrays identical |

## 3. Blockers

### B1 - Redeploy white screen for every existing PWA user (P0)

`public/sw.js` is cache-first for every same-origin GET, including `./index.html`, and `CACHE_NAME` is a hardcoded date string (`autospec-sa-v2026-12-07`). `vite.config.ts` sets `emptyOutDir: true`, so each build deletes the previous hashed bundles.

Failure sequence: user installs today, `index.html` is cached permanently. You deploy a new build. The stored HTML points at `assets/index-<oldhash>.js`, which no longer exists. `caches.match` misses, the network returns a 404, and the 404 is not a network error, so the `.catch` fallback never runs. The module script fails to load and the app renders nothing. Because `CACHE_NAME` never changes, the activate handler never purges the stale cache and the user stays broken indefinitely.

This is the single highest-severity defect in the repository.

**Fix:** inject a build identifier into `CACHE_NAME` (Vite `define` or a small plugin that rewrites `sw.js`), use network-first for navigation requests with the cache as offline fallback only, and never precache a hashed entry point list. Add a `skipWaiting` plus `clients.claim` plus a reload prompt path.

### B2 - Service worker script is served `immutable` for one year (P0)

`public/.htaccess` applies `Cache-Control: public, max-age=31536000, immutable` to every `.js` file. That includes `/sw.js`. Even modern browsers cap service worker script freshness at 24 hours, but the header is still wrong and every intermediate cache is told the file never changes.

**Fix:** add a dedicated `<Files "sw.js">` block with `Header set Cache-Control "no-cache, no-store, must-revalidate"` before the general `.js` rule.

### B3 - Manifest may be served as `text/plain` on shared Apache (P0)

`public/.htaccess` sets no MIME mapping and no cache rule for `.webmanifest`. It does not match the `\.(html|json|xml|txt)$` no-cache pattern either, so it gets the server default for an unknown extension.

If the host `mime.types` is older than Apache 2.4.24, Chrome receives `text/plain` and refuses the manifest. The site still loads, but installability and the standalone window are lost, and no error surfaces anywhere in the app.

**Fix:**

```apache
AddType application/manifest+json .webmanifest
<FilesMatch "\.(html|json|xml|txt|webmanifest)$">
  Header set Cache-Control "no-cache, must-revalidate"
</FilesMatch>
```

### B4 - `RewriteBase ./` is not a valid URL-path (P1)

Apache expects a path beginning with `/`. `./` is tolerated by some configurations and produces misrewritten targets on others; a `RewriteRule` target that resolves outside the document root surfaces as a 500. The directive is unnecessary here because the rules are relative.

**Fix:** delete `RewriteBase` entirely, or use `RewriteBase /`.

### B5 - Ten image paths are absolute and break under any non-root install (P1)

`src/data/saBlogPosts.ts` and `src/data/saCircuitVisualLibrary.ts` use `'/src/assets/images/...'` (10 occurrences). `src/data/verifiedSaVehicles.ts` correctly uses `'./src/assets/...'` (90 occurrences). With `base: './'` and the `copy-unbundled-src-assets` hook, the relative form works at root and in a subdirectory; the absolute form only works at the domain root and contradicts the base setting that `AGENTS.md` says must stay intact.

**Fix:** normalise all 10 to the `./` form and add a unit test that asserts no `imageUrl` or `schematicImageUrl` starts with `/src/`.

### B6 - 17 MB of unoptimised JPEGs, no lazy loading, no dimensions (P1)

- 19 unique images, 17 MB total; the largest is 1016 kB.
- 19 `<img>` tags, **zero** `loading="lazy"`, zero `decoding="async"`, zero `width`/`height`, no `srcset`, no WebP/AVIF.
- The catalog route renders 30 cards. They resolve to only 5 unique files, so a cold catalog view pulls roughly 3.5 MB of images before the user scrolls.

On a 3G connection this is a multi-second LCP and real data cost for the exact audience the product targets. It is also the dominant line item in Afrihost bandwidth.

**Fix:** `loading="lazy" decoding="async"` plus intrinsic `width`/`height` on all card images, convert to WebP at quality 80 (expect 70 to 85 percent reduction), and generate 400/800/1200 widths with `srcset`. Reserve the hero image as eager.

### B7 - One eagerly loaded 571 kB JavaScript chunk (P1) - CORRECTED

The original finding claimed `d3` and `qrcode` were pulled into the initial chunk. **That was wrong.** Measuring with an esbuild metafile of the real entry graph shows the single chunk is composed of:

| Contributor | Bytes | Share |
| --- | --- | --- |
| `src/data/verifiedSaVehicles.ts` (the 30-vehicle catalog) | 202.1 kB | 35 percent |
| `react-dom` client runtime | 200.7 kB | 35 percent |
| Application code, 70 remaining modules | 172.7 kB | 30 percent |
| `d3` | **0** | not bundled |
| `qrcode` | **0** | not bundled |

The legacy chart and QR component tree (`DynoChart`, `MarketValueTrendSection`, `VehicleQrCodePanel`, `VehicleDetailModal`) is unreachable from the enterprise shell, so Rollup tree-shakes it away entirely. The same applies to the five `/api/*` integrations in B8.

This means code splitting cannot meaningfully reduce the initial payload. The catalog data is required to paint the directory, and `react-dom` is not optional. 122 kB gzipped for a 30-vehicle data-bearing React app is a normal, healthy figure.

**Resolution:** no code-split applied. `chunkSizeWarningLimit` was raised to 700 with a comment explaining why the warning is noise, and a real regression gate was added (`scripts/check-bundle-budget.mjs`) that fails the build above 160 kB gzip JS, 30 kB gzip CSS, 6 MB total, or 300 kB per image.

### B8 - Five `/api/*` integrations have no backend and will 404 in production (P1)

| Caller | Endpoint |
| --- | --- |
| `src/components/DealershipPullPanel.tsx` | `/api/dealership/listings`, `/api/dealership/pull` |
| `src/components/RecallsTabPanel.tsx` | `/api/recalls` |
| `src/data/saLapTelemetry.ts` | `/api/nurburgring/lap-telemetry` |
| `src/utils/nurburgringWeatherApi.ts` | `/api/nurburgring/weather` |

All four are wrapped in `try/catch` with error states, so nothing crashes, but on Afrihost the user gets "Unable to reach dealership sync endpoint" and a recall registry failure in a panel that is presented as a feature. `connect-src 'self'` in the CSP permits the request, so these will be same-origin 404s rather than blocked requests.

**Fix:** gate the four integrations behind a build flag (`import.meta.env.VITE_HAS_API`) that is false for the Afrihost bundle, render them as "available in the connected dealer workspace" rather than an error, or generate static JSON snapshots at build time.

### B9 - `.htaccess` directives can take the whole site down on a locked-down shared account (P1)

`Options -Indexes` currently sits outside any `<IfModule>`. If Afrihost sets `AllowOverride` to `Indexes`-restricted or `None` for the document root, Apache returns **500 Internal Server Error for every request**, not a warning. `mod_headers` blocks are guarded; `Options` is not.

Also, `.htaccess` is a dotfile. If the FTP client or File Manager is not set to show hidden files, the file silently never uploads, and the SPA fallback plus all security headers vanish without any indication.

**Fix:** wrap `Options -Indexes` in `<IfModule mod_autoindex.c>` and confirm `AllowOverride` with Afrihost support before launch. Verify with a `curl -I` against the live domain that the CSP header is actually present after upload.

### B10 - No compression rules, so 122 kB gzip depends entirely on host defaults (P1)

**Fix:** add `AddOutputFilterByType DEFLATE` for `text/html`, `text/css`, `application/javascript`, `application/json`, `image/svg+xml`, `application/manifest+json` inside `<IfModule mod_deflate.c>`.

### B11 - `upgrade-insecure-requests` before SSL is provisioned (P1, sequencing)

The CSP forces HTTPS on every subresource. If the bundle is uploaded before the Afrihost Let's Encrypt certificate is issued and the domain is not force-redirected, the CSS and JS requests are upgraded and fail.

**Sequence:** DNS, then SSL issue, then upload, then verify.

## 4. Afrihost shared hosting fit

| Requirement | Supported | Risk | Action |
| --- | --- | --- | --- |
| Static HTML/CSS/JS in `public_html` | Yes | None | Upload `dist-afrihost/*` into the domain root, not a build folder |
| `.htaccess` overrides | Usually | **High if `AllowOverride` is restricted** | B9: guard `Options`, verify headers live |
| `mod_rewrite` SPA fallback | Yes | Low | Legal URLs are query parameters (`?section=catalog`), so deep-link risk is low either way |
| `mod_headers` CSP | Yes | Low | Verify with `curl -I` after upload |
| `mod_deflate` | Yes | Medium if omitted | B10 |
| `mod_expires` | Not needed | None | Cache policy is already expressed with `Cache-Control` |
| `.webmanifest` MIME | Host dependent | **High** | B3 |
| Service worker over HTTPS | Yes | **High** | B1 and B2 are the real risk, not the host |
| Upload size per file | Plan dependent | Low | Largest single file 1016 kB |
| Total upload | Plan dependent | Low | 18 MB, 24 files |
| Bandwidth | Fair-use capped | **Medium** | Cold catalog view is 3.5 MB; 100 GB/month is roughly 28,000 cold visits. Acceptable for launch, not for a marketing push |
| PHP, MySQL, cron | Available but unused | None | Do not enable; nothing in the bundle needs it |
| Node runtime, SSR, API routes | **No** | **Confirmed** | B8 must be resolved before deploy |

Verdict on hosting: the architecture is a correct fit for shared hosting. Nothing in the design requires a Node process. Every blocker in section 3 is fixable with `.htaccess` and build output changes, with no platform migration.

## 5. Test coverage assessment

### What is genuinely covered

Originally 489 assertions across 25 files, all pure utilities. After remediation: **523 assertions across 29 files, 104 tests**, including the first DOM-level React component tests and an `App` integration test. The modules covered first are still the ones that matter most for liability:

- `calculations.ts` (2,790 LOC): integer-cent ZAR TCO, instalments, depreciation
- `balloonStressTester.ts`: prime-rate stress paths
- `amortisationWaterfallSvg.ts`: BigInt waterfall rendering
- `enterpriseValuation.ts`: trade-in valuation engine
- `vinDecoder.ts`: NaTIS / ISO 3779 decoding
- `verifiedProvenance.test.ts`: this is the strongest file in the repo. It asserts, per record, that `sourceUrl` is a real `topauto.co.za` URL, `verifiedAt` is exactly `2026-12-07`, `basePriceCents` is a `bigint`, `basePriceCents === BigInt(basePriceZar) * 100n`, every trim has the same guarantees, and that `nurburgring`, `brakes`, and `claimedRangeKm` are `null` rather than invented. That converts two constitutional invariants from documentation into enforced law.

### What is not covered

| Surface | LOC | Tests |
| --- | --- | --- |
| `src/components/**` (75 `.tsx` files) | 43,572 | 1 file (Settings POPIA toggles); `App` integration test exercises the catalog, compare and header surfaces |
| `src/App.tsx` (theme, tenant, role, POPIA, compare, garage orchestration) | 485 | 5 tests: default routing, `?section=` routing, theme persistence, persistence-disabled gate, persistence-enabled path |
| Mobile widget flow | - | 3 tests, 1 widget test |
| End-to-end | - | 5 HTTP status/content assertions, no DOM |

Test LOC is 2,493 against 90,018 source lines: **2.8 percent**.

Measured coverage after remediation: **75.26 percent functions / 77.22 percent lines**, but that figure is over the **51 files the tests actually load**, not the repository. Treat it as "of the code under test, 77 percent of lines execute", not as project-wide coverage. Before remediation no coverage number existed at all.

Zero coverage remains for: compare-mode state transitions beyond initial render, localStorage hydration and migration, garage export (JSON/Markdown/CSV/Print), keyboard shortcuts, valuation inputs feeding TCO equity transfer, and the 66 legacy components.

### Minimum viable additions

1. `src/test/setup.ts` plus `bunfig.toml` preload with `happy-dom` and `@testing-library/react`.
2. `src/App.test.tsx`: theme cycling, section routing from `?section=`, POPIA toggle blocking `trackCookielessEvent`.
3. `src/utils/storageMigration.test.ts`: corrupt JSON, missing keys, schema drift.
4. `src/components/enterprise/CompareTcoWorkspace.test.tsx`: 4-vehicle cap, integer rendering, no float leakage.
5. `src/components/enterprise/SettingsPopiaWorkspace.test.tsx`: consent gate is enforced, not cosmetic.
6. `src/utils/exports.test.ts` extension: assert CSV escaping of commas and quotes.
7. `src/utils/imagePaths.test.ts`: no absolute `/src/` asset paths (locks B5).
8. `scripts/check-bundle-budget.mjs` in CI: fail if initial JS exceeds 250 kB, or if any image exceeds 300 kB.
9. Wire `bun test --coverage` into `task test` so the number is visible.

**Status after remediation:** items 1, 2, 3, 6, 7, 8 and 9 are implemented. Item 4 (compare workspace breadth) and item 5 (consent gate test) are partly implemented: consent capture and the persistence gate are now tested, compare-mode transitions are not.

## 6. Security and POPIA

Sound: CSP without `unsafe-eval`, `script-src 'self'`, no `unsafe-inline` for scripts, COOP and CORP set, `nosniff`, `frame-ancestors 'self'`, no third-party CDN, zero `@google/genai`, no secrets in history, `dangerouslySetInnerHTML` used once (verify it is static SVG markup).

Gaps:

1. **Analytics endpoint is empty** (`index.html` meta is `content=""`). `trackCookielessEvent` returns `false` before any network call, so no telemetry ships. That is the correct fail-closed behaviour, but the "cookieless telemetry" claim in the docs is currently untrue in production. Either configure an endpoint or remove the claim.
2. **`localPersistenceEnabled` is correctly enforced, `cookielessTelemetryEnabled` is not.** Credit where due: `src/App.tsx` lines 180 and 186 guard every `localStorage.setItem` behind `popia.localPersistenceEnabled`, so turning persistence off genuinely stops writes. That is a real control, not a cosmetic switch. The telemetry flag is the gap. `cookielessTelemetryEnabled` defaults to `true` in `DEFAULT_POPIA` (`src/App.tsx` line 46), is surfaced in `SettingsPopiaWorkspace.tsx`, and is **never read anywhere in the codebase**. `src/main.tsx` calls `trackCookielessEvent` unconditionally on load. It is harmless today only because the endpoint is empty. The moment an endpoint is configured, consent becomes decorative. Wire the flag into `trackCookielessEvent` before that happens.
3. **PII in localStorage is unencrypted and unbounded when persistence is on.** Tenant, role, saved vehicles, owned garage and onboarding profile are stored as plain JSON. Fine for a browser-only tool, but the "Settings and POPIA Controls" screen implies a governance posture. State the boundary explicitly: local-only, no server, user can purge.
4. **`style-src 'unsafe-inline'`** is required by Tailwind's inline styles and dynamic `style` attributes. Accept and document rather than fight.
5. **`X-Frame-Options: SAMEORIGIN`** plus `frame-ancestors 'self'` is correct and consistent.
6. Enterprise surfaces (multi-tenant switcher, dealer bids, RSVPs, test-drive bookings) accept input and persist it only in the browser. Presented as a dealership workflow, the user has no indication that no counterparty ever receives the enquiry. This is a product-integrity issue more than a security one, and it should be labelled before a dealer demo.

## 7. Data integrity

Verified directly and by test:

- 30 vehicle records, 86 trims, 116 `sourceUrl` occurrences, all `https://topauto.co.za/car-prices/`.
- 30 `verifiedAt` values on `2026-12-07` in both `src/data/verifiedSaVehicles.ts` and `specs/verified_catalog_dec2026.json`.
- 973 explicit `null` fields, which is the correct outcome of the "zero invented specs" invariant.
- `basePriceCents` is `bigint` everywhere, cross-checked as `basePriceZar * 100n` per record and per trim.
- No float arithmetic found on money values. `toFixed` appears only on non-money display values (fuel economy, kW/Nm deltas, retention percentage).
- `specs/verified_catalog_dec2026.json` and `mobile/assets/verified_catalog_dec2026.json` are byte-identical in the `vehicles` array.
- Historical models (`saVehicles.ts`) still carry `saLaunchPriceZar` as a plain number, not cents. That is outside the current catalog invariant and defensible for 2005-era reference prices, but it is an inconsistency worth a comment so a future reviewer does not mistake it for a violation.
- Only 5 unique images serve 30 vehicles, so multiple models share generic segment photography. This is a provenance-adjacent credibility risk: a card claims a specific model and trim, but the photograph is generic. Either label the image as representative or source per-model photography.

## 8. Remediation plan

**Week 1 - deploy blockers, roughly 1.5 days**

| # | Item | Effort |
| --- | --- | --- |
| B1 | Rewrite `sw.js`: versioned cache, network-first navigation, update prompt | 4 h |
| B2, B3, B4, B10, B9 | Correct `.htaccess`: sw.js no-cache, manifest AddType and no-cache, drop `RewriteBase`, add DEFLATE, guard `Options` | 2 h |
| B11 | Enable SSL and force HTTPS before upload | 1 h |
| - | Verify live: `curl -I` for CSP, `Cache-Control` on `/sw.js`, manifest content type, deep link | 1 h |
| B5 | Normalise 10 absolute image paths, add the guard test | 1 h |

**Week 2 - performance, roughly 2 days**

| # | Item | Effort |
| --- | --- | --- |
| B6 | WebP conversion, `srcset`, `loading="lazy"`, `width`/`height` on 19 images | 1 d |
| B7 | Code-split d3 and qrcode, lazy-load sections, vendor chunk, bundle budget check | 1 d |

**Week 3 - honesty and coverage, roughly 3 days**

| # | Item | Effort |
| --- | --- | --- |
| B8 | Feature-flag the five `/api/*` integrations for the static build | 0.5 d |
| 6.2 | Real consent gate before persistence, or reword the claim | 0.5 d |
| 6.1 | Configure the analytics endpoint or remove the claim | 0.5 d |
| 5.1 to 5.7 | happy-dom harness plus the first 6 test files, wire `--coverage` | 1.5 d |

**Safe to defer:** Flutter release APK packaging, mobile parity with the enterprise workspaces, per-model photography, visual regression testing, Lighthouse CI, subdirectory deployment support.

**Do not defer:** B1, B2, B3, B9, B11. Each of them can produce a site that is either blank, non-installable, or entirely 500 for every user, with no server-side way to diagnose it.

## 9. Independent model review and reconciliation

The audit was cross-checked by a second agent running NVIDIA Nemotron 3 Ultra 550B A55B on the free OpenRouter endpoint.

| Field | Value |
| --- | --- |
| Model | `openrouter/nvidia/nemotron-3-ultra-550b-a55b:free` |
| Session | `ses_d95e03af0ffeCjUiWqtnQJFSHX` |
| Execution | 12 steps, 34 tool calls, exit 0, cost 0 |
| Fallback | Not required; no HTTP 429 or credit exhaustion, so no NVIDIA NIM or Requesty failover was needed |

It returned **DO NOT SHIP, 47/100** against this audit's **SHIP WITH CONDITIONS, 68/100**. The disagreement is about classification, not about defects.

### Full agreement

Both passes independently identified the same top four defects: cache-first `index.html` with a fixed cache name (B1), the missing `.webmanifest` AddType (B3), invalid `RewriteBase ./` (B4), and the absent `mod_deflate` block (B10). Both flagged zero component tests, the single 571 kB chunk, and the total absence of `loading="lazy"`. Both cleared data integrity.

### Where the second pass over-called severity

- It rated the immutable cache on non-hashed images as **P0**. A replaced photograph serving stale for a year is a content bug, not an availability bug. Kept at P1.
- It rated CSP `script-src 'self'` as **P0** on the grounds that inline handlers would break. The bundle has no inline scripts and Vite emits `type="module"` tags only, so this is a forward-looking hardening note, not a blocker.
- It assumed path-based routing and proposed tests for `/vehicle/:id`, `/compare` and `/valuation`. **Those routes do not exist.** `src/App.tsx` lines 81 to 95 route on the `?section=` query parameter only. Deep links therefore degrade gracefully and the SPA rewrite is a safety net, not a requirement.
- It recommended Vitest. The repository standard is `bun test`; adding Vitest would mean two runners and a second config. The recommendation in section 5 keeps `bun test` and adds `happy-dom`.

### Where the second pass was factually wrong

- It reported **94 trims**. Runtime evaluation of `VERIFIED_SA_VEHICLES_DEC2026` returns **30 models and 86 trims**. Its count came from a regex over the source file rather than from the imported array.
- It stated "23 images in `src/assets/images/`". The actual figure is **19 files, 17 MB, of which only 5 unique images serve all 30 vehicles**.
- It did not detect the five orphaned `/api/*` integrations (B8). That finding comes from this pass only.

### Where the second pass was right and this audit was corrected

- It asserted that `cookielessTelemetryEnabled` defaults to `true` and is never read. Verified: `src/App.tsx` line 46 sets it, no call site consumes it, and `src/main.tsx` fires the beacon unconditionally. Section 6 has been rewritten accordingly. This audit had initially overstated the same gap by claiming no consent flag was enforced at all; `localPersistenceEnabled` is in fact properly enforced at lines 180 and 186.
- Its canonical-host point is worth keeping: if both the apex and `www` resolve to the same document root, they are two origins with two service worker registrations and two caches. Add the redirect.

### Consolidated position

The verdict stays **SHIP WITH CONDITIONS**. The second pass is a sharper list of Apache hazards and a blunter score; it is not a different conclusion. Every item either pass calls P0 is fixed by the same five changes, and none of them requires leaving shared hosting.


