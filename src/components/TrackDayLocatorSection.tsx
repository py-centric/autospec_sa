import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  LocateFixed,
  Search,
  X,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { formatZar } from '../utils/calculations';
import {
  DEFAULT_UNIT_SYSTEM,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';
import {
  GeoCoordinates,
  locateAndRankSaTrackDays,
  SA_CITY_GAZETTEER,
  SA_MAJOR_CIRCUITS,
  SaMajorCircuitId,
} from '../utils/exhaustAudioAndTrackDayLocator';

interface TrackDayLocatorSectionProps {
  vehicle: VehicleListing;
  unitSystem?: UnitSystemConfig;
}

const SAVED_TRACK_DAYS_STORAGE_KEY = 'sa_saved_track_days_v1';

const CIRCUIT_TABS: Array<{ id: 'all' | SaMajorCircuitId; label: string }> = [
  { id: 'all', label: 'All 4 Circuits' },
  { id: 'kyalami', label: 'Kyalami (JHB)' },
  { id: 'zwartkops', label: 'Zwartkops (PTA)' },
  { id: 'killarney', label: 'Killarney (CPT)' },
  { id: 'aldo-scribante', label: 'Aldo Scribante (PE)' },
];

const QUICK_METRO_PRESETS: Array<{ id: string; shortLabel: string; query: string }> = [
  { id: 'jhb-sandton', shortLabel: 'Johannesburg', query: 'Johannesburg' },
  { id: 'pretoria-centurion', shortLabel: 'Pretoria', query: 'Pretoria' },
  { id: 'cape-town', shortLabel: 'Cape Town', query: 'Cape Town' },
  { id: 'gqeberha-pe', shortLabel: 'Gqeberha', query: 'Gqeberha' },
];

function loadSavedTrackDayIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_TRACK_DAYS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function formatCircuitDistance(
  distanceKm: number,
  unitSystem: UnitSystemConfig
): string {
  if (unitSystem.speedDistanceUnit === 'imperial') {
    const miles = Math.max(1, Math.round(distanceKm * 0.621371));
    return `${miles.toLocaleString()} mi`;
  }
  return `${distanceKm.toLocaleString()} km`;
}

export function TrackDayLocatorSection({
  vehicle,
  unitSystem = DEFAULT_UNIT_SYSTEM,
}: TrackDayLocatorSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [gpsCoordinates, setGpsCoordinates] = useState<GeoCoordinates | null>(
    null
  );
  const [geoStatus, setGeoStatus] = useState<
    'idle' | 'locating' | 'active' | 'error'
  >('idle');
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [circuitFilter, setCircuitFilter] = useState<'all' | SaMajorCircuitId>(
    'all'
  );
  const [capabilityMatchedOnly, setCapabilityMatchedOnly] = useState(true);
  const [savedEventIds, setSavedEventIds] = useState<string[]>(() =>
    loadSavedTrackDayIds()
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        SAVED_TRACK_DAYS_STORAGE_KEY,
        JSON.stringify(savedEventIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [savedEventIds]);

  const locatorResult = useMemo(
    () =>
      locateAndRankSaTrackDays(vehicle, {
        userCoordinates: gpsCoordinates,
        searchQuery,
        circuitFilter,
        capabilityMatchedOnly,
      }),
    [
      vehicle,
      gpsCoordinates,
      searchQuery,
      circuitFilter,
      capabilityMatchedOnly,
    ]
  );

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('error');
      setGeoMessage(
        'Browser geolocation is unavailable in this environment. Type a South African city (e.g. Sandton, Pretoria, Cape Town, Gqeberha) or choose a metro preset.'
      );
      return;
    }

    setGeoStatus('locating');
    setGeoMessage('Requesting device GPS coordinates...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: GeoCoordinates = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setGpsCoordinates(coords);
        setGeoStatus('active');
        setGeoMessage(null);
      },
      (err) => {
        setGeoStatus('error');
        if (err.code === 1) {
          setGeoMessage(
            'Location permission was declined. Enter a South African city or circuit name in the search field to rank nearest track days.'
          );
        } else {
          setGeoMessage(
            'Could not acquire a GPS fix right now. Enter your city (e.g. Johannesburg, Cape Town, Pretoria, Gqeberha) to sort by road distance.'
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 7000,
        maximumAge: 120000,
      }
    );
  };

  const handleClearLocationAndSearch = () => {
    setSearchQuery('');
    setGpsCoordinates(null);
    setGeoStatus('idle');
    setGeoMessage(null);
  };

  const handleApplyQuickMetro = (cityQuery: string) => {
    setGpsCoordinates(null);
    setGeoStatus('idle');
    setGeoMessage(null);
    setSearchQuery(cityQuery);
    setCircuitFilter('all');
  };

  const handleToggleSaveTrackDay = (eventId: string) => {
    setSavedEventIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  const distanceByCircuitId = useMemo(() => {
    const map: Partial<Record<SaMajorCircuitId, number | null>> = {};
    for (const entry of locatorResult.circuitDistances) {
      map[entry.circuit.id] = entry.distanceKm;
    }
    return map;
  }, [locatorResult.circuitDistances]);

  const savedMatchedCount = useMemo(
    () =>
      locatorResult.events.filter((item) =>
        savedEventIds.includes(item.event.id)
      ).length,
    [locatorResult.events, savedEventIds]
  );

  return (
    <section
      data-testid="track-day-locator-section"
      aria-labelledby="track-day-locator-heading"
      className="no-print border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-slate-900 space-y-5"
    >
      {/* Header & Vehicle Capability Tier Summary */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <h3
            id="track-day-locator-heading"
            className="font-display text-base font-bold text-slate-900 dark:text-white"
          >
            Track Day Locator - South African Major Circuits
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Upcoming Dec 2026 - Feb 2027 track days across Kyalami, Zwartkops,
            Killarney, and Aldo Scribante matched to {vehicle.brand}{' '}
            {vehicle.model} capabilities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
          <span
            data-testid="track-capability-tier-label"
            className="font-semibold text-emerald-700 dark:text-emerald-400"
          >
            {locatorResult.capability.tierHeadline}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="font-mono tabular-nums">
            {Math.round(locatorResult.capability.powerToWeightKwPerTonne)} kW/t
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="font-mono tabular-nums">
            {locatorResult.capability.peakExhaustDba} dBA Peak
          </span>
          {savedMatchedCount > 0 && (
            <>
              <span
                aria-hidden="true"
                className="text-slate-300 dark:text-slate-700"
              >
                ·
              </span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {savedMatchedCount} Saved
              </span>
            </>
          )}
        </div>
      </div>

      {/* Geolocation & SA City / Circuit Search Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <div className="relative flex-1">
            <label htmlFor="track-day-locator-search" className="sr-only">
              Search South African city, suburb, or circuit
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="track-day-locator-search"
              data-testid="track-day-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (gpsCoordinates && e.target.value.trim().length > 0) {
                  // Allow city search input to override previous GPS fix cleanly
                  const matchesCity = SA_CITY_GAZETTEER.some((c) =>
                    c.aliases.some((a) =>
                      a.includes(e.target.value.trim().toLowerCase())
                    )
                  );
                  if (matchesCity) {
                    setGpsCoordinates(null);
                    setGeoStatus('idle');
                  }
                }
              }}
              placeholder="Search SA city (Cape Town, Sandton, Pretoria, Gqeberha) or circuit / session..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-300"
            />
            {(searchQuery.length > 0 || gpsCoordinates !== null) && (
              <button
                type="button"
                onClick={handleClearLocationAndSearch}
                aria-label="Clear location and search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            data-testid="track-day-geolocate-btn"
            onClick={handleUseMyLocation}
            disabled={geoStatus === 'locating'}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <LocateFixed className="w-3.5 h-3.5 shrink-0" />
            {geoStatus === 'locating'
              ? 'Locating...'
              : gpsCoordinates
              ? 'GPS Location Active'
              : 'Use My Location'}
          </button>
        </div>

        {/* Quick SA Metro Origin Buttons + Active Proximity Readout */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 mr-1">
              Quick SA Metro:
            </span>
            {QUICK_METRO_PRESETS.map((preset) => {
              const isSelected =
                !gpsCoordinates &&
                locatorResult.resolvedSearchCity?.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`track-metro-preset-${preset.id}`}
                  onClick={() => handleApplyQuickMetro(preset.query)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {preset.shortLabel}
                </button>
              );
            })}
          </div>

          {locatorResult.activeOriginLabel && locatorResult.nearestCircuit && (
            <div
              data-testid="track-nearest-circuit-readout"
              className="text-xs text-slate-600 dark:text-slate-300"
            >
              <span>Origin: {locatorResult.activeOriginLabel}</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-400">
                ·
              </span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                Nearest: {locatorResult.nearestCircuit.shortName} (
                <span className="font-mono tabular-nums">
                  {formatCircuitDistance(
                    locatorResult.nearestCircuit.distanceKm,
                    unitSystem
                  )}
                </span>
                )
              </span>
            </div>
          )}
        </div>

        {geoMessage && (
          <p
            data-testid="track-geolocation-status"
            role="status"
            className="text-xs text-amber-700 dark:text-amber-400"
          >
            {geoMessage}
          </p>
        )}
      </div>

      {/* Segmented Circuit Filter Bar & Capability-Match Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pt-1">
        <div
          role="tablist"
          aria-label="Filter track days by South African circuit"
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90"
        >
          {CIRCUIT_TABS.map((tab) => {
            const isActive = circuitFilter === tab.id;
            const distKm =
              tab.id !== 'all' ? distanceByCircuitId[tab.id] ?? null : null;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`track-circuit-tab-${tab.id}`}
                onClick={() => setCircuitFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
                {distKm !== null && (
                  <span className="ml-1.5 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                    ({formatCircuitDistance(distKm, unitSystem)})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap shrink-0">
          <input
            type="checkbox"
            data-testid="track-capability-only-checkbox"
            checked={capabilityMatchedOnly}
            onChange={(e) => setCapabilityMatchedOnly(e.target.checked)}
            className="rounded border-slate-300 dark:border-slate-700 text-slate-900 focus:ring-slate-900"
          />
          <span>Matched to {vehicle.model} capabilities only</span>
        </label>
      </div>

      {/* Vehicle Capability & Scrutineering Note */}
      <div className="py-2.5 border-y border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
        <p>{locatorResult.capability.capabilitySummary}</p>
        <p className="text-slate-500 dark:text-slate-400">
          Pit & Scrutineering Note:{' '}
          {locatorResult.capability.prepAndRestrictionNote}
        </p>
      </div>

      {/* Upcoming Track Day Results List (Single-Elevation Divided Feed) */}
      {locatorResult.events.length === 0 ? (
        <div
          data-testid="track-day-empty-state"
          className="py-8 text-center space-y-3"
        >
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            No upcoming track days match your current circuit or keyword filter.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Reset filters to view upcoming sessions across Kyalami, Zwartkops,
            Killarney, and Aldo Scribante tailored to {vehicle.brand}{' '}
            {vehicle.model}.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCircuitFilter('all');
              setCapabilityMatchedOnly(true);
            }}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            Reset Track Day Filters
          </button>
        </div>
      ) : (
        <div
          data-testid="track-day-events-list"
          className="divide-y divide-slate-200 dark:divide-slate-800"
        >
          {locatorResult.events.map((item) => {
            const isSaved = savedEventIds.includes(item.event.id);
            const isNoiseWatch =
              item.noiseComplianceLabel.startsWith('Noise Watch');
            return (
              <article
                key={item.event.id}
                data-testid={`track-day-card-${item.event.id}`}
                className="py-4 first:pt-1 last:pb-1 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  {/* Quiet 1-line unboxed metadata kicker */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.circuit.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.circuit.city}, {item.circuit.province}
                    </span>
                    {item.distanceKm !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {formatCircuitDistance(item.distanceKm, unitSystem)}{' '}
                          away
                        </span>
                      </>
                    )}
                    {item.isNearestCircuit && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          Nearest SA Circuit
                        </span>
                      </>
                    )}
                  </div>

                  {/* Event Title & Date */}
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.event.title}
                    </h4>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {item.event.dateDisplayLabel}
                    </span>
                  </div>

                  {/* Format Summary */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.event.formatSummary}
                  </p>

                  {/* Technical Circuit & Compliance Line (Unboxed · separators) */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                    <span
                      className={
                        item.isCapabilityMatch
                          ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }
                    >
                      {item.matchBadgeLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {item.circuit.lengthKm} km / {item.circuit.turns} Turns
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {item.altitudePowerImpactNote}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        isNoiseWatch
                          ? 'font-medium text-amber-700 dark:text-amber-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }
                    >
                      {item.noiseComplianceLabel}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Scrutineering: {item.event.helmetAndSafetyRule}
                  </p>
                </div>

                {/* Right Column: Entry Fee, Slots & Working Actions */}
                <div className="flex sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-2.5 shrink-0">
                  <div className="lg:text-right">
                    <div className="font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-white">
                      {formatZar(item.event.entryFeeZar)}
                    </div>
                    <div className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      {item.event.slotsRemaining} pit slots open ·{' '}
                      {item.event.organizer}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid={`save-track-day-${item.event.id}`}
                      onClick={() => handleToggleSaveTrackDay(item.event.id)}
                      aria-pressed={isSaved}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                        isSaved
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          Saved Track Day
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5 shrink-0" />
                          Save Track Day
                        </>
                      )}
                    </button>

                    <a
                      href={SA_MAJOR_CIRCUITS[item.circuit.id].officialWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      Circuit Info
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
