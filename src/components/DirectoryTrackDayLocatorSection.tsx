import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Flag,
  MapPin,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import { formatZar } from '../utils/calculations';
import {
  GeoCoordinates,
  SA_MAJOR_CIRCUITS,
  SaMajorCircuitId,
} from '../utils/exhaustAudioAndTrackDayLocator';
import {
  DirectoryTrackDisciplineFilter,
  locateDirectorySaTrackDays,
} from '../utils/saEventsCatalog';

interface DirectoryTrackDayLocatorSectionProps {
  onOpenEventsPage: () => void;
}

const SAVED_TRACK_DAYS_STORAGE_KEY = 'autospec-saved-track-days-v1';

const CIRCUIT_TABS: Array<{ id: 'all' | SaMajorCircuitId; label: string }> = [
  { id: 'all', label: 'All 4 SA Circuits' },
  { id: 'kyalami', label: 'Kyalami' },
  { id: 'zwartkops', label: 'Zwartkops' },
  { id: 'killarney', label: 'Killarney' },
  { id: 'aldo-scribante', label: 'Aldo Scribante' },
];

const DISCIPLINE_TABS: Array<{
  id: DirectoryTrackDisciplineFilter;
  label: string;
}> = [
  { id: 'all', label: 'All Disciplines' },
  { id: 'cars-gt-hatch', label: 'Cars & GT' },
  { id: 'ev-handling', label: 'EV & Handling' },
  { id: '4x4-skidpan', label: '4x4 & Skidpan' },
  { id: 'motorbikes', label: 'Motorbikes' },
];

const QUICK_METRO_CITIES = [
  'Johannesburg',
  'Pretoria',
  'Cape Town',
  'Gqeberha',
  'Durban',
];

function loadSavedTrackEventIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_TRACK_DAYS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function DirectoryTrackDayLocatorSection({
  onOpenEventsPage,
}: DirectoryTrackDayLocatorSectionProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [userCoordinates, setUserCoordinates] = useState<GeoCoordinates | null>(
    null
  );
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [circuitFilter, setCircuitFilter] = useState<'all' | SaMajorCircuitId>(
    'all'
  );
  const [disciplineFilter, setDisciplineFilter] =
    useState<DirectoryTrackDisciplineFilter>('all');
  const [savedEventIds, setSavedEventIds] = useState<string[]>(() =>
    loadSavedTrackEventIds()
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

  const result = useMemo(
    () =>
      locateDirectorySaTrackDays({
        userCoordinates,
        searchQuery,
        circuitFilter,
        disciplineFilter,
      }),
    [userCoordinates, searchQuery, circuitFilter, disciplineFilter]
  );

  const handleUseLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus(
        'Browser geolocation is unavailable here - type any South African city or tap a quick metro button.'
      );
      return;
    }
    setIsLocating(true);
    setGeoStatus('Detecting your South African coordinates…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoordinates({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setSearchQuery('');
        setGeoStatus('Track days sorted by road distance from your GPS location.');
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setGeoStatus(
          'Location permission declined. Type your SA city (e.g. Cape Town, Pretoria, Midrand) instead.'
        );
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const toggleSaveEvent = (eventId: string) => {
    setSavedEventIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  return (
    <section
      data-testid="directory-track-day-locator"
      aria-labelledby="directory-track-day-locator-heading"
      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Kyalami · Zwartkops · Killarney · Aldo Scribante</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Dec 2026 - Feb 2027 Calendar</span>
          </div>
          <h2
            id="directory-track-day-locator-heading"
            className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2"
          >
            <Flag className="w-5 h-5 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
            <span>South African Track Day Locator</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Locate upcoming circuit sessions at South Africa&apos;s four premier racetracks using GPS geolocation or city search, with verified event dates, entry fees, and vehicle class eligibility.
          </p>
        </div>

        <button
          type="button"
          data-testid="directory-track-locator-view-all-events-btn"
          onClick={onOpenEventsPage}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>View Full SA Events Page</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Geolocation & Search Controls */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              data-testid="directory-track-search-input"
              aria-label="Search South African city, suburb, or circuit"
              value={searchQuery}
              onChange={(e) => {
                setUserCoordinates(null);
                setGeoStatus(null);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search SA city or circuit (e.g. Cape Town, Sandton, Kyalami, Gqeberha)…"
              className="w-full min-h-[44px] pl-9 pr-9 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
            />
            {(searchQuery || userCoordinates) && (
              <button
                type="button"
                aria-label="Clear location search"
                onClick={() => {
                  setSearchQuery('');
                  setUserCoordinates(null);
                  setGeoStatus(null);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            data-testid="directory-track-geolocate-btn"
            onClick={handleUseLocation}
            disabled={isLocating}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isLocating ? 'Locating…' : 'Use My Location'}</span>
          </button>
        </div>

        {/* Quick SA Cities + Active Nearest Circuit Readout */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              Quick SA Cities:
            </span>
            {QUICK_METRO_CITIES.map((city) => {
              const isSelected =
                searchQuery.trim().toLowerCase() === city.toLowerCase();
              return (
                <button
                  key={city}
                  type="button"
                  data-testid={`directory-track-city-${city.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => {
                    setUserCoordinates(null);
                    setGeoStatus(null);
                    setSearchQuery(city);
                  }}
                  className={`min-h-[34px] px-2.5 py-1 rounded border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>

          {result.nearestCircuit && (
            <div
              data-testid="directory-track-nearest-summary"
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400"
            >
              Nearest Circuit: <strong>{result.nearestCircuit.name}</strong> (
              <span className="font-mono tabular-nums">
                ~{result.nearestCircuit.distanceKm} km
              </span>
              )
            </div>
          )}
        </div>

        {geoStatus && (
          <div
            role="status"
            className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800 rounded-md px-3 py-2"
          >
            {geoStatus}
          </div>
        )}

        {/* Circuit & Discipline Filter Bars */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <div
            role="group"
            aria-label="Filter by South African circuit"
            className="flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0B0E14] overflow-x-auto"
          >
            {CIRCUIT_TABS.map((tab) => {
              const active = circuitFilter === tab.id;
              const distObj =
                tab.id !== 'all'
                  ? result.circuitDistances.find((c) => c.circuitId === tab.id)
                  : null;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`directory-track-circuit-${tab.id}`}
                  aria-pressed={active}
                  onClick={() => setCircuitFilter(tab.id)}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                  {distObj?.distanceKm !== null && distObj?.distanceKm !== undefined
                    ? ` · ${distObj.distanceKm} km`
                    : ''}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter by track day discipline"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {DISCIPLINE_TABS.map((tab) => {
              const active = disciplineFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`directory-track-discipline-${tab.id}`}
                  aria-pressed={active}
                  onClick={() => setDisciplineFilter(tab.id)}
                  className={`min-h-[36px] px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Upcoming Circuit Events Grid */}
      {result.events.length === 0 ? (
        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] p-6 text-center space-y-2 text-xs">
          <div className="font-semibold text-slate-800 dark:text-slate-100">
            No track day dates matched your active filters.
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setUserCoordinates(null);
              setCircuitFilter('all');
              setDisciplineFilter('all');
            }}
            className="text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
          >
            Reset Track Locator Filters
          </button>
        </div>
      ) : (
        <div
          data-testid="directory-track-events-list"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {result.events.slice(0, 6).map((item) => {
            const isSaved = savedEventIds.includes(item.event.id);
            const circuitMeta = SA_MAJOR_CIRCUITS[item.circuit.id];
            return (
              <article
                key={item.event.id}
                data-testid={`directory-track-card-${item.event.id}`}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-[#C93B2B] dark:text-[#EF5340] inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{item.event.dateDisplayLabel}</span>
                    </span>
                    {item.distanceKm !== null && (
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                        {item.distanceKm} km away
                        {item.isNearestCircuit ? ' · Nearest' : ''}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {item.event.title}
                  </h3>

                  <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {circuitMeta.name} · {circuitMeta.city}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{item.disciplineSummary}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">
                      {circuitMeta.lengthKm} km · {circuitMeta.turns} turns ·{' '}
                      {circuitMeta.driveByNoiseLimitDb} dB
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {item.event.formatSummary}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatZar(item.event.entryFeeZar)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.event.organizer} · {item.event.slotsRemaining} slots left
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid={`directory-track-save-${item.event.id}`}
                    aria-pressed={isSaved}
                    onClick={() => toggleSaveEvent(item.event.id)}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isSaved
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-100 hover:border-[#C93B2B]'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isSaved ? 'Saved Date' : 'Save Date'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
