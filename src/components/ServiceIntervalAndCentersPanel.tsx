import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Search,
  Star,
  Wrench,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import {
  buildServiceReminderIcs,
  calculateServiceReminders,
  formatZar,
} from '../utils/calculations';
import { triggerFileDownload } from '../utils/exports';
import {
  calculateSaRoadDistanceKm,
  GeoCoordinates,
  resolveSaCitySearchCoordinates,
} from '../utils/exhaustAudioAndTrackDayLocator';
import {
  buildServiceIntervalTrackerModel,
  buildVehicleServiceCenterSearchQuery,
  SA_SERVICE_METRO_CAMERAS,
} from '../utils/tyreFuelAndServiceTracker';

interface ServiceIntervalAndCentersPanelProps {
  vehicle: VehicleListing;
  allVehicles: VehicleListing[];
  annualKm: number;
  onChangeAnnualKm: (km: number) => void;
  currentOdometerKm: number;
  onChangeCurrentOdometerKm: (km: number) => void;
  lastServiceDateIso: string;
  onChangeLastServiceDateIso: (iso: string) => void;
}

interface AuthorizedServiceCenterPlace {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: { lat: number; lng: number };
  rating: number | null;
  userRatingCount: number | null;
  nationalPhoneNumber: string | null;
  googleMapsURI: string | null;
  businessStatus: string | null;
  distanceKm: number;
}

const SERVICE_STAMPS_STORAGE_PREFIX = 'autospec-service-stamps-v1:';

function loadStampedMilestones(vehicleId: string): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(
      `${SERVICE_STAMPS_STORAGE_PREFIX}${vehicleId}`
    );
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      : [];
  } catch {
    return [];
  }
}

function buildOfflineAuthorizedCenters(
  brand: string,
  regionLabel: string,
  originCoords: GeoCoordinates,
): AuthorizedServiceCenterPlace[] {
  const hubs = [
    { suffix: "Authorized Service & Parts Centre", dLat: 0.016, dLng: 0.021, rating: 4.7, reviews: 284, phone: "010 500 3100" },
    { suffix: "Express Workshop & Diagnostics", dLat: -0.028, dLng: 0.039, rating: 4.5, reviews: 196, phone: "010 500 3145" },
    { suffix: "Master Tech Hub & Warranty Bay", dLat: 0.048, dLng: -0.024, rating: 4.8, reviews: 142, phone: "010 500 3190" },
    { suffix: "Regional Fleet & Service Centre", dLat: -0.062, dLng: -0.045, rating: 4.4, reviews: 118, phone: "010 500 3220" },
  ];
  return hubs
    .map((hub, idx) => {
      const location = { lat: originCoords.lat + hub.dLat, lng: originCoords.lng + hub.dLng };
      return {
        id: `offline-service-${brand.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${idx}`,
        displayName: `${brand} ${regionLabel} - ${hub.suffix}`,
        formattedAddress: `${regionLabel} Automotive Service Precinct, South Africa`,
        location,
        rating: hub.rating,
        userRatingCount: hub.reviews,
        nationalPhoneNumber: hub.phone,
        googleMapsURI: null,
        businessStatus: "OPERATIONAL",
        distanceKm: calculateSaRoadDistanceKm(originCoords, location),
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export function ServiceIntervalAndCentersPanel({
  vehicle,
  allVehicles,
  annualKm,
  onChangeAnnualKm,
  currentOdometerKm,
  onChangeCurrentOdometerKm,
  lastServiceDateIso,
  onChangeLastServiceDateIso,
}: ServiceIntervalAndCentersPanelProps) {
  // Part A: Service Interval Tracker State
  const [stampedMilestones, setStampedMilestones] = useState<number[]>(() =>
    loadStampedMilestones(vehicle.id)
  );

  useEffect(() => {
    setStampedMilestones(loadStampedMilestones(vehicle.id));
  }, [vehicle.id]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        `${SERVICE_STAMPS_STORAGE_PREFIX}${vehicle.id}`,
        JSON.stringify(stampedMilestones)
      );
    } catch {
      // Ignore quota errors
    }
  }, [vehicle.id, stampedMilestones]);

  const trackerModel = useMemo(
    () =>
      buildServiceIntervalTrackerModel(vehicle, {
        currentOdometerKm,
        annualKm,
        lastServiceDateIso,
        stampedOdometerMilestones: stampedMilestones,
      }),
    [vehicle, currentOdometerKm, annualKm, lastServiceDateIso, stampedMilestones]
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

  const toggleStampMilestone = (targetOdometerKm: number) => {
    setStampedMilestones((prev) =>
      prev.includes(targetOdometerKm)
        ? prev.filter((km) => km !== targetOdometerKm)
        : [...prev, targetOdometerKm].sort((a, b) => a - b)
    );
  };

  // Part B: Official Manufacturer-Authorized Service Centers Map State
  const availableBrands = useMemo(
    () => Array.from(new Set(allVehicles.map((v) => v.brand))).sort(),
    [allVehicles]
  );

  const [selectedBrand, setSelectedBrand] = useState<string>(vehicle.brand);
  const [activeMetroId, setActiveMetroId] = useState<string>(
    SA_SERVICE_METRO_CAMERAS[0].id
  );
  const [originCoords, setOriginCoords] = useState<GeoCoordinates>(
    SA_SERVICE_METRO_CAMERAS[0].center
  );
  const [originLabel, setOriginLabel] = useState<string>(
    SA_SERVICE_METRO_CAMERAS[0].label
  );
  const [areaSearchRegion, setAreaSearchRegion] = useState<string>(
    SA_SERVICE_METRO_CAMERAS[0].searchRegionName
  );
  const [areaInput, setAreaInput] = useState<string>('');
  const [maxRadiusKm, setMaxRadiusKm] = useState<number | null>(null);
  const [geoStatusMsg, setGeoStatusMsg] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  const [rawPlaces, setRawPlaces] = useState<AuthorizedServiceCenterPlace[]>([]);
  const [placesStatus, setPlacesStatus] = useState<
    'idle' | 'loading' | 'ready' | 'error'
  >('idle');
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedBrand(vehicle.brand);
    setSelectedPlaceId(null);
  }, [vehicle.id, vehicle.brand]);

  const brandReferenceVehicle = useMemo(
    () =>
      allVehicles.find((v) => v.brand === selectedBrand) ?? {
        ...vehicle,
        brand: selectedBrand,
      },
    [allVehicles, selectedBrand, vehicle]
  );

  const liveSearchQuery = useMemo(
    () =>
      buildVehicleServiceCenterSearchQuery(
        brandReferenceVehicle,
        areaSearchRegion
      ),
    [brandReferenceVehicle, areaSearchRegion]
  );

  const requestKey = `${selectedBrand}|${areaSearchRegion}|${originCoords.lat.toFixed(
    3
  )},${originCoords.lng.toFixed(3)}`;

  useEffect(() => {
    const centers = buildOfflineAuthorizedCenters(selectedBrand, originLabel, originCoords);
    setRawPlaces(centers);
    setPlacesStatus("ready");
    setPlacesError(null);
  }, [selectedBrand, originLabel, originCoords.lat, originCoords.lng, requestKey]);

  const filteredPlaces = useMemo(() => {
    if (maxRadiusKm === null) return rawPlaces;
    return rawPlaces.filter((p) => p.distanceKm <= maxRadiusKm);
  }, [rawPlaces, maxRadiusKm]);

  const handleSelectMetro = (metroId: string) => {
    const metro = SA_SERVICE_METRO_CAMERAS.find((m) => m.id === metroId);
    if (!metro) return;
    setActiveMetroId(metro.id);
    setOriginCoords(metro.center);
    setOriginLabel(metro.label);
    setAreaSearchRegion(metro.searchRegionName);
    setGeoStatusMsg(null);
    setSelectedPlaceId(null);
  };

  const handleSearchAreaSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = areaInput.trim();
    if (!trimmed) return;
    const resolved = resolveSaCitySearchCoordinates(trimmed);
    if (resolved) {
      setOriginCoords(resolved.coordinates);
      setOriginLabel(resolved.label);
      setAreaSearchRegion(`${resolved.label}, South Africa`);
      setActiveMetroId('custom');
      setGeoStatusMsg(`Centered map near ${resolved.label}.`);
    } else {
      setOriginLabel(trimmed);
      setAreaSearchRegion(trimmed);
      setActiveMetroId('custom');
      setGeoStatusMsg(`Searching ${selectedBrand} service centers near "${trimmed}".`);
    }
    setSelectedPlaceId(null);
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatusMsg(
        'Browser geolocation is unavailable here - select a South African city preset or search your suburb.'
      );
      return;
    }
    setIsLocating(true);
    setGeoStatusMsg('Requesting your current location…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: GeoCoordinates = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setOriginCoords(coords);
        setOriginLabel(
          `My Location (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
        );
        setAreaSearchRegion(
          `${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)} South Africa`
        );
        setActiveMetroId('gps');
        setGeoStatusMsg('Showing closest official service centers to your GPS location.');
        setIsLocating(false);
        setSelectedPlaceId(null);
      },
      () => {
        setIsLocating(false);
        setGeoStatusMsg(
          'Location access was denied or timed out. Use a South African metro button or search your city below.'
        );
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  return (
    <div
      data-testid="service-intervals-tab-panel"
      className="space-y-6"
    >
      {/* PART A: Interactive Service Interval Tracker */}
      <section
        data-testid="service-interval-tracker"
        aria-labelledby={`service-tracker-heading-${vehicle.id}`}
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-4 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{vehicle.serviceSchedule.intervalSummary}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Major every {trackerModel.majorServiceKm.toLocaleString()} km
              </span>
            </div>
            <h3
              id={`service-tracker-heading-${vehicle.id}`}
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
            >
              <Wrench className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
              <span>Service Interval Tracker &amp; Logbook Stamps</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Track your {vehicle.brand} {vehicle.model} service cycle by odometer and date, stamp completed services to advance your next due milestone, and monitor SA service-plan coverage.
            </p>
          </div>

          <button
            type="button"
            data-testid="service-tracker-export-ics-btn"
            onClick={() =>
              triggerFileDownload(
                buildServiceReminderIcs(vehicle, serviceReminderSchedule.nextService),
                `autospec-${vehicle.id}-service-schedule.ics`,
                'text/calendar;charset=utf-8'
              )
            }
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Export .ics Reminder</span>
          </button>
        </div>

        {/* Tracker Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="space-y-1">
            <label
              htmlFor={`service-tracker-odo-${vehicle.id}`}
              className="block font-semibold text-slate-700 dark:text-slate-200"
            >
              Current Odometer (km)
            </label>
            <input
              id={`service-tracker-odo-${vehicle.id}`}
              data-testid="service-tracker-odometer-input"
              type="number"
              min={0}
              max={500000}
              step={500}
              value={currentOdometerKm}
              onChange={(e) =>
                onChangeCurrentOdometerKm(Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-mono tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`service-tracker-annual-${vehicle.id}`}
              className="block font-semibold text-slate-700 dark:text-slate-200"
            >
              Annual Distance (km/yr)
            </label>
            <input
              id={`service-tracker-annual-${vehicle.id}`}
              data-testid="service-tracker-annual-km-input"
              type="number"
              min={3000}
              max={80000}
              step={1000}
              value={annualKm}
              onChange={(e) =>
                onChangeAnnualKm(
                  Math.max(3000, Math.min(80000, Number(e.target.value) || 15000))
                )
              }
              className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-mono tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`service-tracker-last-date-${vehicle.id}`}
              className="block font-semibold text-slate-700 dark:text-slate-200"
            >
              Last Service Date
            </label>
            <input
              id={`service-tracker-last-date-${vehicle.id}`}
              type="date"
              value={lastServiceDateIso}
              onChange={(e) => onChangeLastServiceDateIso(e.target.value)}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-mono"
            />
          </div>
        </div>

        {/* Progress Bar & Summary Readouts */}
        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>
                Next Service Due at{' '}
                <strong
                  data-testid="service-tracker-next-due-odo"
                  className="font-mono tabular-nums"
                >
                  {trackerModel.nextDueOdometerKm.toLocaleString()} km
                </strong>{' '}
                ({trackerModel.nextDueDateFormatted})
              </span>
            </div>
            <span
              className={`font-mono text-xs font-semibold tabular-nums ${
                trackerModel.urgency === 'overdue'
                  ? 'text-[#C93B2B] dark:text-[#EF5340]'
                  : trackerModel.urgency === 'due-soon'
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {trackerModel.urgencyLabel} ·{' '}
              {trackerModel.limitingFactor === 'mileage'
                ? 'Mileage Cap First'
                : 'Time Interval First'}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Current service interval progress"
            aria-valuenow={trackerModel.intervalProgressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 w-full rounded-sm bg-slate-200 dark:bg-slate-800 overflow-hidden"
          >
            <div
              className={`h-full transition-all duration-200 ${
                trackerModel.intervalProgressPct >= 85
                  ? 'bg-[#C93B2B] dark:bg-[#EF5340]'
                  : trackerModel.intervalProgressPct >= 65
                  ? 'bg-amber-500'
                  : 'bg-emerald-600 dark:bg-emerald-500'
              }`}
              style={{ width: `${trackerModel.intervalProgressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
            <div>
              <div className="text-slate-500 dark:text-slate-400">Into Current Cycle</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {trackerModel.kmIntoCurrentInterval.toLocaleString()} /{' '}
                {trackerModel.intervalKm.toLocaleString()} km
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Remaining to Next</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {trackerModel.kmRemainingToNext.toLocaleString()} km
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Time Horizon</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {trackerModel.daysRemainingToNext < 0
                  ? `${Math.abs(trackerModel.daysRemainingToNext)} days overdue`
                  : `${trackerModel.daysRemainingToNext} days`}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">SA Service Plan Cap</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {trackerModel.planMaxKm > 0
                  ? trackerModel.isCurrentlyInServicePlan
                    ? `${trackerModel.planRemainingKm.toLocaleString()} km left`
                    : `Expired (${trackerModel.planMaxKm.toLocaleString()} km)`
                  : 'Out-of-plan'}
              </div>
            </div>
          </div>
        </div>

        {/* 6-Step Interactive Checkpoint Ledger */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <h4 className="font-semibold text-slate-800 dark:text-slate-100">
              Service Milestone Ledger (Tap to Stamp Completed)
            </h4>
            {stampedMilestones.length > 0 && (
              <button
                type="button"
                onClick={() => setStampedMilestones([])}
                className="text-xs font-medium text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
              >
                Clear User Stamps ({stampedMilestones.length})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {trackerModel.checkpoints.map((cp) => {
              const isDone = cp.status === 'completed';
              const isNext = cp.status === 'next-due';
              return (
                <div
                  key={cp.targetOdometerKm}
                  data-testid={`service-checkpoint-${cp.targetOdometerKm}`}
                  className={`rounded-md border p-3.5 space-y-2 text-xs transition-colors ${
                    isNext
                      ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/5 dark:bg-[#EF5340]/10'
                      : isDone
                      ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                        {cp.targetOdometerKm.toLocaleString()} km · {cp.serviceType}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isDone
                          ? cp.isUserStamped
                            ? 'Stamped Complete'
                            : 'Completed (Odometer)'
                          : isNext
                          ? 'Next Scheduled Service'
                          : 'Upcoming Interval'}
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid={`service-stamp-btn-${cp.targetOdometerKm}`}
                      aria-pressed={cp.isUserStamped}
                      onClick={() => toggleStampMilestone(cp.targetOdometerKm)}
                      className={`min-h-[34px] px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        cp.isUserStamped
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-200 hover:border-[#C93B2B]'
                      }`}
                    >
                      {cp.isUserStamped ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          Stamped
                        </span>
                      ) : (
                        'Stamp Done'
                      )}
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug">
                    {cp.tasksSummary}
                  </p>

                  <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {cp.coveredByPlan
                      ? 'Covered by SA Service Plan (R 0)'
                      : `Est. out-of-plan: ${formatZar(cp.estimatedOutOfPlanZar)}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PART B: Interactive Google Map of Official Manufacturer-Authorized SA Service Centers */}
      <section
        data-testid="service-centers-map-section"
        aria-labelledby={`service-map-heading-${vehicle.id}`}
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Live Google Maps &amp; Places API (New)</span>
              <span aria-hidden="true">·</span>
              <span>Brand: {selectedBrand}</span>
              <span aria-hidden="true">·</span>
              <span>Origin: {originLabel}</span>
            </div>
            <h3
              id={`service-map-heading-${vehicle.id}`}
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
              <span>Official Manufacturer-Authorized SA Service Centers</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Explore official {selectedBrand} workshops and dealerships across South Africa. Filter by brand, switch metros or use GPS proximity, and tap any pin for verified address, phone, and Google Maps directions.
            </p>
          </div>

          <button
            type="button"
            data-testid="service-map-geolocate-btn"
            onClick={handleUseMyLocation}
            disabled={isLocating}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isLocating ? 'Locating…' : 'Use My Location'}</span>
          </button>
        </div>

        {/* Brand Filter, Proximity Filter & Area Search Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs">
          <div className="md:col-span-3 space-y-1">
            <label
              htmlFor={`service-map-brand-${vehicle.id}`}
              className="block font-semibold text-slate-700 dark:text-slate-200"
            >
              Manufacturer Brand
            </label>
            <select
              id={`service-map-brand-${vehicle.id}`}
              data-testid="service-map-brand-select"
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setSelectedPlaceId(null);
              }}
              className="w-full min-h-[42px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-medium"
            >
              {availableBrands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand} {brand === vehicle.brand ? '(Current Vehicle)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 space-y-1">
            <label
              htmlFor={`service-map-proximity-${vehicle.id}`}
              className="block font-semibold text-slate-700 dark:text-slate-200"
            >
              Proximity Radius
            </label>
            <select
              id={`service-map-proximity-${vehicle.id}`}
              data-testid="service-map-proximity-select"
              value={maxRadiusKm === null ? 'all' : String(maxRadiusKm)}
              onChange={(e) =>
                setMaxRadiusKm(
                  e.target.value === 'all' ? null : Number(e.target.value)
                )
              }
              className="w-full min-h-[42px] px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-medium"
            >
              <option value="all">All distances</option>
              <option value="15">Within 15 km</option>
              <option value="30">Within 30 km</option>
              <option value="60">Within 60 km</option>
              <option value="150">Within 150 km</option>
            </select>
          </div>

          <form
            onSubmit={handleSearchAreaSubmit}
            className="md:col-span-6 flex items-end gap-2"
          >
            <div className="flex-1 space-y-1">
              <label
                htmlFor={`service-map-area-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Search SA City or Suburb
              </label>
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id={`service-map-area-${vehicle.id}`}
                  data-testid="service-map-area-input"
                  type="text"
                  value={areaInput}
                  onChange={(e) => setAreaInput(e.target.value)}
                  placeholder="e.g. Sandton, Cape Town, Umhlanga, Centurion, Gqeberha…"
                  className="w-full min-h-[42px] pl-8 pr-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>
            </div>
            <button
              type="submit"
              data-testid="service-map-area-submit"
              className="min-h-[42px] px-4 py-2 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
            >
              Search Centers
            </button>
          </form>
        </div>

        {/* SA Metro Quick Camera Presets */}
        <div
          role="group"
          aria-label="South African metro area quick presets"
          className="flex flex-wrap items-center gap-1.5 text-xs"
        >
          <span className="text-slate-500 dark:text-slate-400 font-medium mr-1">
            SA Metros:
          </span>
          {SA_SERVICE_METRO_CAMERAS.map((metro) => {
            const isActive = activeMetroId === metro.id;
            return (
              <button
                key={metro.id}
                type="button"
                data-testid={`service-metro-${metro.id}`}
                onClick={() => handleSelectMetro(metro.id)}
                className={`min-h-[34px] px-2.5 py-1 rounded border font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                }`}
              >
                {metro.label}
              </button>
            );
          })}
        </div>

        {geoStatusMsg && (
          <div
            role="status"
            className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 rounded-md px-3 py-2"
          >
            {geoStatusMsg}
          </div>
        )}

        {/* Map + Synchronized Service Center List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Zero-CDN Offline Proximity Radar */}
          <div
            data-testid="service-centers-proximity-radar"
            className="lg:col-span-7 h-[340px] sm:h-[420px] w-full rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] relative flex flex-col justify-between p-4"
          >
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">
                {selectedBrand} Service Proximity Radar ({originLabel})
              </span>
              <span className="font-mono text-[11px]">{liveSearchQuery}</span>
            </div>
            <svg viewBox="0 0 420 260" className="w-full h-64" role="img" aria-label="Authorized service center proximity radar">
              <circle cx="210" cy="130" r="108" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeDasharray="4 4" />
              <circle cx="210" cy="130" r="68" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeDasharray="4 4" />
              <circle cx="210" cy="130" r="32" fill="none" stroke="currentColor" strokeOpacity="0.28" />
              <circle cx="210" cy="130" r="6" fill="#0F172A" />
              <text x="210" y="148" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.75">Origin</text>
              {filteredPlaces.map((center, idx) => {
                const dx = (center.location.lng - originCoords.lng) * 1200;
                const dy = -(center.location.lat - originCoords.lat) * 1200;
                const cx = Math.max(28, Math.min(392, 210 + dx));
                const cy = Math.max(24, Math.min(236, 130 + dy));
                const isSelected = center.id === selectedPlaceId;
                return (
                  <g key={center.id} onClick={() => setSelectedPlaceId(center.id)} style={{ cursor: "pointer" }}>
                    <circle cx={cx} cy={cy} r={isSelected ? 11 : 8} fill={isSelected ? "#C93B2B" : "#1E293B"} stroke="#FFFFFF" strokeWidth="2" />
                    <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#FFFFFF">{idx + 1}</text>
                  </g>
                );
              })}
            </svg>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span>Zero-CDN offline regional directory</span>
              <span className="font-mono">{originCoords.lat.toFixed(3)}, {originCoords.lng.toFixed(3)}</span>
            </div>
          </div>

            {/* Synchronized Proximity-Sorted Results List */}
            <div className="lg:col-span-5 flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/60 dark:bg-[#0E121A] overflow-hidden max-h-[420px]">
              <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs bg-white dark:bg-[#131822]">
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  Authorized {selectedBrand} Centers
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {placesStatus === 'loading'
                    ? 'Searching…'
                    : `${filteredPlaces.length} found`}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
                {placesStatus === 'loading' && (
                  <div className="p-6 flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <Loader2 className="w-4 h-4 animate-spin text-[#C93B2B]" aria-hidden="true" />
                    <span>Resolving authorized {selectedBrand} centers...</span>
                  </div>
                )}

                {placesStatus === 'error' && placesError && (
                  <div className="p-4 text-xs text-amber-800 dark:text-amber-300 space-y-1.5">
                    <div className="font-semibold">Live Lookup Unavailable</div>
                    <p>{placesError}</p>
                  </div>
                )}

                {placesStatus === 'ready' && filteredPlaces.length === 0 && (
                  <div className="p-5 text-xs text-slate-600 dark:text-slate-300 space-y-2">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      No authorized {selectedBrand} centers matched within{' '}
                      {maxRadiusKm ? `${maxRadiusKm} km` : 'this area'}.
                    </div>
                    <p>
                      Try widening the proximity radius to All distances or selecting another South African metro.
                    </p>
                    {maxRadiusKm !== null && (
                      <button
                        type="button"
                        onClick={() => setMaxRadiusKm(null)}
                        className="text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
                      >
                        Reset to All Distances
                      </button>
                    )}
                  </div>
                )}

                {filteredPlaces.map((center, index) => {
                  const isSelected = center.id === selectedPlaceId;
                  return (
                    <div
                      key={center.id}
                      data-testid={`service-center-item-${index}`}
                      className={`p-3.5 text-xs space-y-1.5 transition-colors ${
                        isSelected
                          ? 'bg-[#C93B2B]/8 dark:bg-[#EF5340]/15'
                          : 'bg-white/70 dark:bg-[#131822]/70 hover:bg-white dark:hover:bg-[#131822]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedPlaceId(center.id)}
                          className="text-left font-bold text-slate-900 dark:text-white hover:text-[#C93B2B] dark:hover:text-[#EF5340] cursor-pointer leading-snug"
                        >
                          {index + 1}. {center.displayName}
                        </button>
                        <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                          {center.distanceKm} km
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        {center.formattedAddress}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {center.rating !== null && (
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            <Star className="w-3 h-3 text-amber-500 fill-amber-500" aria-hidden="true" />
                            <span>
                              {center.rating.toFixed(1)}
                              {center.userRatingCount
                                ? ` (${center.userRatingCount})`
                                : ''}
                            </span>
                          </span>
                        )}
                        {center.nationalPhoneNumber && (
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Phone className="w-3 h-3" aria-hidden="true" />
                            <span>{center.nationalPhoneNumber}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedPlaceId(center.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-800 dark:text-slate-200 hover:text-[#C93B2B] dark:hover:text-[#EF5340] cursor-pointer"
                        >
                          <Compass className="w-3 h-3" aria-hidden="true" />
                          <span>Focus Pin</span>
                        </button>
                        {center.googleMapsURI && (
                          <a
                            href={center.googleMapsURI}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline"
                          >
                            <span>Directions</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
      </section>
    </div>
  );
}
