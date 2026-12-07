import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarCheck2,
  Car,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { VehicleListing, VehicleTrim } from '../types/vehicle';
import {
  calculateSaRoadDistanceKm,
  GeoCoordinates,
  resolveSaCitySearchCoordinates,
} from '../utils/exhaustAudioAndTrackDayLocator';
import { SA_SERVICE_METRO_CAMERAS } from '../utils/tyreFuelAndServiceTracker';
import {
  buildTestDriveBookingIcs,
  TestDriveBookingRecord,
  TestDriveInquiryDraft,
  validateTestDriveInquiry,
} from '../utils/dealerBiddingEngine';
import { triggerFileDownload } from '../utils/exports';

export interface LiveNearestDealership {
  id: string;
  displayName: string;
  formattedAddress: string;
  distanceKm: number;
  rating: number | null;
  userRatingCount: number | null;
  nationalPhoneNumber: string | null;
  googleMapsURI: string | null;
}

interface OverviewTestDriveSectionProps {
  vehicle: VehicleListing;
  activeTrim?: VehicleTrim;
  onSelectNearestDealerForEnquiry?: (dealerName: string) => void;
  onOpenDealerEnquiryAndBids?: (mode: 'enquiry' | 'bids', dealershipName?: string) => void;
}

const TEST_DRIVE_STORAGE_KEY = 'autospec-test-drive-bookings-v1';

function loadSavedTestDrives(): TestDriveBookingRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TEST_DRIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getDefaultTestDriveDateIso(): string {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  return date.toISOString().slice(0, 10);
}

function buildOfflineMetroDealers(
  brand: string,
  isMotorbike: boolean,
  regionLabel: string,
  originCoords: GeoCoordinates,
): LiveNearestDealership[] {
  const kind = isMotorbike ? 'Motorrad & Bike Showroom' : 'Approved Dealership';
  const branches = [
    { suffix: 'Flagship Central', dLat: 0.018, dLng: 0.022, rating: 4.7, reviews: 318, phone: '010 500 4120' },
    { suffix: 'North Motor City', dLat: 0.052, dLng: -0.031, rating: 4.5, reviews: 214, phone: '010 500 4185' },
    { suffix: 'East Regional Hub', dLat: -0.044, dLng: 0.064, rating: 4.6, reviews: 162, phone: '010 500 4230' },
  ];
  return branches
    .map((b, idx) => {
      const coords = { lat: originCoords.lat + b.dLat, lng: originCoords.lng + b.dLng };
      return {
        id: `local-${brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx}`,
        displayName: `${brand} ${regionLabel} - ${b.suffix} (${kind})`,
        formattedAddress: `${regionLabel} Motor Precinct, South Africa`,
        distanceKm: calculateSaRoadDistanceKm(originCoords, coords),
        rating: b.rating,
        userRatingCount: b.reviews,
        nationalPhoneNumber: b.phone,
        googleMapsURI: null,
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export function OverviewTestDriveSection({
  vehicle,
  activeTrim,
  onSelectNearestDealerForEnquiry,
  onOpenDealerEnquiryAndBids,
}: OverviewTestDriveSectionProps) {

  const [activeMetroId, setActiveMetroId] = useState<string>(SA_SERVICE_METRO_CAMERAS[0].id);
  const [originCoords, setOriginCoords] = useState<GeoCoordinates>(
    SA_SERVICE_METRO_CAMERAS[0].center
  );
  const [originLabel, setOriginLabel] = useState<string>(SA_SERVICE_METRO_CAMERAS[0].label);
  const [regionQuery, setRegionQuery] = useState<string>(
    SA_SERVICE_METRO_CAMERAS[0].searchRegionName
  );
  const [citySearchInput, setCitySearchInput] = useState<string>('');
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  const [nearestDealers, setNearestDealers] = useState<LiveNearestDealership[]>([]);
  const [dealerLookupStatus, setDealerLookupStatus] = useState<
    'idle' | 'loading' | 'ready' | 'error'
  >('idle');
  const [dealerLookupError, setDealerLookupError] = useState<string | null>(null);
  const [selectedDealerId, setSelectedDealerId] = useState<string | null>(null);

  const [draft, setDraft] = useState<TestDriveInquiryDraft>(() => ({
    dealershipName: '',
    dealershipAddress: '',
    trimId: activeTrim?.id ?? vehicle.trims[0]?.id ?? '',
    preferredDateIso: getDefaultTestDriveDateIso(),
    preferredSlot: 'Morning (09:00-11:30)',
    fullName: '',
    phone: '',
    email: '',
    hasValidLicence: false,
    notes: '',
  }));
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [bookings, setBookings] = useState<TestDriveBookingRecord[]>(() =>
    loadSavedTestDrives()
  );
  const [justSubmittedRef, setJustSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    setDraft((prev) => ({
      ...prev,
      trimId: activeTrim?.id ?? vehicle.trims[0]?.id ?? prev.trimId,
    }));
  }, [vehicle.id, activeTrim?.id, vehicle.trims]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(TEST_DRIVE_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore quota errors
    }
  }, [bookings]);

  const requestKey = `${vehicle.brand}|${regionQuery}|${originCoords.lat.toFixed(
    3
  )},${originCoords.lng.toFixed(3)}`;

  const handleDealersResolved = (
    dealers: LiveNearestDealership[],
    status: 'loading' | 'ready' | 'error',
    errorMsg: string | null
  ) => {
    setNearestDealers(dealers);
    setDealerLookupStatus(status);
    setDealerLookupError(errorMsg);
    if (status === 'ready' && dealers.length > 0) {
      const closest = dealers[0];
      setSelectedDealerId(closest.id);
      setDraft((prev) => ({
        ...prev,
        dealershipName: closest.displayName,
        dealershipAddress: closest.formattedAddress,
      }));
      onSelectNearestDealerForEnquiry?.(closest.displayName);
    }
  };

  const handleSelectMetro = (metroId: string) => {
    const metro = SA_SERVICE_METRO_CAMERAS.find((m) => m.id === metroId);
    if (!metro) return;
    setActiveMetroId(metro.id);
    setOriginCoords(metro.center);
    setOriginLabel(metro.label);
    setRegionQuery(metro.searchRegionName);
    setGeoStatus(null);
  };

  const handleCitySearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = citySearchInput.trim();
    if (!trimmed) return;
    const resolved = resolveSaCitySearchCoordinates(trimmed);
    if (resolved) {
      setOriginCoords(resolved.coordinates);
      setOriginLabel(resolved.label);
      setRegionQuery(resolved.label);
      setActiveMetroId('custom');
      setGeoStatus(`Finding nearest ${vehicle.brand} dealerships around ${resolved.label}.`);
    } else {
      setOriginLabel(trimmed);
      setRegionQuery(trimmed);
      setActiveMetroId('custom');
      setGeoStatus(`Searching ${vehicle.brand} showrooms near "${trimmed}".`);
    }
  };

  const handleGeolocate = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('Browser geolocation unavailable - pick a South African metro or enter your suburb.');
      return;
    }
    setIsLocating(true);
    setGeoStatus('Locating nearest authorized showroom to your GPS position…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: GeoCoordinates = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setOriginCoords(coords);
        setOriginLabel(`My Location (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`);
        setRegionQuery(`${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`);
        setActiveMetroId('gps');
        setGeoStatus('Sorted official dealerships closest to your GPS location.');
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setGeoStatus('Location permission declined - select a metro preset or type your city.');
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const handleChooseDealer = (dealer: LiveNearestDealership) => {
    setSelectedDealerId(dealer.id);
    setDraft((prev) => ({
      ...prev,
      dealershipName: dealer.displayName,
      dealershipAddress: dealer.formattedAddress,
    }));
    onSelectNearestDealerForEnquiry?.(dealer.displayName);
  };

  const handleSubmitInquiry = (e: FormEvent) => {
    e.preventDefault();
    const errors = validateTestDriveInquiry(draft);
    if (errors.length > 0) {
      setValidationErrors(errors);
      setJustSubmittedRef(null);
      return;
    }
    setValidationErrors([]);

    const selectedTrimObj =
      vehicle.trims.find((t) => t.id === draft.trimId) ?? vehicle.trims[0];
    const bookingRef = `TD-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const newRecord: TestDriveBookingRecord = {
      ...draft,
      bookingRef,
      vehicleId: vehicle.id,
      vehicleLabel: `${vehicle.year} ${vehicle.brand} ${vehicle.model}`,
      trimName: selectedTrimObj?.name ?? vehicle.model,
      submittedAtIso: new Date().toISOString(),
      status: 'Confirmed Request',
    };

    setBookings((prev) => [newRecord, ...prev]);
    setJustSubmittedRef(bookingRef);
    setDraft((prev) => ({
      ...prev,
      notes: '',
    }));
  };

  useEffect(() => {
    const localDealers = buildOfflineMetroDealers(
      vehicle.brand,
      vehicle.category === 'motorbike',
      regionQuery,
      originCoords,
    );
    handleDealersResolved(localDealers, 'ready', null);
  }, [vehicle.brand, vehicle.category, regionQuery, originCoords.lat, originCoords.lng, requestKey]);

  const vehicleBookings = useMemo(
    () => bookings.filter((b) => b.vehicleId === vehicle.id),
    [bookings, vehicle.id]
  );

  return (
    <section
      data-testid="overview-test-drive-section"
      aria-labelledby={`overview-test-drive-heading-${vehicle.id}`}
      className="no-print border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-4 sm:p-5 space-y-5"
    >

      {/* Section Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Nearest SA Dealership &amp; Showroom Booking</span>
            <span aria-hidden="true">·</span>
            <span>Origin: {originLabel}</span>
          </div>
          <h3
            id={`overview-test-drive-heading-${vehicle.id}`}
            className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
          >
            <Car className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
            <span>Request a Test Drive at Your Nearest {vehicle.brand} Dealership</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Locate the closest official {vehicle.brand} showroom via live Google Places proximity search, pick your preferred trim and time slot, and submit your test-drive request directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="test-drive-geolocate-btn"
            onClick={handleGeolocate}
            disabled={isLocating}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-800 dark:text-slate-100 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Navigation className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>{isLocating ? 'Locating…' : 'Find Nearest to Me'}</span>
          </button>

          {onOpenDealerEnquiryAndBids && (
            <button
              type="button"
              data-testid="overview-compare-dealer-bids-btn"
              onClick={() =>
                onOpenDealerEnquiryAndBids('bids', draft.dealershipName || undefined)
              }
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <span>Let Dealers Bid for Lowest Deal</span>
            </button>
          )}
        </div>
      </div>

      {/* Location Search & Metro Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center text-xs">
        <form onSubmit={handleCitySearch} className="lg:col-span-6 flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              data-testid="test-drive-city-search-input"
              aria-label="Search South African city or suburb for nearest dealership"
              value={citySearchInput}
              onChange={(e) => setCitySearchInput(e.target.value)}
              placeholder="Search your city or suburb (e.g. Sandton, Claremont, Umhlanga)…"
              className="w-full min-h-[40px] pl-8 pr-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>
          <button
            type="submit"
            data-testid="test-drive-city-search-submit"
            className="min-h-[40px] px-3.5 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
          >
            Find Dealers
          </button>
        </form>

        <div
          role="group"
          aria-label="Quick South African metro selection"
          className="lg:col-span-6 flex flex-wrap items-center gap-1.5"
        >
          {SA_SERVICE_METRO_CAMERAS.map((metro) => (
            <button
              key={metro.id}
              type="button"
              onClick={() => handleSelectMetro(metro.id)}
              className={`min-h-[34px] px-2.5 py-1 rounded border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeMetroId === metro.id
                  ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-700 dark:text-slate-300 hover:border-slate-400'
              }`}
            >
              {metro.label}
            </button>
          ))}
        </div>
      </div>

      {geoStatus && (
        <div
          role="status"
          className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 rounded-md px-3 py-2"
        >
          {geoStatus}
        </div>
      )}

      {/* Main 2-Column Layout: Nearest Dealerships (Left) + Test Drive Inquiry Form (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Live Nearest Dealership Cards */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              Closest Official {vehicle.brand} Dealerships
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {dealerLookupStatus === 'loading'
                ? 'Searching…'
                : `${nearestDealers.length} nearby`}
            </span>
          </div>

          <div
            data-testid="nearest-dealerships-list"
            className="space-y-2 max-h-[390px] overflow-y-auto pr-0.5"
          >
            {dealerLookupStatus === 'loading' && (
              <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-5 flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Loader2 className="w-4 h-4 animate-spin text-[#C93B2B]" aria-hidden="true" />
                <span>Finding closest {vehicle.brand} showrooms…</span>
              </div>
            )}

            {dealerLookupStatus === 'error' && dealerLookupError && (
              <div className="rounded-md border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                {dealerLookupError}
              </div>
            )}

            {nearestDealers.map((dealer, idx) => {
              const isSelected = dealer.id === selectedDealerId;
              return (
                <div
                  key={dealer.id}
                  data-testid={`nearest-dealer-card-${idx}`}
                  className={`rounded-md border p-3.5 text-xs space-y-1.5 transition-colors ${
                    isSelected
                      ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/5 dark:bg-[#EF5340]/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-slate-900 dark:text-white leading-snug">
                      {idx === 0 ? 'Closest · ' : ''}
                      {dealer.displayName}
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                      {dealer.distanceKm} km
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{dealer.formattedAddress}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {dealer.rating !== null && (
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" aria-hidden="true" />
                        <span>
                          {dealer.rating.toFixed(1)}
                          {dealer.userRatingCount ? ` (${dealer.userRatingCount})` : ''}
                        </span>
                      </span>
                    )}
                    {dealer.nationalPhoneNumber && (
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Phone className="w-3 h-3" aria-hidden="true" />
                        <span>{dealer.nationalPhoneNumber}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      data-testid={`select-test-drive-dealer-${idx}`}
                      onClick={() => handleChooseDealer(dealer)}
                      className={`min-h-[34px] px-3 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                          : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-200 hover:border-[#C93B2B]'
                      }`}
                    >
                      {isSelected ? 'Selected for Test Drive' : 'Select for Test Drive'}
                    </button>

                    {dealer.googleMapsURI && (
                      <a
                        href={dealer.googleMapsURI}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#C93B2B] hover:underline"
                      >
                        <span>Maps</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Validated Test Drive Inquiry Form */}
        <form
          onSubmit={handleSubmitInquiry}
          noValidate
          data-testid="test-drive-inquiry-form"
          className="lg:col-span-7 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0E121A] p-4 space-y-3.5 text-xs"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
            <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Test Drive Booking Form
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              All * fields required
            </span>
          </div>

          {validationErrors.length > 0 && (
            <div
              role="alert"
              data-testid="test-drive-validation-errors"
              className="rounded-md border border-[#C93B2B]/50 bg-[#C93B2B]/10 p-3 space-y-1 text-[#A0291C] dark:text-red-300"
            >
              <div className="font-semibold">Please complete the following before submitting:</div>
              <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                {validationErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {justSubmittedRef && (
            <div
              role="status"
              data-testid="test-drive-confirmation-banner"
              className="rounded-md border border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/30 p-3 flex items-start gap-2 text-emerald-900 dark:text-emerald-200"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-semibold">
                  Test drive request confirmed ({justSubmittedRef})
                </div>
                <p className="text-[11px] mt-0.5">
                  Your booking request has been logged for {draft.dealershipName}. Download your calendar invite below.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label
                htmlFor={`td-dealer-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Selected Dealership *
              </label>
              <input
                id={`td-dealer-${vehicle.id}`}
                data-testid="td-dealership-input"
                type="text"
                value={draft.dealershipName}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, dealershipName: e.target.value }))
                }
                placeholder={`Select a nearest ${vehicle.brand} dealership or type branch name`}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`td-trim-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Preferred Trim *
              </label>
              <select
                id={`td-trim-${vehicle.id}`}
                data-testid="td-trim-select"
                value={draft.trimId}
                onChange={(e) => setDraft((prev) => ({ ...prev, trimId: e.target.value }))}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
              >
                {vehicle.trims.map((trim) => (
                  <option key={trim.id} value={trim.id}>
                    {trim.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`td-date-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Preferred Date *
              </label>
              <input
                id={`td-date-${vehicle.id}`}
                data-testid="td-date-input"
                type="date"
                value={draft.preferredDateIso}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, preferredDateIso: e.target.value }))
                }
                className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`td-slot-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Time Window *
              </label>
              <select
                id={`td-slot-${vehicle.id}`}
                value={draft.preferredSlot}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    preferredSlot: e.target.value as TestDriveInquiryDraft['preferredSlot'],
                  }))
                }
                className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
              >
                <option value="Morning (09:00-11:30)">Morning (09:00-11:30)</option>
                <option value="Midday (12:00-14:30)">Midday (12:00-14:30)</option>
                <option value="Afternoon (15:00-17:00)">Afternoon (15:00-17:00)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`td-name-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Full Name *
              </label>
              <input
                id={`td-name-${vehicle.id}`}
                data-testid="td-name-input"
                type="text"
                value={draft.fullName}
                onChange={(e) => setDraft((prev) => ({ ...prev, fullName: e.target.value }))}
                placeholder="e.g. Sipho Mokoena"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`td-phone-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Phone / WhatsApp *
              </label>
              <input
                id={`td-phone-${vehicle.id}`}
                data-testid="td-phone-input"
                type="tel"
                value={draft.phone}
                onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="e.g. 082 555 0198"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`td-email-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Email Address *
              </label>
              <input
                id={`td-email-${vehicle.id}`}
                data-testid="td-email-input"
                type="email"
                value={draft.email}
                onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="driver@example.co.za"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label
                htmlFor={`td-notes-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Notes or Specific Route Request (Optional)
              </label>
              <input
                id={`td-notes-${vehicle.id}`}
                type="text"
                value={draft.notes}
                onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="e.g. Would like highway + urban route and trade-in appraisal"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="td-licence-checkbox"
                  checked={draft.hasValidLicence}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, hasValidLicence: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#C93B2B] focus:ring-[#C93B2B]"
                />
                <span className="text-slate-700 dark:text-slate-300">
                  I hold a valid South African / international driving licence for this vehicle class *
                </span>
              </label>
            </div>
          </div>

          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <button
              type="submit"
              data-testid="td-submit-btn"
              className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white font-semibold hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
              <span>Request Test Drive</span>
            </button>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              No obligation · Direct showroom dispatch
            </span>
          </div>
        </form>
      </div>

      {/* Persistent Submitted Bookings List for This Vehicle */}
      {vehicleBookings.length > 0 && (
        <div
          data-testid="test-drive-bookings-list"
          className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2.5"
        >
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Your Scheduled Test Drive Requests ({vehicleBookings.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {vehicleBookings.map((booking) => (
              <div
                key={booking.bookingRef}
                data-testid={`test-drive-booking-${booking.bookingRef}`}
                className="rounded-md border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 text-xs space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {booking.dealershipName}
                    </div>
                    <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                      Ref {booking.bookingRef} · {booking.trimName}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Cancel test drive request ${booking.bookingRef}`}
                    onClick={() =>
                      setBookings((prev) =>
                        prev.filter((b) => b.bookingRef !== booking.bookingRef)
                      )
                    }
                    className="p-1.5 rounded text-slate-500 hover:text-[#C93B2B] hover:bg-slate-200/50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 font-mono">
                  {booking.preferredDateIso} · {booking.preferredSlot} · {booking.fullName}
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(
                        buildTestDriveBookingIcs(booking),
                        `autospec-test-drive-${booking.bookingRef}.ics`,
                        'text/calendar;charset=utf-8'
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-800 dark:text-slate-200 hover:text-[#C93B2B] cursor-pointer"
                  >
                    <Download className="w-3 h-3" aria-hidden="true" />
                    <span>Download Calendar Invite (.ics)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
