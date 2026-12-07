import {
  calculateSaRoadDistanceKm,
  GeoCoordinates,
  resolveSaCitySearchCoordinates,
  SA_MAJOR_CIRCUITS,
  SA_UPCOMING_TRACK_DAYS,
  SaMajorCircuitId,
  TrackSessionDiscipline,
  UpcomingSaTrackDayEvent,
} from './exhaustAudioAndTrackDayLocator';

// ============================================================================
// 1. Directory-Wide SA Track Day Locator (Vehicle-Agnostic Discipline Filter)
// ============================================================================

export type DirectoryTrackDisciplineFilter =
  | 'all'
  | 'cars-gt-hatch'
  | 'ev-handling'
  | '4x4-skidpan'
  | 'motorbikes';

export interface DirectoryTrackDayResult {
  event: UpcomingSaTrackDayEvent;
  circuit: (typeof SA_MAJOR_CIRCUITS)[SaMajorCircuitId];
  distanceKm: number | null;
  isNearestCircuit: boolean;
  disciplineSummary: string;
}

export function locateDirectorySaTrackDays(options: {
  userCoordinates?: GeoCoordinates | null;
  searchQuery?: string;
  circuitFilter?: 'all' | SaMajorCircuitId;
  disciplineFilter?: DirectoryTrackDisciplineFilter;
} = {}): {
  activeOriginLabel: string | null;
  resolvedCityLabel: string | null;
  nearestCircuit: {
    id: SaMajorCircuitId;
    name: string;
    shortName: string;
    distanceKm: number;
  } | null;
  circuitDistances: Array<{
    circuitId: SaMajorCircuitId;
    shortName: string;
    distanceKm: number | null;
  }>;
  events: DirectoryTrackDayResult[];
} {
  const {
    userCoordinates = null,
    searchQuery = '',
    circuitFilter = 'all',
    disciplineFilter = 'all',
  } = options;

  const resolvedCity = !userCoordinates
    ? resolveSaCitySearchCoordinates(searchQuery)
    : null;
  const effectiveCoords: GeoCoordinates | null =
    userCoordinates ?? resolvedCity?.coordinates ?? null;

  const activeOriginLabel = userCoordinates
    ? `GPS (${userCoordinates.lat.toFixed(3)}, ${userCoordinates.lng.toFixed(3)})`
    : resolvedCity
    ? `${resolvedCity.label}`
    : null;

  const circuitDistances = Object.values(SA_MAJOR_CIRCUITS)
    .map((circuit) => ({
      circuitId: circuit.id,
      shortName: circuit.shortName,
      distanceKm: effectiveCoords
        ? calculateSaRoadDistanceKm(effectiveCoords, circuit.coordinates)
        : null,
    }))
    .sort((a, b) => {
      if (a.distanceKm !== null && b.distanceKm !== null) {
        return a.distanceKm - b.distanceKm;
      }
      return a.shortName.localeCompare(b.shortName);
    });

  const nearestEntry =
    circuitDistances[0]?.distanceKm !== null
      ? {
          id: circuitDistances[0].circuitId,
          name: SA_MAJOR_CIRCUITS[circuitDistances[0].circuitId].name,
          shortName: circuitDistances[0].shortName,
          distanceKm: circuitDistances[0].distanceKm,
        }
      : null;

  const q = searchQuery.trim().toLowerCase();
  const isPureCityQuery = Boolean(resolvedCity);

  const matchesDiscipline = (
    disciplines: TrackSessionDiscipline[]
  ): boolean => {
    if (disciplineFilter === 'all') return true;
    if (disciplineFilter === 'cars-gt-hatch') {
      return (
        disciplines.includes('car-fast-open-pit') ||
        disciplines.includes('car-street-guided')
      );
    }
    if (disciplineFilter === 'ev-handling') {
      return disciplines.includes('ev-approved-handling');
    }
    if (disciplineFilter === '4x4-skidpan') {
      return disciplines.includes('4x4-offroad-and-skidpan');
    }
    if (disciplineFilter === 'motorbikes') {
      return disciplines.includes('motorbike-track-day');
    }
    return true;
  };

  const formatDisciplineSummary = (
    disciplines: TrackSessionDiscipline[]
  ): string => {
    if (disciplines.includes('motorbike-track-day')) {
      return 'Motorcycles Only (Superbike & Adventure)';
    }
    if (
      disciplines.includes('4x4-offroad-and-skidpan') &&
      !disciplines.includes('car-fast-open-pit')
    ) {
      return '4x4 Bakkie Trail & Wet Skidpan';
    }
    return 'GT / Hot-Hatch / EV & Street Cars';
  };

  const mapped: DirectoryTrackDayResult[] = SA_UPCOMING_TRACK_DAYS.map(
    (event) => {
      const circuit = SA_MAJOR_CIRCUITS[event.circuitId];
      const distMatch = circuitDistances.find(
        (c) => c.circuitId === circuit.id
      );
      const distanceKm = distMatch?.distanceKm ?? null;
      return {
        event,
        circuit,
        distanceKm,
        isNearestCircuit: Boolean(
          nearestEntry && nearestEntry.id === circuit.id
        ),
        disciplineSummary: formatDisciplineSummary(event.supportedDisciplines),
      };
    }
  );

  const filtered = mapped.filter((item) => {
    if (circuitFilter !== 'all' && item.circuit.id !== circuitFilter) {
      return false;
    }
    if (!matchesDiscipline(item.event.supportedDisciplines)) {
      return false;
    }
    if (q.length > 0 && !isPureCityQuery) {
      const hay = [
        item.circuit.name,
        item.circuit.shortName,
        item.circuit.city,
        item.circuit.province,
        item.event.title,
        item.event.organizer,
        item.event.dateDisplayLabel,
        item.disciplineSummary,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (
      a.distanceKm !== null &&
      b.distanceKm !== null &&
      a.distanceKm !== b.distanceKm
    ) {
      return a.distanceKm - b.distanceKm;
    }
    return a.event.isoDate.localeCompare(b.event.isoDate);
  });

  return {
    activeOriginLabel,
    resolvedCityLabel: resolvedCity?.label ?? null,
    nearestCircuit: nearestEntry,
    circuitDistances,
    events: sorted,
  };
}

// ============================================================================
// 2. South African Automotive Events Page Catalog (Dec 2026 - Apr 2027)
// ============================================================================

export type SaAutomotiveEventCategory =
  | 'Track Day'
  | 'Cars & Coffee'
  | 'Motor Show & Festival'
  | '4x4 & Overland'
  | 'Motorcycle Meet';

export type SaEventProvince =
  | 'Gauteng'
  | 'Western Cape'
  | 'KwaZulu-Natal'
  | 'Eastern Cape'
  | 'Mpumalanga';

export interface SaAutomotiveEventItem {
  id: string;
  title: string;
  category: SaAutomotiveEventCategory;
  organizer: string;
  venue: string;
  city: string;
  province: SaEventProvince;
  coordinates: GeoCoordinates;
  isoDate: string; // YYYY-MM-DD
  dateDisplayLabel: string;
  timeWindowLabel: string;
  entryFeeZar: number; // 0 = Free spectator / meet entry
  entryFeeNote: string;
  summary: string;
  highlights: string[];
  featuredVehicleIds: string[];
  officialUrl: string;
  rsvpBaseCount: number;
  isCommunitySubmitted?: boolean;
}

export const SA_AUTOMOTIVE_EVENTS: SaAutomotiveEventItem[] = [
  {
    id: 'evt-kyalami-yearend-gt',
    title: 'Kyalami Year-End Open Pit-Lane & GT Time Attack',
    category: 'Track Day',
    organizer: 'Kyalami Track Days SA',
    venue: 'Kyalami Grand Prix Circuit',
    city: 'Midrand, Johannesburg',
    province: 'Gauteng',
    coordinates: SA_MAJOR_CIRCUITS.kyalami.coordinates,
    isoDate: '2026-12-13',
    dateDisplayLabel: 'Sun 13 Dec 2026',
    timeWindowLabel: '07:00 - 16:30 SAST',
    entryFeeZar: 3850,
    entryFeeNote: 'Driver entry · Free spectator grandstand',
    summary:
      'Flagship Highveld circuit day on the FIA Grade 2 ribbon with 4 seeded speed groups from street hot-hatches and EVs to full GT3 Time Attack.',
    highlights: [
      'Live transponder timing & Mineshaft speed trap',
      'Group A GT, Group B Hot Hatch/EV, Group C Guided Street',
      'On-site tyre pressure & brake bleed bay',
    ],
    featuredVehicleIds: ['porsche-911-gt3-992', 'bmw-m4-comp-demo', 'vw-golf-8-gti-r'],
    officialUrl: 'https://www.kyalamigrandprixcircuit.com',
    rsvpBaseCount: 148,
  },
  {
    id: 'evt-zwartkops-reconciliation-track',
    title: 'Day of Reconciliation Hot-Hatch & Street-Car Track Day',
    category: 'Track Day',
    organizer: 'Zwartkops Track Experience',
    venue: 'Zwartkops Raceway',
    city: 'Centurion / Pretoria West',
    province: 'Gauteng',
    coordinates: SA_MAJOR_CIRCUITS.zwartkops.coordinates,
    isoDate: '2026-12-16',
    dateDisplayLabel: 'Wed 16 Dec 2026',
    timeWindowLabel: '07:30 - 16:00 SAST',
    entryFeeZar: 1750,
    entryFeeNote: 'Driver entry · R 80 spectator gate',
    summary:
      'Public holiday open-club circuit sessions tailored for Gauteng hot hatches, sports coupes, and first-time track drivers with braking-zone coaching.',
    highlights: [
      '5 × 15-min seeded sessions on 2.4 km technical layout',
      'Dedicated novice instructor passenger laps',
      'Skidpan wet-braking warm-up included',
    ],
    featuredVehicleIds: ['vw-golf-8-gti-r', 'vw-polo-gti-modified', 'suzuki-swift-sa'],
    officialUrl: 'https://www.zwartkops.co.za',
    rsvpBaseCount: 112,
  },
  {
    id: 'evt-killarney-wpmc-summer',
    title: 'WPMC Summer Sea-Level Street & Sports Car Track Day',
    category: 'Track Day',
    organizer: 'Western Province Motor Club',
    venue: 'Killarney International Raceway',
    city: 'Table View, Cape Town',
    province: 'Western Cape',
    coordinates: SA_MAJOR_CIRCUITS.killarney.coordinates,
    isoDate: '2026-12-19',
    dateDisplayLabel: 'Sat 19 Dec 2026',
    timeWindowLabel: '08:00 - 16:30 SAST',
    entryFeeZar: 1600,
    entryFeeNote: 'Full-day driver entry · R 100 spectator',
    summary:
      'Coastal sea-level track day celebrating dense Cape air and high-speed Holman & Malmesbury sweepers across Fast GT, EV, and Street classes.',
    highlights: [
      'Sea-level 18m ASL peak NA & turbo power',
      'Strict 100 dB drive-by acoustic scrutineering',
      'Pit-lane coffee & coastal car showcase',
    ],
    featuredVehicleIds: ['porsche-911-gt3-992', 'bmw-m4-comp-demo', 'volvo-ex30-ev'],
    officialUrl: 'https://www.wpmc.co.za',
    rsvpBaseCount: 134,
  },
  {
    id: 'evt-franschhoek-cars-coffee',
    title: 'Franschhoek Pass Sunrise Cars & Coffee + Breakfast Run',
    category: 'Cars & Coffee',
    organizer: 'Cape Petrolheads Collective',
    venue: 'Franschhoek Motor Museum Precinct',
    city: 'Franschhoek, Cape Winelands',
    province: 'Western Cape',
    coordinates: { lat: -33.8902, lng: 19.0191 },
    isoDate: '2026-12-20',
    dateDisplayLabel: 'Sun 20 Dec 2026',
    timeWindowLabel: '06:30 - 11:00 SAST',
    entryFeeZar: 0,
    entryFeeNote: 'Free entry · Optional museum pass R 90',
    summary:
      'Early-morning Winelands mountain pass drive converging on Franschhoek for specialty espresso, curated sports cars, classics, and road motorcycles.',
    highlights: [
      'Curated paddock for GT cars, hot hatches & classics',
      'Respectful zero-revving residential entry marshal rule',
      'Optional group cruise over Helshoogte Pass',
    ],
    featuredVehicleIds: ['porsche-911-gt3-992', 'bmw-m4-comp-demo', 'ducati-panigale-v4s'],
    officialUrl: 'https://www.fmm.co.za',
    rsvpBaseCount: 265,
  },
  {
    id: 'evt-aldo-scribante-festive',
    title: 'Algoa Festive Coastal Time Attack & Street Track Day',
    category: 'Track Day',
    organizer: 'Algoa Motorsport Club (AMSC)',
    venue: 'Aldo Scribante Race Circuit',
    city: 'Coega, Gqeberha',
    province: 'Eastern Cape',
    coordinates: SA_MAJOR_CIRCUITS['aldo-scribante'].coordinates,
    isoDate: '2026-12-28',
    dateDisplayLabel: 'Mon 28 Dec 2026',
    timeWindowLabel: '08:00 - 16:00 SAST',
    entryFeeZar: 1350,
    entryFeeNote: 'Driver entry · Free family spectator zone',
    summary:
      'Holiday-week open track day on Aldo Scribante’s smooth resurfaced coastal asphalt with generous run-off for Eastern Cape and Garden Route drivers.',
    highlights: [
      'Resurfaced high-grip tarmac & 104 dB limit',
      'Open to GT, hot hatches, EVs, and novice street cars',
      'Timing sheets & pit-wall coaching',
    ],
    featuredVehicleIds: ['vw-golf-8-gti-r', 'bmw-m4-comp-demo', 'suzuki-swift-sa'],
    officialUrl: 'https://www.amsc.co.za',
    rsvpBaseCount: 89,
  },
  {
    id: 'evt-kyalami-superbike-academy',
    title: 'Kyalami Superbike & Adventure-Bike Track Academy',
    category: 'Motorcycle Meet',
    organizer: 'SA Motorcycle Track School',
    venue: 'Kyalami Grand Prix Circuit',
    city: 'Midrand, Johannesburg',
    province: 'Gauteng',
    coordinates: SA_MAJOR_CIRCUITS.kyalami.coordinates,
    isoDate: '2027-01-17',
    dateDisplayLabel: 'Sun 17 Jan 2027',
    timeWindowLabel: '07:00 - 16:30 SAST',
    entryFeeZar: 2950,
    entryFeeNote: 'Rider entry · Includes marshalled sighting laps',
    summary:
      'Dedicated motorcycle-only track school with separate litre-superbike, intermediate road-bike, and upright adventure cornering sessions.',
    highlights: [
      '6 × 20-min bike-only circuit sessions (zero cars)',
      'Suspension sag & tyre-warmer setup clinic in pit garage',
      'Dedicated upright adventure-bike cornering group',
    ],
    featuredVehicleIds: ['ducati-panigale-v4s', 'yamaha-r1m-preowned', 'bmw-r1300gs-demo'],
    officialUrl: 'https://www.kyalamigrandprixcircuit.com',
    rsvpBaseCount: 121,
  },
  {
    id: 'evt-umhlanga-coastal-cars-coffee',
    title: 'Umhlanga Promenade Coastal Cars & Coffee + EV Showcase',
    category: 'Cars & Coffee',
    organizer: 'KZN Motoring Society',
    venue: 'Umhlanga Arch & Pearls Precinct',
    city: 'Umhlanga, Durban',
    province: 'KwaZulu-Natal',
    coordinates: { lat: -29.7261, lng: 31.0846 },
    isoDate: '2027-01-24',
    dateDisplayLabel: 'Sun 24 Jan 2027',
    timeWindowLabel: '07:00 - 11:30 SAST',
    entryFeeZar: 0,
    entryFeeNote: 'Free display & spectator entry',
    summary:
      'KwaZulu-Natal’s largest monthly morning gathering uniting Durban supercars, modified VW/BMW street builds, and a live EV test-drive pavilion.',
    highlights: [
      'Dedicated EV & PHEV showcase bay (EX30, Q8 TFSI e)',
      'Local KZN tuning & detailing showcase stands',
      'Family-friendly breakfast terrace overlooking Indian Ocean',
    ],
    featuredVehicleIds: ['volvo-ex30-ev', 'audi-q8-phev', 'vw-golf-8-gti-r'],
    officialUrl: 'https://www.kznmotorsport.co.za',
    rsvpBaseCount: 194,
  },
  {
    id: 'evt-gauteng-4x4-overland-expo',
    title: 'Highveld 4x4 Bakkie, Overland & Skidpan Handling Expo',
    category: '4x4 & Overland',
    organizer: 'SA 4x4 & Overland Guild',
    venue: 'Kyalami Dynamic Handling & 4x4 Facility',
    city: 'Midrand, Johannesburg',
    province: 'Gauteng',
    coordinates: SA_MAJOR_CIRCUITS.kyalami.coordinates,
    isoDate: '2027-02-07',
    dateDisplayLabel: 'Sun 07 Feb 2027',
    timeWindowLabel: '08:00 - 17:00 SAST',
    entryFeeZar: 2250,
    entryFeeNote: '4x4 Driver Clinic · R 150 Expo Visitor Pass',
    summary:
      'Hands-on double-cab bakkie and overland SUV festival combining live low-range obstacle coaching, canopy/suspension demos, and wet skidpan safety drills.',
    highlights: [
      'Live Hilux GR-S III & Ranger Wildtrak/Raptor articulation demo',
      'ARB / Old Man Emu & Alu-Cab SA overland rig showcase',
      'Wet hydraulic skidpan trailer-sway recovery clinic',
    ],
    featuredVehicleIds: ['toyota-hilux-gd6', 'ford-ranger-nextgen', 'toyota-corolla-cross-demo'],
    officialUrl: 'https://www.kyalamigrandprixcircuit.com',
    rsvpBaseCount: 238,
  },
  {
    id: 'evt-dullstroom-adv-moto-rally',
    title: 'Mpumalanga Escarpment Adventure Bike & Gravel Pass Weekend',
    category: 'Motorcycle Meet',
    organizer: 'Highveld Dual-Sport Riders',
    venue: 'Dullstroom Village & Long Tom Pass Loop',
    city: 'Dullstroom',
    province: 'Mpumalanga',
    coordinates: { lat: -25.4177, lng: 30.1055 },
    isoDate: '2027-02-21',
    dateDisplayLabel: 'Sun 21 Feb 2027',
    timeWindowLabel: '07:00 - 15:00 SAST',
    entryFeeZar: 450,
    entryFeeNote: 'Includes GPX route pack & breakfast stop',
    summary:
      'Guided tarmac-and-gravel escarpment ride linking Dullstroom, Sabie, and Long Tom Pass with separate tar-sport and 50/50 adventure gravel routes.',
    highlights: [
      'Sweep vehicle & satellite medic support across Long Tom Pass',
      'Beginner-friendly gravel tyre pressure & standing posture clinic',
      'Open to all adventure and sport-touring motorcycles',
    ],
    featuredVehicleIds: ['bmw-r1300gs-demo', 'yamaha-r1m-preowned'],
    officialUrl: 'https://www.bmw-motorrad.co.za',
    rsvpBaseCount: 106,
  },
  {
    id: 'evt-sa-festival-of-motoring-preview',
    title: 'South African Autumn Motoring & Performance Showcase 2027',
    category: 'Motor Show & Festival',
    organizer: 'SA Automotive Showcase',
    venue: 'Kyalami Grand Prix Circuit & Pit Complex',
    city: 'Midrand, Johannesburg',
    province: 'Gauteng',
    coordinates: SA_MAJOR_CIRCUITS.kyalami.coordinates,
    isoDate: '2027-03-14',
    dateDisplayLabel: 'Sun 14 Mar 2027',
    timeWindowLabel: '09:00 - 18:00 SAST',
    entryFeeZar: 290,
    entryFeeNote: 'General admission · Includes hot-lap lottery',
    summary:
      'Manufacturer showcase with live OEM hot-lap passenger rides, self-drive handling circuits, EV charging alley, and SA 2027 model debuts.',
    highlights: [
      'Live manufacturer demo drives across 12 SA brands',
      'Dedicated EV acceleration strip & charging showcase',
      'Pit-lane tuning & motorsport heritage paddock',
    ],
    featuredVehicleIds: [
      'vw-golf-8-gti-r',
      'bmw-m4-comp-demo',
      'porsche-911-gt3-992',
      'volvo-ex30-ev',
    ],
    officialUrl: 'https://www.safestivalofmotoring.com',
    rsvpBaseCount: 412,
  },
];

export interface NewCommunityEventDraft {
  title: string;
  category: SaAutomotiveEventCategory;
  venue: string;
  city: string;
  province: SaEventProvince;
  isoDate: string;
  entryFeeZar: number;
  summary: string;
}

const PROVINCE_DEFAULT_COORDS: Record<SaEventProvince, GeoCoordinates> = {
  Gauteng: { lat: -26.1076, lng: 28.0567 },
  'Western Cape': { lat: -33.9249, lng: 18.4241 },
  'KwaZulu-Natal': { lat: -29.8587, lng: 31.0218 },
  'Eastern Cape': { lat: -33.9608, lng: 25.6022 },
  Mpumalanga: { lat: -25.4753, lng: 30.9694 },
};

export function validateNewCommunityEventDraft(draft: NewCommunityEventDraft): {
  valid: boolean;
  error?: string;
} {
  if (draft.title.trim().length < 5) {
    return { valid: false, error: 'Enter an event title (at least 5 characters).' };
  }
  if (draft.venue.trim().length < 3) {
    return { valid: false, error: 'Enter a venue or circuit name.' };
  }
  if (draft.city.trim().length < 2) {
    return { valid: false, error: 'Enter a South African city or town.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.isoDate)) {
    return { valid: false, error: 'Select a valid event date (YYYY-MM-DD).' };
  }
  if (draft.entryFeeZar < 0 || !Number.isFinite(draft.entryFeeZar)) {
    return { valid: false, error: 'Entry fee must be 0 or a positive ZAR amount.' };
  }
  if (draft.summary.trim().length < 10) {
    return {
      valid: false,
      error: 'Add a short event description (at least 10 characters).',
    };
  }
  return { valid: true };
}

export function createCommunityEventItem(
  draft: NewCommunityEventDraft
): SaAutomotiveEventItem {
  const dateObj = new Date(`${draft.isoDate}T08:00:00Z`);
  const formatted = Number.isNaN(dateObj.getTime())
    ? draft.isoDate
    : dateObj.toLocaleDateString('en-ZA', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });

  const resolvedCity = resolveSaCitySearchCoordinates(draft.city);
  const coords =
    resolvedCity?.coordinates ?? PROVINCE_DEFAULT_COORDS[draft.province];

  return {
    id: `evt-community-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    title: draft.title.trim(),
    category: draft.category,
    organizer: 'SA Enthusiast Community Submission',
    venue: draft.venue.trim(),
    city: draft.city.trim(),
    province: draft.province,
    coordinates: coords,
    isoDate: draft.isoDate,
    dateDisplayLabel: formatted,
    timeWindowLabel: '08:00 - 15:00 SAST',
    entryFeeZar: Math.max(0, Math.round(draft.entryFeeZar)),
    entryFeeNote:
      draft.entryFeeZar === 0
        ? 'Free community meet'
        : `Est. R ${Math.round(draft.entryFeeZar).toLocaleString()} entry`,
    summary: draft.summary.trim(),
    highlights: ['Community-submitted South African motoring event'],
    featuredVehicleIds: [],
    officialUrl: 'https://www.motorsport.co.za',
    rsvpBaseCount: 1,
    isCommunitySubmitted: true,
  };
}

export function filterAndSortSaEvents(
  events: SaAutomotiveEventItem[],
  options: {
    category?: 'all' | SaAutomotiveEventCategory;
    province?: 'all' | SaEventProvince;
    searchQuery?: string;
    userCoordinates?: GeoCoordinates | null;
    freeOnly?: boolean;
  } = {}
): Array<SaAutomotiveEventItem & { distanceKm: number | null }> {
  const {
    category = 'all',
    province = 'all',
    searchQuery = '',
    userCoordinates = null,
    freeOnly = false,
  } = options;

  const resolvedCity = !userCoordinates
    ? resolveSaCitySearchCoordinates(searchQuery)
    : null;
  const effectiveCoords = userCoordinates ?? resolvedCity?.coordinates ?? null;
  const q = searchQuery.trim().toLowerCase();
  const isPureCitySearch = Boolean(resolvedCity);

  const enriched = events.map((evt) => ({
    ...evt,
    distanceKm: effectiveCoords
      ? calculateSaRoadDistanceKm(effectiveCoords, evt.coordinates)
      : null,
  }));

  const filtered = enriched.filter((evt) => {
    if (category !== 'all' && evt.category !== category) return false;
    if (province !== 'all' && evt.province !== province) return false;
    if (freeOnly && evt.entryFeeZar > 0) return false;
    if (q.length > 0 && !isPureCitySearch) {
      const hay = [
        evt.title,
        evt.category,
        evt.organizer,
        evt.venue,
        evt.city,
        evt.province,
        evt.summary,
        evt.dateDisplayLabel,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (
      a.distanceKm !== null &&
      b.distanceKm !== null &&
      a.distanceKm !== b.distanceKm
    ) {
      return a.distanceKm - b.distanceKm;
    }
    return a.isoDate.localeCompare(b.isoDate);
  });
}

export function buildAutomotiveEventIcs(event: SaAutomotiveEventItem): string {
  const compactDate = event.isoDate.replace(/-/g, '');
  const uid = `${event.id}@autospec-sa.co.za`;
  const cleanSummary = event.title.replace(/,/g, '\\,');
  const cleanLocation = `${event.venue}, ${event.city}, ${event.province}, South Africa`.replace(
    /,/g,
    '\\,'
  );
  const cleanDescription = `${event.summary} (${event.organizer} · ${event.entryFeeNote})`.replace(
    /,/g,
    '\\,'
  );

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AutoSpec SA//Automotive Events Calendar//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART;VALUE=DATE:${compactDate}`,
    `DTEND;VALUE=DATE:${compactDate}`,
    `SUMMARY:${cleanSummary}`,
    `LOCATION:${cleanLocation}`,
    `DESCRIPTION:${cleanDescription}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
