import { useEffect, useMemo, useRef, useState } from 'react';
import { SA_VEHICLES } from './data/saVehicles';
import { DriverOnboardingProfile, OwnedGarageCar, VehicleListing, ViewPersona } from './types/vehicle';
import {
  DEFAULT_UNIT_SYSTEM,
  UnitSystemConfig,
} from './data/saChassisAndDrivabilitySpecs';
import {
  DEFAULT_FILTERS,
  DEFAULT_ONBOARDING_PROFILE,
  DirectoryFilters,
  filterVehicles,
  toggleSavedVehicleId,
} from './utils/calculations';
import { BRAND_CONFIG } from './config/brand';
import {
  ENTERPRISE_TENANTS,
  SESSION_ROLES,
  SessionRole,
} from './utils/enterpriseValuation';
import {
  EnterpriseSection,
  EnterpriseShellHeader,
  EnterpriseTheme,
} from './components/enterprise/EnterpriseShellHeader';
import { EnterpriseOnboardingBanner } from './components/enterprise/EnterpriseOnboardingBanner';
import { CatalogWorkspace } from './components/enterprise/CatalogWorkspace';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { CompareTcoWorkspace } from './components/enterprise/CompareTcoWorkspace';
import { ValuationWorkspace } from './components/enterprise/ValuationWorkspace';
import { GarageExportWorkspace } from './components/enterprise/GarageExportWorkspace';
import {
  PopiaPreferences,
  SettingsPopiaWorkspace,
} from './components/enterprise/SettingsPopiaWorkspace';
import { KeyboardShortcutsModal } from './components/enterprise/KeyboardShortcutsModal';

const STORAGE_KEYS = {
  theme: 'autospec-enterprise-theme-v2',
  tenant: 'autospec-enterprise-tenant-v2',
  role: 'autospec-enterprise-role-v2',
  saved: 'autospec-saved-vehicles',
  owned: 'autospec-my-garage',
  onboarding: 'autospec-onboarding-profile',
  popia: 'autospec-popia-prefs-v2',
} as const;

const DEFAULT_POPIA: PopiaPreferences = {
  localPersistenceEnabled: true,
  cookielessTelemetryEnabled: true,
  dealerContactConsent: false,
  lastUpdatedIso: '2026-12-07T00:00:00.000Z',
};

const DEFAULT_OWNED_CARS: OwnedGarageCar[] = [
  {
    id: 'own-starter-01',
    vehicleId: SA_VEHICLES[0]?.id ?? 'toyota-hilux',
    trimId: SA_VEHICLES[0]?.trims[0]?.id,
    nickname: 'Fleet Unit 01',
    modelYear: 2023,
    purchasePriceZar: SA_VEHICLES[0]?.basePriceZar ?? 650000,
    currentMileageKm: 42000,
    condition: 'excellent',
    serviceHistory: 'full-agent',
    willingnessToSell: 'open-to-offers',
    addedAtIso: '2026-11-15T09:00:00Z',
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const shortcutsTriggerRef = useRef<HTMLElement | null>(null);
  const inspectTriggerRef = useRef<HTMLElement | null>(null);

  const [activeSection, setActiveSection] = useState<EnterpriseSection>(() => {
    if (typeof window !== 'undefined') {
      const s = new URLSearchParams(window.location.search).get('section');
      if (
        s === 'catalog' ||
        s === 'compare' ||
        s === 'valuation' ||
        s === 'garage' ||
        s === 'settings'
      ) {
        return s;
      }
    }
    return 'catalog';
  });

  const [theme, setTheme] = useState<EnterpriseTheme>(() => {
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('theme');
      if (q === 'dark' || q === 'light' || q === 'contrast') return q;
      const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark' || saved === 'light' || saved === 'contrast') return saved;
    }
    return 'dark';
  });

  const [tenantId, setTenantId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(STORAGE_KEYS.tenant);
      if (saved && ENTERPRISE_TENANTS.some((t) => t.id === saved)) return saved;
    }
    return ENTERPRISE_TENANTS[0].id;
  });

  const [sessionRole, setSessionRole] = useState<SessionRole>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(STORAGE_KEYS.role);
      if (
        saved === 'retail-buyer' ||
        saved === 'dealer-principal' ||
        saved === 'fleet-procurement'
      ) {
        return saved;
      }
    }
    return 'dealer-principal';
  });

  const [popia, setPopia] = useState<PopiaPreferences>(() =>
    safeReadJson<PopiaPreferences>(STORAGE_KEYS.popia, DEFAULT_POPIA)
  );

  const [onboardingProfile, setOnboardingProfile] = useState<DriverOnboardingProfile>(() =>
    safeReadJson<DriverOnboardingProfile>(STORAGE_KEYS.onboarding, DEFAULT_ONBOARDING_PROFILE)
  );
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);
  const [viewPersona, setViewPersona] = useState<ViewPersona>('everyday');
  const [unitSystem, setUnitSystem] = useState<UnitSystemConfig>(DEFAULT_UNIT_SYSTEM);

  const [filters, setFilters] = useState<DirectoryFilters>(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [inspectVehicle, setInspectVehicle] = useState<VehicleListing | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);

  const [compareIds, setCompareIds] = useState<string[]>(() =>
    SA_VEHICLES.slice(0, 3).map((v) => v.id)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    safeReadJson<string[]>(STORAGE_KEYS.saved, SA_VEHICLES.slice(0, 2).map((v) => v.id))
  );
  const [ownedCars, setOwnedCars] = useState<OwnedGarageCar[]>(() =>
    safeReadJson<OwnedGarageCar[]>(STORAGE_KEYS.owned, DEFAULT_OWNED_CARS)
  );

  const [valuationSeed, setValuationSeed] = useState<{ vehicleId?: string; trimId?: string }>({});
  const [tradeInEquityCents, setTradeInEquityCents] = useState<bigint>(0n);
  const [energyRates, setEnergyRates] = useState({
    petrol95CentsPerLitre: BRAND_CONFIG.regionalDefaults.defaultPetrol95CentsPerLitre,
    diesel50PpmCentsPerLitre: BRAND_CONFIG.regionalDefaults.defaultDiesel50PpmCentsPerLitre,
    electricityCentsPerKwh: 320n,
  });

  const activeTenant = useMemo(
    () => ENTERPRISE_TENANTS.find((t) => t.id === tenantId) ?? ENTERPRISE_TENANTS[0],
    [tenantId]
  );

  const activeSession = useMemo(
    () => SESSION_ROLES.find((r) => r.role === sessionRole) ?? SESSION_ROLES[0],
    [sessionRole]
  );

  // Sync theme to document root
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (popia.localPersistenceEnabled) {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    }
  }, [theme, popia.localPersistenceEnabled]);

  useEffect(() => {
    if (!popia.localPersistenceEnabled) return;
    window.localStorage.setItem(STORAGE_KEYS.tenant, tenantId);
    window.localStorage.setItem(STORAGE_KEYS.role, sessionRole);
    window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    window.localStorage.setItem(STORAGE_KEYS.owned, JSON.stringify(ownedCars));
    window.localStorage.setItem(STORAGE_KEYS.onboarding, JSON.stringify(onboardingProfile));
    window.localStorage.setItem(STORAGE_KEYS.popia, JSON.stringify(popia));
  }, [tenantId, sessionRole, savedIds, ownedCars, onboardingProfile, popia]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        setShortcutsOpen(false);
        setInspectVehicle(null);
        return;
      }

      if (isTyping) return;

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      } else if (e.key === '/') {
        e.preventDefault();
        setActiveSection('catalog');
        setTimeout(() => searchInputRef.current?.focus(), 0);
      } else if (e.key === '1') {
        setActiveSection('catalog');
      } else if (e.key === '2') {
        setActiveSection('compare');
      } else if (e.key === '3') {
        setActiveSection('valuation');
      } else if (e.key === '4') {
        setActiveSection('garage');
      } else if (e.key === '5') {
        setActiveSection('settings');
      } else if (e.key === 't' || e.key === 'T') {
        setTheme((prev) => (prev === 'dark' ? 'light' : prev === 'light' ? 'contrast' : 'dark'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredVehicles = useMemo(
    () => filterVehicles(SA_VEHICLES, filters, onboardingProfile),
    [filters, onboardingProfile]
  );

  const handleToggleCompare = (vehicleId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(vehicleId)) {
        return prev.filter((id) => id !== vehicleId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), vehicleId];
      }
      return [...prev, vehicleId];
    });
  };

  const handleToggleSave = (vehicleId: string) => {
    setSavedIds((prev) => toggleSavedVehicleId(prev, vehicleId));
  };

  const handleTenantSwitch = (nextTenantId: string) => {
    setTenantId(nextTenantId);
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 180);
  };

  const handlePurgeLocalData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
    setSavedIds([]);
    setOwnedCars([]);
    setOnboardingProfile(DEFAULT_ONBOARDING_PROFILE);
    setTradeInEquityCents(0n);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FC] dark:bg-[#0B0F19] text-[#0F172A] dark:text-[#F8FAFC]">
      {/* Print-only Masthead */}
      <div className="print-only-header">
        <div>
          <strong>AutoSpec SA - Enterprise Automotive Intelligence</strong>
          <div style={{ fontSize: '9pt' }}>
            Tenant: {activeTenant.name} ({activeTenant.code}) | Role: {activeSession.label}
          </div>
        </div>
        <div style={{ fontSize: '9pt' }}>Verified SA Catalog: 2026-12-07 | Currency: ZAR</div>
      </div>

      <EnterpriseShellHeader
        activeSection={activeSection}
        onNavigate={setActiveSection}
        theme={theme}
        onChangeTheme={setTheme}
        tenant={activeTenant}
        onChangeTenant={handleTenantSwitch}
        session={activeSession}
        onChangeSessionRole={setSessionRole}
        compareCount={compareIds.length}
        savedCount={savedIds.length}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        shortcutsTriggerRef={shortcutsTriggerRef}
      />

      <main className="flex-1 w-[92%] max-w-none mx-auto px-4 sm:px-6 py-6 space-y-6">
        <EnterpriseOnboardingBanner
          profile={onboardingProfile}
          open={showOnboarding}
          onApply={(next) => {
            setOnboardingProfile(next);
            setFilters((prev) => ({
              ...prev,
              maxPriceZar: next.maxBudgetZar,
              powertrainFilter:
                next.preferredPowertrain === 'any' || next.preferredPowertrain === 'ICE'
                  ? 'all'
                  : next.preferredPowertrain,
            }));
            setShowOnboarding(false);
          }}
          onDismiss={() => setShowOnboarding(false)}
        />

        {activeSection === 'catalog' && (
          <CatalogWorkspace
            vehicles={filteredVehicles}
            allVehicles={SA_VEHICLES}
            filters={filters}
            onChangeFilters={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            compareIds={compareIds}
            savedIds={savedIds}
            onToggleCompare={handleToggleCompare}
            onToggleSave={handleToggleSave}
            onInspectVehicle={setInspectVehicle}
            tenant={activeTenant}
            searchInputRef={searchInputRef}
            inspectTriggerRef={inspectTriggerRef}
            isLoading={isLoading}
            onTriggerProfileSetup={() => setShowOnboarding((prev) => !prev)}
          />
        )}

        {activeSection === 'compare' && (
          <CompareTcoWorkspace
            allVehicles={SA_VEHICLES}
            compareIds={compareIds}
            onAddCompare={(id) =>
              setCompareIds((prev) => (prev.includes(id) ? prev : [...prev.slice(0, 3), id]))
            }
            onRemoveCompare={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
            onLoadBenchmarkTrio={() => setCompareIds(SA_VEHICLES.slice(0, 3).map((v) => v.id))}
            tenant={activeTenant}
            defaultPrimeRatePct={activeTenant.defaultPrimeRatePct}
            defaultMonthlyKm={onboardingProfile.monthlyKm}
            petrol95CentsPerLitre={energyRates.petrol95CentsPerLitre}
            diesel50PpmCentsPerLitre={energyRates.diesel50PpmCentsPerLitre}
            electricityCentsPerKwh={energyRates.electricityCentsPerKwh}
            tradeInEquityCents={tradeInEquityCents}
            onChangeTradeInEquityCents={setTradeInEquityCents}
          />
        )}

        {activeSection === 'valuation' && (
          <ValuationWorkspace
            allVehicles={SA_VEHICLES}
            initialVehicleId={valuationSeed.vehicleId}
            initialTrimId={valuationSeed.trimId}
            onApplyTradeInToTco={(cents) => {
              setTradeInEquityCents(cents);
              setActiveSection('compare');
            }}
            onAddOwnedToGarage={(entry) => {
              setOwnedCars((prev) => [
                {
                  id: `own-${Date.now()}`,
                  vehicleId: entry.vehicleId,
                  trimId: entry.trimId,
                  modelYear: entry.modelYear,
                  purchasePriceZar: Number(entry.estimatedTradeInCents / 100n),
                  currentMileageKm: entry.mileageKm,
                  condition: entry.condition,
                  serviceHistory: entry.serviceHistory,
                  willingnessToSell: 'open-to-offers',
                  addedAtIso: new Date().toISOString(),
                },
                ...prev,
              ]);
            }}
          />
        )}

        {activeSection === 'garage' && (
          <GarageExportWorkspace
            allVehicles={SA_VEHICLES}
            savedIds={savedIds}
            ownedCars={ownedCars}
            onRemoveSaved={handleToggleSave}
            onRemoveOwned={(id) => setOwnedCars((prev) => prev.filter((c) => c.id !== id))}
            onCompareVehicle={(id) => {
              if (!compareIds.includes(id)) {
                handleToggleCompare(id);
              }
              setActiveSection('compare');
            }}
            onBrowseCatalog={() => setActiveSection('catalog')}
            tenant={activeTenant}
            session={activeSession}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsPopiaWorkspace
            theme={theme}
            onChangeTheme={setTheme}
            petrol95CentsPerLitre={energyRates.petrol95CentsPerLitre}
            diesel50PpmCentsPerLitre={energyRates.diesel50PpmCentsPerLitre}
            electricityCentsPerKwh={energyRates.electricityCentsPerKwh}
            onChangeEnergyRates={setEnergyRates}
            popia={popia}
            onChangePopia={setPopia}
            onPurgeLocalData={handlePurgeLocalData}
            onExportWorkspaceBackup={() =>
              JSON.stringify(
                {
                  exportedAt: new Date().toISOString(),
                  tenant: activeTenant.id,
                  sessionRole,
                  savedIds,
                  ownedCars,
                  popia,
                },
                null,
                2
              )
            }
          />
        )}
      </main>

      <footer className="border-t border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] py-4 px-4 sm:px-6 text-xs text-slate-600 dark:text-slate-400 no-print">
        <div className="w-[92%] max-w-none mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {BRAND_CONFIG.name} SA
            </span>
            <span>|</span>
            <span>POPIA Section 18 Compliant</span>
            <span>|</span>
            <span>Integer ZAR Cents [INV-ZAR-CENTS]</span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="min-h-[44px] px-3 py-1.5 hover:text-[#5B21B6] dark:hover:text-[#C4B5FD] cursor-pointer transition-colors"
            >
              Shortcuts (?)
            </button>
            <a
              href={BRAND_CONFIG.makerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 py-1.5 font-semibold text-[#5B21B6] dark:text-[#C4B5FD] hover:underline inline-flex items-center"
            >
              {BRAND_CONFIG.makerAttribution}
            </a>
          </div>
        </div>
      </footer>

      {inspectVehicle && (
        <VehicleDetailModal
          vehicle={inspectVehicle}
          allVehicles={SA_VEHICLES}
          persona={viewPersona}
          onPersonaChange={setViewPersona}
          unitSystem={unitSystem}
          onUnitSystemChange={setUnitSystem}
          profile={onboardingProfile}
          isSaved={savedIds.includes(inspectVehicle.id)}
          isCompared={compareIds.includes(inspectVehicle.id)}
          compareCount={compareIds.length}
          isOwnedInMyGarage={ownedCars.some((c) => c.vehicleId === inspectVehicle.id)}
          onToggleSave={handleToggleSave}
          onToggleCompare={handleToggleCompare}
          onOpenCompare={() => {
            setInspectVehicle(null);
            setActiveSection('compare');
          }}
          onAddToMyGarage={(v) => {
            setOwnedCars((prev) =>
              prev.some((c) => c.vehicleId === v.id)
                ? prev
                : [
                    ...prev,
                    {
                      id: `own-${v.id}-${Date.now()}`,
                      vehicleId: v.id,
                      trimId: v.trims[0]?.id,
                      nickname: `${v.year} ${v.brand} ${v.model}`,
                      modelYear: v.year,
                      purchasePriceZar: v.basePriceZar,
                      currentMileageKm: 0,
                      condition: 'excellent',
                      serviceHistory: 'full-agent',
                      willingnessToSell: 'not-for-sale',
                      addedAtIso: new Date().toISOString(),
                    },
                  ]
            );
          }}
          onClose={() => {
            setInspectVehicle(null);
            inspectTriggerRef.current?.focus();
          }}
          onOpenResale={(v) => {
            setInspectVehicle(null);
            setValuationSeed({ vehicleId: v.id, trimId: v.trims[0]?.id });
            setActiveSection('valuation');
          }}
          onOpenFinance={(v) => {
            setInspectVehicle(null);
            setCompareIds((prev) => (prev.includes(v.id) ? prev : [...prev.slice(0, 2), v.id]));
            setActiveSection('compare');
          }}
          onSelectVehicle={(v) => setInspectVehicle(v)}
        />
      )}

      <KeyboardShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        triggerRef={shortcutsTriggerRef}
      />
    </div>
  );
}
