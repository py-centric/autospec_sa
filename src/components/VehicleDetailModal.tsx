import { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  ShieldAlert,
  Wrench,
  Trophy,
  Gauge,
  CheckCircle2,
  AlertTriangle,
  Share2,
  FileText,
  Flag,
  Layers,
  Bookmark,
  Calculator,
  CalendarClock,
  Images,
  Building2,
  GitBranch,
  BarChart3,
  ArrowUpRight,
  MessageCircle,
  Printer,
  Compass,
  Users,
  BellRing,
  CarFront,
  Download,
  ExternalLink,
  Wind,
  GaugeCircle,
  Flame,
  Box,
  QrCode,
  Gavel,
  Scale,
} from 'lucide-react';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  DriverOnboardingProfile,
  VehicleListing,
  ViewPersona,
} from '../types/vehicle';
import {
  buildServiceReminderIcs,
  buildWebSharePayload,
  buildWhatsAppShareUrl,
  calculateOwnershipBreakdown,
  calculateProfileInsuranceEstimate,
  calculateSaLicenceFee,
  calculateServiceReminders,
  CompatibilityResult,
  computeTrimDeltas,
  computeTwoTrimDynoComparison,
  computeTyreMetricsBreakdown,
  DEFAULT_ONBOARDING_PROFILE,
  evaluateEhailingViability,
  formatEfficiency,
  formatPowertrainLabel,
  formatZar,
  getEffectivePrice,
  getEngineVariantOptions,
  getSameParentCompanyVehicles,
  getSharedPlatformDirectoryMatches,
  getSharedPlatformRecalls,
  getTrimTyreComparisonProfile,
  getVehicleUserRating,
} from '../utils/calculations';
import { computeStockVsRetunedDyno } from '../utils/dynoTuning';
import { getTrimRedlineRpm } from '../data/saBuyerFeatures';
import {
  formatGroundClearanceSummary,
  getVehicleGroundClearance,
} from '../data/saGroundClearance';
import {
  buildLapTelemetryPayload,
  fetchLapTelemetryFromApi,
  LapTelemetryPayload,
} from '../data/saLapTelemetry';
import type { NurburgringHistoricalLap } from '../data/saNurburgringHistory';
import { getPerformanceAndFuelTestMeta } from '../data/saPerformanceAndFuelMeta';
import { triggerFileDownload, vehicleDetailToPdfBytes } from '../utils/exports';
import { DynoChart } from './DynoChart';
import { ShareSpecPanel } from './ShareSpecPanel';
import { NurburgringTelemetryPanel } from './NurburgringTelemetryPanel';
import { MarketSentimentPanel } from './MarketSentimentPanel';
import { TranslucentStarRating } from './TranslucentStarRating';
import { TrimTyreComparisonSection } from './TrimTyreComparisonSection';
import { RecallsTabPanel } from './RecallsTabPanel';
import { BuyerFeaturesSpecSheet } from './BuyerFeaturesSpecSheet';
import { GroundClearanceOffroadCard } from './GroundClearanceOffroadCard';
import { EnthusiastTelemetryPanel } from './EnthusiastTelemetryPanel';
import { OtherTrackTimesPanel } from './OtherTrackTimesPanel';
import { SafetyRegionAirbagPanel } from './SafetyRegionAirbagPanel';
import { OwnerMaintenanceFluidsPanel } from './OwnerMaintenanceFluidsPanel';
import { TireGripLongevityRadarChart } from './TireGripLongevityRadarChart';
import { ChassisDrivabilityAndAlignmentPanel } from './ChassisDrivabilityAndAlignmentPanel';
import { TrackDayPitLanePrepPanel } from './TrackDayPitLanePrepPanel';
import { ParkingAndAutonomousPanel } from './ParkingAndAutonomousPanel';
import { getVehicleParkingAndAutonomousSpec } from '../data/saParkingAndAutonomousSpecs';
import { InsuranceEstimateSection } from './InsuranceEstimateSection';
import { VehicleTimelineTabPanel } from './VehicleTimelineTabPanel';
import { CabinDimensionsAndErgonomicsPanel } from './CabinDimensionsAndErgonomicsPanel';
import { InteriorUtilityAndComfortPanel } from './InteriorUtilityAndComfortPanel';
import { getCombinedVehicleAddons } from '../data/saInteriorUtilityAndComfortSpecs';
import { VehicleSafetyAndOccupancyPanel } from './VehicleSafetyAndOccupancyPanel';
import { VehicleUpgradeRoadmapPanel } from './VehicleUpgradeRoadmapPanel';
import { OemTyreComparisonSection } from './OemTyreComparisonSection';
import { MarketValueTrendSection } from './MarketValueTrendSection';
import { CommunityModsSection } from './CommunityModsSection';
import { FactoryExhaustAudioBar } from './FactoryExhaustAudioBar';
import { TrackDayLocatorSection } from './TrackDayLocatorSection';
import { FuelCostCalculatorSection } from './FuelCostCalculatorSection';
import { ServiceIntervalAndCentersPanel } from './ServiceIntervalAndCentersPanel';
import { VehicleQrCodePanel } from './VehicleQrCodePanel';
import { VehicleElementWeightsSection } from './VehicleElementWeightsSection';
import { OverviewTestDriveSection } from './OverviewTestDriveSection';
import { DealerEnquiryAndBidsPanel } from './DealerEnquiryAndBidsPanel';
import { VehiclePdfReportSheet } from './VehiclePdfReportSheet';
import {
  calculatePowerToWeight,
  computeVehicleDrivabilityScore,
  DEFAULT_UNIT_SYSTEM,
  formatDimensionMmUnit,
  formatDistanceKmUnit,
  formatEfficiencyWithUnits,
  formatPowerUnit,
  formatTorqueUnit,
  getChassisAlignmentAndBalance,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';

export type DetailTab =
  | 'overview'
  | 'technical-specs'
  | 'service-intervals'
  | 'upgrades'
  | 'timeline'
  | 'trims'
  | 'telemetry'
  | 'safety'
  | 'recalls'
  | 'reviews';

interface VehicleDetailModalProps {
  vehicle: VehicleListing;
  allVehicles?: VehicleListing[];
  persona: ViewPersona;
  unitSystem?: UnitSystemConfig;
  onUnitSystemChange?: (next: UnitSystemConfig) => void;
  initialTab?: DetailTab;
  initialTrimId?: string;
  profileMonthlyKm?: number;
  profile?: DriverOnboardingProfile;
  compatibility?: CompatibilityResult;
  showCompatibility?: boolean;
  isSaved?: boolean;
  isCompared?: boolean;
  compareCount?: number;
  isInDreamGarage?: boolean;
  isOwnedInMyGarage?: boolean;
  recallFocusNonce?: number;
  onToggleSave?: (vehicleId: string) => void;
  onToggleCompare?: (vehicleId: string) => void;
  onOpenCompare?: () => void;
  onAddToDreamGarage?: (vehicle: VehicleListing) => void;
  onAddToMyGarage?: (vehicle: VehicleListing) => void;
  onOpenFriendRecommend?: (vehicle: VehicleListing) => void;
  onPersonaChange: (p: ViewPersona) => void;
  onClose: () => void;
  onOpenResale: (vehicle: VehicleListing) => void;
  onOpenFinance?: (vehicle: VehicleListing) => void;
  onSelectVehicle?: (vehicle: VehicleListing) => void;
}

function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function VehicleDetailModal({
  vehicle,
  allVehicles,
  persona,
  unitSystem = DEFAULT_UNIT_SYSTEM,
  onUnitSystemChange,
  initialTab,
  initialTrimId,
  profileMonthlyKm = 1500,
  profile,
  compatibility,
  showCompatibility = false,
  isSaved = false,
  isCompared = false,
  compareCount = 0,
  isInDreamGarage = false,
  isOwnedInMyGarage = false,
  recallFocusNonce = 0,
  onToggleSave,
  onToggleCompare,
  onOpenCompare,
  onAddToDreamGarage,
  onAddToMyGarage,
  onOpenFriendRecommend,
  onPersonaChange,
  onClose,
  onOpenResale,
  onOpenFinance,
  onSelectVehicle,
}: VehicleDetailModalProps) {
  const catalogVehicles = allVehicles && allVehicles.length > 0 ? allVehicles : SA_VEHICLES;
  const drivabilityProfile = useMemo(
    () => computeVehicleDrivabilityScore(vehicle),
    [vehicle]
  );
  const chassisBalanceSpec = useMemo(
    () => getChassisAlignmentAndBalance(vehicle),
    [vehicle]
  );
  const modalPtw = useMemo(
    () =>
      calculatePowerToWeight(
        vehicle.powerKw,
        vehicle.powerHp,
        vehicle.performance.kerbWeightKg,
        unitSystem
      ),
    [vehicle.powerKw, vehicle.powerHp, vehicle.performance.kerbWeightKg, unitSystem]
  );
  const effectiveProfile = useMemo<DriverOnboardingProfile>(
    () => ({
      ...DEFAULT_ONBOARDING_PROFILE,
      ...(profile ?? {}),
      monthlyKm: profile?.monthlyKm ?? profileMonthlyKm,
    }),
    [profile, profileMonthlyKm]
  );
  const profileAnnualKm = Math.max(3000, Math.round(effectiveProfile.monthlyKm * 12));

  const resolveTrimIndex = (trimId?: string) => {
    if (!trimId) return 0;
    const idx = vehicle.trims.findIndex((t) => t.id === trimId);
    return idx >= 0 ? idx : 0;
  };

  const [activeTab, setActiveTab] = useState<DetailTab>(
    initialTab ?? (persona === 'enthusiast' ? 'telemetry' : 'overview')
  );
  const [baseTrimIdx, setBaseTrimIdx] = useState(() => resolveTrimIndex(initialTrimId));
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [showQrPanel, setShowQrPanel] = useState(false);
  const [showPdfReportPreview, setShowPdfReportPreview] = useState(false);
  const [showDealerEnquiryPanel, setShowDealerEnquiryPanel] = useState(false);
  const [dealerPanelMode, setDealerPanelMode] = useState<'enquiry' | 'bids'>('enquiry');
  const [nearestDealershipName, setNearestDealershipName] = useState<string>('');
  const modalBodyScrollRef = useRef<HTMLDivElement | null>(null);
  const [shareStatusNote, setShareStatusNote] = useState<string | null>(null);
  const [galleryViewOpen, setGalleryViewOpen] = useState(false);
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState<
    'all' | 'exterior' | 'interior'
  >('all');
  const [activeImageId, setActiveImageId] = useState<string>(
    () => vehicle.galleryImages[0]?.id ?? ''
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [annualKm, setAnnualKm] = useState<number>(profileAnnualKm);
  const [currentOdometerKm, setCurrentOdometerKm] = useState<number>(vehicle.mileageKm);
  const [lastServiceDateIso, setLastServiceDateIso] = useState<string>(() =>
    vehicle.mileageKm < 500 ? '2026-10-01' : '2026-04-15'
  );
  const [overlayVariants, setOverlayVariants] = useState<boolean>(false);
  const [overlayStockVsRetuned, setOverlayStockVsRetuned] = useState<boolean>(false);
  const [dynoTrimAId, setDynoTrimAId] = useState<string>(
    () => vehicle.trims[0]?.id ?? ''
  );
  const [dynoTrimBId, setDynoTrimBId] = useState<string>(
    () => vehicle.trims[1]?.id ?? vehicle.trims[0]?.id ?? ''
  );
  const [selectedTyreOptionId, setSelectedTyreOptionId] = useState<string | null>(null);
  const dynoSectionRef = useRef<HTMLElement | null>(null);
  const [activeLapTelemetry, setActiveLapTelemetry] = useState<LapTelemetryPayload | null>(null);
  const [telemetryLoadingLapId, setTelemetryLoadingLapId] = useState<string | null>(null);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);

  const variantInfo = useMemo(() => getEngineVariantOptions(vehicle), [vehicle]);
  const groundClearanceSpec = useMemo(
    () => getVehicleGroundClearance(vehicle),
    [vehicle]
  );
  const perfAndFuelMeta = useMemo(
    () => getPerformanceAndFuelTestMeta(vehicle),
    [vehicle]
  );
  const sameParentVehicles = useMemo(
    () => getSameParentCompanyVehicles(vehicle, catalogVehicles),
    [vehicle, catalogVehicles]
  );
  const sharedPlatformMatches = useMemo(
    () => getSharedPlatformDirectoryMatches(vehicle, catalogVehicles),
    [vehicle, catalogVehicles]
  );

  const filteredGalleryImages = useMemo(() => {
    if (galleryCategoryFilter === 'all') return vehicle.galleryImages;
    return vehicle.galleryImages.filter((img) => img.category === galleryCategoryFilter);
  }, [vehicle.galleryImages, galleryCategoryFilter]);

  const activeGalleryImage =
    filteredGalleryImages.find((img) => img.id === activeImageId) ??
    vehicle.galleryImages.find((img) => img.id === activeImageId) ??
    filteredGalleryImages[0] ??
    vehicle.galleryImages[0];

  useEffect(() => {
    setSelectedAddonIds([]);
    setBaseTrimIdx(resolveTrimIndex(initialTrimId));
    setOverlayVariants(false);
    setOverlayStockVsRetuned(false);
    setDynoTrimAId(vehicle.trims[0]?.id ?? '');
    setDynoTrimBId(vehicle.trims[1]?.id ?? vehicle.trims[0]?.id ?? '');
    setGalleryCategoryFilter('all');
    setActiveImageId(vehicle.galleryImages[0]?.id ?? '');
    setCurrentOdometerKm(vehicle.mileageKm);
    setLastServiceDateIso(vehicle.mileageKm < 500 ? '2026-10-01' : '2026-04-15');
    setSelectedTyreOptionId(null);
    setActiveLapTelemetry(null);
    setTelemetryLoadingLapId(null);
    setTelemetryError(null);
    setShowQrPanel(false);
    setShowPdfReportPreview(false);
    setShowDealerEnquiryPanel(false);
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [vehicle.id, initialTab, initialTrimId, vehicle.trims, vehicle.galleryImages, vehicle.mileageKm]);

  const handleSyncActiveLapTelemetry = (lap: NurburgringHistoricalLap) => {
    setActiveLapTelemetry((prev) => {
      if (!prev || prev.lapId !== lap.id) return prev;
      return {
        ...prev,
        surfaceCondition: lap.surfaceCondition,
        tirePressureLog: lap.tirePressureLog ?? prev.tirePressureLog,
        serviceHistory: lap.serviceHistory ?? prev.serviceHistory,
      };
    });
  };

  const handleToggleLapTelemetry = async (lap: NurburgringHistoricalLap) => {
    if (activeLapTelemetry?.lapId === lap.id) {
      setActiveLapTelemetry(null);
      setTelemetryError(null);
      return;
    }
    setTelemetryLoadingLapId(lap.id);
    setTelemetryError(null);
    try {
      if (lap.id.startsWith('user-lap-')) {
        const clientPayload = buildLapTelemetryPayload(vehicle, lap);
        setActiveLapTelemetry(clientPayload);
      } else {
        const payload = await fetchLapTelemetryFromApi(vehicle.id, lap.id);
        setActiveLapTelemetry({
          ...payload,
          surfaceCondition: lap.surfaceCondition,
          tirePressureLog: lap.tirePressureLog ?? payload.tirePressureLog,
          serviceHistory: lap.serviceHistory ?? payload.serviceHistory,
        });
      }
    } catch (err) {
      setTelemetryError(
        err instanceof Error ? err.message : 'Failed to load lap telemetry trace.'
      );
    } finally {
      setTelemetryLoadingLapId(null);
    }
  };

  useEffect(() => {
    setAnnualKm(profileAnnualKm);
  }, [profileAnnualKm]);

  useEffect(() => {
    if (recallFocusNonce > 0) {
      setActiveTab('recalls');
      window.setTimeout(() => {
        document
          .querySelector('[data-testid="official-sa-recalls"]')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [recallFocusNonce]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const effectivePrice = getEffectivePrice(vehicle);
  const referenceTrim = vehicle.trims[baseTrimIdx] ?? vehicle.trims[0];
  const parkingAndAutonomousSpec = useMemo(
    () => getVehicleParkingAndAutonomousSpec(vehicle, referenceTrim?.id),
    [vehicle, referenceTrim?.id]
  );
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://autospec.co.za';
  const webSharePayload = useMemo(
    () => buildWebSharePayload(vehicle, persona, origin),
    [vehicle, persona, origin]
  );
  const whatsappShareUrl = useMemo(
    () => buildWhatsAppShareUrl(webSharePayload),
    [webSharePayload]
  );

  const handleQuickWebShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(webSharePayload);
        setShareStatusNote('Shared via system share sheet.');
        window.setTimeout(() => setShareStatusNote(null), 2600);
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          return;
        }
      }
    }
    setShowSharePanel(true);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(
          `${webSharePayload.text} ${webSharePayload.url}`
        );
        setShareStatusNote('Message copied - choose WhatsApp or customize below.');
        window.setTimeout(() => setShareStatusNote(null), 3200);
      } catch {
        setShareStatusNote('Customize and send via WhatsApp below.');
        window.setTimeout(() => setShareStatusNote(null), 3200);
      }
    }
  };

  const trimTyreProfile = useMemo(
    () => getTrimTyreComparisonProfile(vehicle, referenceTrim?.id),
    [vehicle, referenceTrim?.id]
  );

  const activeTyreOption = useMemo(
    () =>
      trimTyreProfile.options.find((opt) => opt.id === selectedTyreOptionId) ??
      trimTyreProfile.options.find((opt) => opt.tier === 'Standard OEM') ??
      trimTyreProfile.options[0],
    [trimTyreProfile, selectedTyreOptionId]
  );

  const standardTyreOption = useMemo(
    () =>
      trimTyreProfile.options.find((opt) => opt.tier === 'Standard OEM') ??
      trimTyreProfile.options[0],
    [trimTyreProfile]
  );

  const activeTyreMetrics = useMemo(
    () =>
      activeTyreOption
        ? computeTyreMetricsBreakdown(
            activeTyreOption,
            trimTyreProfile.isStaggered,
            vehicle.category === 'motorbike'
          )
        : null,
    [activeTyreOption, trimTyreProfile.isStaggered, vehicle.category]
  );

  const activeFrontSize = activeTyreOption?.frontSize ?? standardTyreOption?.frontSize ?? vehicle.stockTyres.sizeSummary;
  const activeRearSize = activeTyreOption?.rearSize ?? standardTyreOption?.rearSize ?? vehicle.stockTyres.sizeSummary;
  const formatOptName = (opt?: { brand: string; model: string }) =>
    opt ? `${opt.brand} ${opt.model}` : vehicle.stockTyres.brandAndModel;
  const factoryFitmentTyreLabel = formatOptName(standardTyreOption);
  const aftermarketTyreVariantsLabel = useMemo(() => {
    const optionalList = trimTyreProfile.options
      .filter((opt) => opt.tier !== 'Standard OEM')
      .map((opt) => `${opt.brand} ${opt.model}`);
    return optionalList.length > 0
      ? optionalList.join(' / ')
      : perfAndFuelMeta.accelTestTyreCompound;
  }, [trimTyreProfile.options, perfAndFuelMeta.accelTestTyreCompound]);

  const ownershipBreakdown = useMemo(
    () =>
      calculateOwnershipBreakdown(vehicle, {
        annualKm,
        ownershipYears: 5,
        selectedAddonIds,
        tyreOverride: activeTyreOption
          ? {
              replacementSetZar: activeTyreOption.avgReplacementSet4Zar,
              expectedLifeKm: activeTyreOption.expectedLifeKm,
            }
          : undefined,
      }),
    [vehicle, annualKm, selectedAddonIds, activeTyreOption]
  );

  const serviceReminderSchedule = useMemo(
    () =>
      calculateServiceReminders(vehicle, {
        annualKm,
        currentOdometerKm,
        lastServiceDateIso,
      }),
    [vehicle, annualKm, currentOdometerKm, lastServiceDateIso]
  );

  const userRating = useMemo(() => getVehicleUserRating(vehicle), [vehicle]);

  const saLicenceFee = useMemo(
    () => calculateSaLicenceFee(vehicle, effectiveProfile.province ?? 'Gauteng'),
    [vehicle, effectiveProfile.province]
  );

  const ehailingViability = useMemo(
    () => evaluateEhailingViability(vehicle),
    [vehicle]
  );

  const profileInsurance = useMemo(
    () => calculateProfileInsuranceEstimate(vehicle, effectiveProfile),
    [vehicle, effectiveProfile]
  );

  const sharedPlatformRecalls = useMemo(
    () => getSharedPlatformRecalls(vehicle, catalogVehicles),
    [vehicle, catalogVehicles]
  );

  const printDateLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-ZA', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
      }),
    []
  );

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const referenceTrimRedlineRpm = useMemo(
    () => getTrimRedlineRpm(vehicle, referenceTrim),
    [vehicle, referenceTrim]
  );

  const dynoTrimA = useMemo(
    () => vehicle.trims.find((t) => t.id === dynoTrimAId) ?? vehicle.trims[0],
    [vehicle.trims, dynoTrimAId]
  );

  const dynoTrimB = useMemo(
    () =>
      vehicle.trims.find((t) => t.id === dynoTrimBId) ??
      vehicle.trims[1] ??
      vehicle.trims[0],
    [vehicle.trims, dynoTrimBId]
  );

  const twoTrimDynoComparison = useMemo(() => {
    if (!dynoTrimA || !dynoTrimB) return null;
    return computeTwoTrimDynoComparison(
      {
        id: dynoTrimA.id,
        name: dynoTrimA.name,
        powerKw: dynoTrimA.powerKw,
        torqueNm: dynoTrimA.torqueNm,
        redlineRpm: getTrimRedlineRpm(vehicle, dynoTrimA),
      },
      {
        id: dynoTrimB.id,
        name: dynoTrimB.name,
        powerKw: dynoTrimB.powerKw,
        torqueNm: dynoTrimB.torqueNm,
        redlineRpm: getTrimRedlineRpm(vehicle, dynoTrimB),
      }
    );
  }, [vehicle, dynoTrimA, dynoTrimB]);

  const stockVsRetunedProfile = useMemo(
    () => computeStockVsRetunedDyno(vehicle, dynoTrimA ?? referenceTrim),
    [vehicle, dynoTrimA, referenceTrim]
  );

  const activeDynoSeries = useMemo(() => {
    if (overlayStockVsRetuned) {
      return [
        {
          id: `factory-stock-${stockVsRetunedProfile.trimId}`,
          label: `Factory Stock: ${stockVsRetunedProfile.trimName}`,
          curve: stockVsRetunedProfile.stockCurve,
          redlineRpm: stockVsRetunedProfile.stockRedlineRpm,
        },
        {
          id: `retuned-${stockVsRetunedProfile.trimId}`,
          label: `Re-Tuned (+${stockVsRetunedProfile.gainKw} kW / +${stockVsRetunedProfile.gainTorqueNm} Nm)`,
          curve: stockVsRetunedProfile.retunedCurve,
          redlineRpm: stockVsRetunedProfile.retunedRedlineRpm,
        },
      ];
    }

    if (!overlayVariants) {
      const baseRedline = getTrimRedlineRpm(vehicle, dynoTrimA ?? referenceTrim);
      return [
        {
          id: dynoTrimA?.id ?? vehicle.id,
          label: dynoTrimA ? dynoTrimA.name : `${vehicle.brand} ${vehicle.model}`,
          curve:
            dynoTrimA && dynoTrimA.torquePowerCurve.length > 0
              ? dynoTrimA.torquePowerCurve
              : vehicle.torquePowerCurve,
          redlineRpm: baseRedline,
        },
      ];
    }

    const seriesList = [];
    if (dynoTrimA) {
      seriesList.push({
        id: `trim-a-${dynoTrimA.id}`,
        label: `Trim A: ${dynoTrimA.name}`,
        curve:
          dynoTrimA.torquePowerCurve.length > 0
            ? dynoTrimA.torquePowerCurve
            : vehicle.torquePowerCurve,
        redlineRpm: getTrimRedlineRpm(vehicle, dynoTrimA),
      });
    }
    if (dynoTrimB && dynoTrimB.id !== dynoTrimA?.id) {
      seriesList.push({
        id: `trim-b-${dynoTrimB.id}`,
        label: `Trim B: ${dynoTrimB.name}`,
        curve:
          dynoTrimB.torquePowerCurve.length > 0
            ? dynoTrimB.torquePowerCurve
            : vehicle.torquePowerCurve,
        redlineRpm: getTrimRedlineRpm(vehicle, dynoTrimB),
      });
    } else if (dynoTrimA && vehicle.aftermarketSupport.stage1GainKw) {
      // Single-trim vehicles compare Stock Trim vs Stage 1 ECU benchmark overlay
      const gainKw = vehicle.aftermarketSupport.stage1GainKw;
      const gainNm = vehicle.aftermarketSupport.stage1GainNm ?? 35;
      const baseCurve =
        dynoTrimA.torquePowerCurve.length > 0
          ? dynoTrimA.torquePowerCurve
          : vehicle.torquePowerCurve;
      const kwScale = (dynoTrimA.powerKw + gainKw) / Math.max(1, dynoTrimA.powerKw);
      const nmScale = (dynoTrimA.torqueNm + gainNm) / Math.max(1, dynoTrimA.torqueNm);
      seriesList.push({
        id: `stage1-${dynoTrimA.id}`,
        label: `Stage 1 ECU Benchmark (+${gainKw} kW)`,
        curve: baseCurve.map((pt) => ({
          rpm: pt.rpm,
          powerKw: Math.round(pt.powerKw * kwScale),
          torqueNm: Math.round(pt.torqueNm * nmScale),
        })),
        redlineRpm: getTrimRedlineRpm(vehicle, dynoTrimA),
      });
    }
    return seriesList;
  }, [
    overlayStockVsRetuned,
    stockVsRetunedProfile,
    overlayVariants,
    vehicle,
    dynoTrimA,
    dynoTrimB,
    referenceTrim,
  ]);

  const tabs: Array<{ id: DetailTab; label: string }> = [
    { id: 'overview', label: 'Spec Sheet & Ownership' },
    { id: 'technical-specs', label: 'Technical Specs' },
    { id: 'service-intervals', label: 'Service Intervals' },
    { id: 'upgrades', label: 'Upgrades' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'trims', label: `Trim Differences (${vehicle.trims.length})` },
    {
      id: 'telemetry',
      label: vehicle.nurburgring ? 'Dyno, Nürburgring & Track' : 'Dyno, Brakes & Track',
    },
    { id: 'recalls', label: 'Recalls' },
    { id: 'safety', label: 'SA Safety & Issues' },
    { id: 'reviews', label: 'Sentiment & Reviews' },
  ];

  return (
    <div
      data-testid="vehicle-detail-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 p-0 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[1120px] h-[100dvh] sm:h-auto sm:max-h-[92vh] flex flex-col bg-white dark:bg-[#131822] border-0 sm:border border-slate-200 dark:border-slate-800 rounded-none sm:rounded-xl shadow-2xl overflow-hidden">
        {/* Modal Top Header (hidden on print where .print-only-header takes over) */}
        <div className="no-print shrink-0 px-3.5 sm:px-5 py-3 sm:py-3.5 border-b border-slate-200 dark:border-slate-800 space-y-2.5 sm:space-y-3 bg-slate-50 dark:bg-[#0E121A]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4">
            <div className="flex items-start justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                  <span>{vehicle.year}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {formatPowertrainLabel(vehicle)}
                  </span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{vehicle.bodyStyle}</span>
                  <span aria-hidden="true" className="mx-1.5 hidden sm:inline">·</span>
                  <span className="hidden sm:inline">{vehicle.dealerLocation}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-0.5">
                  <h2
                    id="vehicle-detail-title"
                    className="font-display text-lg sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight"
                  >
                    {vehicle.brand} {vehicle.model}
                  </h2>
                  {showCompatibility && compatibility && (
                    <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {compatibility.scorePct}% Match ({compatibility.tierLabel})
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close specification sheet"
                className="sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="no-print flex items-center justify-between sm:justify-end gap-2 shrink-0">
              {/* Persona Toggle Inside Detail Modal (Calm Summary | Everyday | Enthusiast) */}
              <div
                role="group"
                aria-label="Specification detail mode"
                className="flex items-center p-1 rounded-md bg-slate-200/80 dark:bg-[#1B2230] w-full sm:w-auto"
              >
                <button
                  type="button"
                  data-testid="modal-persona-calm"
                  onClick={() => onPersonaChange('calm')}
                  className={`flex-1 sm:flex-none min-h-[36px] px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    persona === 'calm'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Calm Summary
                </button>
                <button
                  type="button"
                  data-testid="modal-persona-everyday"
                  onClick={() => onPersonaChange('everyday')}
                  className={`flex-1 sm:flex-none min-h-[36px] px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    persona === 'everyday'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Everyday
                </button>
                <button
                  type="button"
                  data-testid="modal-persona-enthusiast"
                  onClick={() => onPersonaChange('enthusiast')}
                  className={`flex-1 sm:flex-none min-h-[36px] px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    persona === 'enthusiast'
                      ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Enthusiast
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close specification sheet"
                className="hidden sm:inline-flex min-h-[38px] min-w-[38px] items-center justify-center p-2 rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="no-print flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5">
            {onToggleSave && (
              <button
                type="button"
                data-testid="modal-save-btn"
                aria-pressed={isSaved}
                onClick={() => onToggleSave(vehicle.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  isSaved
                    ? 'border-amber-500/70 dark:border-amber-400/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                    : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            )}

            {onToggleCompare && (
              <button
                type="button"
                data-testid="modal-compare-toggle-btn"
                aria-pressed={isCompared}
                onClick={() => onToggleCompare(vehicle.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  isCompared
                    ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/20 text-[#C93B2B] dark:text-[#EF5340]'
                    : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isCompared ? 'In Compare' : 'Add to Compare'}</span>
              </button>
            )}

            {onOpenCompare && (
              <button
                type="button"
                data-testid="modal-open-compare-btn"
                onClick={() => {
                  if (!isCompared && onToggleCompare) {
                    onToggleCompare(vehicle.id);
                  }
                  onOpenCompare();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#5B21B6]/50 dark:border-[#7C3AED]/60 bg-[#5B21B6]/10 dark:bg-[#7C3AED]/20 text-[#5B21B6] dark:text-[#C4B5FD] hover:bg-[#5B21B6]/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Compare Now ({compareCount > 0 ? compareCount : 1})</span>
              </button>
            )}

            <button
              type="button"
              data-testid="modal-gallery-toggle"
              aria-pressed={galleryViewOpen}
              onClick={() => setGalleryViewOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                galleryViewOpen
                  ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Images className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {galleryViewOpen
                  ? 'Single View'
                  : `Gallery (${vehicle.galleryImages.length})`}
              </span>
            </button>

            <button
              type="button"
              data-testid="modal-web-share-btn"
              onClick={handleQuickWebShare}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp / Web Share</span>
            </button>

            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="modal-whatsapp-direct-link"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 whitespace-nowrap"
            >
              <span>Direct WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setShowSharePanel((prev) => !prev)}
              aria-expanded={showSharePanel}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Card</span>
            </button>

            <button
              type="button"
              data-testid="modal-print-btn"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Sheet</span>
            </button>

            {isSafeHttpUrl(vehicle.dealershipPageUrl) && (
              <a
                href={vehicle.dealershipPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="modal-dealership-page-link"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dealership Page</span>
              </a>
            )}

            <button
              type="button"
              data-testid="modal-enquire-dealer-btn"
              onClick={() => {
                setDealerPanelMode('enquiry');
                setShowDealerEnquiryPanel(true);
                setShowQrPanel(false);
                setShowSharePanel(false);
                modalBodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Enquire with Dealer</span>
            </button>

            <button
              type="button"
              data-testid="modal-dealer-bids-btn"
              onClick={() => {
                setDealerPanelMode('bids');
                setShowDealerEnquiryPanel(true);
                setShowQrPanel(false);
                setShowSharePanel(false);
                modalBodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#C93B2B]/50 dark:border-[#EF5340]/60 bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340] hover:bg-[#C93B2B]/20 cursor-pointer whitespace-nowrap"
            >
              <Gavel className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Dealer Bids</span>
            </button>

            <button
              type="button"
              data-testid="modal-qr-code-btn"
              aria-expanded={showQrPanel}
              onClick={() => {
                setShowQrPanel((prev) => !prev);
                setShowDealerEnquiryPanel(false);
                modalBodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                showQrPanel
                  ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
              <span>QR Share</span>
            </button>

            <button
              type="button"
              data-testid="modal-generate-pdf-report-btn"
              aria-pressed={showPdfReportPreview}
              onClick={() => {
                setShowPdfReportPreview(true);
                setShowQrPanel(false);
                setShowDealerEnquiryPanel(false);
                setShowSharePanel(false);
                modalBodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                if (typeof window !== 'undefined' && typeof window.print === 'function') {
                  window.requestAnimationFrame(() => {
                    window.print();
                  });
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Generate PDF Report</span>
            </button>

            <button
              type="button"
              onClick={() =>
                triggerFileDownload(
                  vehicleDetailToPdfBytes(vehicle),
                  `autospec-${vehicle.id}-spec.pdf`,
                  'application/pdf'
                )
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download PDF File</span>
            </button>
          </div>
        </div>

        {/* Detail Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Vehicle specification sections"
          className="no-print shrink-0 px-3.5 sm:px-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3.5 overflow-x-auto no-scrollbar bg-white dark:bg-[#131822]"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`detail-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] py-2.5 text-xs sm:text-[13px] font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#C93B2B] dark:border-[#EF5340] text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div
          ref={modalBodyScrollRef}
          className="spec-sheet-content p-3.5 sm:p-6 overflow-y-auto flex-1 space-y-5 pb-safe"
        >
          {/* Dealership & Workshop Print Masthead (hidden on screen, rendered on A4 print) */}
          <div data-testid="print-only-header" className="print-only-header">
            <div className="print-only-header-brand flex items-center gap-3">
              <svg
                width="34"
                height="34"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="AutoSpec SA Logo"
                className="print-only-header-logo shrink-0"
              >
                <rect width="36" height="36" rx="6" fill="#0F172A" />
                <path
                  d="M7 25L18 9L29 25H23.5L18 16.5L12.5 25H7Z"
                  fill="#EF5340"
                />
                <rect x="14.5" y="21.5" width="7" height="3.5" fill="#FFFFFF" />
              </svg>
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-slate-700 font-bold">
                  AutoSpec SA · Official Vehicle Specification Report
                </div>
                <div className="text-lg font-bold text-slate-950">
                  {vehicle.year} {vehicle.brand} {vehicle.model} ({vehicle.generation})
                </div>
              </div>
            </div>
            <div className="print-only-header-meta text-right text-xs font-mono text-slate-800">
              <div className="font-bold">Current Date: {printDateLabel}</div>
              <div>Listed Price: {formatZar(effectivePrice)}</div>
              <div>{vehicle.dealerLocation} · {persona.toUpperCase()} VIEW</div>
            </div>
          </div>

          {/* Formatted A4 Vehicle Specification PDF Report (hidden on screen unless previewed; rendered via index.css @media print) */}
          <VehiclePdfReportSheet
            vehicle={vehicle}
            activeTrim={referenceTrim}
            unitSystem={unitSystem}
            persona={persona}
            printDateLabel={printDateLabel}
            showScreenPreview={showPdfReportPreview}
            onCloseScreenPreview={() => setShowPdfReportPreview(false)}
            onTriggerPrint={() => {
              if (typeof window !== 'undefined' && typeof window.print === 'function') {
                window.print();
              }
            }}
          />

          <div className="print-screen-modal-body space-y-5">
          {shareStatusNote && (
            <div
              role="status"
              className="no-print px-3.5 py-2 rounded-md border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-xs font-medium text-emerald-800 dark:text-emerald-300"
            >
              {shareStatusNote}
            </div>
          )}

          {showSharePanel && (
            <div className="no-print">
              <ShareSpecPanel
                vehicle={vehicle}
                persona={persona}
                onClose={() => setShowSharePanel(false)}
              />
            </div>
          )}

          {showQrPanel && (
            <div className="no-print">
              <VehicleQrCodePanel
                vehicle={vehicle}
                activeTrim={referenceTrim}
                persona={persona}
                activeTab={activeTab}
                onClose={() => setShowQrPanel(false)}
              />
            </div>
          )}

          {showDealerEnquiryPanel && (
            <div className="no-print">
              <DealerEnquiryAndBidsPanel
                vehicle={vehicle}
                activeTrim={referenceTrim}
                initialMode={dealerPanelMode}
                suggestedDealershipName={nearestDealershipName || undefined}
                onClose={() => setShowDealerEnquiryPanel(false)}
              />
            </div>
          )}

          {/* Interactive High-Resolution Exterior & Interior Gallery View */}
          {galleryViewOpen && activeGalleryImage && (
            <section
              data-testid="modal-gallery-view"
              aria-label="High-resolution exterior and interior vehicle gallery"
              className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 sm:p-5 bg-slate-50/70 dark:bg-[#0E121A] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    High-Resolution Exterior & Interior Gallery
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {vehicle.brand} {vehicle.model} · {vehicle.generation} ({vehicle.productionStartYear}-{vehicle.productionEndYear})
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Filter gallery by exterior or interior"
                  className="inline-flex items-center p-1 rounded-md bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800"
                >
                  {(
                    [
                      {
                        id: 'all',
                        label: `All (${vehicle.galleryImages.length})`,
                      },
                      {
                        id: 'exterior',
                        label: `Exterior (${vehicle.galleryImages.filter((i) => i.category === 'exterior').length})`,
                      },
                      {
                        id: 'interior',
                        label: `Interior (${vehicle.galleryImages.filter((i) => i.category === 'interior').length})`,
                      },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      data-testid={`gallery-filter-${cat.id}`}
                      onClick={() => {
                        setGalleryCategoryFilter(cat.id);
                        const firstMatch =
                          cat.id === 'all'
                            ? vehicle.galleryImages[0]
                            : vehicle.galleryImages.find((g) => g.category === cat.id);
                        if (firstMatch) setActiveImageId(firstMatch.id);
                      }}
                      className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                        galleryCategoryFilter === cat.id
                          ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
                <div className="relative aspect-[16/9] max-h-[360px] w-full">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={activeGalleryImage.url}
                    alt={`${vehicle.brand} ${vehicle.model} - ${activeGalleryImage.title}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 text-white">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-slate-200">
                      {activeGalleryImage.category === 'interior'
                        ? 'Interior & Cockpit'
                        : 'Exterior & Chassis'}
                    </div>
                    <div className="font-display text-base font-bold">
                      {activeGalleryImage.title}
                    </div>
                    <p className="text-xs text-slate-200 mt-0.5">
                      {activeGalleryImage.caption}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {filteredGalleryImages.map((img) => {
                  const isActive = img.id === activeGalleryImage.id;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      data-testid={`gallery-thumb-${img.id}`}
                      onClick={() => setActiveImageId(img.id)}
                      className={`group/thumb hover-motion-safe text-left rounded-md overflow-hidden border transition-all duration-150 cursor-pointer bg-white dark:bg-[#131822] ${
                        isActive
                          ? 'border-[#C93B2B] dark:border-[#EF5340] ring-2 ring-[#C93B2B]/30 dark:ring-[#EF5340]/30'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 hover:-translate-y-0.5 hover:shadow-sm'
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full bg-slate-100 dark:bg-[#0B0E14] overflow-hidden">
                        <img
                          loading="lazy"
                          decoding="async"
                          src={img.url}
                          alt={img.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover hover-motion-safe transition-transform duration-200 group-hover/thumb:scale-105"
                        />
                        {!isActive && (
                          <span className="hover-action-overlay opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-150 absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-950/85 text-white text-[10px] font-semibold">
                            View Frame
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <div className="text-[10px] font-mono uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          {img.category}
                        </div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {img.title}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Top Summary Strip (hidden on Timeline, Upgrade Roadmap, and Service Intervals tabs so specialized workspaces get full stage height) */}
          {activeTab !== 'timeline' &&
            activeTab !== 'upgrades' &&
            activeTab !== 'service-intervals' && (
          <div className="print-full-width grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {!galleryViewOpen && (
              <div className="lg:col-span-5 relative aspect-[4/3] lg:aspect-auto lg:h-[210px] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#0E121A] group">
                <img
                  loading="lazy"
                  decoding="async"
                  src={activeGalleryImage?.url ?? vehicle.imageUrl}
                  alt={`${vehicle.brand} ${vehicle.model}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover-motion-safe transition-transform duration-200 group-hover:scale-[1.03]"
                />
                <div className="no-print absolute bottom-2.5 left-2.5">
                  <TranslucentStarRating
                    rating={userRating.rating}
                    reviewCount={userRating.reviewCount}
                    testId="modal-star-rating"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setGalleryViewOpen(true)}
                  className="no-print absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-slate-950/85 text-white hover:bg-slate-950 cursor-pointer"
                >
                  <Images className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Gallery ({vehicle.galleryImages.length})</span>
                </button>
              </div>
            )}

            <div
              className={`${
                galleryViewOpen ? 'lg:col-span-12' : 'lg:col-span-7'
              } print-full-width flex flex-col justify-between gap-3 border border-slate-200 dark:border-slate-800 rounded-lg p-4`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    South African Retail / Listed Price
                  </span>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {formatZar(effectivePrice)}
                  </div>
                  {vehicle.specialNote && (
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mt-1">
                      {vehicle.specialNote}
                    </p>
                  )}
                </div>
                <div className="no-print flex flex-wrap items-center gap-2">
                  {onOpenFinance && (
                    <button
                      type="button"
                      data-testid="modal-open-finance-btn"
                      onClick={() => onOpenFinance(vehicle)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 cursor-pointer whitespace-nowrap"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>Estimate Finance</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenResale(vehicle)}
                    className="px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 cursor-pointer whitespace-nowrap"
                  >
                    Estimate Resale Value
                  </button>
                  {onAddToDreamGarage && (
                    <button
                      type="button"
                      data-testid="modal-dream-garage-btn"
                      onClick={() => onAddToDreamGarage(vehicle)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        isInDreamGarage
                          ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isInDreamGarage ? 'In Dream Garage' : '+ Dream Garage'}</span>
                    </button>
                  )}
                  {onAddToMyGarage && (
                    <button
                      type="button"
                      data-testid="modal-my-garage-btn"
                      onClick={() => onAddToMyGarage(vehicle)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        isOwnedInMyGarage
                          ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <CarFront className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isOwnedInMyGarage ? 'In My Garage' : '+ Own in My Garage'}</span>
                    </button>
                  )}
                  {onOpenFriendRecommend && (
                    <button
                      type="button"
                      data-testid="modal-recommend-friend-btn"
                      onClick={() => onOpenFriendRecommend(vehicle)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 cursor-pointer whitespace-nowrap"
                    >
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Recommend to Friend</span>
                    </button>
                  )}
                </div>
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Engine, Output & Power/Weight</dt>
                  <dd
                    data-testid="summary-power-output"
                    className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums"
                  >
                    {formatPowerUnit(vehicle.powerKw, vehicle.powerHp, unitSystem, true)}
                  </dd>
                  <dd
                    data-testid="summary-redline-rpm"
                    className="font-mono text-slate-600 dark:text-slate-300 tabular-nums"
                  >
                    {formatTorqueUnit(vehicle.torqueNm, unitSystem)} · {modalPtw.primaryLabel} ·{' '}
                    {referenceTrimRedlineRpm
                      ? `Redline ${referenceTrimRedlineRpm.toLocaleString()} RPM`
                      : `EV (${vehicle.batteryCapacityKwh ?? 69} kWh)`}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Drivability, Wheelbase & Balance</dt>
                  <dd
                    data-testid="summary-drivability-score"
                    className="font-mono font-bold text-emerald-700 dark:text-emerald-400 mt-0.5"
                  >
                    Drivability {drivabilityProfile.overallScore}/100 ({drivabilityProfile.tierLabel})
                  </dd>
                  <dd className="print-text-wrap font-mono text-slate-600 dark:text-slate-300 truncate">
                    WB {formatDimensionMmUnit(chassisBalanceSpec.wheelbaseMm, unitSystem)} ·{' '}
                    {chassisBalanceSpec.weightDistributionFrontPct}% F / {chassisBalanceSpec.weightDistributionRearPct}% R
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Efficiency, Range & Fuel</dt>
                  <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {formatEfficiencyWithUnits(vehicle, unitSystem)} ·{' '}
                    {formatDistanceKmUnit(vehicle.claimedRangeKm, unitSystem)}
                    {vehicle.electricOnlyRangeKm ? ` (${vehicle.electricOnlyRangeKm} EV)` : ''}
                  </dd>
                  <dd
                    data-testid="summary-fuel-octane"
                    className="print-text-wrap text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate"
                    title={`${perfAndFuelMeta.fuelUsedLabel} · Tested on ${perfAndFuelMeta.economyTyreClassification}`}
                  >
                    {perfAndFuelMeta.octaneRatingRon} · {perfAndFuelMeta.economyTyreClassification}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Stock Tyres & Fitment</dt>
                  <dd className="print-text-wrap font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                    {formatOptName(activeTyreOption)}
                  </dd>
                  <dd
                    data-testid="summary-tyre-fitment"
                    className="font-mono text-slate-600 dark:text-slate-300 tabular-nums"
                  >
                    {formatZar(activeTyreOption?.avgReplacementSet4Zar ?? vehicle.stockTyres.replacementSetZar)} set ·{' '}
                    {trimTyreProfile.isStaggered ? 'Staggered' : 'Symmetric'}
                    {activeTyreMetrics
                      ? ` · Perf ${activeTyreMetrics.performanceScore.toFixed(1)} · Dur ${activeTyreMetrics.durabilityScore.toFixed(1)}`
                      : ''}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
          )}

          {/* TAB: Timeline (D3 Production History, Model Year Updates & Major Facelifts) */}
          {activeTab === 'timeline' && (
            <VehicleTimelineTabPanel
              vehicle={vehicle}
              unitSystem={unitSystem}
            />
          )}

          {/* TAB: Service Intervals Tracker & Official SA Service Center Map */}
          {activeTab === 'service-intervals' && (
            <ServiceIntervalAndCentersPanel
              vehicle={vehicle}
              allVehicles={catalogVehicles}
              annualKm={annualKm}
              onChangeAnnualKm={setAnnualKm}
              currentOdometerKm={currentOdometerKm}
              onChangeCurrentOdometerKm={setCurrentOdometerKm}
              lastServiceDateIso={lastServiceDateIso}
              onChangeLastServiceDateIso={setLastServiceDateIso}
            />
          )}

          {/* TAB: Upgrade Roadmap (Staged Performance, Suspension & Overland Build Planner + SA Community Mods) */}
          {activeTab === 'upgrades' && (
            <div className="space-y-6">
              <VehicleUpgradeRoadmapPanel
                vehicle={vehicle}
                unitSystem={unitSystem}
              />
              <CommunityModsSection
                vehicle={vehicle}
                unitSystem={unitSystem}
              />
            </div>
          )}

          {/* TAB: Technical Specs (Elemental Weight Breakdown, Powertrain Architecture & Chassis Geometry) */}
          {activeTab === 'technical-specs' && (
            <div data-testid="technical-specs-tab-content" className="space-y-6">
              {/* Elemental Weight Breakdown Table (Engine Block, Transmission, Hood, Doors, Chassis & Lightweighting) */}
              <VehicleElementWeightsSection
                vehicle={vehicle}
                activeTrim={referenceTrim}
                unitSystem={unitSystem}
              />

              {/* Core Powertrain & Dimensional Engineering Matrix */}
              <section
                aria-label="Core technical specifications"
                className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-4 sm:p-5 space-y-4"
              >
                <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {vehicle.year} {vehicle.brand} {vehicle.model} · {referenceTrim?.name ?? 'Standard Spec'}
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    Powertrain, Drivetrain &amp; Dimensional Specifications
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Engine / Motor Code</div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                      {vehicle.engineCode}
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Peak Output</div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {formatPowerUnit(
                        referenceTrim?.powerKw ?? vehicle.powerKw,
                        Math.round((referenceTrim?.powerKw ?? vehicle.powerKw) * 1.341),
                        unitSystem
                      )}
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Peak Torque</div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {formatTorqueUnit(referenceTrim?.torqueNm ?? vehicle.torqueNm, unitSystem)}
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Transmission</div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {referenceTrim?.gearbox ?? vehicle.gearbox}
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Drivetrain</div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {referenceTrim?.drivetrain ?? vehicle.drivetrain}
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Power-to-Weight</div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {modalPtw.primaryLabel}
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-slate-500 dark:text-slate-400">0-100 km/h · Top Speed</div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {vehicle.performance.zeroTo100Sec}s · {vehicle.performance.topSpeedKmh} km/h
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Wheelbase · Ground Clearance</div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {formatDimensionMmUnit(chassisBalanceSpec.wheelbaseMm, unitSystem)} ·{' '}
                      {formatGroundClearanceSummary(groundClearanceSpec)}
                    </div>
                  </div>
                </div>
              </section>

              {/* Chassis Geometry, Weight Balance & Factory Alignment */}
              <ChassisDrivabilityAndAlignmentPanel
                vehicle={vehicle}
                activeTrim={referenceTrim}
                unitSystem={unitSystem}
                onUnitSystemChange={onUnitSystemChange}
                persona={persona}
              />

              {/* Ground Clearance & Approach/Departure Angles */}
              <GroundClearanceOffroadCard
                spec={groundClearanceSpec}
                vehicleLabel={`${vehicle.brand} ${vehicle.model}`}
                isMotorbike={vehicle.category === 'motorbike'}
              />
            </div>
          )}

          {/* TAB 1: Spec Sheet & Ownership */}
          {activeTab === 'overview' && (
            <div data-testid="spec-sheet-tab-content" className="print-spec-sheet-tab space-y-6">
              {/* Factory Exhaust Note Audio Snippet & Genuine vs. Synthesised Sound-System Disclosure */}
              <FactoryExhaustAudioBar vehicle={vehicle} />

              {/* Test Drive Request & Live Nearest Dealership Finder (Overview Tab Integration) */}
              <OverviewTestDriveSection
                vehicle={vehicle}
                activeTrim={referenceTrim}
                onSelectNearestDealerForEnquiry={(dealerName) =>
                  setNearestDealershipName(dealerName)
                }
                onOpenDealerEnquiryAndBids={(nextMode, dealerName) => {
                  if (dealerName) setNearestDealershipName(dealerName);
                  setDealerPanelMode(nextMode);
                  setShowDealerEnquiryPanel(true);
                  setShowQrPanel(false);
                  modalBodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />

              {/* Drivability Score, Power-to-Weight, Wheelbase, Weight Distribution, Factory Toe/Camber & Unit Switcher */}
              <ChassisDrivabilityAndAlignmentPanel
                vehicle={vehicle}
                activeTrim={referenceTrim}
                unitSystem={unitSystem}
                onUnitSystemChange={onUnitSystemChange}
                persona={persona}
              />

              {/* Verified Public Source Provenance Banner */}
              <div
                data-testid="vehicle-provenance-banner"
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-2.5 text-xs"
              >
                <div className="text-emerald-900 dark:text-emerald-200">
                  <strong className="font-semibold">Verified SA Retail Spec ({vehicle.verifiedAt}):</strong>{' '}
                  All prices, power (kW), torque (Nm), fuel consumption, and body specs are sourced directly from the live South African specification page. Unstated fields are marked N/A.
                </div>
                <a
                  href={vehicle.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 underline hover:opacity-80 break-all"
                >
                  {vehicle.sourceUrl}
                </a>
              </div>

              {/* Jump link to Technical Specs -> Elemental Weight Breakdown */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] px-4 py-3 text-xs">
                <div className="space-y-0.5">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Elemental Weight Breakdown (
                    {vehicle.performance.kerbWeightKg !== null
                      ? `${vehicle.performance.kerbWeightKg.toLocaleString()} kg Kerb`
                      : 'Kerb Weight: Not stated by OEM'}
                    )
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    Inspect itemized weights for the engine block, transmission, hood, doors, wheels &amp; lightweighting swaps in Technical Specs.
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="jump-to-technical-specs-weights-btn"
                  onClick={() => {
                    setActiveTab('technical-specs');
                    modalBodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Open Technical Specs</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Ergonomics Wireframes, Cabin Dimensions Segment-Average Comparison, Cabin Noise (dBA) & Fake Engine Sound Disclosure */}
              <CabinDimensionsAndErgonomicsPanel
                vehicle={vehicle}
                allVehicles={allVehicles}
                unitSystem={unitSystem}
              />

              {/* Interior Utility (Glovebox, Door Bins, Cupholders), Comfort Profile Score & Fridge/Cooler + Keyless/App/Remote Movement Add-Ons */}
              <InteriorUtilityAndComfortPanel
                vehicle={vehicle}
                unitSystem={unitSystem}
                selectedAddonIds={selectedAddonIds}
                onToggleAddon={toggleAddon}
                totalAcquisitionZar={ownershipBreakdown.totalAcquisitionZar}
                addonsTotalZar={ownershipBreakdown.addonsTotalZar}
              />

              {/* Safety, Occupancy Protection Ratings (Adult / Child / Pedestrian / Safety Assist), Airbag Counts & Trim-Resolved ADAS Comparative Visual Indicator */}
              <VehicleSafetyAndOccupancyPanel
                vehicle={vehicle}
                allVehicles={allVehicles}
                baseTrimIdx={baseTrimIdx}
                onChangeTrimIdx={(idx) => {
                  setBaseTrimIdx(idx);
                  setSelectedTyreOptionId(null);
                }}
              />

              {/* Main Technical Specifications Table (scales 100% on A4 print with forced page break after) */}
              <section
                data-testid="main-tech-spec-table"
                className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3 print-main-spec-table print-page-break-after print-full-width"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Main Technical Specifications Table
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Factory homologation, crank vs. wheel power calibration, differential lock / LSD, brakes, and chassis geometry.
                    </p>
                  </div>
                  {vehicle.engineSpec && (
                    <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      {vehicle.engineSpec.powerMeasurement}
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400 w-52">
                          Engine Name & Generation
                        </th>
                        <td className="py-2 px-3 font-mono font-semibold text-slate-900 dark:text-white">
                          {vehicle.engineSpec
                            ? `${vehicle.engineSpec.engineFamilyName} · ${vehicle.engineSpec.engineGeneration}`
                            : vehicle.engineCode}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Valvetrain, Compression & Redline
                        </th>
                        <td className="py-2 px-3 font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                          {vehicle.engineSpec
                            ? `${vehicle.engineSpec.valvetrainAndBlock} · CR ${vehicle.engineSpec.compressionRatio} · ${vehicle.engineSpec.redlineRpm ? `Redline ${vehicle.engineSpec.redlineRpm.toLocaleString()} RPM` : 'Single-Speed EV'}`
                            : `${vehicle.engineCapacityCc} cc`}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Horsepower (Crank vs. Wheel)
                        </th>
                        <td className="py-2 px-3 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                          {vehicle.engineSpec
                            ? `${vehicle.engineSpec.crankKw} kW (${vehicle.engineSpec.crankHp} hp) Crank · ${vehicle.engineSpec.wheelKw} kW (${vehicle.engineSpec.wheelHp} whp) Wheel (~${vehicle.engineSpec.drivetrainLossPct}% loss)`
                            : `${vehicle.powerKw} kW (${vehicle.powerHp} hp)`}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Acceleration Suite (0-100, 0-100-0 & 0-200)
                        </th>
                        <td
                          data-testid="spec-table-accel-metrics"
                          className="py-2 px-3 font-mono text-slate-800 dark:text-slate-200 tabular-nums"
                        >
                          {vehicle.torqueNm} Nm · 0-100 km/h: {vehicle.performance.zeroTo100Sec}s · 0-100-0 km/h:{' '}
                          {perfAndFuelMeta.zeroTo100To0Sec !== null
                            ? `${perfAndFuelMeta.zeroTo100To0Sec}s`
                            : 'N/A'}{' '}
                          · 0-200 km/h:{' '}
                          {perfAndFuelMeta.zeroTo200Sec !== null
                            ? `${perfAndFuelMeta.zeroTo200Sec}s`
                            : 'N/A (Gov)'}{' '}
                          · 400m: {vehicle.performance.quarterMileSec}s @ {vehicle.performance.quarterMileTrapKmh} km/h
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Performance Tires & Fuel Octane Requirements
                        </th>
                        <td
                          data-testid="spec-table-fuel-tyres"
                          className="py-2 px-3 text-slate-800 dark:text-slate-200"
                        >
                          <span className="font-semibold text-slate-900 dark:text-white">
                            Performance Tires (Factory vs. Aftermarket):
                          </span>{' '}
                          Factory Fitment: {factoryFitmentTyreLabel} ({perfAndFuelMeta.economyTyreClassification}) · Aftermarket / Track Variants:{' '}
                          {aftermarketTyreVariantsLabel} ({perfAndFuelMeta.accelTestTyreClassification})
                          {' | '}
                          <span className="font-semibold text-slate-900 dark:text-white">
                            Fuel Octane Requirements:
                          </span>{' '}
                          <span className="font-mono">{perfAndFuelMeta.octaneRatingRon}</span> ({perfAndFuelMeta.accelTestFuelAndOctane})
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Drivetrain & Differential / LSD
                        </th>
                        <td className="py-2 px-3 text-slate-800 dark:text-slate-200">
                          {vehicle.drivetrainHardware
                            ? `${vehicle.drivetrainHardware.differentialType} (${vehicle.drivetrainHardware.hasLockingDiff ? 'Locking Diff' : 'Open Diff'} · ${vehicle.drivetrainHardware.hasLsd ? 'LSD Equipped' : 'No LSD'})`
                            : vehicle.drivetrain}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Parking & Drift Brake Hardware
                        </th>
                        <td className="py-2 px-3 text-slate-800 dark:text-slate-200">
                          {vehicle.drivetrainHardware
                            ? `${vehicle.drivetrainHardware.parkingBrakeType} · ${vehicle.drivetrainHardware.hasDriftBrake ? 'Drift Brake / Drift Mode Equipped' : 'Standard Brake Only'}`
                            : vehicle.brakes?.caliperType ?? 'Not stated by OEM'}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Park Assist, PDC & Autonomous Controls
                        </th>
                        <td
                          data-testid="spec-table-parking-autonomous"
                          className="py-2 px-3 text-slate-800 dark:text-slate-200"
                        >
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {parkingAndAutonomousSpec.autonomyLevel}:
                          </span>{' '}
                          {parkingAndAutonomousSpec.parkAssistSystemName} ({parkingAndAutonomousSpec.pdcSensorCoverage})
                          {' · '}
                          <span className="font-mono text-slate-600 dark:text-slate-300">
                            App: {parkingAndAutonomousSpec.appName}
                            {parkingAndAutonomousSpec.remoteParkingSupported ? ' · Remote Park: Yes' : ' · Remote Park: No'}
                            {parkingAndAutonomousSpec.remoteStartSupported ? ' · Remote Start: Yes' : ' · Remote Start: No'}
                            {parkingAndAutonomousSpec.climatePreConditioningSupported ? ' · Climate Pre-Cool: Yes' : ''}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Suspension & Active Damping
                        </th>
                        <td className="py-2 px-3 text-slate-800 dark:text-slate-200">
                          {vehicle.suspensionSpec
                            ? `${vehicle.suspensionSpec.frontSuspension} / ${vehicle.suspensionSpec.rearSuspension} (${vehicle.suspensionSpec.hasActiveSuspension ? `Active: ${vehicle.suspensionSpec.activeSuspensionSystem}` : `Passive: ${vehicle.suspensionSpec.activeSuspensionSystem}`})`
                            : 'Not stated by OEM'}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          {groundClearanceSpec.isOffroadCapable
                            ? 'Ground Clearance & Off-Road Angles'
                            : 'Ground Clearance'}
                        </th>
                        <td
                          data-testid="spec-table-ground-clearance"
                          className="py-2 px-3 font-mono font-semibold text-slate-900 dark:text-white tabular-nums"
                        >
                          {formatGroundClearanceSummary(groundClearanceSpec)}
                          {groundClearanceSpec.isOffroadCapable &&
                          groundClearanceSpec.breakoverAngleDeg != null
                            ? ` · Breakover ${groundClearanceSpec.breakoverAngleDeg.toFixed(1)}°`
                            : ''}
                          {groundClearanceSpec.isOffroadCapable &&
                          groundClearanceSpec.wadingDepthMm != null
                            ? ` · Wading ${groundClearanceSpec.wadingDepthMm} mm`
                            : ''}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Tare Mass, Aero & Speed Governor
                        </th>
                        <td className="py-2 px-3 font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                          {vehicle.performance.kerbWeightKg !== null
                            ? `${vehicle.performance.kerbWeightKg.toLocaleString()} kg`
                            : 'Not stated by OEM'}
                          {vehicle.aerodynamics ? ` · Cd ${vehicle.aerodynamics.dragCoefficientCd}` : ''}
                          {vehicle.governorAndLimiter
                            ? ` · ${vehicle.governorAndLimiter.hasSpeedGovernor ? `Governed ${vehicle.governorAndLimiter.governorLimitKmh} km/h` : `Ungoverned ${vehicle.performance.topSpeedKmh ?? 'N/A'} km/h`}`
                            : ''}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Redline RPM & Electronic Soft Limiter
                        </th>
                        <td
                          data-testid="spec-table-redline-rpm"
                          className="py-2 px-3 font-mono font-semibold text-slate-900 dark:text-white tabular-nums"
                        >
                          {referenceTrimRedlineRpm
                            ? `Redline ${referenceTrimRedlineRpm.toLocaleString()} RPM`
                            : 'Single-Speed EV (~18,000 motor RPM)'}
                          {vehicle.governorAndLimiter?.softLimiterRpm
                            ? ` · Electronic Soft Limiter ${vehicle.governorAndLimiter.softLimiterRpm.toLocaleString()} RPM`
                            : ''}
                          {vehicle.governorAndLimiter?.hardCutRpm
                            ? ` · Hard Cut ${vehicle.governorAndLimiter.hardCutRpm.toLocaleString()} RPM`
                            : ''}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2 pr-3 font-semibold text-slate-500 dark:text-slate-400">
                          Tyres, Fitment & Compound
                        </th>
                        <td className="py-2 px-3 text-slate-800 dark:text-slate-200">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {trimTyreProfile.isStaggered
                              ? vehicle.category === 'motorbike'
                                ? 'Staggered (Front / Rear Moto Pair)'
                                : 'Staggered (Wider Rear Axle)'
                              : 'Symmetric (Same Front & Rear)'}
                          </span>
                          {' · '}
                          <span className="font-mono">
                            F {activeFrontSize} / R {activeRearSize}
                          </span>
                          {activeTyreOption && (
                            <>
                              {' · '}
                              <span className="font-mono tabular-nums">
                                {formatOptName(activeTyreOption)} (Perf {activeTyreOption.performanceScore.toFixed(1)}/10 · Dur {activeTyreOption.durabilityScore.toFixed(1)}/10)
                              </span>
                            </>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* OEM Tyre Comparison & Tyre Lifecycle Tracker */}
              <OemTyreComparisonSection
                vehicle={vehicle}
                baseTrimIdx={baseTrimIdx}
                onChangeTrimIdx={(idx) => {
                  setBaseTrimIdx(idx);
                  setSelectedTyreOptionId(null);
                }}
                selectedTyreOptionId={selectedTyreOptionId}
                onSelectTyreOptionId={setSelectedTyreOptionId}
                defaultAnnualKm={annualKm}
              />

              {/* Annual Commute Fuel Cost Calculator (Petrol vs. Diesel SA Price Environments) */}
              <FuelCostCalculatorSection
                vehicle={vehicle}
                activeTrim={referenceTrim}
              />

              {/* Buyer Comfort, Tech, ADAS & Electronic Limiter Spec Sheet */}
              <BuyerFeaturesSpecSheet
                vehicle={vehicle}
                baseTrimIdx={baseTrimIdx}
                onChangeTrimIdx={(idx) => {
                  setBaseTrimIdx(idx);
                  setSelectedTyreOptionId(null);
                }}
              />

              {/* Parking, Autonomous Driving, Park Distance Control (PDC) & Connected Key/App Telematics */}
              <ParkingAndAutonomousPanel
                vehicle={vehicle}
                activeTrimId={referenceTrim?.id}
              />

              {/* Engine Generation, Crank vs Wheel HP, AWD Splits, Diff/LSD, Brakes & Suspension */}
              {(vehicle.engineSpec || vehicle.drivetrainHardware || vehicle.suspensionSpec) && (
                <section
                  data-testid="drivetrain-chassis-panel"
                  className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4 bg-slate-50/60 dark:bg-[#0E121A]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Engine Architecture, Crank vs. Wheel Output & Chassis Hardware
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Verified SA power measurement basis, AWD torque split modes, differential locking, handbrake/drift hardware, and suspension geometry.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {vehicle.engineSpec && (
                      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {vehicle.engineSpec.engineFamilyName}
                          </span>
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340]">
                            {vehicle.engineSpec.powerMeasurement}
                          </span>
                        </div>
                        <div className="text-slate-600 dark:text-slate-300">
                          <strong>Generation:</strong> {vehicle.engineSpec.engineGeneration}
                        </div>
                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div>
                            <div className="text-slate-500 dark:text-slate-400">Crank (Flywheel)</div>
                            <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                              {vehicle.engineSpec.crankKw} kW / {vehicle.engineSpec.crankHp} hp
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-500 dark:text-slate-400">Wheel (ATW / WHP)</div>
                            <div className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                              {vehicle.engineSpec.wheelKw} kW / {vehicle.engineSpec.wheelHp} whp
                            </div>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                          {vehicle.engineSpec.measurementNote}
                        </p>
                      </div>
                    )}

                    {vehicle.drivetrainHardware && (
                      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2.5 text-xs">
                        <div className="font-bold text-slate-900 dark:text-white">
                          Differential, LSD & Braking Hardware
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold ${
                              vehicle.drivetrainHardware.hasLockingDiff
                                ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {vehicle.drivetrainHardware.hasLockingDiff ? 'Locking Diff' : 'Open Differential'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold ${
                              vehicle.drivetrainHardware.hasLsd
                                ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {vehicle.drivetrainHardware.hasLsd ? 'LSD Equipped' : 'No LSD'}
                          </span>
                          <span className="px-2 py-0.5 rounded font-mono text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                            {vehicle.drivetrainHardware.parkingBrakeType}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold ${
                              vehicle.drivetrainHardware.hasDriftBrake
                                ? 'bg-[#C93B2B]/15 text-[#C93B2B] dark:bg-[#EF5340]/20 dark:text-[#EF5340]'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {vehicle.drivetrainHardware.hasDriftBrake ? 'Drift Brake / Mode' : 'No Drift Brake'}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">
                          <strong>Diff Detail:</strong> {vehicle.drivetrainHardware.lockingDiffDetail}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          <strong>LSD:</strong> {vehicle.drivetrainHardware.lsdDetail}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {vehicle.drivetrainHardware.driftBrakeDetail}
                        </p>
                      </div>
                    )}
                  </div>

                  {vehicle.drivetrainHardware?.awdPowerSplits &&
                    vehicle.drivetrainHardware.awdPowerSplits.length > 0 && (
                      <div
                        data-testid="awd-power-splits-panel"
                        className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2.5 text-xs"
                      >
                        <div className="font-bold text-slate-900 dark:text-white">
                          AWD / 4x4 Power & Torque Splits by Drive Mode
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {vehicle.drivetrainHardware.awdPowerSplits.map((split) => (
                            <div
                              key={split.mode}
                              className="p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] space-y-1"
                            >
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {split.mode}
                              </div>
                              <div className="font-mono font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums">
                                {split.splitLabel}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {split.note}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {vehicle.suspensionSpec && (
                    <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">
                          Suspension Architecture & Damping Control
                        </span>
                        <span
                          className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                            vehicle.suspensionSpec.hasActiveSuspension
                              ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {vehicle.suspensionSpec.hasActiveSuspension
                            ? `Active Suspension: ${vehicle.suspensionSpec.activeSuspensionSystem}`
                            : `Passive: ${vehicle.suspensionSpec.activeSuspensionSystem}`}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700 dark:text-slate-300">
                        <div>
                          <strong className="text-slate-900 dark:text-white">Front:</strong>{' '}
                          {vehicle.suspensionSpec.frontSuspension}
                        </div>
                        <div>
                          <strong className="text-slate-900 dark:text-white">Rear:</strong>{' '}
                          {vehicle.suspensionSpec.rearSuspension}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {vehicle.suspensionSpec.suspensionNote}
                      </p>
                    </div>
                  )}

                  <GroundClearanceOffroadCard
                    spec={groundClearanceSpec}
                    vehicleLabel={`${vehicle.brand} ${vehicle.model}`}
                    isMotorbike={vehicle.category === 'motorbike'}
                  />
                </section>
              )}

              {/* Owner Maintenance, Fluids, Dipstick vs Electronic Oil, Tyre Pressures, Spare Wheel & Manual */}
              <OwnerMaintenanceFluidsPanel vehicle={vehicle} />

              {/* SA Licence Disk Renewal, E-Hailing Viability & Profile-Based Insurance */}
              <section
                data-testid="sa-compliance-ehailing-insurance-panel"
                className="grid grid-cols-1 lg:grid-cols-3 gap-5"
              >
                <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822] space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      SA Licence Disk Renewal ({saLicenceFee.provinceApplied})
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {saLicenceFee.tareBracketLabel}
                    </span>
                  </div>
                  <div
                    data-testid="modal-licence-fee-value"
                    className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums"
                  >
                    {formatZar(saLicenceFee.annualFeeZar)} / yr
                  </div>
                  <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                    NaTIS Base {formatZar(saLicenceFee.baseWeightFeeZar)} + RTMC Admin {formatZar(saLicenceFee.rtmcAdminFeeZar)}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {saLicenceFee.note}
                  </p>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822] space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      SA E-Hailing Eligibility & ROI
                    </span>
                    <span
                      data-testid="modal-ehailing-tier"
                      className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                        ehailingViability.viabilityTier === 'Highly Viable'
                          ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                          : ehailingViability.eligible
                          ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {ehailingViability.viabilityTier}
                    </span>
                  </div>
                  {ehailingViability.eligible ? (
                    <>
                      <div className="font-mono font-bold text-slate-900 dark:text-white">
                        {ehailingViability.eligiblePlatforms.join(' · ')}
                      </div>
                      <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                        Est. Running R{ehailingViability.runningCostPerKmZar.toFixed(2)}/km · Weekly Net {formatZar(ehailingViability.estimatedWeeklyNetBeforeTaxZar)}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        {ehailingViability.verdictSummary}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                        Not Passenger Eligible
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ehailingViability.disqualificationReason}
                      </p>
                    </>
                  )}
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822] space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Est. SA Insurance (Profile-Based)
                    </span>
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      {profileInsurance.riskRatingLabel}
                    </span>
                  </div>
                  <div
                    data-testid="modal-profile-insurance-monthly"
                    className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums"
                  >
                    {formatZar(profileInsurance.monthlyZar)} / mo
                  </div>
                  <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                    {formatZar(profileInsurance.annualZar)}/yr · Est. Excess {formatZar(profileInsurance.excessZar)} · Theft Risk: {profileInsurance.theftRiskTier}
                  </div>
                  <ul className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5 list-disc pl-4">
                    {profileInsurance.factorNotes.slice(0, 3).map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* 5-Year South African Market Value & Depreciation Trend (2021-2026) */}
              <MarketValueTrendSection
                vehicle={vehicle}
                activeTrimId={referenceTrim?.id}
              />

              {/* Generic Market-Value & Segment Insurance Estimate + Major SA Insurance Providers */}
              <InsuranceEstimateSection vehicle={vehicle} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {persona === 'everyday'
                      ? 'Everyday Ownership Summary'
                      : 'Mechanical Architecture & Everyday Context'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {vehicle.everydaySummary}
                  </p>
                  <div className="pt-2 space-y-2">
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Key Strengths
                    </div>
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {vehicle.everydayPros.map((pro) => (
                        <li key={pro} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 pt-2">
                      Trade-Offs to Consider
                    </div>
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {vehicle.everydayCons.map((con) => (
                        <li key={con} className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>

                <section className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    South African Warranty, Service & Reliability
                  </h3>
                  <dl className="space-y-3 text-sm">
                    <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Manufacturer Warranty</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5">{vehicle.warranty}</dd>
                    </div>
                    <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Service Plan</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5">{vehicle.servicePlan}</dd>
                    </div>
                    <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Maintenance Plan</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5">{vehicle.maintenancePlan}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        SA Reliability Rating ({vehicle.reliabilityRating.toFixed(1)} / 5.0)
                      </dt>
                      <dd className="text-slate-700 dark:text-slate-300 mt-1 text-sm leading-relaxed">
                        {vehicle.reliabilityNote}
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>

              {/* Monthly SA Sales, Shared Chassis Platform & Corporate Group */}
              <div
                data-testid="platform-parent-sales-section"
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                <section className="lg:col-span-5 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
                      <span>Monthly SA Sales ({vehicle.monthlySales.monthLabel})</span>
                    </h3>
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        vehicle.monthlySales.momChangePct >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[#C93B2B] dark:text-[#EF5340]'
                      }`}
                    >
                      {vehicle.monthlySales.momChangePct >= 0 ? '+' : ''}
                      {vehicle.monthlySales.momChangePct.toFixed(1)}% MoM
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
                    <div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Units Registered
                      </div>
                      <div className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {vehicle.monthlySales.unitsSold.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Segment Standing
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                        #{vehicle.monthlySales.segmentRank} · {vehicle.monthlySales.segmentName}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {vehicle.monthlySales.retailShareNote}
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>Model Generation</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {vehicle.generation} ({vehicle.productionStartYear}-{vehicle.productionEndYear})
                    </span>
                  </div>
                </section>

                <section className="lg:col-span-7 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <GitBranch className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
                        <span>Shared Platform & Corporate Parent Group</span>
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Platform: <strong className="text-slate-800 dark:text-slate-200">{vehicle.platformInfo.platformCode}</strong> · Parent Group: <strong className="text-slate-800 dark:text-slate-200">{vehicle.platformInfo.parentCompany}</strong>
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {vehicle.platformInfo.architectureSummary}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1.5">
                      <div className="font-semibold text-slate-700 dark:text-slate-300">
                        Models Sharing This Platform
                      </div>
                      <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-4">
                        {vehicle.platformInfo.sharedPlatformModels.map((modelName) => (
                          <li key={modelName}>{modelName}</li>
                        ))}
                      </ul>
                      {sharedPlatformMatches.length > 0 && onSelectVehicle && (
                        <div className="pt-1.5 flex flex-wrap gap-1.5">
                          {sharedPlatformMatches.map((match) => (
                            <button
                              key={match.id}
                              type="button"
                              onClick={() => onSelectVehicle(match)}
                              className="group/sib hover-motion-safe inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-800 dark:text-slate-200 hover:border-[#C93B2B] dark:hover:border-[#EF5340] hover:bg-white dark:hover:bg-[#131822] hover:-translate-y-0.5 text-[11px] font-semibold transition-all cursor-pointer"
                            >
                              <span>Inspect {match.brand} {match.model}</span>
                              <ArrowUpRight className="w-3 h-3 transition-transform group-hover/sib:translate-x-0.5 group-hover/sib:-translate-y-0.5" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                        <span>Owned by {vehicle.platformInfo.parentCompany}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {vehicle.platformInfo.parentCompanyNote}
                      </p>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Group Brands: {vehicle.platformInfo.parentCompanyBrands.join(' · ')}
                      </div>
                    </div>
                  </div>

                  {sameParentVehicles.length > 0 && onSelectVehicle && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Other {vehicle.platformInfo.parentCompany} Vehicles in AutoSpec SA ({sameParentVehicles.length})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {sameParentVehicles.map((sibling) => (
                          <button
                            key={sibling.id}
                            type="button"
                            data-testid={`parent-sibling-${sibling.id}`}
                            onClick={() => onSelectVehicle(sibling)}
                            className="group/sib hover-motion-safe inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] hover:border-[#C93B2B] dark:hover:border-[#EF5340] hover:bg-white dark:hover:bg-[#131822] hover:-translate-y-0.5 text-xs font-medium text-slate-800 dark:text-slate-200 transition-all cursor-pointer"
                          >
                            <span>{sibling.brand} {sibling.model}</span>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {sibling.platformInfo.platformCode.split('(')[0].trim()}
                            </span>
                            <ArrowUpRight className="w-3 h-3 text-slate-400 transition-transform group-hover/sib:text-[#C93B2B] dark:group-hover/sib:text-[#EF5340] group-hover/sib:translate-x-0.5 group-hover/sib:-translate-y-0.5" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {sharedPlatformRecalls.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600 dark:text-slate-300">
                        <strong className="text-slate-900 dark:text-white">
                          {sharedPlatformRecalls.length} Shared-Platform Recall Campaign(s)
                        </strong>{' '}
                        logged on {vehicle.platformInfo.platformCode} siblings.
                      </span>
                      <button
                        type="button"
                        data-testid="jump-shared-recalls-btn"
                        onClick={() => setActiveTab('recalls')}
                        className="font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
                      >
                        View Platform Recalls
                      </button>
                    </div>
                  )}
                </section>
              </div>

              {/* Manufacturer Service Intervals & SA Scheduled Maintenance */}
              <section
                data-testid="service-intervals-panel"
                className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <CalendarClock className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
                      <span>Manufacturer Service Intervals ({vehicle.serviceSchedule.intervalKm.toLocaleString()} km / {vehicle.serviceSchedule.intervalMonths} mo)</span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {vehicle.serviceSchedule.intervalSummary}
                    </p>
                  </div>
                  <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    Major Service: {vehicle.serviceSchedule.majorServiceKm.toLocaleString()} km
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">Interval</th>
                        <th className="py-2 px-3 font-semibold">Type</th>
                        <th className="py-2 px-3 font-semibold">Scheduled Items & Consumables</th>
                        <th className="py-2 pl-3 font-semibold text-right">Est. Out-of-Plan (SA)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {vehicle.serviceSchedule.milestones.map((m) => (
                        <tr key={m.intervalLabel}>
                          <td className="py-2.5 pr-3 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                            {m.intervalLabel}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {m.serviceType}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                            {m.tasksSummary}
                          </td>
                          <td className="py-2.5 pl-3 font-mono font-semibold text-slate-900 dark:text-white text-right whitespace-nowrap tabular-nums">
                            {m.estimatedOutOfPlanZar === 0
                              ? 'Covered (Campaign)'
                              : formatZar(m.estimatedOutOfPlanZar)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Profile-Synced Service Reminder System */}
              <section
                data-testid="service-reminder-panel"
                className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4 bg-slate-50/70 dark:bg-[#0E121A]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <BellRing className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
                      <span>Upcoming Service Reminder Calculator</span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Synced to your Driver Profile mileage ({profileAnnualKm.toLocaleString()} km/yr) and manufacturer SA intervals ({vehicle.serviceSchedule.intervalKm.toLocaleString()} km or {vehicle.serviceSchedule.intervalMonths} months, whichever comes first).
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      data-testid="service-reminder-urgency"
                      className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-bold ${
                        serviceReminderSchedule.urgency === 'overdue' ||
                        serviceReminderSchedule.urgency === 'due-soon'
                          ? 'bg-[#C93B2B]/15 text-[#C93B2B] dark:bg-[#EF5340]/20 dark:text-[#EF5340]'
                          : serviceReminderSchedule.urgency === 'upcoming'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                      }`}
                    >
                      {serviceReminderSchedule.urgencyLabel}
                    </span>
                    <button
                      type="button"
                      data-testid="service-reminder-ics-btn"
                      onClick={() =>
                        triggerFileDownload(
                          buildServiceReminderIcs(vehicle, serviceReminderSchedule.nextService),
                          `autospec-${vehicle.id}-service-reminder.ics`,
                          'text/calendar;charset=utf-8'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add to Calendar (.ics)</span>
                    </button>
                  </div>
                </div>

                {/* Mileage & Service Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label
                      htmlFor="reminder-annual-km"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Annual Mileage (km / yr)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="reminder-annual-km"
                        data-testid="reminder-annual-km-input"
                        type="number"
                        min={3000}
                        max={80000}
                        step={1000}
                        value={annualKm}
                        onChange={(e) => setAnnualKm(Number(e.target.value) || 3000)}
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono tabular-nums"
                      />
                      {annualKm !== profileAnnualKm && (
                        <button
                          type="button"
                          onClick={() => setAnnualKm(profileAnnualKm)}
                          title="Reset to Driver Profile annual mileage"
                          className="px-2 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap cursor-pointer"
                        >
                          Profile
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reminder-odometer-km"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Current Odometer (km)
                    </label>
                    <input
                      id="reminder-odometer-km"
                      data-testid="reminder-odometer-input"
                      type="number"
                      min={0}
                      max={400000}
                      step={500}
                      value={currentOdometerKm}
                      onChange={(e) => setCurrentOdometerKm(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reminder-last-service-date"
                      className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Last Service Date
                    </label>
                    <input
                      id="reminder-last-service-date"
                      data-testid="reminder-last-date-input"
                      type="date"
                      value={lastServiceDateIso}
                      onChange={(e) => setLastServiceDateIso(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                {/* Primary Next Due Callout */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Next Service Due Date</div>
                    <div
                      data-testid="service-reminder-next-date"
                      className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                    >
                      {serviceReminderSchedule.nextService.dueDateFormatted}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {serviceReminderSchedule.nextService.daysFromReference <= 0
                        ? 'Due immediately'
                        : `In ~${serviceReminderSchedule.nextService.daysFromReference} days`}
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Next Due Odometer</div>
                    <div
                      data-testid="service-reminder-next-odo"
                      className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                    >
                      {serviceReminderSchedule.nextService.dueOdometerKm.toLocaleString()} km
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {serviceReminderSchedule.nextService.kmRemaining <= 0
                        ? 'Odometer threshold reached'
                        : `${serviceReminderSchedule.nextService.kmRemaining.toLocaleString()} km remaining`}
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Triggering Limit</div>
                    <div
                      data-testid="service-reminder-trigger"
                      className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5"
                    >
                      {serviceReminderSchedule.nextService.limitingFactor === 'mileage'
                        ? 'Mileage Cap First'
                        : 'Time Interval First'}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {serviceReminderSchedule.nextService.serviceType} Service
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Plan Coverage & Est.</div>
                    <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {serviceReminderSchedule.nextService.coveredByServicePlan
                        ? 'R 0 (In Plan)'
                        : formatZar(serviceReminderSchedule.nextService.estimatedCostZar)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {serviceReminderSchedule.nextService.coveredByServicePlan
                        ? 'Covered by SA Service Plan'
                        : 'Out-of-plan workshop est.'}
                    </div>
                  </div>
                </div>

                {/* 3-Cycle Forward Forecast */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {serviceReminderSchedule.upcomingCycles.map((cycle) => (
                    <div
                      key={cycle.cycleNumber}
                      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {cycle.dueDateFormatted} · {cycle.dueOdometerKm.toLocaleString()} km
                        </span>
                        <span className="text-[10px] font-mono uppercase font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                          {cycle.serviceType}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                        {cycle.tasksSummary}
                      </p>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {cycle.coveredByServicePlan
                          ? 'In-Plan (R 0)'
                          : `Out-of-plan est: ${formatZar(cycle.estimatedCostZar)}`}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Stock Tyres, Interactive Add-ons & Cost of Ownership (In-Plan vs Post-Plan) */}
              <section
                data-testid="ownership-economics-panel"
                className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5 bg-slate-50/60 dark:bg-[#0E121A]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Tyres, Optional Add-ons & Cost of Ownership Breakdown
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Compare running costs during active plan coverage versus out-of-plan costs after service & warranty expiry.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <label
                      htmlFor="modal-annual-km"
                      className="font-semibold text-slate-600 dark:text-slate-400"
                    >
                      Annual Mileage:
                    </label>
                    <select
                      id="modal-annual-km"
                      value={annualKm}
                      onChange={(e) => setAnnualKm(Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono"
                    >
                      <option value={12000}>12 000 km / yr</option>
                      <option value={18000}>18 000 km / yr</option>
                      <option value={30000}>30 000 km / yr</option>
                    </select>
                  </div>
                </div>

                {/* Stock Tyres + Interactive Add-ons */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-5 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Active Tyre Selection ({activeTyreOption?.tier ?? 'Standard OEM'})
                      </span>
                      <span
                        data-testid="active-tyre-fitment-label"
                        className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded whitespace-nowrap ${
                          trimTyreProfile.isStaggered
                            ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                            : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                        }`}
                      >
                        {trimTyreProfile.isStaggered ? 'Staggered Fitment' : 'Symmetric Fitment'}
                      </span>
                    </div>
                    <div className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {formatOptName(activeTyreOption)}
                    </div>
                    <div className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                      F: {activeFrontSize} · R: {activeRearSize}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                      <div className="border border-slate-100 dark:border-slate-800 rounded p-2">
                        <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>Performance</span>
                          {activeTyreMetrics && (
                            <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                              {activeTyreMetrics.performanceTier}
                            </span>
                          )}
                        </div>
                        <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                          {(activeTyreMetrics?.performanceScore ?? activeTyreOption?.performanceScore ?? vehicle.stockTyres.performanceScore ?? 8.0).toFixed(1)} / 10
                        </div>
                        {activeTyreMetrics && (
                          <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                            Dry {activeTyreMetrics.dryGripScore.toFixed(1)} · Wet {activeTyreMetrics.wetBrakingScore.toFixed(1)}
                          </div>
                        )}
                      </div>
                      <div className="border border-slate-100 dark:border-slate-800 rounded p-2">
                        <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>Durability</span>
                          {activeTyreMetrics && (
                            <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                              {activeTyreMetrics.durabilityTier}
                            </span>
                          )}
                        </div>
                        <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                          {(activeTyreMetrics?.durabilityScore ?? activeTyreOption?.durabilityScore ?? vehicle.stockTyres.durabilityScore ?? 7.5).toFixed(1)} / 10
                        </div>
                        {activeTyreMetrics && (
                          <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                            {formatZar(activeTyreMetrics.costPer1000KmZar)} / 1 000 km
                          </div>
                        )}
                      </div>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div>
                        <dt className="text-slate-500 dark:text-slate-400">
                          {vehicle.category === 'motorbike' ? 'Moto Pair Price (SA)' : 'Set of 4 Price (SA)'}
                        </dt>
                        <dd
                          data-testid="modal-tyre-replacement-price"
                          className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                        >
                          {formatZar(activeTyreOption?.avgReplacementSet4Zar ?? vehicle.stockTyres.replacementSetZar)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500 dark:text-slate-400">Expected Tread Life</dt>
                        <dd className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                          {(activeTyreOption?.expectedLifeKm ?? vehicle.stockTyres.expectedLifeKm).toLocaleString()} km
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="lg:col-span-7 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Configure SA Dealership Add-ons & Plan Extensions
                      </span>
                      <span
                        data-testid="modal-total-acquisition"
                        className="font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                      >
                        Total Acquisition: {formatZar(ownershipBreakdown.totalAcquisitionZar)}
                        {ownershipBreakdown.addonsTotalZar > 0
                          ? ` (+${formatZar(ownershipBreakdown.addonsTotalZar)} add-ons)`
                          : ''}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {getCombinedVehicleAddons(vehicle).map((addon) => {
                        const checked = selectedAddonIds.includes(addon.id);
                        return (
                          <label
                            key={addon.id}
                            className={`flex items-center justify-between gap-3 px-3 py-2 rounded-md border text-xs cursor-pointer transition-colors ${
                              checked
                                ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/5 dark:bg-[#EF5340]/10'
                                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleAddon(addon.id)}
                                className="accent-[#C93B2B] dark:accent-[#EF5340]"
                              />
                              <span className="font-medium text-slate-900 dark:text-white">
                                {addon.name}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                ({addon.category})
                              </span>
                            </span>
                            <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                              +{formatZar(addon.costZar)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Trim-Specific Standard vs. Optional Tyre Brand Comparison Table */}
                <TrimTyreComparisonSection
                  vehicle={vehicle}
                  trimTyreProfile={trimTyreProfile}
                  baseTrimIdx={baseTrimIdx}
                  onChangeTrimIdx={(idx) => {
                    setBaseTrimIdx(idx);
                    setSelectedTyreOptionId(null);
                  }}
                  activeTyreOption={activeTyreOption}
                  standardTyreOption={standardTyreOption}
                  onSelectTyreOption={(id) => setSelectedTyreOptionId(id)}
                  selectId="tyre-trim-select"
                />

                {/* In-Plan vs Post-Plan Ownership Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        During Active Service & Warranty Plan
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        Years 1-{Math.min(vehicle.ownershipCosts.servicePlanYears, vehicle.ownershipCosts.warrantyYears)}
                      </span>
                    </div>
                    <div
                      data-testid="modal-in-plan-monthly"
                      className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums"
                    >
                      {formatZar(ownershipBreakdown.monthlyCostDuringPlanZar)} / mo
                    </div>
                    <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatZar(ownershipBreakdown.annualCostDuringPlanZar)} / year total running
                    </div>
                    <dl className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">
                          {vehicle.powertrainType === 'EV' ? 'Charging Electricity' : 'Fuel / Energy'}
                        </dt>
                        <dd className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                          {formatZar(ownershipBreakdown.annualEnergyOrFuelZar)} / yr
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Tyre Wear Reserve</dt>
                        <dd className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                          {formatZar(ownershipBreakdown.annualTyreReplacementZar)} / yr
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Insurance, Tracking & Licence</dt>
                        <dd className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                          {formatZar(ownershipBreakdown.annualInsuranceAndTrackingZar)} / yr
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">In-Plan Service Consumables</dt>
                        <dd className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                          {formatZar(vehicle.ownershipCosts.inPlanAnnualServiceCostZar)} / yr
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="bg-white dark:bg-[#131822] border border-[#C93B2B]/40 dark:border-[#EF5340]/40 rounded-lg p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                        After Service Plan & Warranty Expire
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#C93B2B] dark:text-[#EF5340] tabular-nums">
                        +{formatZar(ownershipBreakdown.postPlanMonthlyIncreaseZar)} / mo
                      </span>
                    </div>
                    <div
                      data-testid="modal-post-plan-monthly"
                      className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums"
                    >
                      {formatZar(ownershipBreakdown.monthlyCostAfterPlanZar)} / mo
                    </div>
                    <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatZar(ownershipBreakdown.annualCostAfterPlanZar)} / year out-of-plan running
                    </div>
                    <dl className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Fuel / Energy + Tyres + Insurance</dt>
                        <dd className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                          {formatZar(
                            ownershipBreakdown.annualEnergyOrFuelZar +
                              ownershipBreakdown.annualTyreReplacementZar +
                              ownershipBreakdown.annualInsuranceAndTrackingZar
                          )}{' '}
                          / yr
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Post-Plan Routine Servicing Avg</dt>
                        <dd className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                          {formatZar(vehicle.ownershipCosts.postPlanAnnualServiceAvgZar)} / yr
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Post-Warranty Repair Reserve</dt>
                        <dd className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                          {formatZar(vehicle.ownershipCosts.postWarrantyAnnualRepairReserveZar)} / yr
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </section>

              {/* Track Day Locator - Geolocation & Search for Kyalami, Zwartkops, Killarney & Aldo Scribante */}
              <TrackDayLocatorSection
                vehicle={vehicle}
                unitSystem={unitSystem}
              />

              {/* Community Mods - Popular Third-Party Aftermarket Modifications & Reputable Local SA Tuning Shops */}
              <CommunityModsSection
                vehicle={vehicle}
                unitSystem={unitSystem}
                onOpenUpgradeRoadmap={() => setActiveTab('upgrades')}
              />

              <MarketSentimentPanel
                sentiment={vehicle.marketSentiment}
                reviewLinks={vehicle.reviewLinks}
                vehicleName={`${vehicle.brand} ${vehicle.model}`}
              />
            </div>
          )}

          {/* TAB 2: Trim Level Differences */}
          {activeTab === 'trims' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Model Trim Level Comparison
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Inspect exact mechanical, pricing, wheel, brake, and equipment differences across all SA trim grades.
                  </p>
                </div>
                {vehicle.trims.length > 1 && (
                  <div className="flex items-center gap-2 text-xs">
                    <label htmlFor="base-trim-select" className="text-slate-600 dark:text-slate-400">
                      Compare deltas vs:
                    </label>
                    <select
                      id="base-trim-select"
                      value={baseTrimIdx}
                      onChange={(e) => {
                        setBaseTrimIdx(Number(e.target.value));
                        setSelectedTyreOptionId(null);
                      }}
                      className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-medium"
                    >
                      {vehicle.trims.map((t, idx) => (
                        <option key={t.id} value={idx}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {vehicle.trims.map((trim, idx) => {
                  const delta = computeTrimDeltas(referenceTrim, trim);
                  const isRef = idx === baseTrimIdx;
                  const isVinMatched = Boolean(initialTrimId && trim.id === initialTrimId);
                  const trimPrice = trim.specialPriceZar ?? trim.priceZar;
                  const cardTyreProfile = getTrimTyreComparisonProfile(vehicle, trim.id);
                  const cardStdTyre = cardTyreProfile.options.find((o) => o.tier === 'Standard OEM') ?? cardTyreProfile.options[0];
                  const cardOptTyre = cardTyreProfile.options.find((o) => o.tier !== 'Standard OEM');
                  return (
                    <div
                      key={trim.id}
                      data-testid={`trim-card-${trim.id}`}
                      className={`border rounded-lg p-4 flex flex-col justify-between gap-4 ${
                        isVinMatched
                          ? 'border-[#C93B2B] dark:border-[#EF5340] ring-2 ring-[#C93B2B]/25 bg-slate-50/70 dark:bg-[#171E2B]'
                          : isRef
                          ? 'border-slate-400 dark:border-slate-600 bg-slate-50/70 dark:bg-[#171E2B]'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822]'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {trim.name}
                          </h4>
                          {isVinMatched ? (
                            <span
                              data-testid="vin-matched-trim-badge"
                              className="text-[11px] font-mono font-bold text-[#C93B2B] dark:text-[#EF5340] shrink-0"
                            >
                              VIN Match
                            </span>
                          ) : (
                            isRef && (
                              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                                Baseline
                              </span>
                            )
                          )}
                        </div>

                        <div>
                          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                            {formatZar(trimPrice)}
                          </div>
                          {!isRef && (
                            <div className="font-mono text-xs text-[#C93B2B] dark:text-[#EF5340] tabular-nums">
                              {delta.priceDeltaZar >= 0 ? '+' : ''}
                              {formatZar(delta.priceDeltaZar)} vs {referenceTrim.name.split(' ')[0]}
                            </div>
                          )}
                        </div>

                        <dl className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Power / Torque</dt>
                            <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                              {trim.powerKw} kW / {trim.torqueNm} Nm
                            </dd>
                            {!isRef && delta.powerKwDelta !== 0 && (
                              <dd className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
                                {delta.powerKwDelta > 0 ? `+${delta.powerKwDelta}` : delta.powerKwDelta} kW
                              </dd>
                            )}
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">0-100 / Redline</dt>
                            <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                              {trim.zeroTo100Sec}s ·{' '}
                              {getTrimRedlineRpm(vehicle, trim)
                                ? `${getTrimRedlineRpm(vehicle, trim)!.toLocaleString()} RPM`
                                : 'EV'}
                            </dd>
                            <dd className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                              0-100-0:{' '}
                              {perfAndFuelMeta.zeroTo100To0Sec !== null &&
                              trim.zeroTo100Sec !== null &&
                              vehicle.performance.zeroTo100Sec !== null
                                ? `${Number(
                                    (
                                      trim.zeroTo100Sec +
                                      Math.max(
                                        2.5,
                                        perfAndFuelMeta.zeroTo100To0Sec -
                                          vehicle.performance.zeroTo100Sec
                                      )
                                    ).toFixed(1)
                                  )}s`
                                : 'N/A'}
                              {perfAndFuelMeta.zeroTo200Sec !== null
                                ? ` · 0-200: ${perfAndFuelMeta.zeroTo200Sec}s`
                                : ''}
                            </dd>
                          </div>
                          <div className="col-span-2">
                            <dt className="text-slate-500 dark:text-slate-400">Efficiency, Fuel & Test Tyres</dt>
                            <dd className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                              {trim.energyConsumptionKwh100km
                                ? `${trim.energyConsumptionKwh100km.toFixed(1)} kWh/100km`
                                : trim.fuelEconomyL100km !== null
                                ? `${trim.fuelEconomyL100km.toFixed(1)} L/100km`
                                : 'Not stated by OEM'}
                              {trim.claimedRangeKm ? ` · ${trim.claimedRangeKm} km range` : ''}
                            </dd>
                            <dd className="text-[10.5px] text-slate-500 dark:text-slate-400 font-mono">
                              {perfAndFuelMeta.octaneRatingRon} · {perfAndFuelMeta.economyTyreClassification}
                            </dd>
                          </div>
                          <div className="col-span-2">
                            <dt className="text-slate-500 dark:text-slate-400">Drivetrain & Gearbox</dt>
                            <dd className="font-medium text-slate-800 dark:text-slate-200">
                              {trim.drivetrain} · {trim.gearbox}
                            </dd>
                          </div>
                          <div className="col-span-2">
                            <dt className="text-slate-500 dark:text-slate-400">Wheels & Brakes</dt>
                            <dd className="text-slate-700 dark:text-slate-300">
                              {trim.wheelSize} · {trim.brakeSummary}
                            </dd>
                          </div>
                          <div className="col-span-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                            <dt className="text-slate-500 dark:text-slate-400">
                              Tyre Fitment & Brands (SA Set Pricing)
                            </dt>
                            <dd className="text-slate-800 dark:text-slate-200 mt-0.5 space-y-0.5">
                              <div className="font-mono text-[11px] font-semibold text-slate-900 dark:text-white">
                                {cardTyreProfile.isStaggered ? 'Staggered' : 'Symmetric'} · F {cardStdTyre?.frontSize ?? ''} / R {cardStdTyre?.rearSize ?? ''}
                              </div>
                              {cardStdTyre && (
                                <div className="text-[11px] text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                                  Std: {cardStdTyre.brand} {cardStdTyre.model} ({formatZar(cardStdTyre.avgReplacementSet4Zar)} · Perf {cardStdTyre.performanceScore.toFixed(1)} / Dur {cardStdTyre.durabilityScore.toFixed(1)})
                                </div>
                              )}
                              {cardOptTyre && (
                                <div className="text-[11px] text-[#C93B2B] dark:text-[#EF5340] font-mono tabular-nums">
                                  Opt: {cardOptTyre.brand} {cardOptTyre.model} ({formatZar(cardOptTyre.avgReplacementSet4Zar)})
                                </div>
                              )}
                            </dd>
                          </div>
                        </dl>

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            Trim Highlights & Mechanical Changes
                          </div>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                            {trim.keyDifferences.map((diff) => (
                              <li key={diff}>{diff}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                        Safety Additions: {trim.standardSafetyAdditions.join(' · ')}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Trim-Specific Standard vs. Optional Tyre Brand Comparison Table (synced with baseline trim) */}
              <TrimTyreComparisonSection
                vehicle={vehicle}
                trimTyreProfile={trimTyreProfile}
                baseTrimIdx={baseTrimIdx}
                onChangeTrimIdx={(idx) => {
                  setBaseTrimIdx(idx);
                  setSelectedTyreOptionId(null);
                }}
                activeTyreOption={activeTyreOption}
                standardTyreOption={standardTyreOption}
                onSelectTyreOption={(id) => setSelectedTyreOptionId(id)}
                selectId="trims-tab-tyre-trim-select"
                testIdPrefix="trims-tab"
              />
            </div>
          )}

          {/* TAB 3: Dyno, Brakes, Nürburgring & Aftermarket */}
          {activeTab === 'telemetry' && (
            <div className="space-y-6">
              {/* Dyno Curve with Toggleable Side-by-Side 2-Trim D3.js Overlay, Redline RPM & Lap Telemetry Mode */}
              <section
                ref={dynoSectionRef}
                data-testid="dyno-d3-section"
                className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Gauge className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
                      <span>D3.js Dyno Power & Torque Curve ({vehicle.engineCode})</span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Interactive D3.js torque/power curves with Redline RPM markers. Toggle side-by-side overlay to compare two trims directly.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      data-testid="dyno-stock-vs-retuned-toggle"
                      aria-pressed={overlayStockVsRetuned}
                      onClick={() => {
                        setOverlayStockVsRetuned((prev) => {
                          const next = !prev;
                          if (next) setOverlayVariants(false);
                          return next;
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        overlayStockVsRetuned
                          ? 'bg-amber-600 dark:bg-amber-500 border-amber-600 dark:border-amber-500 text-white dark:text-slate-950'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {overlayStockVsRetuned
                          ? 'Stock vs. Re-Tuned Active'
                          : 'Factory Stock vs. Re-Tuned'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="dyno-overlay-toggle"
                      aria-pressed={overlayVariants}
                      onClick={() => {
                        setOverlayVariants((prev) => {
                          const next = !prev;
                          if (next) setOverlayStockVsRetuned(false);
                          return next;
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        overlayVariants
                          ? 'bg-[#C93B2B] dark:bg-[#EF5340] border-[#C93B2B] dark:border-[#EF5340] text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {overlayVariants
                          ? 'Overlay Active (2 Trims)'
                          : 'Compare 2 Trims (D3 Overlay)'}
                      </span>
                    </button>

                    <div
                      data-testid="dyno-redline-summary"
                      className="font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums"
                    >
                      Redline:{' '}
                      <strong className="text-slate-900 dark:text-white">
                        {getTrimRedlineRpm(vehicle, dynoTrimA)
                          ? `${getTrimRedlineRpm(vehicle, dynoTrimA)!.toLocaleString()} RPM`
                          : 'Single-Speed EV'}
                      </strong>
                      {vehicle.governorAndLimiter?.softLimiterRpm
                        ? ` · Soft Cut ${vehicle.governorAndLimiter.softLimiterRpm.toLocaleString()} RPM`
                        : ''}
                    </div>
                  </div>
                </div>

                {/* Factory Stock vs. Re-Tuned Calibration Strip (for Selected Trim) */}
                {overlayStockVsRetuned && (
                  <div
                    data-testid="dyno-retune-summary"
                    className="p-3.5 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <label
                          htmlFor="dyno-retune-trim-select"
                          className="font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap"
                        >
                          Selected Trim Level:
                        </label>
                        <select
                          id="dyno-retune-trim-select"
                          data-testid="dyno-retune-trim-select"
                          value={dynoTrimA?.id ?? ''}
                          onChange={(e) => setDynoTrimAId(e.target.value)}
                          className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-medium cursor-pointer"
                        >
                          {vehicle.trims.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name} ({t.powerKw} kW / {t.torqueNm} Nm)
                            </option>
                          ))}
                        </select>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                        {stockVsRetunedProfile.tuneStageLabel} · Est. {formatZar(stockVsRetunedProfile.saEstimatedCostZar)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono tabular-nums">
                      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded px-3 py-2">
                        <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                          Peak Power (Stock → Re-Tuned)
                        </div>
                        <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                          {stockVsRetunedProfile.stockPeakKw} kW → {stockVsRetunedProfile.retunedPeakKw} kW{' '}
                          <span className="text-emerald-700 dark:text-emerald-400">
                            (+{stockVsRetunedProfile.gainKw} kW / +{stockVsRetunedProfile.gainPctKw}%)
                          </span>
                        </div>
                      </div>

                      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded px-3 py-2">
                        <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                          Peak Torque (Stock → Re-Tuned)
                        </div>
                        <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                          {stockVsRetunedProfile.stockPeakTorqueNm} Nm → {stockVsRetunedProfile.retunedPeakTorqueNm} Nm{' '}
                          <span className="text-emerald-700 dark:text-emerald-400">
                            (+{stockVsRetunedProfile.gainTorqueNm} Nm / +{stockVsRetunedProfile.gainPctNm}%)
                          </span>
                        </div>
                      </div>

                      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded px-3 py-2">
                        <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                          Fuel & Redline Calibration
                        </div>
                        <div className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                          {stockVsRetunedProfile.retunedRedlineRpm
                            ? `${stockVsRetunedProfile.retunedRedlineRpm.toLocaleString()} RPM`
                            : 'EV Inverter Map'}{' '}
                          <span className="font-sans font-normal text-[11px] text-slate-500 dark:text-slate-400">
                            · {stockVsRetunedProfile.fuelRequirement}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {stockVsRetunedProfile.tunerNotes}
                    </p>
                  </div>
                )}

                {/* Toggleable Side-by-Side Two-Trim Selector & Peak Delta Strip */}
                {overlayVariants && (
                  <div
                    data-testid="dyno-variant-selector"
                    className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 space-y-3"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="flex items-center justify-between gap-2 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md px-3 py-2">
                        <label
                          htmlFor="dyno-trim-a-select"
                          className="font-semibold text-[#C93B2B] dark:text-[#EF5340] whitespace-nowrap"
                        >
                          Trim A (Primary):
                        </label>
                        <select
                          id="dyno-trim-a-select"
                          data-testid="dyno-trim-a-select"
                          value={dynoTrimA?.id ?? ''}
                          onChange={(e) => setDynoTrimAId(e.target.value)}
                          className="flex-1 min-w-0 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-medium cursor-pointer"
                        >
                          {vehicle.trims.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name} ({t.powerKw} kW / {t.torqueNm} Nm)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-between gap-2 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md px-3 py-2">
                        <label
                          htmlFor="dyno-trim-b-select"
                          className="font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap"
                        >
                          Trim B (Overlay):
                        </label>
                        {vehicle.trims.length > 1 ? (
                          <select
                            id="dyno-trim-b-select"
                            data-testid="dyno-trim-b-select"
                            value={dynoTrimB?.id ?? ''}
                            onChange={(e) => setDynoTrimBId(e.target.value)}
                            className="flex-1 min-w-0 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-medium cursor-pointer"
                          >
                            {vehicle.trims.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name} ({t.powerKw} kW / {t.torqueNm} Nm)
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                            Stage 1 ECU Benchmark (+{vehicle.aftermarketSupport.stage1GainKw ?? 0} kW)
                          </span>
                        )}
                      </div>
                    </div>

                    {twoTrimDynoComparison && vehicle.trims.length > 1 && (
                      <div
                        data-testid="dyno-side-by-side-deltas"
                        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono tabular-nums"
                      >
                        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded px-3 py-2">
                          <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                            Peak Power Delta (B vs A)
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                            {twoTrimDynoComparison.trimAPowerKw} kW vs {twoTrimDynoComparison.trimBPowerKw} kW{' '}
                            <span
                              className={
                                twoTrimDynoComparison.powerDeltaKw >= 0
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-[#C93B2B] dark:text-[#EF5340]'
                              }
                            >
                              ({twoTrimDynoComparison.powerDeltaKw >= 0 ? '+' : ''}
                              {twoTrimDynoComparison.powerDeltaKw} kW)
                            </span>
                          </div>
                        </div>

                        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded px-3 py-2">
                          <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                            Peak Torque Delta (B vs A)
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                            {twoTrimDynoComparison.trimATorqueNm} Nm vs {twoTrimDynoComparison.trimBTorqueNm} Nm{' '}
                            <span
                              className={
                                twoTrimDynoComparison.torqueDeltaNm >= 0
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-[#C93B2B] dark:text-[#EF5340]'
                              }
                            >
                              ({twoTrimDynoComparison.torqueDeltaNm >= 0 ? '+' : ''}
                              {twoTrimDynoComparison.torqueDeltaNm} Nm)
                            </span>
                          </div>
                        </div>

                        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded px-3 py-2">
                          <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                            Redline RPM Comparison
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                            {twoTrimDynoComparison.trimARedlineRpm
                              ? `${twoTrimDynoComparison.trimARedlineRpm.toLocaleString()} vs ${twoTrimDynoComparison.trimBRedlineRpm?.toLocaleString()} RPM`
                              : 'EV Single-Speed'}
                            {twoTrimDynoComparison.redlineDeltaRpm !== null &&
                              twoTrimDynoComparison.redlineDeltaRpm !== 0 && (
                                <span className="text-amber-700 dark:text-amber-400">
                                  {' '}
                                  ({twoTrimDynoComparison.redlineDeltaRpm > 0 ? '+' : ''}
                                  {twoTrimDynoComparison.redlineDeltaRpm.toLocaleString()} RPM)
                                </span>
                              )}
                          </div>
                        </div>
                      </div>
                    )}

                    {!variantInfo.hasDistinctTunes && vehicle.trims.length > 1 && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Note: Selected trims share identical factory engine output; mechanical differences are chassis/drivetrain focused.
                      </div>
                    )}
                  </div>
                )}

                {/* Fuel Octane Requirements & Performance Tires Context for Dyno Results */}
                <div
                  data-testid="dyno-fuel-octane-requirements"
                  className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Fuel Octane Requirements (Dyno Results)
                    </div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-white">
                      Stock Calibration: {perfAndFuelMeta.octaneRatingRon}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      {perfAndFuelMeta.fuelUsedLabel} · Re-Tuned Map:{' '}
                      <span className="font-mono font-semibold">
                        {stockVsRetunedProfile.fuelRequirement}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Performance Tires (Factory Fitment vs. Aftermarket Variants)
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Factory Fitment: {factoryFitmentTyreLabel} ({perfAndFuelMeta.economyTyreClassification})
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      Aftermarket Performance Variants:{' '}
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {aftermarketTyreVariantsLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <DynoChart
                  series={activeDynoSeries}
                  height={250}
                  exportFilenamePrefix={`${vehicle.year}-${vehicle.brand}-${vehicle.model}`}
                  telemetryOverlay={activeLapTelemetry}
                  onClearTelemetryOverlay={() => setActiveLapTelemetry(null)}
                />
              </section>

              {/* Dedicated Visual Nürburgring Sector Times, Weather Conditions, History & Global Leaderboard */}
              {vehicle.nurburgring && (
                <NurburgringTelemetryPanel
                  vehicleId={vehicle.id}
                  nurburgring={vehicle.nurburgring}
                  vehicleLabel={`${vehicle.brand} ${vehicle.model}`}
                  powerKw={vehicle.powerKw}
                  drivetrain={vehicle.drivetrain}
                  allVehicles={allVehicles ?? SA_VEHICLES}
                  onSelectVehicle={onSelectVehicle}
                  activeTelemetryLapId={activeLapTelemetry?.lapId ?? null}
                  telemetryLoadingLapId={telemetryLoadingLapId}
                  telemetryError={telemetryError}
                  onToggleLapTelemetry={handleToggleLapTelemetry}
                  onSyncActiveLapTelemetry={handleSyncActiveLapTelemetry}
                  onJumpToDyno={() =>
                    dynoSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    })
                  }
                />
              )}

              {/* Other International & South African Circuit Lap Times (for vehicles without Nürburgring Global Circuit Registry) */}
              {!vehicle.nurburgring && <OtherTrackTimesPanel vehicle={vehicle} />}

              {/* SA Track-Day & Highveld Pit-Lane Engineering Prep Hub */}
              <TrackDayPitLanePrepPanel vehicle={vehicle} unitSystem={unitSystem} />

              {/* Track Day Locator - Geolocation & Search for Kyalami, Zwartkops, Killarney & Aldo Scribante */}
              <TrackDayLocatorSection vehicle={vehicle} unitSystem={unitSystem} />

              {/* D3.js Visual Radar Chart: Factory vs. Aftermarket Tire Grip & Longevity Comparison */}
              <TireGripLongevityRadarChart
                vehicle={vehicle}
                trimTyreProfile={trimTyreProfile}
                trimName={referenceTrim?.name}
              />

              {/* Performance Figures & Brake Hardware */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section
                  data-testid="comprehensive-acceleration-suite"
                  className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3"
                >
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Comprehensive Acceleration Suite (0-100, 0-100-0 & 0-200 km/h)
                  </h3>
                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs pt-1">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">0-100 km/h</dt>
                      <dd className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {vehicle.performance.zeroTo100Sec} s
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">0-100-0 km/h</dt>
                      <dd
                        data-testid="accel-zero-to-100-0"
                        className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums"
                        title={perfAndFuelMeta.zeroTo100To0Note}
                      >
                        {perfAndFuelMeta.zeroTo100To0Sec !== null
                          ? `${perfAndFuelMeta.zeroTo100To0Sec} s`
                          : 'N/A'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">0-200 km/h</dt>
                      <dd
                        data-testid="accel-zero-to-200"
                        className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums"
                        title={perfAndFuelMeta.zeroTo200Note}
                      >
                        {perfAndFuelMeta.zeroTo200Sec !== null
                          ? `${perfAndFuelMeta.zeroTo200Sec} s`
                          : 'N/A (Gov)'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Quarter Mile (400m)</dt>
                      <dd className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                        {vehicle.performance.quarterMileSec} s @ {vehicle.performance.quarterMileTrapKmh} km/h
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Top Speed</dt>
                      <dd className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                        {vehicle.performance.topSpeedKmh} km/h
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Fuel Economy</dt>
                      <dd className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                        {formatEfficiency(vehicle)}
                      </dd>
                    </div>
                  </dl>

                  {/* Performance Tires (Factory vs Aftermarket) & Fuel Octane Requirements */}
                  <div
                    data-testid="accel-tyre-fuel-basis"
                    className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px]"
                  >
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Performance Tires & Fuel Octane Requirements
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-white">
                        Performance Tires (Factory vs. Aftermarket):
                      </strong>{' '}
                      <span
                        className={
                          perfAndFuelMeta.accelTestTyreClassification ===
                          'Performance / Semi-Slick Tyres'
                            ? 'font-semibold text-amber-700 dark:text-amber-400'
                            : 'font-semibold text-slate-800 dark:text-slate-200'
                        }
                      >
                        {perfAndFuelMeta.accelTestTyreClassification}
                      </span>{' '}
                      · Factory Fitment: {factoryFitmentTyreLabel} · Aftermarket Variants:{' '}
                      {aftermarketTyreVariantsLabel}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300 font-mono">
                      <strong className="font-sans text-slate-900 dark:text-white">
                        Fuel Octane Requirements:
                      </strong>{' '}
                      {perfAndFuelMeta.accelTestFuelAndOctane}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-white">
                        Economy Test ({perfAndFuelMeta.economyTestCycle}):
                      </strong>{' '}
                      {perfAndFuelMeta.economyTyreClassification} ·{' '}
                      <span className="font-mono">{perfAndFuelMeta.octaneRatingRon}</span>
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {perfAndFuelMeta.zeroTo100To0Note} · {perfAndFuelMeta.saHighveldNote}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Braking System Specification
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">Supplier</span>
                        <span className="font-medium text-slate-900 dark:text-white">
                          {vehicle.brakes ? vehicle.brakes.supplier : 'Not stated by OEM'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">Caliper Pistons</span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                          {vehicle.brakes
                            ? `${vehicle.brakes.frontPistons}-Pot Front / ${vehicle.brakes.rearPistons}-Pot Rear`
                            : 'Not stated by OEM'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">Disc Diameter</span>
                        <span className="font-mono text-slate-900 dark:text-white tabular-nums">
                          {vehicle.brakes
                            ? `${vehicle.brakes.frontDiscMm} mm F / ${vehicle.brakes.rearDiscMm} mm R`
                            : 'Not stated by OEM'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">Architecture</span>
                        <span className="text-slate-700 dark:text-slate-300">
                          {vehicle.brakes ? vehicle.brakes.caliperType : 'Not stated by OEM'}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Track Context & Aftermarket Support */}
                <section className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
                  {!vehicle.nurburgring && (
                    <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-slate-400" />
                        <span>Track Lap Reference</span>
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        No factory Nürburgring Nordschleife time published for this platform segment.
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-slate-500" />
                      <span>SA Aftermarket Support ({vehicle.aftermarketSupport.rating})</span>
                    </h3>
                    {vehicle.aftermarketSupport.stage1GainKw && (
                      <div className="font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
                        Typical Stage 1 ECU Gain: +{vehicle.aftermarketSupport.stage1GainKw} kW / +
                        {vehicle.aftermarketSupport.stage1GainNm} Nm
                        {vehicle.aftermarketSupport.forgedInternalsLimitHp
                          ? ` · Stock Internals Limit: ~${vehicle.aftermarketSupport.forgedInternalsLimitHp} hp`
                          : ''}
                      </div>
                    )}
                    <ul className="text-xs text-slate-600 dark:text-slate-300 list-disc pl-4 space-y-1">
                      {vehicle.aftermarketSupport.popularMods.map((mod) => (
                        <li key={mod}>{mod}</li>
                      ))}
                    </ul>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      SA Tuners & Parts: {vehicle.aftermarketSupport.saTunersAndParts.join(' · ')}
                    </div>
                  </div>
                </section>
              </div>

              {/* Aerodynamics, Drag Coefficient, Speed Governor & Soft/Hard Rev Limiters */}
              {(vehicle.aerodynamics || vehicle.governorAndLimiter) && (
                <section
                  data-testid="aero-limiter-panel"
                  className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-slate-50/70 dark:bg-[#0E121A] space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Wind className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                        <span>Aerodynamics, Speed Governor & Rev Limiters</span>
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Drag efficiency, active aero hardware, electronic top-speed governor status, and stationary/redline limiter thresholds.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {vehicle.aerodynamics && (
                      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            Aerodynamic Drag & Downforce
                          </span>
                          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {vehicle.aerodynamics.activeAero ? 'Active Aero Equipped' : 'Fixed / Passive Aero'}
                          </span>
                        </div>

                        <dl className="grid grid-cols-3 gap-3 text-xs pt-1">
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Drag Coeff (Cd)</dt>
                            <dd
                              data-testid="aero-cd-value"
                              className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                            >
                              {vehicle.aerodynamics.dragCoefficientCd} Cd
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Frontal Area</dt>
                            <dd className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                              {vehicle.aerodynamics.frontalAreaM2
                                ? `${vehicle.aerodynamics.frontalAreaM2.toFixed(2)} m²`
                                : 'N/A'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Drag Area (CdA)</dt>
                            <dd className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                              {vehicle.aerodynamics.cdA
                                ? `${vehicle.aerodynamics.cdA.toFixed(2)} m²`
                                : 'N/A'}
                            </dd>
                          </div>
                        </dl>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                          {vehicle.aerodynamics.downforceOrAeroNote}
                        </p>
                      </div>
                    )}

                    {vehicle.governorAndLimiter && (
                      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <GaugeCircle className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                            <span>Speed Governor & ECU Limiters</span>
                          </span>
                          <span
                            data-testid="governor-status-badge"
                            className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                              vehicle.governorAndLimiter.hasSpeedGovernor
                                ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                                : 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                            }`}
                          >
                            {vehicle.governorAndLimiter.hasSpeedGovernor
                              ? `Governed @ ${vehicle.governorAndLimiter.governorLimitKmh} km/h`
                              : 'No Speed Governor'}
                          </span>
                        </div>

                        <dl className="grid grid-cols-3 gap-3 text-xs pt-1">
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Stationary Soft Limiter</dt>
                            <dd
                              data-testid="soft-limiter-value"
                              className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                            >
                              {vehicle.governorAndLimiter.softLimiterRpm
                                ? `${vehicle.governorAndLimiter.softLimiterRpm.toLocaleString()} RPM`
                                : 'None (EV)'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Hard Cut / Redline</dt>
                            <dd className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                              {vehicle.governorAndLimiter.hardCutRpm
                                ? `${vehicle.governorAndLimiter.hardCutRpm.toLocaleString()} RPM`
                                : 'N/A'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Unrestricted Vmax</dt>
                            <dd className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                              {vehicle.governorAndLimiter.topSpeedUnlimitedKmh
                                ? `${vehicle.governorAndLimiter.topSpeedUnlimitedKmh} km/h`
                                : `${vehicle.performance.topSpeedKmh} km/h`}
                            </dd>
                          </div>
                        </dl>

                        <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                          <p>{vehicle.governorAndLimiter.governorNote}</p>
                          <p className="text-slate-500 dark:text-slate-400">
                            <strong className="text-slate-700 dark:text-slate-200">Rev Limiter: </strong>
                            {vehicle.governorAndLimiter.limiterNote}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Modified Vehicle Build Sheet (if applicable) */}
              {vehicle.modifiedBuild && (
                <section className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] rounded-lg p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Modified Mechanical Build Sheet: {vehicle.modifiedBuild.buildTitle}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340] tabular-nums">
                      Dyno Verified: {vehicle.modifiedBuild.measuredOutputKw} kW /{' '}
                      {vehicle.modifiedBuild.measuredOutputNm} Nm · 0-100 in{' '}
                      {vehicle.modifiedBuild.measuredZeroTo100Sec}s
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">ECU & Transmission Tune</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
                        {vehicle.modifiedBuild.ecuTune}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Exhaust, Intake & Cooling</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
                        {vehicle.modifiedBuild.exhaustAndIntake}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Suspension & Tyres</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
                        {vehicle.modifiedBuild.suspensionAndChassis}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Brake Upgrade</dt>
                      <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
                        {vehicle.modifiedBuild.brakeUpgrade}
                      </dd>
                    </div>
                  </dl>
                </section>
              )}
              {/* Enthusiast Chassis Telemetry, Weight Balance, Acoustics & SA Track Readiness */}
              <EnthusiastTelemetryPanel vehicle={vehicle} />
            </div>
          )}

          {/* TAB 4: Dedicated Historical Manufacturer Recalls Tab */}
          {activeTab === 'recalls' && (
            <RecallsTabPanel
              vehicle={vehicle}
              selectedTrimId={referenceTrim?.id ?? 'all'}
              sharedPlatformRecalls={sharedPlatformRecalls}
              highlightFocus={recallFocusNonce > 0}
              onChangeTrimId={(tid) => {
                const idx = vehicle.trims.findIndex((t) => t.id === tid);
                if (idx >= 0) {
                  setBaseTrimIdx(idx);
                  setSelectedTyreOptionId(null);
                }
              }}
            />
          )}

          {/* TAB 5: SA Safety & Owner Issues */}
          {activeTab === 'safety' && (
            <div className="space-y-6">
              <VehicleSafetyAndOccupancyPanel
                vehicle={vehicle}
                allVehicles={allVehicles}
                baseTrimIdx={baseTrimIdx}
                onChangeTrimIdx={(idx) => {
                  setBaseTrimIdx(idx);
                  setSelectedTyreOptionId(null);
                }}
                testIdPrefix="safety-tab-occupancy"
              />

              <SafetyRegionAirbagPanel vehicle={vehicle} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recalls */}
                <section
                  data-testid="official-sa-recalls"
                  className={`border rounded-lg p-5 space-y-3 transition-all ${
                    recallFocusNonce > 0
                      ? 'border-[#C93B2B] dark:border-[#EF5340] ring-2 ring-[#C93B2B]/25'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Official SA Recall Campaigns ({vehicle.recalls.length})</span>
                  </h3>
                  {vehicle.recalls.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No active South African safety recalls logged for the current model year.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {vehicle.recalls.map((rec) => (
                        <div
                          key={rec.campaignId}
                          className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0 text-xs space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-slate-900 dark:text-white">
                              {rec.campaignId} · {rec.date}
                            </span>
                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${
                                  rec.status === 'Active'
                                    ? 'text-[#C93B2B] dark:text-[#EF5340]'
                                    : 'text-emerald-700 dark:text-emerald-400'
                                }`}
                              >
                                {rec.status === 'Active' && (
                                  <Flag className="w-3 h-3 shrink-0" aria-hidden="true" />
                                )}
                                <span>
                                  {rec.status === 'Active' ? 'Active - Unaddressed' : 'Resolved'}
                                </span>
                              </span>
                              <span
                                className={`font-semibold ${
                                  rec.severity === 'Safety Critical'
                                    ? 'text-[#C93B2B] dark:text-[#EF5340]'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                ({rec.severity})
                              </span>
                            </div>
                          </div>
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {rec.component}
                          </div>
                          <p className="text-slate-600 dark:text-slate-300">{rec.summary}</p>
                          <p className="text-emerald-700 dark:text-emerald-400">
                            Remedy: {rec.remedy}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Owner-Reported Common Issues */}
                <section className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Owner-Reported Common Mechanical Issues
                  </h3>
                  <div className="space-y-3">
                    {vehicle.commonIssues.map((issue) => (
                      <div
                        key={issue.title}
                        className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {issue.title}
                          </span>
                          <span className="font-mono text-slate-500 dark:text-slate-400">
                            {issue.frequency}
                          </span>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 font-mono">
                          Typical Mileage: {issue.mileageRangeKm} · Est. SA Cost:{' '}
                          {issue.saRepairEstimateZar}
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{issue.symptoms}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Shared-Platform Recall Campaigns */}
              <section
                data-testid="shared-platform-recalls"
                className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
                    <span>
                      Shared-Platform Recall Campaigns ({vehicle.platformInfo.platformCode} · {sharedPlatformRecalls.length})
                    </span>
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Includes cross-brand sister models built on the same chassis architecture
                  </span>
                </div>

                {sharedPlatformRecalls.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No shared-platform sibling recalls recorded for {vehicle.platformInfo.platformCode}.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {sharedPlatformRecalls.map((rec) => (
                      <div
                        key={rec.campaignId}
                        className="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] text-xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {rec.campaignId} · {rec.date}
                          </span>
                          <span
                            className={`font-semibold ${
                              rec.status === 'Active'
                                ? 'text-[#C93B2B] dark:text-[#EF5340]'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {rec.status === 'Active' ? 'Active Campaign' : 'Resolved'} ({rec.severity})
                          </span>
                        </div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {rec.component}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          Platform: {rec.platformCode} · Siblings: {rec.affectedSiblings.join(', ')}
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{rec.summary}</p>
                        <p className="text-emerald-700 dark:text-emerald-400">
                          Remedy: {rec.remedy}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 5: Market Sentiment & Social Media Reviews */}
          {activeTab === 'reviews' && (
            <MarketSentimentPanel
              sentiment={vehicle.marketSentiment}
              reviewLinks={vehicle.reviewLinks}
              vehicleName={`${vehicle.brand} ${vehicle.model}`}
            />
          )}

          {/* Print-only fallback so the Tire Performance & Durability Comparison Table is always included in printed reports regardless of active tab */}
          {activeTab !== 'overview' && activeTab !== 'trims' && (
            <div
              className="print-only-tyre-report"
              data-testid="print-only-tyre-report"
            >
              <TrimTyreComparisonSection
                vehicle={vehicle}
                trimTyreProfile={trimTyreProfile}
                baseTrimIdx={baseTrimIdx}
                onChangeTrimIdx={(idx) => {
                  setBaseTrimIdx(idx);
                  setSelectedTyreOptionId(null);
                }}
                activeTyreOption={activeTyreOption}
                standardTyreOption={standardTyreOption}
                onSelectTyreOption={(id) => setSelectedTyreOptionId(id)}
                selectId="print-fallback-tyre-trim-select"
                testIdPrefix="print-fallback"
              />
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
