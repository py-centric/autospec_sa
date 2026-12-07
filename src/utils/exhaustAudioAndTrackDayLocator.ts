import { VehicleListing } from '../types/vehicle';
import { getVehicleCabinAndErgonomicsSpec } from '../data/saCabinAndErgonomicsSpecs';
import { calculatePowerToWeight } from '../data/saChassisAndDrivabilitySpecs';

// ============================================================================
// 1. Factory Exhaust Note Audio Synthesis & Sound Authenticity Profile
// ============================================================================

export type ExhaustListeningPerspective = 'cabin-default' | 'external-tailpipe';

export type ExhaustAuthenticityCategory =
  | 'genuine-mechanical'
  | 'synthesised-cabin-audio'
  | 'electric-no-exhaust';

export interface FactoryExhaustAudioProfile {
  vehicleId: string;
  vehicleName: string;
  authenticityCategory: ExhaustAuthenticityCategory;
  isSynthesisedInCabin: boolean;
  authenticityHeadline: string;
  soundSystemDisclosure: string;
  disableOrModeNote: string;
  engineAcousticSignature: string;
  cylinderCount: number;
  firingEventsPerRev: number;
  idleRpm: number;
  peakRevRpm: number;
  idleDba: number;
  peakDba: number;
  durationSec: number;
  hasTurboWhistle: boolean;
  hasOverrunBurble: boolean;
  isDiesel: boolean;
  isUnevenCrossplaneOrV4: boolean;
  isElectric: boolean;
}

export function buildFactoryExhaustAudioProfile(
  vehicle: VehicleListing
): FactoryExhaustAudioProfile {
  const { acoustics } = getVehicleCabinAndErgonomicsSpec(vehicle);
  const isMoto = vehicle.category === 'motorbike';
  const isEv = vehicle.powertrainType === 'EV';
  const isDiesel = vehicle.fuelType === 'Diesel';

  const engineFamily =
    vehicle.engineSpec?.engineFamilyName ??
    vehicle.engineCode ??
    `${vehicle.brand} Factory Powertrain`;

  let cylinderCount = 4;
  let firingEventsPerRev = 2;
  let isUnevenCrossplaneOrV4 = false;

  if (isEv) {
    cylinderCount = 0;
    firingEventsPerRev = 0;
  } else if (vehicle.id === 'bmw-r1300gs-demo') {
    cylinderCount = 2;
    firingEventsPerRev = 1;
  } else if (
    vehicle.id === 'ducati-panigale-v4s' ||
    vehicle.id === 'yamaha-r1m-preowned'
  ) {
    cylinderCount = 4;
    firingEventsPerRev = 2;
    isUnevenCrossplaneOrV4 = true;
  } else if (
    vehicle.id === 'bmw-m4-comp-demo' ||
    vehicle.id === 'porsche-911-gt3-992' ||
    vehicle.id === 'ford-ranger-nextgen' ||
    vehicle.id === 'audi-q8-phev' ||
    engineFamily.toLowerCase().includes('v6') ||
    engineFamily.toLowerCase().includes('flat-6') ||
    engineFamily.toLowerCase().includes('inline-6') ||
    (vehicle.engineCapacityCc ?? 0) >= 2900
  ) {
    cylinderCount = 6;
    firingEventsPerRev = 3;
  } else if (
    vehicle.engineCapacityCc !== null &&
    vehicle.engineCapacityCc > 0 &&
    vehicle.engineCapacityCc <= 1250 &&
    !isMoto
  ) {
    cylinderCount = 3;
    firingEventsPerRev = 1.5;
  }

  const idleRpm = isEv ? 0 : isMoto ? 1250 : isDiesel ? 760 : 850;
  const rawRedline =
    vehicle.engineSpec?.redlineRpm ??
    vehicle.governorAndLimiter?.hardCutRpm ??
    (isMoto ? 11500 : isDiesel ? 4400 : 6500);
  const peakRevRpm = isEv ? 14500 : Math.max(3800, rawRedline);

  const hasTurboWhistle =
    !isEv &&
    (isDiesel ||
      vehicle.id !== 'porsche-911-gt3-992' &&
        vehicle.id !== 'toyota-corolla-cross-demo' &&
        !isMoto);

  const hasOverrunBurble =
    !isEv &&
    !isDiesel &&
    (vehicle.bodyStyle === 'Hot Hatch' ||
      vehicle.bodyStyle === 'Performance Coupe' ||
      isMoto ||
      vehicle.powerKw >= 175);

  let authenticityCategory: ExhaustAuthenticityCategory = 'genuine-mechanical';
  let authenticityHeadline =
    'Genuine Mechanical Exhaust Note - Zero Synthesised Speaker Audio';
  let soundSystemDisclosure =
    isMoto
      ? '100% open-air mechanical intake, valvetrain, and factory titanium/stainless silencer acoustics.'
      : '100% natural combustion and tailpipe acoustics with no artificial engine noise pumped through cabin speakers.';

  if (isEv) {
    authenticityCategory = 'electric-no-exhaust';
    authenticityHeadline =
      'Zero Combustion Exhaust - Genuine Electric Drive (External AVAS Only)';
    soundSystemDisclosure =
      'No fake combustion sound pumped into cabin speakers; plays real inverter harmonic sweep plus mandatory <30 km/h external pedestrian alert tone.';
  } else if (acoustics.hasPumpedInFakeEngineNoise) {
    authenticityCategory = 'synthesised-cabin-audio';
    authenticityHeadline =
      acoustics.soundAuthenticityClassification ===
      'Pumped-In Fake Engine Noise (Firewall Soundaktor Actuator)'
        ? 'Synthesised Cabin Augmentation - Firewall Soundaktor Actuator Active'
        : 'Synthesised Cabin Augmentation - Pumped Through Car Sound System';
    soundSystemDisclosure = `${acoustics.syntheticSoundSystemName} overlays synthesised engine-order harmonics inside the cabin on top of the real external factory exhaust.`;
  }

  return {
    vehicleId: vehicle.id,
    vehicleName: `${vehicle.brand} ${vehicle.model}`,
    authenticityCategory,
    isSynthesisedInCabin: acoustics.hasPumpedInFakeEngineNoise,
    authenticityHeadline,
    soundSystemDisclosure,
    disableOrModeNote: acoustics.disableOrControlMethod,
    engineAcousticSignature: isEv
      ? `${engineFamily} · Synchronous Inverter & Pedestrian AVAS`
      : `${engineFamily} · ${cylinderCount}-Cyl · Redline ${peakRevRpm.toLocaleString()} RPM`,
    cylinderCount,
    firingEventsPerRev,
    idleRpm,
    peakRevRpm,
    idleDba: acoustics.idleDba,
    peakDba: acoustics.fullThrottlePeakDba,
    durationSec: 4.2,
    hasTurboWhistle,
    hasOverrunBurble,
    isDiesel,
    isUnevenCrossplaneOrV4,
    isElectric: isEv,
  };
}

/**
 * Computes instantaneous simulated RPM and dBA at normalized playback progress [0..1]
 * across a realistic 4.2s Start Flare -> Idle -> Full-Throttle Redline Sweep -> Overrun Lift.
 */
export function sampleExhaustTimelineAtProgress(
  profile: FactoryExhaustAudioProfile,
  progress01: number
): {
  rpm: number;
  dba: number;
  phaseLabel: 'Cold-Start Flare' | 'Warm Idle' | 'WOT Rev Sweep' | 'Overrun & Valve Close';
  throttle01: number;
} {
  const p = Math.min(1, Math.max(0, progress01));

  if (profile.isElectric) {
    let rpm = 0;
    let throttle01 = 0;
    let phaseLabel: 'Cold-Start Flare' | 'Warm Idle' | 'WOT Rev Sweep' | 'Overrun & Valve Close' =
      'Warm Idle';
    if (p < 0.18) {
      phaseLabel = 'Cold-Start Flare';
      rpm = Math.round(1800 * (p / 0.18));
      throttle01 = 0.25;
    } else if (p < 0.72) {
      phaseLabel = 'WOT Rev Sweep';
      const sweep = (p - 0.18) / 0.54;
      rpm = Math.round(1800 + (profile.peakRevRpm - 1800) * Math.pow(sweep, 0.85));
      throttle01 = 0.95;
    } else {
      phaseLabel = 'Overrun & Valve Close';
      const decay = 1 - (p - 0.72) / 0.28;
      rpm = Math.round(profile.peakRevRpm * Math.max(0, decay));
      throttle01 = 0.1;
    }
    const dba = Number(
      (
        profile.idleDba +
        (profile.peakDba - profile.idleDba) * (rpm / Math.max(1, profile.peakRevRpm))
      ).toFixed(1)
    );
    return { rpm, dba, phaseLabel, throttle01 };
  }

  let rpm = profile.idleRpm;
  let throttle01 = 0.08;
  let phaseLabel: 'Cold-Start Flare' | 'Warm Idle' | 'WOT Rev Sweep' | 'Overrun & Valve Close' =
    'Warm Idle';

  const startFlareRpm = Math.min(
    profile.peakRevRpm * 0.42,
    profile.idleRpm + (profile.peakRevRpm - profile.idleRpm) * 0.26
  );
  const revCeilingRpm = Math.round(profile.peakRevRpm * 0.93);

  if (p < 0.16) {
    // Starter crank & crisp cold-start bark flare
    phaseLabel = 'Cold-Start Flare';
    const flareCurve = Math.sin((p / 0.16) * Math.PI * 0.78);
    rpm = Math.round(profile.idleRpm * 0.8 + (startFlareRpm - profile.idleRpm * 0.8) * flareCurve);
    throttle01 = 0.45;
  } else if (p < 0.30) {
    // Settle into mechanical idle pulse
    phaseLabel = 'Warm Idle';
    const settle = (p - 0.16) / 0.14;
    rpm = Math.round(startFlareRpm - (startFlareRpm - profile.idleRpm) * settle);
    throttle01 = 0.12;
  } else if (p < 0.74) {
    // Wide-open-throttle stationary/dyno rev sweep with quick upshift/blip at 0.52
    phaseLabel = 'WOT Rev Sweep';
    const t = (p - 0.30) / 0.44;
    if (t < 0.48) {
      const climb1 = t / 0.48;
      rpm = Math.round(
        profile.idleRpm + (revCeilingRpm * 0.78 - profile.idleRpm) * Math.pow(climb1, 0.88)
      );
      throttle01 = 0.92;
    } else if (t < 0.55) {
      // Quick throttle blip / DSG-PDK shift dip
      const dip = (t - 0.48) / 0.07;
      const fromRpm = revCeilingRpm * 0.78;
      const toRpm = revCeilingRpm * 0.62;
      rpm = Math.round(fromRpm - (fromRpm - toRpm) * dip);
      throttle01 = 0.25;
    } else {
      const climb2 = (t - 0.55) / 0.45;
      const start2 = revCeilingRpm * 0.62;
      rpm = Math.round(start2 + (revCeilingRpm - start2) * Math.pow(climb2, 0.82));
      throttle01 = 1.0;
    }
  } else {
    // Lift-off overrun decay with burble/backpressure resonance
    phaseLabel = 'Overrun & Valve Close';
    const decayT = (p - 0.74) / 0.26;
    rpm = Math.round(
      profile.idleRpm + (revCeilingRpm - profile.idleRpm) * Math.pow(1 - decayT, 1.45)
    );
    throttle01 = 0.05;
  }

  const rpmRatio = Math.max(
    0,
    Math.min(1, (rpm - profile.idleRpm) / Math.max(1, revCeilingRpm - profile.idleRpm))
  );
  const dba = Number(
    (profile.idleDba + (profile.peakDba - profile.idleDba) * Math.pow(rpmRatio, 0.78)).toFixed(1)
  );

  return { rpm, dba, phaseLabel, throttle01 };
}

/**
 * Synthesises a deterministic mono Float32Array PCM waveform of the vehicle's factory exhaust note.
 * When `perspective === 'cabin-default'` and `profile.isSynthesisedInCabin` is true, blends the
 * artificial cabin ASD/Soundaktor electronic harmonic layer; `'external-tailpipe'` renders pure mechanical exhaust.
 */
export function generateExhaustNotePcmSamples(
  profile: FactoryExhaustAudioProfile,
  sampleRate = 22050,
  perspective: ExhaustListeningPerspective = 'cabin-default'
): Float32Array {
  const totalSamples = Math.max(1024, Math.floor(profile.durationSec * sampleRate));
  const buffer = new Float32Array(totalSamples);

  let phase1 = 0;
  let phaseSub = 0;
  let phaseTurbo = 0;
  let lpfState = 0;
  let lpf2State = 0;
  // Deterministic PRNG for mechanical air-rush & overrun crackle (zero Math.random jitter)
  let rngState = 0x5a17c9e3 ^ profile.cylinderCount ^ profile.peakRevRpm;

  const nextNoise = () => {
    rngState ^= rngState << 13;
    rngState ^= rngState >>> 17;
    rngState ^= rngState << 5;
    return ((rngState >>> 0) / 0xffffffff) * 2 - 1;
  };

  const includeSyntheticLayer =
    profile.isSynthesisedInCabin && perspective === 'cabin-default';

  for (let i = 0; i < totalSamples; i += 1) {
    const progress = i / totalSamples;
    const { rpm, throttle01, phaseLabel } = sampleExhaustTimelineAtProgress(
      profile,
      progress
    );

    // Smooth fade-in and fade-out envelope
    let env = 1;
    if (progress < 0.03) {
      env = progress / 0.03;
    } else if (progress > 0.93) {
      env = (1 - progress) / 0.07;
    }

    if (profile.isElectric) {
      // Synchronous motor PWM carrier + speed-proportional inverter harmonic + external <30km/h AVAS chord
      const motorFreq = 95 + (rpm / Math.max(1, profile.peakRevRpm)) * 760;
      phase1 += (2 * Math.PI * motorFreq) / sampleRate;
      phaseSub += (2 * Math.PI * 220) / sampleRate;
      const avasBlend = progress < 0.24 || progress > 0.8 ? 0.35 : 0.1;
      const sample =
        (Math.sin(phase1) * 0.26 +
          Math.sin(phase1 * 2.0) * 0.11 +
          Math.sin(phaseSub) * avasBlend +
          nextNoise() * 0.03) *
        env *
        0.55;
      buffer[i] = Math.max(-0.95, Math.min(0.95, sample));
      continue;
    }

    const firingHz = Math.max(
      14,
      (rpm / 60) * Math.max(1, profile.firingEventsPerRev)
    );
    phase1 += (2 * Math.PI * firingHz) / sampleRate;
    phaseSub += (2 * Math.PI * firingHz * 0.5) / sampleRate;

    // Multi-harmonic combustion pulse (sharper pulse width under WOT load)
    const h1 = Math.sin(phase1);
    const h2 = Math.sin(phase1 * 2 + 0.35) * (0.58 + 0.22 * throttle01);
    const h3 = Math.sin(phase1 * 3 + 0.7) * (profile.cylinderCount === 6 ? 0.48 : 0.34);
    const h4 = Math.sin(phase1 * 4) * (0.2 + 0.18 * throttle01);

    // Uneven crossplane / V4 / Boxer sub-harmonic growl
    const subWeight = profile.isUnevenCrossplaneOrV4
      ? 0.46
      : profile.cylinderCount === 2
      ? 0.42
      : profile.isDiesel
      ? 0.34
      : 0.22;
    const subHarmonic = Math.sin(phaseSub) * subWeight;

    const noise = nextNoise();
    // Exhaust gas flow turbulence & diesel combustion clatter
    const gasNoise =
      noise * (profile.isDiesel ? 0.28 : 0.16 + 0.22 * throttle01);

    // Optional turbocharger compressor whistle
    let turboSample = 0;
    if (profile.hasTurboWhistle) {
      const whistleHz = 1100 + (rpm / Math.max(1, profile.peakRevRpm)) * 2100;
      phaseTurbo += (2 * Math.PI * whistleHz) / sampleRate;
      turboSample = Math.sin(phaseTurbo) * (0.025 + 0.055 * throttle01);
    }

    // Overrun crackle / burble pops on lift-off
    let overrunPop = 0;
    if (
      profile.hasOverrunBurble &&
      phaseLabel === 'Overrun & Valve Close' &&
      progress < 0.90
    ) {
      const popGate = Math.sin(i * 0.0115) * Math.sin(i * 0.0037);
      if (popGate > 0.78) {
        overrunPop = noise * 0.55 * (popGate - 0.78) * 4;
      }
    }

    // Synthesised cabin ASD / Soundaktor speaker layer (artificial clean 1.5x & 2x order drone)
    let syntheticCabinLayer = 0;
    if (includeSyntheticLayer) {
      syntheticCabinLayer =
        (Math.sin(phase1 * 1.5) * 0.26 + Math.sin(phase1 * 2.0) * 0.24) *
        (0.35 + 0.65 * throttle01);
    }

    const rawExhaust =
      (h1 * 0.65 + h2 + h3 + h4 + subHarmonic + gasNoise) *
        (0.45 + 0.55 * throttle01) +
      turboSample +
      overrunPop +
      syntheticCabinLayer;

    // Soft saturation (exhaust muffler nonlinear compression) + dynamic low-pass filter
    const saturated = Math.tanh(rawExhaust * (1.15 + 0.65 * throttle01));
    const cutoffAlpha = profile.isDiesel
      ? 0.16 + 0.16 * throttle01
      : 0.22 + 0.38 * throttle01;
    lpfState += cutoffAlpha * (saturated - lpfState);
    lpf2State += Math.min(0.85, cutoffAlpha * 1.35) * (lpfState - lpf2State);

    buffer[i] = Math.max(-0.92, Math.min(0.92, lpf2State * env * 0.68));
  }

  return buffer;
}

// ============================================================================
// 2. South African Track Day Locator (Kyalami, Zwartkops, Killarney, Aldo Scribante)
// ============================================================================

export type SaMajorCircuitId =
  | 'kyalami'
  | 'zwartkops'
  | 'killarney'
  | 'aldo-scribante';

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export interface SaMajorCircuitSpec {
  id: SaMajorCircuitId;
  name: string;
  shortName: string;
  city: string;
  province: 'Gauteng' | 'Western Cape' | 'Eastern Cape';
  coordinates: GeoCoordinates;
  lengthKm: number;
  turns: number;
  altitudeMetersAsl: number;
  driveByNoiseLimitDb: number;
  hasDedicated4x4AndSkidpan: boolean;
  officialWebsiteUrl: string;
  characterSummary: string;
}

export type VehicleTrackCapabilityTier =
  | 'track-gt-class-a'
  | 'sport-road-class-b'
  | 'momentum-novice-class-c'
  | 'bakkie-4x4-dynamic'
  | 'superbike-track-school'
  | 'adventure-moto-academy';

export type TrackSessionDiscipline =
  | 'car-fast-open-pit'
  | 'car-street-guided'
  | 'ev-approved-handling'
  | '4x4-offroad-and-skidpan'
  | 'motorbike-track-day';

export interface UpcomingSaTrackDayEvent {
  id: string;
  circuitId: SaMajorCircuitId;
  title: string;
  organizer: string;
  isoDate: string; // YYYY-MM-DD (anchored Dec 2026 -> Mar 2027)
  dateDisplayLabel: string;
  entryFeeZar: number;
  supportedDisciplines: TrackSessionDiscipline[];
  supportedTiers: VehicleTrackCapabilityTier[];
  formatSummary: string;
  helmetAndSafetyRule: string;
  slotsRemaining: number;
}

export interface VehicleTrackCapabilityProfile {
  vehicleId: string;
  tier: VehicleTrackCapabilityTier;
  tierHeadline: string;
  assignedGroupLabel: string;
  powerToWeightKwPerTonne: number;
  peakExhaustDba: number;
  capabilitySummary: string;
  prepAndRestrictionNote: string;
}

export interface RankedTrackDayResult {
  event: UpcomingSaTrackDayEvent;
  circuit: SaMajorCircuitSpec;
  distanceKm: number | null;
  isNearestCircuit: boolean;
  isCapabilityMatch: boolean;
  matchBadgeLabel: string;
  noiseComplianceLabel: string;
  altitudePowerImpactNote: string;
}

export const SA_MAJOR_CIRCUITS: Record<SaMajorCircuitId, SaMajorCircuitSpec> = {
  kyalami: {
    id: 'kyalami',
    name: 'Kyalami Grand Prix Circuit',
    shortName: 'Kyalami',
    city: 'Midrand, Johannesburg',
    province: 'Gauteng',
    coordinates: { lat: -25.9989, lng: 28.0694 },
    lengthKm: 4.522,
    turns: 16,
    altitudeMetersAsl: 1510,
    driveByNoiseLimitDb: 103,
    hasDedicated4x4AndSkidpan: true,
    officialWebsiteUrl: 'https://www.kyalamigrandprixcircuit.com',
    characterSummary:
      'FIA Grade 2 international circuit with 250+ km/h downhill Mineshaft & Crowthorne braking zone plus Dynamic Handling & 4x4 facility.',
  },
  zwartkops: {
    id: 'zwartkops',
    name: 'Zwartkops Raceway',
    shortName: 'Zwartkops',
    city: 'Centurion / Pretoria West',
    province: 'Gauteng',
    coordinates: { lat: -25.8087, lng: 28.1112 },
    lengthKm: 2.4,
    turns: 8,
    altitudeMetersAsl: 1440,
    driveByNoiseLimitDb: 102,
    hasDedicated4x4AndSkidpan: true,
    officialWebsiteUrl: 'https://www.zwartkops.co.za',
    characterSummary:
      'Heavy-braking technical 2.4 km club circuit with dedicated wet skidpan, advanced driver academy, and 4x4 rocky trail course.',
  },
  killarney: {
    id: 'killarney',
    name: 'Killarney International Raceway',
    shortName: 'Killarney',
    city: 'Table View, Cape Town',
    province: 'Western Cape',
    coordinates: { lat: -33.8247, lng: 18.5269 },
    lengthKm: 3.267,
    turns: 9,
    altitudeMetersAsl: 18,
    driveByNoiseLimitDb: 100,
    hasDedicated4x4AndSkidpan: true,
    officialWebsiteUrl: 'https://www.wpmc.co.za',
    characterSummary:
      'Fast sea-level Western Province circuit with dense coastal air (+17% NA power vs Reef), Holman & Malmesbury sweepers, and strict 100 dB limit.',
  },
  'aldo-scribante': {
    id: 'aldo-scribante',
    name: 'Aldo Scribante Race Circuit',
    shortName: 'Aldo Scribante',
    city: 'Coega, Gqeberha (Port Elizabeth)',
    province: 'Eastern Cape',
    coordinates: { lat: -33.7842, lng: 25.5614 },
    lengthKm: 2.48,
    turns: 8,
    altitudeMetersAsl: 55,
    driveByNoiseLimitDb: 104,
    hasDedicated4x4AndSkidpan: true,
    officialWebsiteUrl: 'https://www.amsc.co.za',
    characterSummary:
      'Resurfaced high-grip Algoa coastal circuit renowned for smooth asphalt, generous run-off, and regular car, superbike, and handling clinics.',
  },
};

export interface SaCityLocationPreset {
  id: string;
  label: string;
  aliases: string[];
  coordinates: GeoCoordinates;
}

export const SA_CITY_GAZETTEER: SaCityLocationPreset[] = [
  {
    id: 'jhb-sandton',
    label: 'Johannesburg / Sandton, GP',
    aliases: ['johannesburg', 'joburg', 'jhb', 'sandton', 'midrand', 'randburg', 'roodepoort', 'fourways', 'bryanston', 'edenvale', 'bedfordview', 'kempton park', 'boksburg', 'gauteng'],
    coordinates: { lat: -26.1076, lng: 28.0567 },
  },
  {
    id: 'pretoria-centurion',
    label: 'Pretoria / Centurion, GP',
    aliases: ['pretoria', 'pta', 'tshwane', 'centurion', 'hatfield', 'menlyn', 'midstream'],
    coordinates: { lat: -25.8603, lng: 28.1894 },
  },
  {
    id: 'cape-town',
    label: 'Cape Town, WC',
    aliases: ['cape town', 'cpt', 'table view', 'milnerton', 'bellville', 'durbanville', 'constantia', 'sea point', 'claremont', 'somerset west', 'stellenbosch', 'paarl', 'western cape'],
    coordinates: { lat: -33.9249, lng: 18.4241 },
  },
  {
    id: 'gqeberha-pe',
    label: 'Gqeberha (Port Elizabeth), EC',
    aliases: ['gqeberha', 'port elizabeth', 'pe', 'coega', 'uitenhage', 'kariega', 'summerstrand', 'walmer', 'eastern cape', 'east london'],
    coordinates: { lat: -33.9608, lng: 25.6022 },
  },
  {
    id: 'durban-umhlanga',
    label: 'Durban / Umhlanga, KZN',
    aliases: ['durban', 'dbn', 'umhlanga', 'ballito', 'westville', 'pinetown', 'kloof', 'pietermaritzburg', 'kwazulu-natal', 'kzn'],
    coordinates: { lat: -29.7282, lng: 31.0672 },
  },
  {
    id: 'bloemfontein',
    label: 'Bloemfontein, FS',
    aliases: ['bloemfontein', 'bloem', 'free state'],
    coordinates: { lat: -29.0852, lng: 26.1596 },
  },
];

// Upcoming track days scheduled after 2026-12-07 across all 4 major SA circuits
export const SA_UPCOMING_TRACK_DAYS: UpcomingSaTrackDayEvent[] = [
  // KYALAMI GRAND PRIX CIRCUIT
  {
    id: 'kya-2026-12-13-gt-open',
    circuitId: 'kyalami',
    title: 'Kyalami Year-End Open Pit-Lane & GT Time Attack',
    organizer: 'Kyalami Track Days SA',
    isoDate: '2026-12-13',
    dateDisplayLabel: 'Sun 13 Dec 2026',
    entryFeeZar: 3850,
    supportedDisciplines: ['car-fast-open-pit', 'car-street-guided', 'ev-approved-handling'],
    supportedTiers: ['track-gt-class-a', 'sport-road-class-b', 'momentum-novice-class-c'],
    formatSummary: '4 × 20-min seeded Groups (A: Slicks/GT, B: Hot Hatch & EV, C: Guided Street) + live transponder timing.',
    helmetAndSafetyRule: 'ECE 22.05/22.06 or Snell SA2020 helmet, long sleeves, min 4mm brake pad lining & tow-hook fitted.',
    slotsRemaining: 9,
  },
  {
    id: 'kya-2027-01-17-moto',
    circuitId: 'kyalami',
    title: 'Kyalami Superbike & Road-Bike Track Academy',
    organizer: 'SA Motorcycle Track School',
    isoDate: '2027-01-17',
    dateDisplayLabel: 'Sun 17 Jan 2027',
    entryFeeZar: 2950,
    supportedDisciplines: ['motorbike-track-day'],
    supportedTiers: ['superbike-track-school', 'adventure-moto-academy'],
    formatSummary: '6 × 20-min bike-only sessions (Fast A, Inter B, Guided Road/Adv C) with marshalled sighting laps.',
    helmetAndSafetyRule: 'Full 1-piece or zip-together 2-piece leathers/Cordura, gauntlet gloves, taped mirrors & front brake lever guard recommended.',
    slotsRemaining: 14,
  },
  {
    id: 'kya-2027-02-07-dynamic-4x4',
    circuitId: 'kyalami',
    title: 'Kyalami Dynamic Handling, Skidpan & 4x4 Overland Clinic',
    organizer: 'MasterDrive & Kyalami Off-Road Academy',
    isoDate: '2027-02-07',
    dateDisplayLabel: 'Sun 07 Feb 2027',
    entryFeeZar: 2250,
    supportedDisciplines: ['4x4-offroad-and-skidpan', 'ev-approved-handling', 'car-street-guided'],
    supportedTiers: ['bakkie-4x4-dynamic', 'momentum-novice-class-c', 'sport-road-class-b'],
    formatSummary: 'Wet hydraulic skidpan ABS lane-change, emergency trailer-sway recovery & Kyalami 4x4 technical obstacle loop.',
    helmetAndSafetyRule: 'Roadworthy tyres (H/T or A/T), factory recovery points & instructor in-cabin radio briefing included.',
    slotsRemaining: 11,
  },

  // ZWARTKOPS RACEWAY
  {
    id: 'zwa-2026-12-16-reconciliation',
    circuitId: 'zwartkops',
    title: 'Day of Reconciliation Hot-Hatch & Street-Car Track Day',
    organizer: 'Zwartkops Track Experience',
    isoDate: '2026-12-16',
    dateDisplayLabel: 'Wed 16 Dec 2026',
    entryFeeZar: 1750,
    supportedDisciplines: ['car-fast-open-pit', 'car-street-guided', 'ev-approved-handling'],
    supportedTiers: ['track-gt-class-a', 'sport-road-class-b', 'momentum-novice-class-c'],
    formatSummary: '5 × 15-min speed-seeded tarmac sessions + compulsory braking-zone cooldown lap briefing for heavy Turn 2/Turn 5 stops.',
    helmetAndSafetyRule: 'Approved closed/open-face helmet, DOT 4/5.1 fresh brake fluid recommended for Zwartkops heavy braking.',
    slotsRemaining: 7,
  },
  {
    id: 'zwa-2026-12-20-4x4-skidpan',
    circuitId: 'zwartkops',
    title: 'Zwartkops 4x4 Obstacle Trail & Wet Skidpan Control Day',
    organizer: 'Zwartkops Off-Road & Advanced Driving',
    isoDate: '2026-12-20',
    dateDisplayLabel: 'Sun 20 Dec 2026',
    entryFeeZar: 1450,
    supportedDisciplines: ['4x4-offroad-and-skidpan'],
    supportedTiers: ['bakkie-4x4-dynamic', 'momentum-novice-class-c'],
    formatSummary: 'Low-range diff-lock axle-twister coaching, sand/mud recovery tyre-deflation drills, and wet skidpan understeer/oversteer control.',
    helmetAndSafetyRule: 'No helmet required on 4x4 course; bring tyre pressure gauge (1.4 bar trail target) & secure all loose cab items.',
    slotsRemaining: 12,
  },
  {
    id: 'zwa-2027-01-24-superbike',
    circuitId: 'zwartkops',
    title: 'Zwartkops Sunday Motorcycle Track & Cornering Day',
    organizer: 'Red Star / Zwartkops Bike Club',
    isoDate: '2027-01-24',
    dateDisplayLabel: 'Sun 24 Jan 2027',
    entryFeeZar: 1650,
    supportedDisciplines: ['motorbike-track-day'],
    supportedTiers: ['superbike-track-school', 'adventure-moto-academy'],
    formatSummary: '4 rider pace groups (Novice Road/Adventure through Race-Prep Litre Bikes) with ambulance & pit-lane tyre service.',
    helmetAndSafetyRule: 'Double-D ring ECE helmet, ankle-armoured boots, back protector & taped glass lenses.',
    slotsRemaining: 16,
  },

  // KILLARNEY INTERNATIONAL RACEWAY (CAPE TOWN)
  {
    id: 'kil-2026-12-19-wpmc-car',
    circuitId: 'killarney',
    title: 'WPMC Summer Sea-Level Street & Sports Car Track Day',
    organizer: 'Western Province Motor Club (WPMC)',
    isoDate: '2026-12-19',
    dateDisplayLabel: 'Sat 19 Dec 2026',
    entryFeeZar: 1600,
    supportedDisciplines: ['car-fast-open-pit', 'car-street-guided', 'ev-approved-handling'],
    supportedTiers: ['track-gt-class-a', 'sport-road-class-b', 'momentum-novice-class-c'],
    formatSummary: 'Half-day & full-day tarmac sessions across Fast GT, Fast-Road Hatch/EV, and First-Timer Instructor Group.',
    helmetAndSafetyRule: 'Strict 100 dB drive-by acoustic limit enforced at Killarney main straight (keep OEM active exhaust valves in Normal if >100 dB).',
    slotsRemaining: 8,
  },
  {
    id: 'kil-2027-01-09-moto',
    circuitId: 'killarney',
    title: 'Killarney Motorcycle Track School & Superbike Sessions',
    organizer: 'WPMC Motorcycle Section',
    isoDate: '2027-01-09',
    dateDisplayLabel: 'Sat 09 Jan 2027',
    entryFeeZar: 1550,
    supportedDisciplines: ['motorbike-track-day'],
    supportedTiers: ['superbike-track-school', 'adventure-moto-academy'],
    formatSummary: 'Dedicated Group A/B/C motorcycle circuit sessions + Classroom apex lines for Turn 1 Malmesbury & Cape Town Corner.',
    helmetAndSafetyRule: '100 dB static/drive-by baffle rule enforced (fit dB-killer insert on race exhausts) + full protective riding gear.',
    slotsRemaining: 13,
  },
  {
    id: 'kil-2027-02-13-4x4-handling',
    circuitId: 'killarney',
    title: 'Cape Overland 4x4 Sand/Axle Clinic & Skidpan Handling',
    organizer: 'WPMC Off-Road & Skidpan Academy',
    isoDate: '2027-02-13',
    dateDisplayLabel: 'Sat 13 Feb 2027',
    entryFeeZar: 1380,
    supportedDisciplines: ['4x4-offroad-and-skidpan'],
    supportedTiers: ['bakkie-4x4-dynamic', 'momentum-novice-class-c'],
    formatSummary: 'Atlantis-prep soft-sand torque management, electronic traction vs rear diff-lock drills, and wet skidpan emergency braking.',
    helmetAndSafetyRule: 'Standard roadworthy 4x4/SUV inspection; recovery kinetic strap demonstration included.',
    slotsRemaining: 15,
  },

  // ALDO SCRIBANTE RACE CIRCUIT (GQEBERHA / PORT ELIZABETH)
  {
    id: 'ald-2026-12-28-coastal-open',
    circuitId: 'aldo-scribante',
    title: 'Algoa Festive Coastal Time Attack & Street Track Day',
    organizer: 'Algoa Motorsport Club (AMSC)',
    isoDate: '2026-12-28',
    dateDisplayLabel: 'Mon 28 Dec 2026',
    entryFeeZar: 1350,
    supportedDisciplines: ['car-fast-open-pit', 'car-street-guided', 'ev-approved-handling'],
    supportedTiers: ['track-gt-class-a', 'sport-road-class-b', 'momentum-novice-class-c'],
    formatSummary: 'Open club track day on Aldo Scribante’s resurfaced sea-level ribbon - seeded into GT/Modified, Hot-Hatch, and Novice Street.',
    helmetAndSafetyRule: 'SABS/ECE helmet, cotton long-sleeve shirt, zero fluid leaks & battery positive terminal covered.',
    slotsRemaining: 18,
  },
  {
    id: 'ald-2027-01-30-moto',
    circuitId: 'aldo-scribante',
    title: 'Aldo Scribante Eastern Cape Riders Track & Skills Day',
    organizer: 'AMSC Superbike & Adventure Division',
    isoDate: '2027-01-30',
    dateDisplayLabel: 'Sat 30 Jan 2027',
    entryFeeZar: 1290,
    supportedDisciplines: ['motorbike-track-day'],
    supportedTiers: ['superbike-track-school', 'adventure-moto-academy'],
    formatSummary: 'Sea-level coastal bike sessions with dedicated Adventure-Bike road-cornering group and Fast Superbike group.',
    helmetAndSafetyRule: 'Full protective motorcycle suit, spine protector, and 104 dB noise ceiling.',
    slotsRemaining: 19,
  },
  {
    id: 'ald-2027-02-20-bakkie-defensive',
    circuitId: 'aldo-scribante',
    title: 'Eastern Cape 4x4 Bakkie & SUV Dynamic Braking & Gravel Clinic',
    organizer: 'AMSC Driver Training & 4x4 Wing',
    isoDate: '2027-02-20',
    dateDisplayLabel: 'Sat 20 Feb 2027',
    entryFeeZar: 1250,
    supportedDisciplines: ['4x4-offroad-and-skidpan', 'car-street-guided'],
    supportedTiers: ['bakkie-4x4-dynamic', 'momentum-novice-class-c'],
    formatSummary: 'Controlled high-CoG slalom stability, ABS threshold stops from 100 km/h, and perimeter gravel-trail 4H/4L coaching.',
    helmetAndSafetyRule: 'Tyre pressures set at pit apron; open to all double-cab bakkies and family crossovers.',
    slotsRemaining: 14,
  },
];

/**
 * Calculates driving-corridor estimated distance in km between two lat/lng points
 * using Haversine great-circle distance * 1.18 SA road tortuosity factor.
 */
export function calculateSaRoadDistanceKm(
  from: GeoCoordinates,
  to: GeoCoordinates
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from.lat)) *
      Math.cos(toRad(to.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(1, Math.round(R * c * 1.18));
}

/**
 * Resolves a free-text search query (e.g., "Sandton", "Cape Town", "Gqeberha", "PE")
 * to coordinates if it matches a known South African city/metro/province.
 */
export function resolveSaCitySearchCoordinates(
  searchQuery: string
): SaCityLocationPreset | null {
  const q = searchQuery.trim().toLowerCase();
  if (q.length < 2) return null;

  for (const city of SA_CITY_GAZETTEER) {
    if (
      city.label.toLowerCase().includes(q) ||
      city.aliases.some((alias) => alias === q || (q.length >= 3 && alias.includes(q)))
    ) {
      return city;
    }
  }
  return null;
}

export function evaluateVehicleTrackCapability(
  vehicle: VehicleListing
): VehicleTrackCapabilityProfile {
  const ptw = calculatePowerToWeight(
    vehicle.powerKw,
    vehicle.powerHp,
    vehicle.performance.kerbWeightKg
  );
  const { acoustics } = getVehicleCabinAndErgonomicsSpec(vehicle);
  const kwPerTonne = ptw.kwPerTonne;

  if (vehicle.category === 'motorbike') {
    const isAdv = vehicle.bodyStyle === 'Adventure Bike';
    return {
      vehicleId: vehicle.id,
      tier: isAdv ? 'adventure-moto-academy' : 'superbike-track-school',
      tierHeadline: isAdv
        ? 'Adventure & Road-Bike Cornering / Dual-Sport Track Tier'
        : 'MSA Group A / B Superbike Circuit Tier',
      assignedGroupLabel: isAdv
        ? 'Bike Group C (Road / Adventure)'
        : 'Bike Group A/B (Superbike)',
      powerToWeightKwPerTonne: kwPerTonne,
      peakExhaustDba: acoustics.fullThrottlePeakDba,
      capabilitySummary: isAdv
        ? `Matches motorcycle-only track & cornering academy days (cars excluded on track) tailored to upright ${vehicle.powerKw} kW adventure geometry.`
        : `Matches dedicated motorcycle-only circuit days across SA’s 4 major tracks (${Math.round(kwPerTonne)} kW/tonne power-to-weight; cars never share track sessions).`,
      prepAndRestrictionNote:
        acoustics.fullThrottlePeakDba > 100
          ? `Peak ${acoustics.fullThrottlePeakDba} dBA requires a dB-killer baffle at Killarney (100 dB limit); clears Kyalami (103 dB) & Aldo Scribante (104 dB).`
          : 'Clears all 4 South African circuit noise limits on stock factory exhaust.',
    };
  }

  if (vehicle.bodyStyle.toLowerCase().includes('bakkie')) {
    return {
      vehicleId: vehicle.id,
      tier: 'bakkie-4x4-dynamic',
      tierHeadline: '4x4 Off-Road Facility & Skidpan Dynamic Handling Tier',
      assignedGroupLabel: '4x4 Trail & Skidpan Academy',
      powerToWeightKwPerTonne: kwPerTonne,
      peakExhaustDba: acoustics.fullThrottlePeakDba,
      capabilitySummary:
        'High-CoG ladder-frame 4x4 bakkies are excluded from open-pit-lane slick-tyre Time Attack under SA circuit rollover rules, and matched to dedicated 4x4 obstacle & wet skidpan clinics.',
      prepAndRestrictionNote:
        'Includes 1.4-bar trail deflation coaching, diff-lock articulation loops, and wet ABS emergency braking at Zwartkops, Kyalami, Killarney & Aldo Scribante.',
    };
  }

  if (
    kwPerTonne >= 180 ||
    (vehicle.performance.zeroTo100Sec !== null && vehicle.performance.zeroTo100Sec <= 4.3)
  ) {
    return {
      vehicleId: vehicle.id,
      tier: 'track-gt-class-a',
      tierHeadline: 'Class A Fast-Group GT & Time Attack Eligible',
      assignedGroupLabel: 'Group A (Fast GT / Time Attack)',
      powerToWeightKwPerTonne: kwPerTonne,
      peakExhaustDba: acoustics.fullThrottlePeakDba,
      capabilitySummary: `With ${Math.round(kwPerTonne)} kW/tonne${vehicle.performance.zeroTo100Sec !== null ? ` and ${vehicle.performance.zeroTo100Sec}s 0-100 km/h pace` : ''}, ${vehicle.brand} ${vehicle.model} qualifies directly for Group A open pit-lane & Time Attack sessions.`,
      prepAndRestrictionNote:
        'Upgrade to DOT 4 Racing brake fluid (RBF660 / Endless RF-650) before Zwartkops or Kyalami Crowthorne heavy-braking stints.',
    };
  }

  if (
    kwPerTonne >= 105 ||
    (vehicle.performance.zeroTo100Sec !== null && vehicle.performance.zeroTo100Sec <= 7.2)
  ) {
    const isPlugIn =
      vehicle.powertrainType === 'EV' || vehicle.powertrainType === 'PHEV';
    return {
      vehicleId: vehicle.id,
      tier: 'sport-road-class-b',
      tierHeadline: isPlugIn
        ? 'Class B EV / Hybrid Fast-Road & Handling Eligible'
        : 'Class B Fast-Road & Hot-Hatch Track Eligible',
      assignedGroupLabel: 'Group B (Fast-Road / Hot Hatch)',
      powerToWeightKwPerTonne: kwPerTonne,
      peakExhaustDba: acoustics.fullThrottlePeakDba,
      capabilitySummary: `Seeded into Group B Fast-Road sessions (${Math.round(kwPerTonne)} kW/tonne · ${vehicle.performance.zeroTo100Sec}s 0-100 km/h) across Kyalami, Zwartkops, Killarney, and Aldo Scribante.`,
      prepAndRestrictionNote: isPlugIn
        ? '150 kW GridCars DC fast-chargers available within 4-8 km of Kyalami (Mall of Africa), Zwartkops (Centurion), and Killarney (Table View).'
        : 'Run +0.2 bar warm target check after first 4 sighting laps and allow 1 full cool-down lap before pitting.',
    };
  }

  return {
    vehicleId: vehicle.id,
    tier: 'momentum-novice-class-c',
    tierHeadline: 'Class C Street-Car, Momentum & Driver-Academy Eligible',
    assignedGroupLabel: 'Group C (Guided Street / Momentum)',
    powerToWeightKwPerTonne: kwPerTonne,
    peakExhaustDba: acoustics.fullThrottlePeakDba,
    capabilitySummary: `Matched to Group C Guided Street-Car track days and skidpan braking clinics (${Math.round(kwPerTonne)} kW/tonne), ideal for safe cornering-line progression.`,
    prepAndRestrictionNote:
      'Set cold tyre pressures +0.2 bar above placard to protect front outer sidewalls on standard touring tyres.',
  };
}

export interface TrackDayLocatorQueryOptions {
  userCoordinates?: GeoCoordinates | null;
  searchQuery?: string;
  circuitFilter?: 'all' | SaMajorCircuitId;
  capabilityMatchedOnly?: boolean;
}

export function locateAndRankSaTrackDays(
  vehicle: VehicleListing,
  options: TrackDayLocatorQueryOptions = {}
): {
  capability: VehicleTrackCapabilityProfile;
  resolvedSearchCity: SaCityLocationPreset | null;
  activeOriginLabel: string | null;
  nearestCircuit: (SaMajorCircuitSpec & { distanceKm: number }) | null;
  circuitDistances: Array<{ circuit: SaMajorCircuitSpec; distanceKm: number | null }>;
  events: RankedTrackDayResult[];
} {
  const {
    userCoordinates = null,
    searchQuery = '',
    circuitFilter = 'all',
    capabilityMatchedOnly = true,
  } = options;

  const capability = evaluateVehicleTrackCapability(vehicle);
  const resolvedSearchCity = !userCoordinates
    ? resolveSaCitySearchCoordinates(searchQuery)
    : null;

  const effectiveCoords: GeoCoordinates | null =
    userCoordinates ?? resolvedSearchCity?.coordinates ?? null;

  const activeOriginLabel = userCoordinates
    ? `GPS Geolocation (${userCoordinates.lat.toFixed(3)}, ${userCoordinates.lng.toFixed(3)})`
    : resolvedSearchCity
    ? `${resolvedSearchCity.label} (Search Location)`
    : null;

  const circuitDistances = Object.values(SA_MAJOR_CIRCUITS)
    .map((circuit) => ({
      circuit,
      distanceKm: effectiveCoords
        ? calculateSaRoadDistanceKm(effectiveCoords, circuit.coordinates)
        : null,
    }))
    .sort((a, b) => {
      if (a.distanceKm !== null && b.distanceKm !== null) {
        return a.distanceKm - b.distanceKm;
      }
      return a.circuit.name.localeCompare(b.circuit.name);
    });

  const nearestEntry =
    circuitDistances[0]?.distanceKm !== null
      ? {
          ...circuitDistances[0].circuit,
          distanceKm: circuitDistances[0].distanceKm,
        }
      : null;

  const q = searchQuery.trim().toLowerCase();
  const queryIsPureCityMatch = Boolean(resolvedSearchCity);

  const isNaturallyAspirated =
    vehicle.powertrainType !== 'EV' &&
    (vehicle.id === 'porsche-911-gt3-992' ||
      vehicle.id === 'toyota-corolla-cross-demo' ||
      vehicle.category === 'motorbike' ||
      (vehicle.engineSpec?.valvetrainAndBlock ?? '').toLowerCase().includes('naturally aspirated'));

  const mapped: RankedTrackDayResult[] = SA_UPCOMING_TRACK_DAYS.map((event) => {
    const circuit = SA_MAJOR_CIRCUITS[event.circuitId];
    const distMatch = circuitDistances.find((c) => c.circuit.id === circuit.id);
    const distanceKm = distMatch?.distanceKm ?? null;
    const isNearestCircuit = Boolean(
      nearestEntry && nearestEntry.id === circuit.id
    );
    const isCapabilityMatch = event.supportedTiers.includes(capability.tier);

    const overNoise = capability.peakExhaustDba > circuit.driveByNoiseLimitDb;
    const noiseComplianceLabel = overNoise
      ? `Noise Watch: ${capability.peakExhaustDba} dBA vs ${circuit.driveByNoiseLimitDb} dB limit (use quiet valve / baffle)`
      : `Passes ${circuit.driveByNoiseLimitDb} dB limit (${capability.peakExhaustDba} dBA stock)`;

    const isHighveld = circuit.altitudeMetersAsl >= 1200;
    const altitudePowerImpactNote =
      vehicle.powertrainType === 'EV'
        ? `${circuit.altitudeMetersAsl} m ASL · 0% EV altitude power loss`
        : isHighveld
        ? isNaturallyAspirated
          ? `${circuit.altitudeMetersAsl} m ASL (Highveld) · ~15% NA air-density power loss`
          : `${circuit.altitudeMetersAsl} m ASL (Highveld) · ~4-6% turbo density delta`
        : `${circuit.altitudeMetersAsl} m ASL (Coastal Sea-Level) · 100% full air-density output`;

    let matchBadgeLabel = 'Spectator / Different Class';
    if (isCapabilityMatch) {
      if (capability.tier === 'bakkie-4x4-dynamic') {
        matchBadgeLabel = 'Matched · 4x4 & Skidpan Spec';
      } else if (
        capability.tier === 'superbike-track-school' ||
        capability.tier === 'adventure-moto-academy'
      ) {
        matchBadgeLabel = `Matched · ${capability.assignedGroupLabel}`;
      } else {
        matchBadgeLabel = `Matched · ${capability.assignedGroupLabel}`;
      }
    }

    return {
      event,
      circuit,
      distanceKm,
      isNearestCircuit,
      isCapabilityMatch,
      matchBadgeLabel,
      noiseComplianceLabel,
      altitudePowerImpactNote,
    };
  });

  const filtered = mapped.filter((item) => {
    if (circuitFilter !== 'all' && item.circuit.id !== circuitFilter) {
      return false;
    }
    if (capabilityMatchedOnly && !item.isCapabilityMatch) {
      return false;
    }
    // If search query is NOT a resolved SA city name, filter by circuit, city, province, title, or organizer
    if (q.length > 0 && !queryIsPureCityMatch) {
      const haystack = [
        item.circuit.name,
        item.circuit.shortName,
        item.circuit.city,
        item.circuit.province,
        item.event.title,
        item.event.organizer,
        item.event.formatSummary,
        item.matchBadgeLabel,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    // When user location or city search coordinates exist, rank closest circuits first, then earliest date
    if (a.distanceKm !== null && b.distanceKm !== null && a.distanceKm !== b.distanceKm) {
      return a.distanceKm - b.distanceKm;
    }
    return a.event.isoDate.localeCompare(b.event.isoDate);
  });

  return {
    capability,
    resolvedSearchCity,
    activeOriginLabel,
    nearestCircuit: nearestEntry,
    circuitDistances,
    events: sorted,
  };
}
