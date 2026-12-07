# design.md - AutoSpec SA Visual & UX System

## Brand Identity & Tokens

- **Primary Accent:** Motorsport Crimson (`#C93B2B`) for primary CTAs, active filters, and telemetry highlights.
- **Tri-Theme Surfaces:**
  - **Light Mode:** `#F6F7F9` canvas, `#FFFFFF` elevated cards, `#0F172A` primary ink, `#475569` secondary ink.
  - **Dark Mode:** `#0B0E14` canvas, `#131822` elevated cards, `#F1F5F9` primary ink, `#94A3B8` secondary ink.
  - **High-Glare / Calm Mode:** High-contrast surfaces with dampened motion for bright South African outdoor viewing.
- **Typography:** Local system geometric sans-serif stack (`Inter`, `system-ui`, `-apple-system`, `sans-serif`) with tabular numerals (`font-variant-numeric: tabular-nums`) for ZAR prices, kW/Nm outputs, and finance schedules. Zero external font CDNs.

## Layout & Information Architecture

- **Directory Grid:** Responsive 1/2/3-column vehicle cards showing verified December 2026 ZAR entry price, powertrain badge (`ICE`, `HEV`, `PHEV`, `EV`), kW / Nm output, gearbox, and clickable provenance badge (`Verified 2026-12-07`).
- **Honest Null Presentation:** Missing OEM figures (0-100 km/h, kerb weight, brake discs, claimed range) render explicitly as `N/A` or `Not stated by OEM` rather than placeholder numbers.
- **TCO & Balloon Finance Workbench:** Integer-cent ZAR monthly installment, balloon residual, fuel/energy cost, and 5-year ownership breakdown synced across Web PWA and Flutter Mobile.
- **Offline-First PWA & Mobile:** Cache-first service worker (`public/sw.js`) and bundled `specs/verified_catalog_dec2026.json` ensure instant browsing during South African load-shedding or low-signal conditions.
- **Attribution:** Persistent `Built by PyCentric` footer link and centralized brand metadata in `src/config/brand.ts`.
