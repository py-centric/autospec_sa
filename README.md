# AutoSpec SA - Vehicle Specification, VIN Decoder & TCO Intelligence

Zero-CDN sovereign South African vehicle specification directory, NaTIS / ISO 3779 VIN decoder, and integer-cent ZAR Total Cost of Ownership (TCO) platform built with React 19, Vite, Tailwind CSS v4, Bun, and a companion Flutter mobile starter.

## Key Capabilities

- **Verified December 2026 South African Catalog (25+ Models):** Real fetched SA retail pricing and OEM-stated specifications across hatchbacks, bakkies, SUVs/crossovers, hybrids/PHEVs, pure EVs, executive sedans, and MPVs, each carrying explicit `sourceUrl`, `verifiedAt: "2026-12-07"`, and exact integer-cent ZAR pricing (`basePriceCents`). Unstated OEM fields remain strictly `null` (`Not stated by OEM` / `N/A`).
- **Offline-First PWA:** Installable desktop and mobile web app (`public/manifest.webmanifest`, `public/icon.svg`, `public/sw.js`) with zero external CDNs.
- **Shared Contract (`specs/`):** JSON Schema Draft 2020-12 (`specs/vehicle_catalog.schema.json`), OpenAPI 3.1 (`specs/openapi.yaml`), and offline catalog JSON (`specs/verified_catalog_dec2026.json`) shared by Web and Mobile.
- **Flutter Mobile Starter (`mobile/`):** Typed Dart models matching the shared contract, offline catalog loader, Search/Filter Directory, and Vehicle Spec & TCO Calculator screen.
- **Tri-Theme UI & Swappable Brand:** Light, Dark, and High-Glare modes with centralized brand config in `src/config/brand.ts` and cookieless telemetry in `src/utils/pcAnalytics.ts`.

## Quick Start

```bash
bun install
bun run lint
bun test
bun run build
```

End-to-end HTTP suite (builds, serves on a random port, runs Tea, tears down):

```bash
task test:e2e
```

Production static PWA outputs to `dist-afrihost/` with `public/.htaccess` ready for Afrihost shared hosting.

### Flutter Mobile Starter

```bash
cd mobile
flutter pub get
flutter test
```

## License

This project is licensed under the GNU Affero General Public License v3.0 only
(AGPL-3.0-only). See `LICENSE` for the full license text.

## Governance

Managed under PyCentric Layer 3 governance (`pc.toml`, `Taskfile.yml`, `LICENSE`). Run `task audit` to execute `pc audit --json` and `gitleaks`.
