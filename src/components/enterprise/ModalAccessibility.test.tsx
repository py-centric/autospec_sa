import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ensureDom } from '../../test/dom';
import type { VehicleListing } from '../../types/vehicle';
import type { DirectoryFilters } from '../../utils/calculations';

ensureDom();

const { render, screen, fireEvent, cleanup } = await import('@testing-library/react');
const { useModalFocusTrap } = await import('../../hooks/useModalFocusTrap');
const { KeyboardShortcutsModal } = await import('./KeyboardShortcutsModal');
const { CatalogWorkspace } = await import('./CatalogWorkspace');

const MINIMAL_TENANT = {
  id: 'test-tenant',
  name: 'Test Dealer',
  code: 'TD',
  region: 'Gauteng',
  fleetDiscountBps: 0,
  defaultPrimeRatePct: 10,
  tierLabel: 'Standard',
} as const;

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

/* ------------------------------------------------------------------ */
/* Simple wrapper to test useModalFocusTrap directly                   */
/* ------------------------------------------------------------------ */

function FocusTrapTester(props: {
  open: boolean;
  onClose: () => void;
  triggerRef: { current: HTMLElement | null };
}) {
  const { dialogRef, dialogProps } = useModalFocusTrap({
    open: props.open,
    onClose: props.onClose,
    triggerRef: props.triggerRef,
  });
  return (
    <div
      ref={dialogRef as unknown as React.Ref<HTMLDivElement>}
      {...dialogProps}
      data-testid="focus-trap-dialog"
    >
      <button data-testid="trap-btn-1">First</button>
      <button data-testid="trap-btn-2">Second</button>
      <button data-testid="trap-btn-3">Third</button>
    </div>
  );
}

test('useModalFocusTrap moves focus into dialog on open', () => {
  const triggerRef = { current: null } as { current: HTMLElement | null };
  render(<FocusTrapTester open={true} onClose={() => undefined} triggerRef={triggerRef} />);
  const dialog = screen.getByTestId('focus-trap-dialog');
  assert.ok(
    dialog.contains(document.activeElement as Node),
    'focus should be inside the dialog on open'
  );
});

test('useModalFocusTrap locks body scroll while open', () => {
  const triggerRef = { current: null } as { current: HTMLElement | null };
  document.body.style.overflow = 'visible';
  render(<FocusTrapTester open={true} onClose={() => undefined} triggerRef={triggerRef} />);
  assert.equal(document.body.style.overflow, 'hidden', 'body should be locked while open');
});

test('useModalFocusTrap restores body scroll on close', () => {
  const triggerRef = { current: null } as { current: HTMLElement | null };
  document.body.style.overflow = 'visible';
  const { rerender } = render(
    <FocusTrapTester open={true} onClose={() => undefined} triggerRef={triggerRef} />
  );
  rerender(<FocusTrapTester open={false} onClose={() => undefined} triggerRef={triggerRef} />);
  assert.equal(document.body.style.overflow, 'visible', 'body overflow restored on close');
});

test('useModalFocusTrap traps Tab focus within dialog', () => {
  const triggerRef = { current: null } as { current: HTMLElement | null };
  render(<FocusTrapTester open={true} onClose={() => undefined} triggerRef={triggerRef} />);
  const dialog = screen.getByTestId('focus-trap-dialog');

  const btn1 = screen.getByTestId('trap-btn-1');
  const btn3 = screen.getByTestId('trap-btn-3');

  btn1.focus();
  assert.equal(document.activeElement, btn1);

  // Tab forward from last wraps to first
  fireEvent.keyDown(btn3, { key: 'Tab', shiftKey: false });
  assert.equal(document.activeElement, btn1, 'Tab from last should wrap to first');

  // Shift+Tab from first wraps to last
  fireEvent.keyDown(btn1, { key: 'Tab', shiftKey: true });
  assert.equal(document.activeElement, btn3, 'Shift+Tab from first should wrap to last');
});

test('useModalFocusTrap closes on Escape', () => {
  let closeCalled = false;
  const triggerRef = { current: null } as { current: HTMLElement | null };
  render(
    <FocusTrapTester
      open={true}
      onClose={() => {
        closeCalled = true;
      }}
      triggerRef={triggerRef}
    />
  );
  const dialog = screen.getByTestId('focus-trap-dialog');
  fireEvent.keyDown(dialog, { key: 'Escape' });
  assert.equal(closeCalled, true, 'Escape should call onClose');
});

test('useModalFocusTrap restores focus to trigger on close', () => {
  const triggerEl = document.createElement('button');
  triggerEl.id = 'test-trigger';
  document.body.appendChild(triggerEl);
  const triggerRef = { current: triggerEl } as { current: HTMLElement | null };

  const { rerender } = render(
    <FocusTrapTester open={true} onClose={() => undefined} triggerRef={triggerRef} />
  );
  rerender(<FocusTrapTester open={false} onClose={() => undefined} triggerRef={triggerRef} />);

  assert.equal(
    document.activeElement,
    triggerEl,
    'focus should return to trigger element on close'
  );
  document.body.removeChild(triggerEl);
});

/* ------------------------------------------------------------------ */
/* KeyboardShortcutsModal                                               */
/* ------------------------------------------------------------------ */

test('KeyboardShortcutsModal moves focus into dialog on open', () => {
  const triggerRef = { current: null } as { current: HTMLElement | null };
  render(
    <KeyboardShortcutsModal
      open={true}
      onClose={() => undefined}
      triggerRef={triggerRef}
    />
  );
  const dialog = screen.getByTestId('keyboard-shortcuts-modal');
  assert.ok(
    dialog.contains(document.activeElement as Node),
    'focus should be inside the shortcuts modal on open'
  );
});

test('KeyboardShortcutsModal closes on Escape', () => {
  let closeCalled = false;
  const triggerRef = { current: null } as { current: HTMLElement | null };
  render(
    <KeyboardShortcutsModal
      open={true}
      onClose={() => {
        closeCalled = true;
      }}
      triggerRef={triggerRef}
    />
  );
  const dialog = screen.getByTestId('keyboard-shortcuts-modal');
  fireEvent.keyDown(dialog, { key: 'Escape' });
  assert.equal(closeCalled, true, 'Escape should call onClose');
});

/* ------------------------------------------------------------------ */
/* CatalogWorkspace - unique accessible names for card CTAs            */
/* ------------------------------------------------------------------ */

const MINIMAL_VEHICLE = (overrides: Partial<{
  id: string;
  brand: string;
  model: string;
  year: number;
  basePriceCents: bigint;
  powerKw: number;
  torqueNm: number;
  gearbox: string;
  resaleRetention3YrPct: number;
  fuelEconomyL100km: number | null;
  powertrainType: 'ICE' | 'EV' | 'PHEV' | 'HEV';
  drivetrain: string;
}> = {}) => ({
  id: overrides.id ?? 'test-vehicle',
  brand: overrides.brand ?? 'Test',
  model: overrides.model ?? 'Vehicle',
  year: overrides.year ?? 2026,
  bodyStyle: 'Hatchback',
  listingType: 'new' as const,
  category: 'car' as const,
  generation: 'Test',
  productionStartYear: 2024,
  productionEndYear: 2026,
  imageUrl: './src/assets/images/test.jpg',
  galleryImages: [],
  trims: [],
  dealerLocation: 'South Africa',
  mileageKm: 0,
  sourceUrl: 'https://topauto.co.za/car-prices/Test/Vehicle/1',
  verifiedAt: '2026-12-07',
  dateIntroduced: '2024-01-01',
  doors: 4,
  basePriceCents: overrides.basePriceCents ?? 30000000n,
  basePriceZar: 300000,
  powertrainType: overrides.powertrainType ?? 'ICE',
  engineCode: '1.0',
  engineCapacityCc: 1000,
  engineLayout: 'Inline 3',
  aspiration: 'Naturally Aspirated',
  fuelType: 'Petrol',
  powerKw: overrides.powerKw ?? 80,
  powerHp: 107,
  torqueNm: overrides.torqueNm ?? 150,
  drivetrain: overrides.drivetrain ?? 'FWD',
  gearbox: overrides.gearbox ?? 'Manual',
  fuelEconomyL100km: overrides.fuelEconomyL100km ?? 6.0,
  claimedRangeKm: null,
  warranty: '3 years',
  servicePlan: '3 years',
  maintenancePlan: null,
  serviceSchedule: {
    intervalKm: 15000,
    intervalMonths: 12,
    majorServiceKm: 60000,
    intervalSummary: 'Refer to service booklet.',
    milestones: [],
  },
  monthlySales: {
    monthLabel: 'Dec 2026',
    unitsSold: 0,
    momChangePct: 0,
    segmentRank: 1,
    segmentName: 'Hatchback',
    retailShareNote: 'Verified',
  },
  platformInfo: {
    platformCode: 'Test',
    architectureSummary: 'Test',
    sharedPlatformModels: [],
    parentCompany: 'Test',
    parentCompanyBrands: ['Test'],
    parentCompanyNote: 'Test',
  },
  resaleRetention3YrPct: overrides.resaleRetention3YrPct ?? 50,
  stockTyres: {
    brandAndModel: 'Test Tyre',
    sizeSummary: '195/65 R15',
    replacementSetZar: 3000,
    expectedLifeKm: 40000,
  },
  addons: [],
  ownershipCosts: {
    annualInsuranceEstZar: 5000,
    annualLicensingAndTrackingZar: 1500,
    inPlanAnnualServiceCostZar: 2000,
    postPlanAnnualServiceAvgZar: 3000,
    postWarrantyAnnualRepairReserveZar: 4000,
    servicePlanYears: 3,
    warrantyYears: 3,
  },
  everydaySummary: 'Test vehicle',
  everydayPros: [],
  everydayCons: [],
  reliabilityRating: 4,
  reliabilityNote: 'Good',
  performance: {
    zeroTo100Sec: null,
    zeroTo200Sec: null,
    quarterMileSec: null,
    quarterMileTrapKmh: null,
    topSpeedKmh: null,
    kerbWeightKg: null,
  },
  brakes: null,
  nurburgring: null,
  torquePowerCurve: [],
  aftermarketSupport: {
    rating: 'Moderate',
    popularMods: [],
    saTunersAndParts: [],
  },
  safetySA: {
    agency: 'Not stated by OEM',
    stars: 0,
    airbags: 2,
    saSpecCaveat: 'Not stated by OEM',
    standardSafetyFeatures: [],
  },
  recalls: [],
  commonIssues: [],
  marketSentiment: {
    overallScorePct: 70,
    verdictLabel: 'Strong Consensus',
    sentimentBreakdown: { positivePct: 50, neutralPct: 30, negativePct: 20 },
    saBuyerConsensus: 'Good',
    enthusiastVerdict: 'Fine',
    praisedPoints: [],
    criticisedPoints: [],
  },
  reviewLinks: [],
});

test('CatalogWorkspace gives unique accessible names to card CTAs', () => {
  const vehicles = [
    MINIMAL_VEHICLE({ id: 'vehicle-alpha', brand: 'Toyota', model: 'Hilux', year: 2026 }),
    MINIMAL_VEHICLE({ id: 'vehicle-beta', brand: 'Volkswagen', model: 'Polo', year: 2026 }),
  ];

  const compareIds: string[] = [];
  const savedIds: string[] = [];
  const inspectTriggerRef = { current: null } as { current: HTMLElement | null };
  const testFilters = {
    query: '',
    brand: 'all',
    bodyStyle: 'all',
    powertrainFilter: 'all',
    maxPriceZar: null,
    sortBy: 'featured',
  } as unknown as DirectoryFilters;

  render(
    <CatalogWorkspace
      vehicles={vehicles as unknown as VehicleListing[]}
      allVehicles={vehicles as unknown as VehicleListing[]}
      filters={testFilters}
      onChangeFilters={() => undefined}
      onResetFilters={() => undefined}
      compareIds={compareIds}
      savedIds={savedIds}
      onToggleCompare={() => undefined}
      onToggleSave={() => undefined}
      onInspectVehicle={() => undefined}
      tenant={MINIMAL_TENANT}
      searchInputRef={null as unknown as { current: HTMLInputElement | null }}
      inspectTriggerRef={inspectTriggerRef}
      isLoading={false}
      onTriggerProfileSetup={() => undefined}
    />
  );

  const inspectAlpha = screen.getByTestId('inspect-btn-vehicle-alpha');
  const inspectBeta = screen.getByTestId('inspect-btn-vehicle-beta');

  assert.equal(
    inspectAlpha.getAttribute('aria-label'),
    'Inspect 2026 Toyota Hilux specification',
    'Inspect aria-label includes vehicle name'
  );
  assert.equal(
    inspectBeta.getAttribute('aria-label'),
    'Inspect 2026 Volkswagen Polo specification',
    'Inspect aria-label includes vehicle name for second vehicle'
  );
  assert.notEqual(
    inspectAlpha.getAttribute('aria-label'),
    inspectBeta.getAttribute('aria-label'),
    'Inspect buttons must have unique accessible names'
  );

  const compareAlpha = screen.getByTestId('compare-toggle-vehicle-alpha');
  const compareBeta = screen.getByTestId('compare-toggle-vehicle-beta');
  assert.notEqual(
    compareAlpha.getAttribute('aria-label'),
    compareBeta.getAttribute('aria-label'),
    'Compare buttons must have unique accessible names'
  );

  const saveAlpha = screen.getByTestId('save-toggle-vehicle-alpha');
  const saveBeta = screen.getByTestId('save-toggle-vehicle-beta');
  assert.notEqual(
    saveAlpha.getAttribute('aria-label'),
    saveBeta.getAttribute('aria-label'),
    'Save buttons must have unique accessible names'
  );
});

test('CatalogWorkspace opens inspection modal on card click/Enter and stops propagation on CTA buttons', () => {
  const vehicles = [
    MINIMAL_VEHICLE({ id: 'vehicle-click-1', brand: 'Toyota', model: 'Hilux', year: 2026 }),
  ];
  const inspectedIds: string[] = [];
  const comparedClicks: string[] = [];
  const savedClicks: string[] = [];
  const inspectTriggerRef = { current: null } as { current: HTMLElement | null };
  const testFilters = {
    query: '',
    brand: 'all',
    bodyStyle: 'all',
    powertrainFilter: 'all',
    maxPriceZar: null,
    sortBy: 'featured',
  } as unknown as DirectoryFilters;

  render(
    <CatalogWorkspace
      vehicles={vehicles as unknown as VehicleListing[]}
      allVehicles={vehicles as unknown as VehicleListing[]}
      filters={testFilters}
      onChangeFilters={() => undefined}
      onResetFilters={() => undefined}
      compareIds={[]}
      savedIds={[]}
      onToggleCompare={(id) => comparedClicks.push(id)}
      onToggleSave={(id) => savedClicks.push(id)}
      onInspectVehicle={(v) => inspectedIds.push(v.id)}
      tenant={MINIMAL_TENANT}
      searchInputRef={null as unknown as { current: HTMLInputElement | null }}
      inspectTriggerRef={inspectTriggerRef}
      isLoading={false}
      onTriggerProfileSetup={() => undefined}
    />
  );

  const card = screen.getByTestId('vehicle-card-vehicle-click-1');
  const compareBtn = screen.getByTestId('compare-toggle-vehicle-click-1');
  const saveBtn = screen.getByTestId('save-toggle-vehicle-click-1');

  // Compare and Save clicks must NOT bubble up to open the vehicle modal
  fireEvent.click(compareBtn);
  fireEvent.click(saveBtn);
  assert.deepEqual(comparedClicks, ['vehicle-click-1']);
  assert.deepEqual(savedClicks, ['vehicle-click-1']);
  assert.equal(inspectedIds.length, 0);

  // Clicking the card itself opens the inspection modal
  fireEvent.click(card);
  assert.deepEqual(inspectedIds, ['vehicle-click-1']);

  // Keyboard Enter on card opens the inspection modal
  fireEvent.keyDown(card, { key: 'Enter' });
  assert.deepEqual(inspectedIds, ['vehicle-click-1', 'vehicle-click-1']);
});
