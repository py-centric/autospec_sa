import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Download,
  ExternalLink,
  MapPin,
  Navigation,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { formatZar } from '../utils/calculations';
import { triggerFileDownload } from '../utils/exports';
import { GeoCoordinates } from '../utils/exhaustAudioAndTrackDayLocator';
import {
  buildAutomotiveEventIcs,
  createCommunityEventItem,
  filterAndSortSaEvents,
  NewCommunityEventDraft,
  SA_AUTOMOTIVE_EVENTS,
  SaAutomotiveEventCategory,
  SaAutomotiveEventItem,
  SaEventProvince,
  validateNewCommunityEventDraft,
} from '../utils/saEventsCatalog';
import { DetailTab } from './VehicleDetailModal';

interface EventsPageViewProps {
  vehicles: VehicleListing[];
  onInspectVehicle: (vehicle: VehicleListing, initialTab?: DetailTab) => void;
}

const RSVP_STORAGE_KEY = 'autospec-events-rsvp-v1';
const COMMUNITY_EVENTS_STORAGE_KEY = 'autospec-community-events-v1';

const EVENT_CATEGORIES: Array<'all' | SaAutomotiveEventCategory> = [
  'all',
  'Track Day',
  'Cars & Coffee',
  'Motor Show & Festival',
  '4x4 & Overland',
  'Motorcycle Meet',
];

const EVENT_PROVINCES: Array<'all' | SaEventProvince> = [
  'all',
  'Gauteng',
  'Western Cape',
  'KwaZulu-Natal',
  'Eastern Cape',
  'Mpumalanga',
];

const INITIAL_DRAFT: NewCommunityEventDraft = {
  title: '',
  category: 'Cars & Coffee',
  venue: '',
  city: '',
  province: 'Gauteng',
  isoDate: '2027-01-31',
  entryFeeZar: 0,
  summary: '',
};

function loadStringList(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string')
      : [];
  } catch {
    return [];
  }
}

function loadCommunityEvents(): SaAutomotiveEventItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMMUNITY_EVENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SaAutomotiveEventItem[]) : [];
  } catch {
    return [];
  }
}

export function EventsPageView({
  vehicles,
  onInspectVehicle,
}: EventsPageViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | SaAutomotiveEventCategory
  >('all');
  const [selectedProvince, setSelectedProvince] = useState<
    'all' | SaEventProvince
  >('all');
  const [freeOnly, setFreeOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [userCoords, setUserCoords] = useState<GeoCoordinates | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  const [rsvpIds, setRsvpIds] = useState<string[]>(() =>
    loadStringList(RSVP_STORAGE_KEY)
  );
  const [communityEvents, setCommunityEvents] = useState<
    SaAutomotiveEventItem[]
  >(() => loadCommunityEvents());

  const [showSubmitForm, setShowSubmitForm] = useState<boolean>(false);
  const [draft, setDraft] = useState<NewCommunityEventDraft>(INITIAL_DRAFT);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(rsvpIds));
    } catch {
      // Ignore storage error
    }
  }, [rsvpIds]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        COMMUNITY_EVENTS_STORAGE_KEY,
        JSON.stringify(communityEvents)
      );
    } catch {
      // Ignore storage error
    }
  }, [communityEvents]);

  const allEvents = useMemo(
    () => [...communityEvents, ...SA_AUTOMOTIVE_EVENTS],
    [communityEvents]
  );

  const visibleEvents = useMemo(
    () =>
      filterAndSortSaEvents(allEvents, {
        category: selectedCategory,
        province: selectedProvince,
        searchQuery,
        userCoordinates: userCoords,
        freeOnly,
      }),
    [
      allEvents,
      selectedCategory,
      selectedProvince,
      searchQuery,
      userCoords,
      freeOnly,
    ]
  );

  const toggleRsvp = (eventId: string) => {
    setRsvpIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus(
        'Geolocation unavailable here - type any South African city in the search bar to sort by distance.'
      );
      return;
    }
    setIsLocating(true);
    setGeoStatus('Detecting your location…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGeoStatus('Events sorted closest-first from your GPS coordinates.');
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setGeoStatus(
          'Location access denied. Type your SA city (e.g. Cape Town, Durban, Sandton) in search.'
        );
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const handleSubmitCommunityEvent = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateNewCommunityEventDraft(draft);
    if (!validation.valid) {
      setFormError(validation.error ?? 'Please complete all required fields.');
      setFormSuccess(null);
      return;
    }
    const created = createCommunityEventItem(draft);
    setCommunityEvents((prev) => [created, ...prev]);
    setRsvpIds((prev) => [...prev, created.id]);
    setDraft(INITIAL_DRAFT);
    setFormError(null);
    setFormSuccess(`Added "${created.title}" to the South African Events calendar.`);
    setShowSubmitForm(false);
  };

  return (
    <div data-testid="events-page-view" className="space-y-6">
      {/* Page Hero / Summary Bar */}
      <section className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              South African Motorsport &amp; Motoring Calendar · Dec 2026 - Apr 2027
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
              South African Automotive &amp; Track Day Events
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Browse upcoming track days at Kyalami, Zwartkops, Killarney, and Aldo Scribante alongside Cars &amp; Coffee meets, 4x4 overland clinics, motorcycle rallies, and manufacturer festivals.
            </p>
          </div>

          <button
            type="button"
            data-testid="events-open-submit-form-btn"
            onClick={() => {
              setShowSubmitForm((prev) => !prev);
              setFormError(null);
            }}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>
              {showSubmitForm ? 'Close Submission Form' : 'Submit Community Event'}
            </span>
          </button>
        </div>

        {/* Summary KPI Strip */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Listed SA Events</dt>
            <dd className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {allEvents.length}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Upcoming Track Days</dt>
            <dd className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {allEvents.filter((e) => e.category === 'Track Day').length}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Free-Entry Meets</dt>
            <dd className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
              {allEvents.filter((e) => e.entryFeeZar === 0).length}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Your RSVPs</dt>
            <dd
              data-testid="events-rsvp-count"
              className="font-mono text-xl font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-0.5"
            >
              {rsvpIds.length}
            </dd>
          </div>
        </dl>
      </section>

      {formSuccess && (
        <div
          role="status"
          data-testid="events-submit-success"
          className="rounded-md border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-3"
        >
          <span>{formSuccess}</span>
          <button
            type="button"
            onClick={() => setFormSuccess(null)}
            aria-label="Dismiss notification"
            className="p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Community Event Submission Form */}
      {showSubmitForm && (
        <form
          data-testid="events-submit-form"
          onSubmit={handleSubmitCommunityEvent}
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarPlus className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>Submit a South African Motoring Event</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowSubmitForm(false)}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              data-testid="events-submit-error"
              className="rounded-md border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-800 dark:text-red-300"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="space-y-1 sm:col-span-2 lg:col-span-2">
              <label htmlFor="evt-title" className="block font-semibold text-slate-700 dark:text-slate-200">
                Event Title *
              </label>
              <input
                id="evt-title"
                data-testid="events-input-title"
                type="text"
                value={draft.title}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                placeholder="e.g. Pretoria East Sunday Cars & Coffee"
                className="w-full min-h-[42px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="evt-category" className="block font-semibold text-slate-700 dark:text-slate-200">
                Category
              </label>
              <select
                id="evt-category"
                value={draft.category}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    category: e.target.value as SaAutomotiveEventCategory,
                  }))
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                {EVENT_CATEGORIES.filter((c) => c !== 'all').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="evt-venue" className="block font-semibold text-slate-700 dark:text-slate-200">
                Venue / Circuit *
              </label>
              <input
                id="evt-venue"
                data-testid="events-input-venue"
                type="text"
                value={draft.venue}
                onChange={(e) => setDraft((d) => ({ ...d, venue: e.target.value }))}
                placeholder="e.g. Hazelwood Precinct"
                className="w-full min-h-[42px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="evt-city" className="block font-semibold text-slate-700 dark:text-slate-200">
                City / Town *
              </label>
              <input
                id="evt-city"
                data-testid="events-input-city"
                type="text"
                value={draft.city}
                onChange={(e) => setDraft((d) => ({ ...d, city: e.target.value }))}
                placeholder="e.g. Pretoria"
                className="w-full min-h-[42px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="evt-province" className="block font-semibold text-slate-700 dark:text-slate-200">
                Province
              </label>
              <select
                id="evt-province"
                value={draft.province}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    province: e.target.value as SaEventProvince,
                  }))
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                {EVENT_PROVINCES.filter((p) => p !== 'all').map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="evt-date" className="block font-semibold text-slate-700 dark:text-slate-200">
                Event Date *
              </label>
              <input
                id="evt-date"
                type="date"
                value={draft.isoDate}
                onChange={(e) => setDraft((d) => ({ ...d, isoDate: e.target.value }))}
                className="w-full min-h-[42px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="evt-fee" className="block font-semibold text-slate-700 dark:text-slate-200">
                Entry Fee (ZAR, 0 = Free)
              </label>
              <input
                id="evt-fee"
                type="number"
                min={0}
                step={50}
                value={draft.entryFeeZar}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    entryFeeZar: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </div>

            <div className="space-y-1 sm:col-span-2 lg:col-span-3">
              <label htmlFor="evt-summary" className="block font-semibold text-slate-700 dark:text-slate-200">
                Event Details *
              </label>
              <textarea
                id="evt-summary"
                data-testid="events-input-summary"
                rows={2}
                value={draft.summary}
                onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
                placeholder="Describe schedule, parking, spectator access, or track requirements…"
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              data-testid="events-submit-confirm-btn"
              className="min-h-[42px] px-5 py-2 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
            >
              Publish Event
            </button>
          </div>
        </form>
      )}

      {/* Filter & Location Toolbar */}
      <section className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              data-testid="events-search-input"
              aria-label="Search events by city, circuit, or title"
              value={searchQuery}
              onChange={(e) => {
                setUserCoords(null);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search by city (Cape Town, Midrand, Durban) or event name…"
              className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter events by South African province"
              data-testid="events-province-select"
              value={selectedProvince}
              onChange={(e) =>
                setSelectedProvince(e.target.value as 'all' | SaEventProvince)
              }
              className="flex-1 sm:flex-none min-h-[44px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-xs font-medium text-slate-900 dark:text-white"
            >
              {EVENT_PROVINCES.map((prov) => (
                <option key={prov} value={prov}>
                  {prov === 'all' ? 'All SA Provinces' : prov}
                </option>
              ))}
            </select>

            <button
              type="button"
              data-testid="events-geolocate-btn"
              onClick={handleUseMyLocation}
              disabled={isLocating}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Navigation className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>{isLocating ? 'Locating…' : 'Near Me'}</span>
            </button>
          </div>
        </div>

        {geoStatus && (
          <div role="status" className="text-xs text-slate-600 dark:text-slate-300">
            {geoStatus}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Filter events by category"
            className="flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0B0E14] overflow-x-auto max-w-full"
          >
            {EVENT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  data-testid={`events-cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat === 'all' ? 'All Events' : cat}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-testid="events-free-only-toggle"
            aria-pressed={freeOnly}
            onClick={() => setFreeOnly((prev) => !prev)}
            className={`min-h-[36px] px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              freeOnly
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Free Entry Only
          </button>
        </div>
      </section>

      {/* Events Listing Grid */}
      {visibleEvents.length === 0 ? (
        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-10 text-center space-y-2">
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            No South African events match your active filters.
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedProvince('all');
              setFreeOnly(false);
              setSearchQuery('');
              setUserCoords(null);
            }}
            className="text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
          >
            Reset Event Filters
          </button>
        </div>
      ) : (
        <div
          data-testid="events-list-grid"
          className="grid grid-cols-1 lg:grid-cols-2 gap-5"
        >
          {visibleEvents.map((event) => {
            const isGoing = rsvpIds.includes(event.id);
            const totalGoing = event.rsvpBaseCount + (isGoing ? 1 : 0);
            const featuredVehicles = event.featuredVehicleIds
              .map((id) => vehicles.find((v) => v.id === id))
              .filter((v): v is VehicleListing => Boolean(v));

            return (
              <article
                key={event.id}
                data-testid={`event-card-${event.id}`}
                className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Unboxed Metadata Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                        {event.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{event.dateDisplayLabel}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{event.province}</span>
                    </div>

                    {event.distanceKm !== null && (
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        ~{event.distanceKm} km away
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {event.title}
                  </h2>

                  <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-100">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{event.venue}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{event.city}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{event.timeWindowLabel}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {event.summary}
                  </p>

                  {event.highlights.length > 0 && (
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                      {event.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  )}

                  {featuredVehicles.length > 0 && (
                    <div className="pt-1 space-y-1.5">
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Featured Models in Directory:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {featuredVehicles.map((fv) => (
                          <button
                            key={fv.id}
                            type="button"
                            onClick={() => onInspectVehicle(fv, 'overview')}
                            className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-[11px] font-semibold text-slate-800 dark:text-slate-200 hover:border-[#C93B2B] dark:hover:border-[#EF5340] transition-colors cursor-pointer"
                          >
                            <span>
                              {fv.brand} {fv.model}
                            </span>
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Action Bar */}
                <div className="pt-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {event.entryFeeZar === 0
                        ? 'Free Entry'
                        : formatZar(event.entryFeeZar)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <span>{event.entryFeeNote}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Users className="w-3 h-3" aria-hidden="true" />
                        <span>{totalGoing} going</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid={`event-rsvp-btn-${event.id}`}
                      aria-pressed={isGoing}
                      onClick={() => toggleRsvp(event.id)}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isGoing
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95'
                      }`}
                    >
                      {isGoing && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{isGoing ? 'Going' : 'RSVP'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        triggerFileDownload(
                          buildAutomotiveEventIcs(event),
                          `${event.id}.ics`,
                          'text/calendar;charset=utf-8'
                        )
                      }
                      aria-label={`Download calendar invite for ${event.title}`}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>.ics</span>
                    </button>

                    <a
                      href={event.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      <span>Organizer</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
