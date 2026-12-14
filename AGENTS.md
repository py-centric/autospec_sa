# AGENTS.md - AutoSpec SA (Layer 3 Venture)

AutoSpec SA is a zero-CDN, sovereign South African vehicle specification directory, NaTIS/ISO 3779 VIN decoder, and integer-cent ZAR Total Cost of Ownership (TCO) workbench delivered as a React 19 + Vite offline PWA (Afrihost static hosting) and a Flutter mobile starter backed by a shared vehicle catalog contract (`specs/`).

## Governance Dimensions (`pc.toml`)

- **Layer:** `L3` (Consumer Venture Blueprint)
- **Engagement Tier:** `internal`
- **License Posture:** `proprietary-commercial` (`LicenseRef-PyCentric-Proprietary`)
- **Surfaces:** Web PWA (`React 19 + Vite + Tailwind CSS v4`), Mobile (`Flutter / Dart`), Shared Contract (`specs/vehicle_catalog.schema.json`, `specs/openapi.yaml`, `specs/verified_catalog_dec2026.json`)

## Hard Constitutional Invariants

1. **Zero Invented Vehicle Specs:** Every vehicle model and trim in `src/data/verifiedSaVehicles.ts` and `specs/verified_catalog_dec2026.json` must come from a real fetched South African retail source (`https://topauto.co.za/car-prices/` or official SA OEM pages) with explicit `sourceUrl` and `verifiedAt` (`YYYY-MM-DD`). Any unstated field MUST remain `null` (displayed as `Not stated by OEM` or `N/A`).
2. **Integer-Cent ZAR Money (`BigInt` / `int`):** All ZAR prices and fuel/finance inputs use integer cents (`basePriceCents`, `priceCents`). Never use floating-point currency arithmetic.
3. **Zero External CDNs & Zero `@google/genai`:** All fonts, icons, SVGs, images, and service worker assets are bundled locally. No third-party CDN links, no Three.js / 3D model viewers, and no `@google/genai`.
4. **Zero Unicode Em-Dash (U+2014) or En-Dash (U+2013):** Strictly ASCII `-` or `--` across all tracked text files.
5. **Swappable Brand & Cookieless Telemetry:** Keep `src/config/brand.ts`, `src/utils/pcAnalytics.ts`, `Built by PyCentric` attribution, `base: "./"`, and `public/.htaccess` intact.

## Canonical Commands

- `task lint` - TypeScript `tsc --noEmit` + `flutter analyze`
- `task test` - `bun test` + `flutter test`
- `task test:coverage` - `bun test --coverage`
- `task test:e2e` - Tea suite against a freshly built preview server on a random port
- `task build` - Vite production build to `dist-afrihost/`
- `task audit` - `pc audit --json` + `gitleaks`
- `task package:afrihost` - Full verification + Afrihost static bundle
- `task package:android` - Flutter release APK build
