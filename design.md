# design.md - AutoSpec SA Enterprise Visual & UX System

## Brand Identity & Tokens

- **Primary Accent:** PyCentric Royal Violet (`#5B21B6` primary CTA / `#7C3AED` interactive highlight / `#A78BFA` dark-mode accent).
- **Tri-Theme Enterprise Surfaces:**
  - **Obsidian Dark (`dark`):** `#0B0F19` canvas, `#111827` elevated surface, `#161F30` inset surface, `#1F2937` crisp 1px hairlines, `#F8FAFC` primary ink, `#94A3B8` secondary ink.
  - **Daylight Ivory (`light`):** `#F8F7FC` canvas, `#FFFFFF` elevated surface, `#F1EFF8` inset surface, `#E2DFEE` crisp 1px hairlines, `#0F172A` primary ink, `#475569` secondary ink.
  - **High-Contrast AAA (`contrast`):** `#FFFFFF` canvas, `#000000` primary ink, `#3B0764` AAA Royal Violet accent, 1px `#000000` hairlines, zero drop shadows.
- **Typography:** Zero-CDN geometric system sans-serif (`Inter`, `system-ui`, `-apple-system`, `sans-serif`) and monospace (`ui-monospace`, `SFMono-Regular`, `Menlo`, `Consolas`, `monospace`) with `font-variant-numeric: tabular-nums` enforced across all ZAR pricing, power/torque metrics, finance instalments, and depreciation curves.
- **Motion Discipline:** Zero `transition: all`. Only targeted `transition-colors`, `transition-opacity`, and `transition-transform` respecting `prefers-reduced-motion`.

## Enterprise Information Architecture

- **Tenant & Session Context Bar:** Switch between Dealer/Fleet tenants (Sandton Executive Motors, Cape Town Fleet Ops, National Retail Desk) and Buyer/Dealer/Fleet Procurement session roles.
- **Vehicle Catalog & Trim Explorer:** Instant search (make, model, engine code, NaTIS/ISO 3779 VIN), body style, powertrain, brand, and price ceiling filters, verified OEM provenance badges (`Verified 2026-12-07`), and slide-over trim & specification inspector.
- **Side-by-Side Spec & TCO Comparator:** Compare up to 4 vehicles on integer-cent ZAR monthly instalments (`[INV-ZAR-CENTS]`), balloon residual stress tests (Base Prime vs Prime +2%), fuel/energy, insurance, and 3-year/5-year residual value.
- **Valuation & Trade-In Estimator:** South African trade-in vs private retail valuation engine calibrated by mileage, condition, service history, and province, with 5-year depreciation curve and direct trade-in equity transfer into TCO.
- **Saved Garage / Shortlist & Spec Sheet Export:** Manage shortlisted vehicles and owned fleet assets with one-click JSON, Markdown, CSV, and Print/PDF spec sheet exports.
- **Settings & POPIA Controls:** Tri-theme switcher, unit system preferences, South African finance/fuel defaults, POPIA Section 18 consent governance, and local data export/purge.
- **Keyboard Shortcuts (`?`):** Instant productivity overlay for workspace navigation, search focus, theme cycling, and modal dismissal.
