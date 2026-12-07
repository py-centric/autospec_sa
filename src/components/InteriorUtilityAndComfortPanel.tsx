import { FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  Archive,
  Armchair,
  CheckCircle2,
  MinusCircle,
  Plus,
  Snowflake,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { formatZar } from '../utils/calculations';
import {
  DEFAULT_UNIT_SYSTEM,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';
import {
  evaluateVehicleComfortProfile,
  formatBottleCapacity,
  formatSmallStorageVolume,
  getLifestyleAndConnectedAddons,
  getVehicleInteriorUtilitySpec,
  LifestyleAddonGroup,
  loadStoredUserComfortBenchmarks,
  SA_COMFORT_BENCHMARK_ROUTES,
  saveStoredUserComfortBenchmarks,
  UserComfortBenchmark,
  validateUserComfortBenchmarkInput,
} from '../data/saInteriorUtilityAndComfortSpecs';

interface InteriorUtilityAndComfortPanelProps {
  vehicle: VehicleListing;
  unitSystem?: UnitSystemConfig;
  selectedAddonIds: string[];
  onToggleAddon: (addonId: string) => void;
  totalAcquisitionZar: number;
  addonsTotalZar: number;
}

export function InteriorUtilityAndComfortPanel({
  vehicle,
  unitSystem = DEFAULT_UNIT_SYSTEM,
  selectedAddonIds,
  onToggleAddon,
  totalAcquisitionZar,
  addonsTotalZar,
}: InteriorUtilityAndComfortPanelProps) {
  const [storedBenchmarks, setStoredBenchmarks] = useState<UserComfortBenchmark[]>(
    () => loadStoredUserComfortBenchmarks()
  );
  const [showContributeForm, setShowContributeForm] = useState<boolean>(false);
  const [addonFilter, setAddonFilter] = useState<'All' | LifestyleAddonGroup>('All');

  // Benchmark contribution form state
  const [contributorName, setContributorName] = useState<string>('');
  const [routeTested, setRouteTested] = useState<string>(
    SA_COMFORT_BENCHMARK_ROUTES[0]
  );
  const [stintDistanceKm, setStintDistanceKm] = useState<string>('570');
  const [seatMaterialScore, setSeatMaterialScore] = useState<number>(8);
  const [bolsterSupportScore, setBolsterSupportScore] = useState<number>(8);
  const [longDistanceScore, setLongDistanceScore] = useState<number>(8);
  const [rideComplianceScore, setRideComplianceScore] = useState<number>(8);
  const [comment, setComment] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  const utilitySpec = useMemo(
    () => getVehicleInteriorUtilitySpec(vehicle),
    [vehicle]
  );

  const comfortProfile = useMemo(
    () => evaluateVehicleComfortProfile(vehicle, storedBenchmarks),
    [vehicle, storedBenchmarks]
  );

  const lifestyleAddons = useMemo(
    () => getLifestyleAndConnectedAddons(vehicle),
    [vehicle]
  );

  const filteredAddons = useMemo(() => {
    if (addonFilter === 'All') return lifestyleAddons;
    return lifestyleAddons.filter((item) => item.group === addonFilter);
  }, [lifestyleAddons, addonFilter]);

  const selectedLifestyleCount = useMemo(
    () =>
      lifestyleAddons.filter(
        (item) =>
          item.fitmentStatus === 'Optional Add-On' &&
          selectedAddonIds.includes(item.id)
      ).length,
    [lifestyleAddons, selectedAddonIds]
  );

  const handleBenchmarkSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateUserComfortBenchmarkInput(vehicle.id, {
      contributorName,
      routeTested,
      stintDistanceKm: Number(stintDistanceKm),
      seatMaterialScore,
      bolsterSupportScore,
      longDistanceScore,
      rideComplianceScore,
      comment,
    });

    if (!validation.valid || !validation.item) {
      setFormError(validation.error ?? 'Please complete all benchmark fields.');
      return;
    }

    const updated = [validation.item, ...storedBenchmarks];
    setStoredBenchmarks(updated);
    saveStoredUserComfortBenchmarks(updated);
    setFormError(null);
    setContributorName('');
    setComment('');
    setShowContributeForm(false);
  };

  const isTwoWheeler = utilitySpec.isTwoWheeler;

  const comfortFactorRows = [
    {
      id: 'seat-material',
      label: isTwoWheeler
        ? 'Saddle Material, Grip & Thermal Breathability'
        : 'Seat Material, Upholstery & SA Summer Breathability',
      score: comfortProfile.seatMaterialAvg,
      detail: comfortProfile.seatMaterialSpec,
    },
    {
      id: 'bolster-support',
      label: isTwoWheeler
        ? 'Tank Knee-Lock Contour vs Stand-Over Comfort'
        : 'Lateral Bolster Support vs Daily Ingress / Thigh Comfort',
      score: comfortProfile.bolsterComfortAvg,
      detail: comfortProfile.bolsterProfileSpec,
    },
    {
      id: 'long-distance',
      label: 'Long-Distance Travel Suitability (SA N1 / N3 National Routes)',
      score: comfortProfile.longDistanceAvg,
      detail: comfortProfile.longDistanceSummary,
    },
    {
      id: 'ride-compliance',
      label: 'Lumbar Support & Coarse SA Tarmac Ride Compliance',
      score: comfortProfile.rideComplianceAvg,
      detail: comfortProfile.lumbarAndCushionNote,
    },
  ];

  return (
    <div data-testid="interior-utility-comfort-panel" className="space-y-6">
      {/* =====================================================================
          SECTION 1: INTERIOR UTILITY (Glovebox, Door Bins, Cupholders, Power)
         ===================================================================== */}
      <section
        data-testid="interior-utility-section"
        aria-labelledby="interior-utility-heading"
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Interior Utility & Cabin Storage</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Total Small-Item Volume:{' '}
                {formatSmallStorageVolume(
                  utilitySpec.totalSmallItemStorageLitres,
                  unitSystem
                )}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {utilitySpec.cupholderCountTotal}{' '}
                {utilitySpec.cupholderCountTotal === 1 ? 'Cupholder' : 'Cupholders'}
              </span>
            </div>
            <h3
              id="interior-utility-heading"
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
            >
              <Archive
                className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
                aria-hidden="true"
              />
              <span>
                {isTwoWheeler
                  ? 'Interior & Cockpit Utility - Tank Pocket, Hydration & Accessory Power'
                  : 'Interior Utility - Glovebox Volume, Door Bins, Cupholders & Power'}
              </span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl">
              {isTwoWheeler
                ? 'On-bike small-item compartments, bottle/hydration capacity, electrified pannier interfaces, and 12V/USB-C touring power.'
                : 'Measured everyday cabin storage volumes across the glovebox, front and rear door bottle mouldings, cupholders, centre armrest cubby, and 12V/230V fridge-ready outlets.'}
            </p>
          </div>
        </div>

        {/* 4 Primary Cabin Storage Metric Readouts */}
        <dl
          data-testid="interior-utility-kpi-grid"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-1"
        >
          <div className="border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-800 pb-3 sm:pb-0 sm:pr-4">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              {isTwoWheeler ? 'Tank / Tail Compartment' : 'Glovebox Volume'}
            </dt>
            <dd
              data-testid="utility-glovebox-volume"
              className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
            >
              {formatSmallStorageVolume(utilitySpec.gloveboxVolumeLitres, unitSystem)}
            </dd>
            <dd className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              {utilitySpec.gloveboxChilledOrLockableNote}
            </dd>
          </div>

          <div className="border-b sm:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 pb-3 sm:pb-0 lg:pr-4">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              {isTwoWheeler ? 'Pannier / Crash-Bar Bottle' : 'Door Bin Bottle Capacity'}
            </dt>
            <dd
              data-testid="utility-door-bin-capacity"
              className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
            >
              {utilitySpec.frontDoorBinBottleMl > 0
                ? `F: ${formatBottleCapacity(utilitySpec.frontDoorBinBottleMl, unitSystem)}${
                    utilitySpec.rearDoorBinBottleMl > 0
                      ? ` · R: ${formatBottleCapacity(
                          utilitySpec.rearDoorBinBottleMl,
                          unitSystem
                        )}`
                      : ''
                  }`
                : 'Tank-Bag / Hydration'}
            </dd>
            <dd className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              {utilitySpec.doorBinCapacitySummary}
            </dd>
          </div>

          <div className="sm:border-r border-slate-200 dark:border-slate-800 sm:pr-4">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Cupholder Count
            </dt>
            <dd
              data-testid="utility-cupholder-count"
              className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
            >
              {utilitySpec.cupholderCountTotal > 0
                ? `${utilitySpec.cupholderCountTotal} Total (${utilitySpec.cupholderFrontCount}F / ${utilitySpec.cupholderRearCount}R)`
                : '0 Fixed (Flask Mount)'}
            </dd>
            <dd className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              {utilitySpec.cupholderRetentionNote}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              {isTwoWheeler ? 'Under-Seat Tool / Tray Vol' : 'Centre Console Cubby'}
            </dt>
            <dd
              data-testid="utility-console-volume"
              className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
            >
              {utilitySpec.centerConsoleVolumeLitres > 0
                ? formatSmallStorageVolume(
                    utilitySpec.centerConsoleVolumeLitres,
                    unitSystem
                  )
                : 'Monoscocca Tail'}
            </dd>
            <dd className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              {utilitySpec.centerConsoleSummary}
            </dd>
          </div>
        </dl>

        {/* Power Outlets (12V / 230V Fridge Feed) & Clever Everyday Utility Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs">
          <div className="lg:col-span-5 space-y-1.5">
            <h4 className="font-semibold text-slate-900 dark:text-white">
              12V / 230V Fridge-Ready Power & USB-C Charging Architecture
            </h4>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {utilitySpec.powerAndFridgeOutletsSummary}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-1.5 lg:border-l border-slate-200 dark:border-slate-800 lg:pl-5">
            <h4 className="font-semibold text-slate-900 dark:text-white">
              Practical SA Everyday Storage & Tie-Down Details
            </h4>
            <ul className="space-y-1 text-slate-600 dark:text-slate-300">
              {utilitySpec.cleverUtilityFeatures.map((feat, idx) => (
                <li key={idx}>
                  <span aria-hidden="true" className="text-slate-400 mr-1.5">
                     - 
                  </span>
                  {feat.trim()}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: COMFORT PROFILE SCORE & USER-CONTRIBUTED SA BENCHMARKS
         ===================================================================== */}
      <section
        data-testid="comfort-profile-section"
        aria-labelledby="comfort-profile-heading"
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Comfort Profile Evaluation</span>
              <span aria-hidden="true">·</span>
              <span>{comfortProfile.suitabilityTier}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {comfortProfile.benchmarkCount} Owner{' '}
                {comfortProfile.benchmarkCount === 1 ? 'Benchmark' : 'Benchmarks'}
              </span>
            </div>
            <h3
              id="comfort-profile-heading"
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
            >
              <Armchair
                className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
                aria-hidden="true"
              />
              <span>
                Comfort Profile - Seat Material, Bolsters & Long-Distance Suitability
              </span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl">
              Composite touring comfort rating blending factory upholstery and bolster engineering with real-world South African owner long-distance benchmarks.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Composite Comfort Score
              </div>
              <div
                data-testid="comfort-profile-overall-score"
                className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums"
              >
                {comfortProfile.overallScore.toFixed(1)}{' '}
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                  / 10
                </span>
              </div>
            </div>

            <button
              type="button"
              data-testid="toggle-comfort-benchmark-form"
              aria-expanded={showContributeForm}
              onClick={() => {
                setShowContributeForm((prev) => !prev);
                setFormError(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {showContributeForm ? 'Close Form' : 'Contribute Benchmark'}
              </span>
            </button>
          </div>
        </div>

        {/* Interactive User-Contributed Comfort Benchmark Form */}
        {showContributeForm && (
          <form
            data-testid="comfort-benchmark-form"
            onSubmit={handleBenchmarkSubmit}
            noValidate
            className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-4 space-y-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Submit Your Long-Distance Seat & Comfort Benchmark ({vehicle.brand}{' '}
                {vehicle.model})
              </h4>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Updates the vehicle’s live Comfort Profile score immediately
              </span>
            </div>

            {formError && (
              <div
                role="alert"
                data-testid="comfort-benchmark-error"
                className="flex items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-md px-3 py-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <label
                  htmlFor={`comfort-name-${vehicle.id}`}
                  className="block font-medium text-slate-700 dark:text-slate-300"
                >
                  Your Name or Handle
                </label>
                <input
                  id={`comfort-name-${vehicle.id}`}
                  data-testid="comfort-input-name"
                  type="text"
                  value={contributorName}
                  onChange={(e) => setContributorName(e.target.value)}
                  placeholder="e.g. Lerato M. (Pretoria)"
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`comfort-route-${vehicle.id}`}
                  className="block font-medium text-slate-700 dark:text-slate-300"
                >
                  SA Route Tested
                </label>
                <select
                  id={`comfort-route-${vehicle.id}`}
                  data-testid="comfort-input-route"
                  value={routeTested}
                  onChange={(e) => setRouteTested(e.target.value)}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
                >
                  {SA_COMFORT_BENCHMARK_ROUTES.map((route) => (
                    <option key={route} value={route}>
                      {route}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`comfort-distance-${vehicle.id}`}
                  className="block font-medium text-slate-700 dark:text-slate-300"
                >
                  Continuous Stint Distance (km)
                </label>
                <input
                  id={`comfort-distance-${vehicle.id}`}
                  data-testid="comfort-input-distance"
                  type="number"
                  min={15}
                  max={5000}
                  value={stintDistanceKm}
                  onChange={(e) => setStintDistanceKm(e.target.value)}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-3 py-1.5 text-xs font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="space-y-1">
                <label
                  htmlFor={`comfort-mat-${vehicle.id}`}
                  className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-300"
                >
                  <span>Seat Material</span>
                  <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                    {seatMaterialScore}/10
                  </strong>
                </label>
                <input
                  id={`comfort-mat-${vehicle.id}`}
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={seatMaterialScore}
                  onChange={(e) => setSeatMaterialScore(Number(e.target.value))}
                  className="w-full accent-[#C93B2B] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`comfort-bolster-${vehicle.id}`}
                  className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-300"
                >
                  <span>Bolster Comfort</span>
                  <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                    {bolsterSupportScore}/10
                  </strong>
                </label>
                <input
                  id={`comfort-bolster-${vehicle.id}`}
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={bolsterSupportScore}
                  onChange={(e) => setBolsterSupportScore(Number(e.target.value))}
                  className="w-full accent-[#C93B2B] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`comfort-longdist-${vehicle.id}`}
                  className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-300"
                >
                  <span>Long-Distance</span>
                  <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                    {longDistanceScore}/10
                  </strong>
                </label>
                <input
                  id={`comfort-longdist-${vehicle.id}`}
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={longDistanceScore}
                  onChange={(e) => setLongDistanceScore(Number(e.target.value))}
                  className="w-full accent-[#C93B2B] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`comfort-ride-${vehicle.id}`}
                  className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-300"
                >
                  <span>SA Road Ride</span>
                  <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                    {rideComplianceScore}/10
                  </strong>
                </label>
                <input
                  id={`comfort-ride-${vehicle.id}`}
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={rideComplianceScore}
                  onChange={(e) => setRideComplianceScore(Number(e.target.value))}
                  className="w-full accent-[#C93B2B] cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label
                htmlFor={`comfort-notes-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                Seat Material, Bolster Fit & Highway Fatigue Notes
              </label>
              <textarea
                id={`comfort-notes-${vehicle.id}`}
                data-testid="comfort-input-comment"
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how the bolsters, upholstery heat, and lower-back support felt after several hours..."
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowContributeForm(false);
                  setFormError(null);
                }}
                className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                data-testid="submit-comfort-benchmark"
                className="px-4 py-1.5 rounded-md text-xs font-semibold bg-[#C93B2B] hover:bg-[#b03224] text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Save Comfort Benchmark
              </button>
            </div>
          </form>
        )}

        {/* 4-Factor Comfort Evaluation Matrix */}
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
          <table
            data-testid="comfort-factors-table"
            className="w-full text-xs text-left border-collapse"
          >
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-3 font-semibold">
                  Evaluated Comfort Factor & Hardware Specification
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Factor Score
                </th>
                <th className="py-2.5 px-3 font-semibold min-w-[165px]">
                  Benchmark Rating Bar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {comfortFactorRows.map((row) => {
                const pct = Math.min(100, Math.max(10, Math.round(row.score * 10)));
                const barTone =
                  row.score >= 8.5
                    ? 'bg-emerald-600 dark:bg-emerald-500'
                    : row.score >= 7.2
                    ? 'bg-sky-600 dark:bg-sky-500'
                    : 'bg-amber-600 dark:bg-amber-500';
                return (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 align-top"
                  >
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {row.label}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {row.detail}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      {row.score.toFixed(1)} / 10
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2 pt-1">
                        <div
                          className="h-2 flex-1 rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden"
                          aria-hidden="true"
                        >
                          <div
                            className={`h-full rounded-sm ${barTone}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap w-14 text-right">
                          {row.score >= 8.5
                            ? 'Plush GT'
                            : row.score >= 7.2
                            ? 'Balanced'
                            : 'Firm Sport'}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* User-Contributed SA Long-Distance Comfort Benchmarks Feed */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <h4 className="font-semibold text-slate-900 dark:text-white">
              User-Contributed South African Long-Distance Comfort Benchmarks
            </h4>
            <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              Showing {Math.min(4, comfortProfile.benchmarks.length)} of{' '}
              {comfortProfile.benchmarks.length}
            </span>
          </div>

          <div
            data-testid="comfort-benchmarks-list"
            className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md"
          >
            {comfortProfile.benchmarks.slice(0, 4).map((b) => {
              const entryAvg = (
                (b.seatMaterialScore +
                  b.bolsterSupportScore +
                  b.longDistanceScore +
                  b.rideComplianceScore) /
                4
              ).toFixed(1);
              return (
                <div key={b.id} className="p-3.5 text-xs space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-white">
                        {b.contributorName}
                      </strong>
                      <span aria-hidden="true">·</span>
                      <span>{b.routeTested}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {b.stintDistanceKm.toLocaleString()} km stint
                      </span>
                      {b.isUserSubmitted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                            Your Submission
                          </span>
                        </>
                      )}
                    </div>
                    <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                      Avg <strong className="text-slate-900 dark:text-white">{entryAvg}/10</strong>{' '}
                      (Mat {b.seatMaterialScore} · Bolster {b.bolsterSupportScore} · Long-Dist{' '}
                      {b.longDistanceScore} · Ride {b.rideComplianceScore})
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {b.comment}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: FRIDGE / COOLER & KEYLESS, APP, REMOTE START & MOVEMENT ADD-ONS
         ===================================================================== */}
      <section
        data-testid="utility-convenience-addons-section"
        aria-labelledby="utility-addons-heading"
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Touring Cooling & Connected Access Configurator</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {selectedLifestyleCount} Optional{' '}
                {selectedLifestyleCount === 1 ? 'Upgrade' : 'Upgrades'} Selected
              </span>
            </div>
            <h3
              id="utility-addons-heading"
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
            >
              <Snowflake
                className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
                aria-hidden="true"
              />
              <span>
                Fridge / Cooler, Keyless Entry, App, Remote Start & Remote Movement Add-Ons
              </span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl">
              Configure 12V/230V cabin & overland fridges/coolers alongside proximity keyless entry, connected smartphone telematics apps, remote climate start, and external remote movement controls. Selected options sync live with Total Acquisition.
            </p>
          </div>

          <div className="text-right font-mono tabular-nums">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Configured Acquisition Total
            </div>
            <div
              data-testid="utility-addons-acquisition-total"
              className="text-sm sm:text-base font-bold text-slate-900 dark:text-white"
            >
              {formatZar(totalAcquisitionZar)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {addonsTotalZar > 0
                ? `Includes +${formatZar(addonsTotalZar)} in add-ons`
                : 'Base vehicle price (no paid add-ons checked)'}
            </div>
          </div>
        </div>

        {/* Category Segmented Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter utility and remote control add-ons"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0E121A]"
          >
            {(
              [
                { id: 'All', label: `All Equipment (${lifestyleAddons.length})` },
                {
                  id: 'Cooling, Fridge & Cabin Utility',
                  label: 'Fridge, Cooler & Cabin Utility',
                },
                {
                  id: 'Keyless, App, Remote Start & Movement',
                  label: 'Keyless, App, Remote Start & Movement',
                },
              ] as const
            ).map((tab) => {
              const active = addonFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAddonFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-[#131822] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Structured Equipment & Add-On Configurator Table */}
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
          <table
            data-testid="utility-convenience-addons-table"
            className="w-full text-xs text-left border-collapse"
          >
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                  Capability Domain
                </th>
                <th className="py-2.5 px-3 font-semibold">
                  Hardware Package & Functional Details
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  SA Fitment & Price
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Build Selection
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredAddons.map((item) => {
                const isOptional = item.fitmentStatus === 'Optional Add-On';
                const isStandard = item.fitmentStatus === 'Standard Included';
                const isChecked = isOptional && selectedAddonIds.includes(item.id);

                return (
                  <tr
                    key={item.id}
                    className={`align-top transition-colors ${
                      isChecked
                        ? 'bg-[#C93B2B]/5 dark:bg-[#EF5340]/10'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-3 px-3 font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {item.domain}
                    </td>
                    <td className="py-3 px-3 space-y-1">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {item.powerOrHardwareSpec}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {isStandard ? (
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          R 0 · Factory Standard
                        </span>
                      ) : isOptional ? (
                        <span className="font-bold text-slate-900 dark:text-white">
                          +{formatZar(item.costZar)}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">
                          Not Available
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      {isOptional ? (
                        <label className="inline-flex items-center gap-2 cursor-pointer select-none font-medium text-slate-900 dark:text-white">
                          <input
                            type="checkbox"
                            data-testid={`toggle-lifestyle-addon-${item.id}`}
                            aria-label={`Add ${item.name} for ${formatZar(item.costZar)}`}
                            checked={isChecked}
                            onChange={() => onToggleAddon(item.id)}
                            className="w-4 h-4 accent-[#C93B2B] dark:accent-[#EF5340] cursor-pointer"
                          />
                          <span>{isChecked ? 'Added' : 'Add to Build'}</span>
                        </label>
                      ) : isStandard ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Equipped</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
                          <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>N/A</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
