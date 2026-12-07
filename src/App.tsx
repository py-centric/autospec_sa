import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { HERO_IMAGE, SA_BRAND_PROFILES, SA_VEHICLES, UPCOMING_LAUNCHES } from './data/saVehicles';
import {
  DriverOnboardingProfile,
  DreamGarageMilestone,
  DreamGarageRoadmap,
  FriendRecommendationRecord,
  OwnedGarageCar,
  VehicleListing,
  ViewPersona,
} from './types/vehicle';
import {
  calculateCompatibilityScore,
  CapacityBandFilter,
  CompatibilityResult,
  countActiveAdvancedFilters,
  DEFAULT_FILTERS,
  DEFAULT_ONBOARDING_PROFILE,
  DirectoryFilters,
  DREAM_GARAGE_PRESETS,
  DrivetrainFilter,
  filterVehicles,
  formatZar,
  GearboxFilter,
  getActiveRecalls,
  getEffectivePrice,
  getNewShowroomVehicles,
  getTrendingVehicles,
  PowertrainFilter,
  RecentSearchEntry,
  recordRecentSearch,
  toggleSavedVehicleId,
  YEAR_RANGE_BOUNDS,
} from './utils/calculations';
import {
  triggerFileDownload,
  vehiclesToCsv,
  vehiclesToPdfBytes,
} from './utils/exports';
import { AppSection, ThemeMode, TopBar } from './components/TopBar';
import { BRAND_CONFIG } from './config/brand';
import { OnboardingProfilePanel } from './components/OnboardingProfilePanel';
import { VehicleCard } from './components/VehicleCard';
import { DetailTab, VehicleDetailModal } from './components/VehicleDetailModal';
import { CompareView } from './components/CompareView';
import { ResaleCalculatorView } from './components/ResaleCalculatorView';
import { HistoricalArchiveView } from './components/HistoricalArchiveView';
import { SavedWatchlistView } from './components/SavedWatchlistView';
import { FinanceCalculatorView } from './components/FinanceCalculatorView';
import { YearRangeSlider } from './components/YearRangeSlider';
import { MonthlySalesPanel } from './components/MonthlySalesPanel';
import { FriendRecommendView } from './components/FriendRecommendView';
import { DreamGarageView } from './components/DreamGarageView';
import { VinDecoderBanner } from './components/VinDecoderBanner';
import { DealershipPullPanel } from './components/DealershipPullPanel';
import { MyGarageView } from './components/MyGarageView';
import { RecallToast } from './components/RecallToast';
import {
  decodeVin,
  isPotentialVinQuery,
  SAMPLE_SA_VINS,
} from './utils/vinDecoder';
import {
  NewVehiclesSection,
  RecentSearchesStrip,
  TrendingVehiclesCarousel,
  UpcomingLaunchesSection,
} from './components/DirectoryHighlights';
import { BlogSectionView } from './components/BlogSectionView';
import {
  BlogCategory,
  fetchSaNewsInsights,
  filterBlogPosts,
  SA_BLOG_CATEGORIES,
  SA_BLOG_POSTS,
  SaBlogPost,
} from './data/saBlogPosts';
import {
  DEFAULT_UNIT_SYSTEM,
  UnitSystemConfig,
} from './data/saChassisAndDrivabilitySpecs';
import { UnitSystemSwitcher } from './components/ChassisDrivabilityAndAlignmentPanel';
import { CalmQuickScrollFeed } from './components/CalmQuickScrollFeed';
import { FeatureRequestAndFeedbackPanel } from './components/FeatureRequestAndFeedbackPanel';
import { VehicleUpgradeRoadmapPanel } from './components/VehicleUpgradeRoadmapPanel';
import { EnthusiastQuizView } from './components/EnthusiastQuizView';
import { DirectoryTrackDayLocatorSection } from './components/DirectoryTrackDayLocatorSection';
import { EventsPageView } from './components/EventsPageView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { VehicleQuickViewModal } from './components/VehicleQuickViewModal';
import { ensureComparePair } from './utils/quickViewCompare';

const ONBOARDING_STORAGE_KEY = 'autospec-onboarding-profile';
const SAVED_VEHICLES_STORAGE_KEY = 'autospec-saved-vehicles';
const WATCHED_LAUNCHES_STORAGE_KEY = 'autospec-watched-launches';
const RECENT_SEARCHES_STORAGE_KEY = 'autospec-recent-searches';
const DREAM_GARAGE_STORAGE_KEY = 'autospec-dream-garage';
const FRIEND_RECS_STORAGE_KEY = 'autospec-friend-recs';
const MY_GARAGE_STORAGE_KEY = 'autospec-my-garage';
const UNIT_SYSTEM_STORAGE_KEY = 'autospec-unit-system-v1';

function loadSavedOnboardingProfile(): DriverOnboardingProfile {
  if (typeof window === 'undefined') return DEFAULT_ONBOARDING_PROFILE;
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return DEFAULT_ONBOARDING_PROFILE;
    const parsed = JSON.parse(raw) as Partial<DriverOnboardingProfile>;
    return {
      ...DEFAULT_ONBOARDING_PROFILE,
      ...parsed,
    };
  } catch {
    return DEFAULT_ONBOARDING_PROFILE;
  }
}

function loadStringArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function loadRecentSearches(): RecentSearchEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RecentSearchEntry[]).slice(0, 5) : [];
  } catch {
    return [];
  }
}

function loadDreamGarageRoadmap(): DreamGarageRoadmap {
  const fallback = JSON.parse(
    JSON.stringify(DREAM_GARAGE_PRESETS[0].roadmap)
  ) as DreamGarageRoadmap;
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(DREAM_GARAGE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<DreamGarageRoadmap>;
    if (!parsed || !Array.isArray(parsed.milestones)) return fallback;
    return {
      ...fallback,
      ...parsed,
      milestones: parsed.milestones,
    };
  } catch {
    return fallback;
  }
}

function loadFriendRecommendations(): FriendRecommendationRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FRIEND_RECS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FriendRecommendationRecord[]) : [];
  } catch {
    return [];
  }
}

const DEFAULT_MY_GARAGE_CARS: OwnedGarageCar[] = [
  {
    id: 'own-starter-golf8',
    vehicleId: 'vw-golf-8-gti-r',
    trimId: 'golf-8-gti',
    nickname: 'Daily GTI',
    modelYear: 2022,
    purchasePriceZar: 745000,
    currentMileageKm: 48000,
    condition: 'excellent',
    serviceHistory: 'full-agent',
    willingnessToSell: 'open-to-offers',
    askingPriceZar: 645000,
    sellNotes: 'Full VW service plan active, Michelin Pilot Sport 5 tyres fitted.',
    addedAtIso: '2026-11-15T09:00:00Z',
  },
];

function loadOwnedGarageCars(): OwnedGarageCar[] {
  if (typeof window === 'undefined') return DEFAULT_MY_GARAGE_CARS;
  try {
    const raw = window.localStorage.getItem(MY_GARAGE_STORAGE_KEY);
    if (!raw) return DEFAULT_MY_GARAGE_CARS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OwnedGarageCar[]) : DEFAULT_MY_GARAGE_CARS;
  } catch {
    return DEFAULT_MY_GARAGE_CARS;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>(() => {
    if (typeof window !== 'undefined') {
      const s = new URLSearchParams(window.location.search).get('section');
      if (
        s === 'events' ||
        s === 'upgrades' ||
        s === 'quiz' ||
        s === 'compare' ||
        s === 'finance' ||
        s === 'resale' ||
        s === 'my-garage'
      ) {
        return s;
      }
    }
    return 'directory';
  });
  const [mobileMoreSheetOpen, setMobileMoreSheetOpen] = useState<boolean>(false);
  const [upgradeVehicleId, setUpgradeVehicleId] = useState<string>('vw-golf-8-gti-r');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const paramTheme = new URLSearchParams(window.location.search).get('theme');
      if (paramTheme === 'dark' || paramTheme === 'light' || paramTheme === 'contrast') {
        return paramTheme;
      }
      const saved = window.localStorage.getItem('autospec-theme');
      if (saved === 'dark' || saved === 'light' || saved === 'contrast') {
        return saved;
      }
      if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light';
  });

  const [persona, setPersona] = useState<ViewPersona>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('persona');
      if (p === 'calm' || p === 'enthusiast' || p === 'everyday') return p;
    }
    return 'everyday';
  });

  const [unitSystem, setUnitSystem] = useState<UnitSystemConfig>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(UNIT_SYSTEM_STORAGE_KEY);
        if (raw) {
          return {
            ...DEFAULT_UNIT_SYSTEM,
            ...(JSON.parse(raw) as Partial<UnitSystemConfig>),
          };
        }
      } catch {
        return DEFAULT_UNIT_SYSTEM;
      }
    }
    return DEFAULT_UNIT_SYSTEM;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(UNIT_SYSTEM_STORAGE_KEY, JSON.stringify(unitSystem));
    }
  }, [unitSystem]);

  const [onboardingProfile, setOnboardingProfile] = useState<DriverOnboardingProfile>(() =>
    loadSavedOnboardingProfile()
  );
  const [showOnboardingForm, setShowOnboardingForm] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const autostart = new URLSearchParams(window.location.search).get('autostart') === '1';
      if (autostart) return false;
      return !loadSavedOnboardingProfile().completed;
    }
    return true;
  });

  const [filters, setFilters] = useState<DirectoryFilters>(() => ({
    ...DEFAULT_FILTERS,
    sortBy: loadSavedOnboardingProfile().completed ? 'compatibility-desc' : 'featured',
  }));
  const [recentSearches, setRecentSearches] = useState<RecentSearchEntry[]>(() =>
    loadRecentSearches()
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadStringArray(SAVED_VEHICLES_STORAGE_KEY)
  );
  const [watchedLaunchIds, setWatchedLaunchIds] = useState<string[]>(() =>
    loadStringArray(WATCHED_LAUNCHES_STORAGE_KEY)
  );
  const [showAdvancedSpecs, setShowAdvancedSpecs] = useState(false);
  const [dealershipListings, setDealershipListings] = useState<VehicleListing[]>([]);
  const allVehicles = useMemo(
    () => [...SA_VEHICLES, ...dealershipListings],
    [dealershipListings]
  );
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleListing | null>(() => {
    if (typeof window !== 'undefined') {
      const vehicleId = new URLSearchParams(window.location.search).get('vehicle');
      if (vehicleId) {
        return SA_VEHICLES.find((v) => v.id === vehicleId) ?? null;
      }
    }
    return null;
  });
  const [quickViewVehicle, setQuickViewVehicle] = useState<VehicleListing | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<DetailTab | undefined>(() => {
    if (typeof window !== 'undefined') {
      const tabParam = new URLSearchParams(window.location.search).get('tab');
      const allowedTabs: DetailTab[] = [
        'overview',
        'technical-specs',
        'service-intervals',
        'upgrades',
        'timeline',
        'trims',
        'telemetry',
        'safety',
        'recalls',
        'reviews',
      ];
      if (tabParam && allowedTabs.includes(tabParam as DetailTab)) {
        return tabParam as DetailTab;
      }
    }
    return undefined;
  });
  const [modalInitialTrimId, setModalInitialTrimId] = useState<string | undefined>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('trim') ?? undefined;
    }
    return undefined;
  });
  const [compareIds, setCompareIds] = useState<string[]>([
    'toyota-hilux-sa',
    'ford-ranger-sa',
  ]);
  const [resaleVehicleId, setResaleVehicleId] = useState<string | null>(null);
  const [financeVehicleId, setFinanceVehicleId] = useState<string | null>(null);
  const [friendSpotVehicleId, setFriendSpotVehicleId] = useState<string | null>(null);
  const [dreamGarageRoadmap, setDreamGarageRoadmap] = useState<DreamGarageRoadmap>(
    () => loadDreamGarageRoadmap()
  );
  const [friendRecs, setFriendRecs] = useState<FriendRecommendationRecord[]>(() =>
    loadFriendRecommendations()
  );
  const [myGarageCars, setMyGarageCars] = useState<OwnedGarageCar[]>(() =>
    loadOwnedGarageCars()
  );
  const [recallToastDismissed, setRecallToastDismissed] = useState<boolean>(false);
  const [recallFocusNonce, setRecallFocusNonce] = useState<number>(0);
  const [blogInitialPostId, setBlogInitialPostId] = useState<string | null>(null);
  const [newsArticles, setNewsArticles] = useState<SaBlogPost[]>(SA_BLOG_POSTS);
  const [homepageNewsCategory, setHomepageNewsCategory] = useState<BlogCategory>('All');
  const searchBarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    fetchSaNewsInsights('All', '')
      .then((articles) => {
        if (active && articles.length > 0) {
          setNewsArticles(articles);
        }
      })
      .catch(() => {
        // Fallback to pre-loaded SA_BLOG_POSTS
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (selectedVehicle) {
      url.searchParams.set('vehicle', selectedVehicle.id);
      url.searchParams.set('persona', persona);
    } else {
      url.searchParams.delete('vehicle');
      url.searchParams.delete('persona');
    }
    window.history.replaceState({}, '', url.toString());
  }, [selectedVehicle, persona]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('autospec-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SAVED_VEHICLES_STORAGE_KEY, JSON.stringify(savedIds));
    }
  }, [savedIds]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        WATCHED_LAUNCHES_STORAGE_KEY,
        JSON.stringify(watchedLaunchIds)
      );
    }
  }, [watchedLaunchIds]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        RECENT_SEARCHES_STORAGE_KEY,
        JSON.stringify(recentSearches)
      );
    }
  }, [recentSearches]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        DREAM_GARAGE_STORAGE_KEY,
        JSON.stringify(dreamGarageRoadmap)
      );
    }
  }, [dreamGarageRoadmap]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        FRIEND_RECS_STORAGE_KEY,
        JSON.stringify(friendRecs)
      );
    }
  }, [friendRecs]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        MY_GARAGE_STORAGE_KEY,
        JSON.stringify(myGarageCars)
      );
    }
  }, [myGarageCars]);

  const openVehicleModal = (
    vehicle: VehicleListing,
    initialTab?: DetailTab,
    initialTrimId?: string
  ) => {
    setModalInitialTrimId(initialTrimId);
    setModalInitialTab(initialTab);
    setRecallFocusNonce(0);
    setRecallToastDismissed(initialTab === 'safety' || initialTab === 'recalls');
    setSelectedVehicle(vehicle);
  };

  // Debounced recording when user types a search query or applies filters
  useEffect(() => {
    const isCustom =
      filters.query.trim().length > 1 ||
      filters.category !== 'all' ||
      filters.listingType !== 'all' ||
      filters.brand !== 'all' ||
      filters.bodyStyle !== 'all' ||
      filters.powertrainFilter !== 'all' ||
      filters.nurburgringOnly ||
      filters.modifiedOnly ||
      countActiveAdvancedFilters(filters) > 0;

    if (!isCustom) return;

    const timer = window.setTimeout(() => {
      setRecentSearches((prev) => recordRecentSearch(prev, filters));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [filters]);

  const updateFilterAndRecord = (
    updater: (prev: DirectoryFilters) => DirectoryFilters
  ) => {
    setFilters((prev) => updater(prev));
  };

  const brands = useMemo(
    () => Array.from(new Set(allVehicles.map((v) => v.brand))).sort(),
    [allVehicles]
  );
  const bodyStyles = useMemo(
    () => Array.from(new Set(allVehicles.map((v) => v.bodyStyle))).sort(),
    [allVehicles]
  );
  const generations = useMemo(
    () => Array.from(new Set(allVehicles.map((v) => v.generation))).sort(),
    [allVehicles]
  );
  const parentCompanies = useMemo(
    () =>
      Array.from(
        new Set(allVehicles.map((v) => v.platformInfo.parentCompany))
      ).sort(),
    [allVehicles]
  );

  const compatibilityMap = useMemo(() => {
    const map: Record<string, CompatibilityResult> = {};
    for (const v of allVehicles) {
      map[v.id] = calculateCompatibilityScore(v, onboardingProfile);
    }
    return map;
  }, [allVehicles, onboardingProfile]);

  const vinDecodeResult = useMemo(() => {
    if (!isPotentialVinQuery(filters.query)) return null;
    return decodeVin(filters.query, allVehicles);
  }, [filters.query, allVehicles]);

  const filteredVehicles = useMemo(
    () => filterVehicles(allVehicles, filters, onboardingProfile),
    [allVehicles, filters, onboardingProfile]
  );

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ id: string; label: string; onRemove: () => void }> = [];

    if (filters.query.trim()) {
      chips.push({
        id: 'query',
        label: `"${filters.query.trim()}"`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, query: '' })),
      });
    }

    if (filters.category !== 'all') {
      chips.push({
        id: 'category',
        label: filters.category === 'car' ? 'Cars & Bakkies' : 'Motorbikes',
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, category: 'all' })),
      });
    }

    if (filters.listingType !== 'all') {
      const typeLabel =
        filters.listingType === 'new'
          ? 'New Only'
          : filters.listingType === 'demo'
          ? 'Specials & Demos'
          : 'Pre-Owned';
      chips.push({
        id: 'listingType',
        label: typeLabel,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, listingType: 'all' })),
      });
    }

    if (filters.brand !== 'all') {
      chips.push({
        id: 'brand',
        label: `Brand: ${filters.brand}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, brand: 'all' })),
      });
    }

    if (filters.bodyStyle !== 'all') {
      chips.push({
        id: 'bodyStyle',
        label: `Style: ${filters.bodyStyle}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, bodyStyle: 'all' })),
      });
    }

    if (filters.powertrainFilter !== 'all') {
      chips.push({
        id: 'powertrain',
        label: `Powertrain: ${filters.powertrainFilter}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, powertrainFilter: 'all' })),
      });
    }

    if (filters.nurburgringOnly) {
      chips.push({
        id: 'nurburgring',
        label: 'Nürburgring Proven',
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, nurburgringOnly: false })),
      });
    }

    if (filters.modifiedOnly) {
      chips.push({
        id: 'modified',
        label: 'Modified Builds',
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, modifiedOnly: false })),
      });
    }

    if (filters.maxPriceZar !== null) {
      chips.push({
        id: 'maxPrice',
        label: `Under ${formatZar(filters.maxPriceZar)}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, maxPriceZar: null })),
      });
    }

    if (filters.minPowerKw !== null) {
      chips.push({
        id: 'minPower',
        label: `${filters.minPowerKw}+ kW`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, minPowerKw: null })),
      });
    }

    if (filters.maxZeroTo100Sec !== null) {
      chips.push({
        id: 'zeroTo100',
        label: `0-100 ≤ ${filters.maxZeroTo100Sec}s`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, maxZeroTo100Sec: null })),
      });
    }

    if (filters.drivetrainFilter !== 'all') {
      chips.push({
        id: 'drivetrain',
        label: `Drivetrain: ${filters.drivetrainFilter.toUpperCase()}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, drivetrainFilter: 'all' })),
      });
    }

    if (filters.gearboxFilter !== 'all') {
      chips.push({
        id: 'gearbox',
        label: `Gearbox: ${filters.gearboxFilter}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, gearboxFilter: 'all' })),
      });
    }

    if (filters.brakeSupplier !== 'all') {
      chips.push({
        id: 'brakeSupplier',
        label: `Brakes: ${filters.brakeSupplier}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, brakeSupplier: 'all' })),
      });
    }

    if (filters.minReliability !== null) {
      chips.push({
        id: 'reliability',
        label: `Reliability ≥ ${filters.minReliability}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, minReliability: null })),
      });
    }

    if (filters.capacityBand !== 'all') {
      chips.push({
        id: 'capacity',
        label: `Engine: ${filters.capacityBand}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, capacityBand: 'all' })),
      });
    }

    if (filters.generationFilter !== 'all') {
      chips.push({
        id: 'generation',
        label: `Gen: ${filters.generationFilter}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, generationFilter: 'all' })),
      });
    }

    if (filters.parentCompanyFilter !== 'all') {
      chips.push({
        id: 'parentCompany',
        label: `Group: ${filters.parentCompanyFilter}`,
        onRemove: () => updateFilterAndRecord((f) => ({ ...f, parentCompanyFilter: 'all' })),
      });
    }

    if (
      filters.yearMin !== YEAR_RANGE_BOUNDS.min ||
      filters.yearMax !== YEAR_RANGE_BOUNDS.max ||
      filters.yearFilterMode !== 'listing-year'
    ) {
      chips.push({
        id: 'years',
        label: `Years: ${filters.yearMin}-${filters.yearMax}`,
        onRemove: () =>
          updateFilterAndRecord((f) => ({
            ...f,
            yearMin: YEAR_RANGE_BOUNDS.min,
            yearMax: YEAR_RANGE_BOUNDS.max,
            yearFilterMode: 'listing-year',
          })),
      });
    }

    return chips;
  }, [filters]);

  const handleResetAllFilters = () => {
    setFilters({
      ...DEFAULT_FILTERS,
      sortBy: onboardingProfile.completed ? 'compatibility-desc' : 'featured',
    });
  };

  const trendingVehicles = useMemo(() => getTrendingVehicles(SA_VEHICLES), []);
  const newShowroomVehicles = useMemo(
    () => getNewShowroomVehicles(allVehicles),
    [allVehicles]
  );
  const savedVehicles = useMemo(
    () =>
      savedIds
        .map((id) => allVehicles.find((v) => v.id === id))
        .filter((v): v is VehicleListing => Boolean(v)),
    [savedIds, allVehicles]
  );
  const watchedLaunches = useMemo(
    () => UPCOMING_LAUNCHES.filter((l) => watchedLaunchIds.includes(l.id)),
    [watchedLaunchIds]
  );

  const activeAdvancedCount = useMemo(
    () => countActiveAdvancedFilters(filters),
    [filters]
  );

  const handleSaveOnboarding = (nextProfile: DriverOnboardingProfile) => {
    setOnboardingProfile(nextProfile);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(nextProfile));
    }
    setShowOnboardingForm(false);
    setFilters((f) => {
      const updated: DirectoryFilters = {
        ...f,
        sortBy: 'compatibility-desc',
      };
      if (nextProfile.maxBudgetZar && nextProfile.maxBudgetZar < 3000000) {
        updated.maxPriceZar = nextProfile.maxBudgetZar;
      }
      if (nextProfile.preferredPowertrain && nextProfile.preferredPowertrain !== 'any') {
        if (nextProfile.preferredPowertrain === 'EV') {
          updated.powertrainFilter = 'EV';
        } else if (nextProfile.preferredPowertrain === 'PHEV') {
          updated.powertrainFilter = 'PHEV';
        } else if (nextProfile.preferredPowertrain === 'HEV') {
          updated.powertrainFilter = 'HEV';
        }
      }
      if (!nextProfile.includeMotorbikes && f.category === 'all') {
        updated.category = 'car';
      }
      return updated;
    });
    document.getElementById('directory-listings')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSkipOnboarding = () => {
    setShowOnboardingForm(false);
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => toggleSavedVehicleId(prev, id));
  };

  const handleToggleWatchLaunch = (launchId: string) => {
    setWatchedLaunchIds((prev) => toggleSavedVehicleId(prev, launchId));
  };

  const handleOpenResaleFromVehicle = (vehicle: VehicleListing) => {
    setSelectedVehicle(null);
    setResaleVehicleId(vehicle.id);
    setActiveSection('resale');
  };

  const handleOpenFinanceFromVehicle = (vehicle: VehicleListing) => {
    setSelectedVehicle(null);
    setFinanceVehicleId(vehicle.id);
    setActiveSection('finance');
  };

  const handleAddToDreamGarageFromVehicle = (vehicle: VehicleListing) => {
    const alreadyExists = dreamGarageRoadmap.milestones.some(
      (m) => m.vehicleId === vehicle.id
    );
    if (!alreadyExists) {
      const nextMilestone: DreamGarageMilestone = {
        id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        vehicleId: vehicle.id,
        phase:
          getEffectivePrice(vehicle) >= 1500000
            ? 'phase-3-north-star'
            : vehicle.category === 'motorbike' || vehicle.bodyStyle === 'Bakkie 4x4'
            ? 'phase-2-expansion'
            : 'phase-1-foundation',
        targetYear: 2028,
        status: 'planned',
        allocatedSavedZar: 0,
        roleInGarage: `${vehicle.bodyStyle} North Star Slot`,
        notes: 'Added from specification sheet.',
      };
      setDreamGarageRoadmap((prev) => ({
        ...prev,
        milestones: [...prev.milestones, nextMilestone],
      }));
    }
    setSelectedVehicle(null);
    setActiveSection('garage');
  };

  const handleOpenFriendRecommendFromVehicle = (vehicle: VehicleListing) => {
    setSelectedVehicle(null);
    setFriendSpotVehicleId(vehicle.id);
    setActiveSection('friends');
  };

  const handleAddToMyGarageFromVehicle = (vehicle: VehicleListing) => {
    const alreadyOwned = myGarageCars.some((c) => c.vehicleId === vehicle.id);
    if (!alreadyOwned) {
      const firstTrim = vehicle.trims[0];
      const newOwned: OwnedGarageCar = {
        id: `own-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        vehicleId: vehicle.id,
        trimId: firstTrim?.id,
        modelYear: Math.min(2026, vehicle.year),
        purchasePriceZar: firstTrim
          ? firstTrim.specialPriceZar ?? firstTrim.priceZar
          : getEffectivePrice(vehicle),
        currentMileageKm: vehicle.mileageKm > 0 ? vehicle.mileageKm : 24000,
        condition: 'excellent',
        serviceHistory: 'full-agent',
        willingnessToSell: 'not-for-sale',
        addedAtIso: new Date().toISOString(),
      };
      setMyGarageCars((prev) => [newOwned, ...prev]);
    }
    setSelectedVehicle(null);
    setActiveSection('my-garage');
  };

  const selectedVehicleActiveRecalls = useMemo(
    () => (selectedVehicle ? getActiveRecalls(selectedVehicle) : []),
    [selectedVehicle]
  );

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#F6F7F9] text-slate-900 dark:bg-[#0B0E14] dark:text-slate-100 transition-colors duration-150">
      <TopBar
        activeSection={activeSection}
        onNavigate={(section) => {
          if (section === 'blog') {
            setBlogInitialPostId(null);
          }
          setActiveSection(section);
          setMobileMoreSheetOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        theme={theme}
        onChangeTheme={setTheme}
        compareCount={compareIds.length}
        savedCount={savedVehicles.length + watchedLaunches.length}
        myGarageCount={myGarageCars.length}
      />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-8 space-y-5 sm:space-y-6">
        {activeSection === 'directory' && (
          <>
            {/* Recent Searches Strip at the top of the directory */}
            <RecentSearchesStrip
              searches={recentSearches}
              onApplySearch={(restored) => {
                setFilters(restored);
                if (countActiveAdvancedFilters(restored) > 0) {
                  setShowAdvancedSpecs(true);
                }
                searchBarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }}
              onRemoveSearch={(id) =>
                setRecentSearches((prev) => prev.filter((item) => item.id !== id))
              }
              onClearAll={() => setRecentSearches([])}
            />
            {/* Focused Editorial Hero Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    South African Market Database · New, Demo, Pre-Owned & Motorbikes
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
                    Every SA Trim, Dyno Curve & Safety Spec in One Place
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                    Switch seamlessly between plain-English reliability and ownership summaries or full enthusiast telemetry - including 0-100 km/h, quarter-mile trap speeds, brake piston specs, Nürburgring lap times, recalls, and local tuning data.
                  </p>
                </div>

                {/* Primary Workspace Mode Switcher & Quick Links */}
                <div className="space-y-3.5 pt-2">
                  {/* View Mode Segmented Switcher & Direct Filter Jump */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Display Layout & Detail Mode
                      </span>
                      <span className="hidden sm:inline">
                        {persona === 'calm'
                          ? 'Calm: Minimal plain-English feed'
                          : persona === 'everyday'
                          ? 'Everyday: Standard 3-column overview'
                          : 'Enthusiast: Full dyno & telemetry metrics'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <div
                        role="group"
                        aria-label="Audience specification view"
                        className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800"
                      >
                        <button
                          type="button"
                          data-testid="hero-persona-calm"
                          onClick={() => {
                            setPersona('calm');
                            document.getElementById('directory-listings')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={`px-2 sm:px-3 py-2 min-h-[40px] sm:min-h-0 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap text-center ${
                            persona === 'calm'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <span className="sm:hidden">Calm</span>
                          <span className="hidden sm:inline">Calm Quick-Scroll</span>
                        </button>
                        <button
                          type="button"
                          data-testid="hero-persona-everyday"
                          onClick={() => {
                            setPersona('everyday');
                            document.getElementById('directory-listings')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={`px-2 sm:px-3.5 py-2 min-h-[40px] sm:min-h-0 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap text-center ${
                            persona === 'everyday'
                              ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <span className="sm:hidden">Everyday</span>
                          <span className="hidden sm:inline">Everyday View</span>
                        </button>
                        <button
                          type="button"
                          data-testid="hero-persona-enthusiast"
                          onClick={() => {
                            setPersona('enthusiast');
                            document.getElementById('directory-listings')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={`px-2 sm:px-3.5 py-2 min-h-[40px] sm:min-h-0 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap text-center ${
                            persona === 'enthusiast'
                              ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <span className="sm:hidden">Enthusiast</span>
                          <span className="hidden sm:inline">Enthusiast View</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => searchBarRef.current?.scrollIntoView({ behavior: 'smooth' })}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Filter className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" />
                        <span>Filter Directory</span>
                        <span className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300">
                          {filteredVehicles.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveSection('compare')}
                        className="px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Compare Selected ({compareIds.length})
                      </button>

                      <button
                        type="button"
                        data-testid="hero-open-upgrades-btn"
                        onClick={() => {
                          setActiveSection('upgrades');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Upgrade Roadmap
                      </button>

                      <button
                        type="button"
                        data-testid="hero-open-quiz-btn"
                        onClick={() => {
                          setActiveSection('quiz');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Enthusiast Quiz
                      </button>

                      <button
                        type="button"
                        data-testid="hero-open-feedback-btn"
                        onClick={() => {
                          setActiveSection('feedback');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-3.5 py-2 text-xs font-semibold rounded-md border border-[#C93B2B]/50 text-[#C93B2B] dark:text-[#EF5340] hover:bg-[#C93B2B]/10 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Request Feature / Feedback
                      </button>
                    </div>
                  </div>

                  {/* Fast Instant Filter Shortcuts */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                      Quick Filters:
                    </span>
                    <button
                      type="button"
                      data-testid="hero-quick-filter-all"
                      onClick={() => {
                        updateFilterAndRecord((f) => ({
                          ...f,
                          category: 'all',
                          powertrainFilter: 'all',
                          nurburgringOnly: false,
                        }));
                        document.getElementById('directory-listings')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                        filters.category === 'all' && filters.powertrainFilter === 'all' && !filters.nurburgringOnly
                          ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      All ({allVehicles.length})
                    </button>
                    <button
                      type="button"
                      data-testid="hero-quick-filter-cars"
                      onClick={() => {
                        updateFilterAndRecord((f) => ({ ...f, category: 'car' }));
                        document.getElementById('directory-listings')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                        filters.category === 'car'
                          ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      Cars & Bakkies ({allVehicles.filter((v) => v.category === 'car').length})
                    </button>
                    <button
                      type="button"
                      data-testid="hero-quick-filter-motorbikes"
                      onClick={() => {
                        updateFilterAndRecord((f) => ({ ...f, category: 'motorbike' }));
                        document.getElementById('directory-listings')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                        filters.category === 'motorbike'
                          ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      Motorbikes ({allVehicles.filter((v) => v.category === 'motorbike').length})
                    </button>
                    <button
                      type="button"
                      data-testid="hero-quick-filter-ev"
                      onClick={() => {
                        updateFilterAndRecord((f) => ({ ...f, powertrainFilter: 'EV' }));
                        document.getElementById('directory-listings')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                        filters.powertrainFilter === 'EV'
                          ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      Electric (EV)
                    </button>
                    <button
                      type="button"
                      data-testid="hero-quick-filter-nurburgring"
                      onClick={() => {
                        updateFilterAndRecord((f) => ({ ...f, nurburgringOnly: !f.nurburgringOnly }));
                        document.getElementById('directory-listings')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                        filters.nurburgringOnly
                          ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      Nürburgring Times ({allVehicles.filter((v) => v.nurburgring !== null).length})
                    </button>
                  </div>

                  {/* Global Unit System Switcher (kW vs HP, Metric vs Imperial) */}
                  <UnitSystemSwitcher
                    unitSystem={unitSystem}
                    onChange={setUnitSystem}
                    compact
                  />
                </div>
              </div>

              <div className="lg:col-span-6 relative min-h-[220px] lg:min-h-[300px] bg-slate-900">
                <img
                  src={HERO_IMAGE}
                  alt="Performance sports coupe driving along a South African coastal mountain pass"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2 text-white">
                  <div>
                    <div className="text-xs text-slate-200">
                      Unified Database Coverage
                    </div>
                    <div className="font-mono text-sm font-semibold tabular-nums">
                      {SA_VEHICLES.length} Active Models · 8 Historical Generations · {SA_BRAND_PROFILES.length} SA Brands
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Driver Onboarding & Compatibility Profile */}
            <OnboardingProfilePanel
              profile={onboardingProfile}
              isExpanded={showOnboardingForm}
              onToggleExpand={setShowOnboardingForm}
              onSaveProfile={handleSaveOnboarding}
              onSkip={handleSkipOnboarding}
            />

            {/* Trending Vehicles Carousel */}
            <TrendingVehiclesCarousel
              vehicles={trendingVehicles}
              savedIds={savedIds}
              onSelect={(v, initialTab) => openVehicleModal(v, initialTab)}
              onToggleSave={handleToggleSave}
            />

            {/* Unified Search & Filter Control Bar */}
            <section
              ref={searchBarRef}
              aria-label="Directory filters"
              className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Search Input */}
                <div className="relative flex-1 min-w-[240px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    data-testid="directory-search-input"
                    value={filters.query}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, query: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setRecentSearches((prev) => recordRecentSearch(prev, filters));
                      }
                    }}
                    placeholder="Search make, model, engine code, dealer, or paste 17-char VIN..."
                    aria-label="Search South African vehicle database or paste 17-character VIN"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
                  />
                </div>

                {/* Vehicle Category Segmented Control */}
                <div
                  role="group"
                  aria-label="Vehicle category filter"
                  className="flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800"
                >
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'car', label: 'Cars & Bakkies' },
                      { id: 'motorbike', label: 'Motorbikes' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        updateFilterAndRecord((f) => ({ ...f, category: cat.id }))
                      }
                      className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                        filters.category === cat.id
                          ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Listing Type Segmented Control */}
                <div
                  role="group"
                  aria-label="Stock condition filter"
                  className="flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800 overflow-x-auto"
                >
                  {(
                    [
                      { id: 'all', label: 'All Stock' },
                      { id: 'new', label: 'New' },
                      { id: 'demo', label: 'Specials & Demos' },
                      { id: 'preowned', label: 'Pre-Owned' },
                    ] as const
                  ).map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() =>
                        updateFilterAndRecord((f) => ({ ...f, listingType: type.id }))
                      }
                      className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                        filters.listingType === type.id
                          ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Sample 17-Character SA VIN Decoder Strip */}
              <div
                data-testid="vin-quick-samples"
                className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400"
              >
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Test 17-Char VIN Decoder:
                </span>
                {SAMPLE_SA_VINS.map((preset) => (
                  <button
                    key={preset.vin}
                    type="button"
                    data-testid={`sample-vin-${preset.vin}`}
                    onClick={() =>
                      updateFilterAndRecord((f) => ({ ...f, query: preset.vin }))
                    }
                    title={`${preset.label} (${preset.summary})`}
                    className={`px-2 py-1 rounded-md border font-mono transition-colors cursor-pointer whitespace-nowrap ${
                      filters.query.trim().toUpperCase() === preset.vin
                        ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340] font-bold'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                    }`}
                  >
                    {preset.label} ({preset.vin.slice(0, 6)}…)
                  </button>
                ))}
              </div>

              {vinDecodeResult && (
                <VinDecoderBanner
                  result={vinDecodeResult}
                  onInspectMatched={(vehicle, trimId) =>
                    openVehicleModal(vehicle, trimId ? 'trims' : 'overview', trimId)
                  }
                  onClearQuery={() => setFilters((f) => ({ ...f, query: '' }))}
                />
              )}

              {/* Secondary Specification Filters */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Refine:</span>
                  </span>

                  <select
                    aria-label="Filter by brand"
                    value={filters.brand}
                    onChange={(e) =>
                      updateFilterAndRecord((f) => ({ ...f, brand: e.target.value }))
                    }
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-100"
                  >
                    <option value="all">All Brands</option>
                    {brands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by body style"
                    value={filters.bodyStyle}
                    onChange={(e) =>
                      updateFilterAndRecord((f) => ({ ...f, bodyStyle: e.target.value }))
                    }
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-100"
                  >
                    <option value="all">All Body Styles</option>
                    {bodyStyles.map((bs) => (
                      <option key={bs} value={bs}>
                        {bs}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by powertrain"
                    value={filters.powertrainFilter}
                    onChange={(e) =>
                      updateFilterAndRecord((f) => ({
                        ...f,
                        powertrainFilter: e.target.value as PowertrainFilter,
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-100"
                  >
                    <option value="all">All Powertrains</option>
                    <option value="EV">EV (Pure Electric)</option>
                    <option value="PHEV">PHEV (Plug-in Hybrid)</option>
                    <option value="HEV">HEV (Hybrid)</option>
                    <option value="ICE-Petrol">ICE · Petrol</option>
                    <option value="ICE-Diesel">ICE · Diesel</option>
                  </select>

                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 cursor-pointer select-none text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={filters.nurburgringOnly}
                      onChange={(e) =>
                        updateFilterAndRecord((f) => ({
                          ...f,
                          nurburgringOnly: e.target.checked,
                        }))
                      }
                      className="accent-[#C93B2B] dark:accent-[#EF5340]"
                    />
                    <span>Nürburgring Times</span>
                  </label>

                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 cursor-pointer select-none text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={filters.modifiedOnly}
                      onChange={(e) =>
                        updateFilterAndRecord((f) => ({
                          ...f,
                          modifiedOnly: e.target.checked,
                        }))
                      }
                      className="accent-[#C93B2B] dark:accent-[#EF5340]"
                    />
                    <span>Modified Builds</span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    aria-expanded={showAdvancedSpecs}
                    onClick={() => setShowAdvancedSpecs((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      showAdvancedSpecs || activeAdvancedCount > 0
                        ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340]'
                        : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>
                      Advanced Specs{activeAdvancedCount > 0 ? ` (${activeAdvancedCount})` : ''}
                    </span>
                    {showAdvancedSpecs ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <select
                    aria-label="Sort vehicles"
                    value={filters.sortBy}
                    onChange={(e) =>
                      updateFilterAndRecord((f) => ({
                        ...f,
                        sortBy: e.target.value as DirectoryFilters['sortBy'],
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-100 font-medium"
                  >
                    <option value="featured">Sort: Featured SA Stock</option>
                    <option value="compatibility-desc">Sort: Best Profile Match</option>
                    <option value="sales-desc">Monthly SA Sales Volume</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="power-desc">Highest Power (kW)</option>
                    <option value="zero-to-100-asc">Fastest 0-100 km/h</option>
                    <option value="reliability-desc">Highest Reliability</option>
                    <option value="nurburgring-asc">Fastest Nürburgring Lap</option>
                  </select>

                  <button
                    type="button"
                    disabled={filteredVehicles.length === 0}
                    onClick={() =>
                      triggerFileDownload(
                        vehiclesToCsv(filteredVehicles),
                        'autospec-sa-results.csv',
                        'text/csv;charset=utf-8;'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0E14] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    type="button"
                    disabled={filteredVehicles.length === 0}
                    onClick={() =>
                      triggerFileDownload(
                        vehiclesToPdfBytes(filteredVehicles),
                        'autospec-sa-results.pdf',
                        'application/pdf'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-40 font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Export PDF</span>
                  </button>

                  <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {filteredVehicles.length} results
                  </span>
                </div>
              </div>

              {/* Dealership Page Stock Sync & Listing URL Importer */}
              <DealershipPullPanel
                pulledListings={dealershipListings}
                onAddOrReplaceFeedListings={(listings) =>
                  setDealershipListings((prev) => {
                    const customUrls = prev.filter(
                      (item) => item.listingOrigin === 'dealership-url'
                    );
                    return [...listings, ...customUrls];
                  })
                }
                onAddSingleListing={(listing) =>
                  setDealershipListings((prev) => [
                    listing,
                    ...prev.filter((item) => item.id !== listing.id),
                  ])
                }
                onClearPulledListings={() => setDealershipListings([])}
                onInspectListing={(listing) => openVehicleModal(listing, 'overview')}
              />

              {/* Synchronized Directory Year-Range Slider */}
              <YearRangeSlider
                testIdPrefix="dir-year"
                yearMin={filters.yearMin}
                yearMax={filters.yearMax}
                yearFilterMode={filters.yearFilterMode}
                onChange={({ yearMin, yearMax, yearFilterMode }) =>
                  updateFilterAndRecord((f) => ({
                    ...f,
                    yearMin,
                    yearMax,
                    yearFilterMode,
                  }))
                }
              />

              {/* Expandable Advanced Mechanical & Ownership Spec Filters */}
              {showAdvancedSpecs && (
                <div
                  aria-label="Advanced specification filters"
                  className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs"
                >
                  <div>
                    <label
                      htmlFor="adv-max-price"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Max Price (ZAR)
                    </label>
                    <select
                      id="adv-max-price"
                      value={filters.maxPriceZar ?? ''}
                      onChange={(e) =>
                        updateFilterAndRecord((f) => ({
                          ...f,
                          maxPriceZar: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                    >
                      <option value="">Any Budget</option>
                      <option value="500000">Up to R 500 000</option>
                      <option value="900000">Up to R 900 000</option>
                      <option value="1500000">Up to R 1 500 000</option>
                      <option value="2500000">Up to R 2 500 000</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="adv-min-power"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Min Power Output (kW)
                    </label>
                    <select
                      id="adv-min-power"
                      value={filters.minPowerKw ?? ''}
                      onChange={(e) =>
                        updateFilterAndRecord((f) => ({
                          ...f,
                          minPowerKw: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                    >
                      <option value="">Any Output</option>
                      <option value="100">100+ kW (134+ hp)</option>
                      <option value="150">150+ kW (201+ hp)</option>
                      <option value="200">200+ kW (268+ hp)</option>
                      <option value="350">350+ kW (469+ hp)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="adv-zero-to-100"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      0-100 km/h Acceleration
                    </label>
                    <select
                      id="adv-zero-to-100"
                      value={filters.maxZeroTo100Sec ?? ''}
                      onChange={(e) =>
                        updateFilterAndRecord((f) => ({
                          ...f,
                          maxZeroTo100Sec: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                    >
                      <option value="">Any Sprint Time</option>
                      <option value="3.6">3.6s or faster</option>
                      <option value="5.5">5.5s or faster</option>
                      <option value="7.5">7.5s or faster</option>
                      <option value="10.0">10.0s or faster</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="adv-drivetrain"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Drivetrain
                    </label>
                    <select
                      id="adv-drivetrain"
                      value={filters.drivetrainFilter}
                      onChange={(e) =>
                        updateFilterAndRecord((f) => ({
                          ...f,
                          drivetrainFilter: e.target.value as DrivetrainFilter,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                    >
                      <option value="all">All Drivetrains</option>
                      <option value="fwd">Front-Wheel Drive (FWD)</option>
                      <option value="rwd">Rear-Wheel Drive (RWD)</option>
                      <option value="awd">AWD / 4x4 / 4Motion</option>
                      <option value="moto">Chain / Cardan Shaft (Bikes)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="adv-gearbox"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Gearbox Type
                    </label>
                    <select
                      id="adv-gearbox"
                      value={filters.gearboxFilter}
                      onChange={(e) =>
                        updateFilterAndRecord((f) => ({
                          ...f,
                          gearboxFilter: e.target.value as GearboxFilter,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                    >
                      <option value="all">All Transmissions</option>
                      <option value="dct">Dual-Clutch (DSG / PDK)</option>
                      <option value="auto">Torque-Converter / e-CVT</option>
                      <option value="manual">Manual</option>
                      <option value="sequential">6-Speed Sequential (Bikes)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="adv-brakes"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Brake Supplier
                    </label>
                    <select
                      id="adv-brakes"
                      value={filters.brakeSupplier}
                      onChange={(e) =>
                        updateFilterAndRecord((f) => ({
                          ...f,
                          brakeSupplier: e.target.value,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                    >
                      <option value="all">All Brake Suppliers</option>
                      <option value="Brembo">Brembo</option>
                      <option value="Advics">Advics / Sumitomo</option>
                      <option value="TRW">TRW / Continental</option>
                      <option value="Bosch">Bosch / Nissin</option>
                      <option value="Racingline">Racingline / Alcon</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="adv-capacity"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Engine Capacity
                    </label>
                    <select
                      id="adv-capacity"
                      value={filters.capacityBand}
                      onChange={(e) =>
                        updateFilterAndRecord((f) => ({
                          ...f,
                          capacityBand: e.target.value as CapacityBandFilter,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                    >
                      <option value="all">Any Capacity</option>
                      <option value="under-1500">Up to 1,500 cc</option>
                      <option value="1501-2000">1,501 - 2,000 cc</option>
                      <option value="2001-3000">2,001 - 3,000 cc</option>
                      <option value="over-3000">Over 3,000 cc</option>
                    </select>
                  </div>

                    <div>
                      <label
                        htmlFor="adv-generation"
                        className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                      >
                        Model Generation
                      </label>
                      <select
                        id="adv-generation"
                        value={filters.generationFilter}
                        onChange={(e) =>
                          updateFilterAndRecord((f) => ({
                            ...f,
                            generationFilter: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                      >
                        <option value="all">All Generations</option>
                        {generations.map((gen) => (
                          <option key={gen} value={gen}>
                            {gen}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="adv-parent-company"
                        className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                      >
                        Parent Company Group
                      </label>
                      <select
                        id="adv-parent-company"
                        value={filters.parentCompanyFilter}
                        onChange={(e) =>
                          updateFilterAndRecord((f) => ({
                            ...f,
                            parentCompanyFilter: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                      >
                        <option value="all">All Parent Groups</option>
                        {parentCompanies.map((pc) => (
                          <option key={pc} value={pc}>
                            {pc}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-2 flex flex-col justify-end gap-2">
                      <YearRangeSlider
                        testIdPrefix="adv-year"
                        yearMin={filters.yearMin}
                        yearMax={filters.yearMax}
                        yearFilterMode={filters.yearFilterMode}
                        onChange={({ yearMin, yearMax, yearFilterMode }) =>
                          updateFilterAndRecord((f) => ({
                            ...f,
                            yearMin,
                            yearMax,
                            yearFilterMode,
                          }))
                        }
                      />
                    </div>

                  <div className="flex items-end justify-between gap-2">
                    <div className="flex-1">
                      <label
                        htmlFor="adv-reliability"
                        className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                      >
                        Min Reliability
                      </label>
                      <select
                        id="adv-reliability"
                        value={filters.minReliability ?? ''}
                        onChange={(e) =>
                          updateFilterAndRecord((f) => ({
                            ...f,
                            minReliability: e.target.value ? Number(e.target.value) : null,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                      >
                        <option value="">Any Rating</option>
                        <option value="4.0">4.0+ / 5.0</option>
                        <option value="4.5">4.5+ / 5.0</option>
                        <option value="4.8">4.8+ / 5.0</option>
                      </select>
                    </div>

                    {activeAdvancedCount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setFilters((f) => ({
                            ...f,
                            maxPriceZar: null,
                            minPowerKw: null,
                            maxZeroTo100Sec: null,
                            drivetrainFilter: 'all',
                            gearboxFilter: 'all',
                            brakeSupplier: 'all',
                            minReliability: null,
                            capacityBand: 'all',
                            generationFilter: 'all',
                            parentCompanyFilter: 'all',
                            yearMin: YEAR_RANGE_BOUNDS.min,
                            yearMax: YEAR_RANGE_BOUNDS.max,
                            yearFilterMode: 'listing-year',
                          }))
                        }
                        className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Clear Specs
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* Active Filter Chips Strip & Results Summary */}
            <div
              id="directory-listings"
              data-testid="filter-status-summary-bar"
              className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-3 sm:p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" />
                    <span>Directory Listings</span>
                  </span>
                  <span
                    data-testid="directory-match-counter"
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800 font-mono font-medium text-slate-700 dark:text-slate-300 tabular-nums"
                  >
                    {filteredVehicles.length} of {allVehicles.length} models
                  </span>
                  {activeFilterChips.length > 0 && (
                    <span className="text-slate-500 dark:text-slate-400">
                      ({activeFilterChips.length} active {activeFilterChips.length === 1 ? 'filter' : 'filters'})
                    </span>
                  )}
                </div>

                {activeFilterChips.length > 0 && (
                  <button
                    type="button"
                    data-testid="clear-all-filters-btn"
                    onClick={handleResetAllFilters}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3 h-3 text-[#C93B2B] dark:text-[#EF5340]" />
                    <span>Reset All Filters</span>
                  </button>
                )}
              </div>

              {activeFilterChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium shrink-0">Filtering by:</span>
                  {activeFilterChips.map((chip) => (
                    <span
                      key={chip.id}
                      data-testid={`active-chip-${chip.id}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-[#0B0E14] border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium shadow-2xs"
                    >
                      <span>{chip.label}</span>
                      <button
                        type="button"
                        onClick={chip.onRemove}
                        aria-label={`Remove filter: ${chip.label}`}
                        className="text-slate-400 hover:text-[#C93B2B] dark:hover:text-[#EF5340] cursor-pointer p-0.5 rounded transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Results Grid or Calm Quick-Scroll Stream */}
            {filteredVehicles.length === 0 ? (
              <div
                data-testid="no-results-state"
                className="border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center bg-white dark:bg-[#131822] space-y-3"
              >
                <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                  No South African listings match your active filters.
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Try clearing your search query or resetting category, powertrain, and Nürburgring filters.
                </p>
                <button
                  type="button"
                  data-testid="no-results-reset-btn"
                  onClick={handleResetAllFilters}
                  className="px-4 py-2 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:bg-[#a82e20] transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div id="vehicle-directory-results" className="space-y-6">
                {persona === 'calm' ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs">
                      <div className="text-emerald-800 dark:text-emerald-200 font-medium">
                        Calm Quick-Scroll Feed Active · Showing 1 focused overview card per row
                      </div>
                      <button
                        type="button"
                        onClick={() => setPersona('everyday')}
                        className="font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                      >
                        Switch to 3-Column Grid →
                      </button>
                    </div>
                    <CalmQuickScrollFeed
                      vehicles={filteredVehicles}
                      unitSystem={unitSystem}
                      onInspectVehicle={(v) => openVehicleModal(v, 'overview')}
                      onCompareToggle={handleToggleCompare}
                      compareIds={compareIds}
                    />
                  </div>
                ) : (
                  <section
                    aria-label="Vehicle directory results"
                    data-testid="vehicle-grid"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    {filteredVehicles.map((vehicle) => (
                      <VehicleCard
                        key={vehicle.id}
                        vehicle={vehicle}
                        persona={persona}
                        unitSystem={unitSystem}
                        isCompared={compareIds.includes(vehicle.id)}
                        isSaved={savedIds.includes(vehicle.id)}
                        compatibility={compatibilityMap[vehicle.id]}
                        showCompatibility={onboardingProfile.completed}
                        annualKmEstimate={onboardingProfile.monthlyKm * 12}
                        onSelect={(v, initialTab) => openVehicleModal(v, initialTab)}
                        onQuickView={(v) => setQuickViewVehicle(v)}
                        onToggleCompare={handleToggleCompare}
                        onToggleSave={handleToggleSave}
                      />
                    ))}
                  </section>
                )}
              </div>
            )}

            {/* South African Track Day Locator on Directory Page (Kyalami, Zwartkops, Killarney, Aldo Scribante) */}
            <DirectoryTrackDayLocatorSection
              onOpenEventsPage={() => {
                setActiveSection('events');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Monthly South African Car & Motorbike Sales Snapshot */}
            <MonthlySalesPanel
              vehicles={SA_VEHICLES}
              isSortedBySales={filters.sortBy === 'sales-desc'}
              onSelectVehicle={(v) => openVehicleModal(v, 'overview')}
              onSortBySales={() => {
                updateFilterAndRecord((f) => ({
                  ...f,
                  sortBy: f.sortBy === 'sales-desc' ? 'featured' : 'sales-desc',
                }));
                searchBarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

            {/* Dedicated New SA Showroom Vehicles Section (December 2026) */}
            <NewVehiclesSection
              vehicles={newShowroomVehicles}
              savedIds={savedIds}
              onSelect={(v, initialTab) => openVehicleModal(v, initialTab)}
              onToggleSave={handleToggleSave}
              onFilterAllNew={() => {
                updateFilterAndRecord(() => ({
                  ...DEFAULT_FILTERS,
                  listingType: 'new',
                }));
                searchBarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

            {/* Upcoming SA Vehicle Launches Pipeline */}
            <UpcomingLaunchesSection
              launches={UPCOMING_LAUNCHES}
              watchedIds={watchedLaunchIds}
              onToggleWatch={handleToggleWatchLaunch}
            />

            {/* Automotive News & Insights Section on Homepage */}
            <section
              data-testid="directory-blog-preview"
              aria-label="Automotive News & Insights"
              className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C93B2B] dark:text-[#EF5340]">
                    South African Market Editorial & Technical Deep-Dives
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Automotive News & Insights
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    Car trends, industry news, Highveld 95 RON dyno tuning analysis, 0-100-0 braking benchmarks, and Nürburgring telemetry briefings.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="directory-blog-view-all"
                  onClick={() => {
                    setBlogInitialPostId(null);
                    setActiveSection('blog');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Explore All Articles ({newsArticles.length}) →
                </button>
              </div>

              <div
                role="group"
                aria-label="Filter homepage news & insights by category"
                className="flex flex-wrap items-center gap-1.5 pt-1"
              >
                {SA_BLOG_CATEGORIES.map((cat) => {
                  const active = homepageNewsCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setHomepageNewsCategory(cat)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filterBlogPosts(newsArticles, homepageNewsCategory, '')
                  .slice(0, 3)
                  .map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      data-testid={`directory-blog-card-${post.id}`}
                      onClick={() => {
                        setBlogInitialPostId(post.id);
                        setActiveSection('blog');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="group text-left rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] overflow-hidden hover:border-[#C93B2B] dark:hover:border-[#EF5340] transition-colors cursor-pointer flex flex-col"
                    >
                      <div className="aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                        <img
                          src={post.coverImageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {post.category} · {post.readTimeMinutes} min read
                          </div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug group-hover:text-[#C93B2B] dark:group-hover:text-[#EF5340] line-clamp-2">
                            {post.title}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                            {post.excerpt}
                          </p>
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-1 flex items-center justify-between">
                          <span>{post.author} · {post.publishedDate}</span>
                          <span className="font-sans font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                            Read →
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            </section>

            {/* Request a Feature Form & Provide Feedback Form on Homepage */}
            <FeatureRequestAndFeedbackPanel
              vehicles={allVehicles}
              activePersona={persona}
            />
          </>
        )}

        {activeSection === 'events' && (
          <EventsPageView
            vehicles={allVehicles}
            onInspectVehicle={(v, initialTab) => openVehicleModal(v, initialTab)}
          />
        )}

        {activeSection === 'saved' && (
          <SavedWatchlistView
            savedVehicles={savedVehicles}
            watchedLaunches={watchedLaunches}
            persona={persona}
            compareIds={compareIds}
            compatibilityMap={compatibilityMap}
            showCompatibility={onboardingProfile.completed}
            annualKmEstimate={onboardingProfile.monthlyKm * 12}
            onSelectVehicle={(v, initialTab) => openVehicleModal(v, initialTab)}
            onQuickView={(v) => setQuickViewVehicle(v)}
            onToggleCompare={handleToggleCompare}
            onToggleSave={handleToggleSave}
            onClearAllSaved={() => {
              setSavedIds([]);
              setWatchedLaunchIds([]);
            }}
            onToggleWatchLaunch={handleToggleWatchLaunch}
            onCompareFirstTwo={(ids) => {
              setCompareIds(ids);
              setActiveSection('compare');
            }}
            onBrowseDirectory={() => setActiveSection('directory')}
          />
        )}

        {activeSection === 'my-garage' && (
          <MyGarageView
            allVehicles={allVehicles}
            ownedCars={myGarageCars}
            onAddCar={(car) => setMyGarageCars((prev) => [car, ...prev])}
            onUpdateCar={(updated) =>
              setMyGarageCars((prev) =>
                prev.map((item) => (item.id === updated.id ? updated : item))
              )
            }
            onRemoveCar={(id) =>
              setMyGarageCars((prev) => prev.filter((item) => item.id !== id))
            }
            onInspectVehicle={(v, initialTab) => openVehicleModal(v, initialTab)}
          />
        )}

        {activeSection === 'compare' && (
          <CompareView
            selectedIds={compareIds}
            onChangeIds={setCompareIds}
            initialMode="vehicles"
            profile={onboardingProfile}
            onInspectVehicle={(v, initialTab) => openVehicleModal(v, initialTab)}
          />
        )}

        {activeSection === 'upgrades' && (
          <VehicleUpgradeRoadmapPanel
            standaloneWorkspace
            vehicle={
              allVehicles.find((v) => v.id === upgradeVehicleId) ??
              allVehicles.find((v) => v.category === 'car') ??
              allVehicles[0]
            }
            allVehicles={allVehicles}
            onSelectVehicle={(v) => setUpgradeVehicleId(v.id)}
            onInspectVehicleModal={(v) => openVehicleModal(v, 'overview')}
            unitSystem={unitSystem}
          />
        )}

        {activeSection === 'quiz' && (
          <EnthusiastQuizView
            vehicles={allVehicles}
            onInspectVehicle={(v) => openVehicleModal(v, 'overview')}
          />
        )}

        {activeSection === 'finance' && (
          <FinanceCalculatorView
            initialVehicleId={financeVehicleId}
            onInspectVehicle={(v) => openVehicleModal(v, 'overview')}
          />
        )}

        {activeSection === 'brands' && (
          <CompareView
            selectedIds={compareIds}
            onChangeIds={setCompareIds}
            initialMode="brands"
            onInspectVehicle={(v, initialTab) => openVehicleModal(v, initialTab)}
          />
        )}

        {activeSection === 'resale' && (
          <ResaleCalculatorView initialVehicleId={resaleVehicleId} />
        )}

        {activeSection === 'friends' && (
          <FriendRecommendView
            initialVehicleId={friendSpotVehicleId}
            savedHistory={friendRecs}
            onSaveRecommendation={(rec) => setFriendRecs((prev) => [rec, ...prev])}
            onDeleteRecommendation={(id) =>
              setFriendRecs((prev) => prev.filter((item) => item.id !== id))
            }
            onInspectVehicle={(v) => openVehicleModal(v, 'overview')}
          />
        )}

        {activeSection === 'garage' && (
          <DreamGarageView
            roadmap={dreamGarageRoadmap}
            onUpdateRoadmap={setDreamGarageRoadmap}
            onInspectVehicle={(v) => openVehicleModal(v, 'overview')}
          />
        )}

        {activeSection === 'archive' && <HistoricalArchiveView />}

        {activeSection === 'blog' && (
          <BlogSectionView
            posts={newsArticles}
            vehicles={allVehicles}
            initialPostId={blogInitialPostId}
            onInspectVehicle={(v, initialTab) => openVehicleModal(v, initialTab)}
          />
        )}

        {activeSection === 'feedback' && (
          <FeatureRequestAndFeedbackPanel
            vehicles={allVehicles}
            activePersona={persona}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E121A] py-6 pb-24 md:pb-6 mt-10 sm:mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            AutoSpec SA · South African Automotive &amp; Motorcycle Specification Directory (ZAR incl. VAT)
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => setActiveSection('directory')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Directory
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSection('events');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              SA Events
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('saved')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Saved Watchlist
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('my-garage')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              My Garage
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSection('upgrades');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Upgrade Roadmap
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSection('quiz');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Enthusiast Quiz
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('finance')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Finance Calculator
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('resale')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Resale Calculator
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('friends')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Friend Match
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('garage')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Dream Garage
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('archive')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Historical Archive
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('brands')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              SA Brand Index
            </button>
            <button
              type="button"
              onClick={() => {
                setBlogInitialPostId(null);
                setActiveSection('blog');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Editorial Blog
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSection('feedback');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Request Feature & Feedback
            </button>
          </div>
        </div>
      </footer>

      {selectedVehicle && (
        <VehicleDetailModal
          vehicle={selectedVehicle}
          allVehicles={allVehicles}
          persona={persona}
          unitSystem={unitSystem}
          onUnitSystemChange={setUnitSystem}
          initialTab={modalInitialTab}
          initialTrimId={modalInitialTrimId}
          profileMonthlyKm={onboardingProfile.monthlyKm}
          profile={onboardingProfile}
          compatibility={compatibilityMap[selectedVehicle.id]}
          showCompatibility={onboardingProfile.completed}
          isSaved={savedIds.includes(selectedVehicle.id)}
          isInDreamGarage={dreamGarageRoadmap.milestones.some(
            (m) => m.vehicleId === selectedVehicle.id
          )}
          isOwnedInMyGarage={myGarageCars.some(
            (c) => c.vehicleId === selectedVehicle.id
          )}
          recallFocusNonce={recallFocusNonce}
          onToggleSave={handleToggleSave}
          onAddToDreamGarage={handleAddToDreamGarageFromVehicle}
          onAddToMyGarage={handleAddToMyGarageFromVehicle}
          onOpenFriendRecommend={handleOpenFriendRecommendFromVehicle}
          onPersonaChange={setPersona}
          onClose={() => {
            setSelectedVehicle(null);
            setModalInitialTab(undefined);
            setModalInitialTrimId(undefined);
            setRecallToastDismissed(false);
            setRecallFocusNonce(0);
          }}
          onOpenResale={handleOpenResaleFromVehicle}
          onOpenFinance={handleOpenFinanceFromVehicle}
          onSelectVehicle={(nextVehicle) => openVehicleModal(nextVehicle, 'overview')}
        />
      )}

      {quickViewVehicle && (
        <VehicleQuickViewModal
          vehicle={quickViewVehicle}
          allVehicles={allVehicles}
          persona={persona}
          unitSystem={unitSystem}
          compareIds={compareIds}
          isSaved={savedIds.includes(quickViewVehicle.id)}
          annualKmEstimate={onboardingProfile.monthlyKm * 12}
          onClose={() => setQuickViewVehicle(null)}
          onToggleCompare={handleToggleCompare}
          onCompareWithRival={(primaryId, rivalId) => {
            setCompareIds((prev) => ensureComparePair(prev, primaryId, rivalId, 4));
            setQuickViewVehicle(null);
            setActiveSection('compare');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onToggleSave={handleToggleSave}
          onOpenFullSpecs={(v, initialTab, trimId) => {
            setQuickViewVehicle(null);
            openVehicleModal(v, initialTab, trimId);
          }}
        />
      )}

      {selectedVehicle &&
        !recallToastDismissed &&
        selectedVehicleActiveRecalls.length > 0 && (
          <RecallToast
            vehicle={selectedVehicle}
            activeRecalls={selectedVehicleActiveRecalls}
            onViewDetails={() => {
              setRecallFocusNonce((n) => n + 1);
              setRecallToastDismissed(true);
            }}
            onDismiss={() => setRecallToastDismissed(true)}
          />
        )}
      <footer className="web-footer no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0E14] text-slate-600 dark:text-slate-400">
        <a
          href={BRAND_CONFIG.makerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-slate-900 dark:text-slate-100 hover:underline"
        >
          {BRAND_CONFIG.makerAttribution}
        </a>{' '}
        | {BRAND_CONFIG.name} - {BRAND_CONFIG.tagline} | Zero-CDN Sovereign Static SPA
      </footer>

      <MobileBottomNav
        activeSection={activeSection}
        onNavigate={(section) => {
          if (section === 'blog') {
            setBlogInitialPostId(null);
          }
          setActiveSection(section);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        compareCount={compareIds.length}
        savedCount={savedVehicles.length + watchedLaunches.length}
        myGarageCount={myGarageCars.length}
        moreSheetOpen={mobileMoreSheetOpen}
        onSetMoreSheetOpen={setMobileMoreSheetOpen}
        hidden={Boolean(selectedVehicle || quickViewVehicle)}
      />
    </div>
  );
}
