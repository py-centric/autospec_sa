import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Calendar,
  Clock,
  Cloud,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Fuel,
  Gauge,
  Globe,
  History,
  Layers,
  Loader2,
  Newspaper,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sun,
  Thermometer,
  TrendingDown,
  Trophy,
  Wind,
  Wrench,
} from 'lucide-react';
import {
  NurburgringData,
  NurburgringWeatherPresetId,
  NurburgringWeatherScenario,
  VehicleListing,
} from '../types/vehicle';
import { HISTORICAL_MODELS, SA_VEHICLES } from '../data/saVehicles';
import { formatSectorSplit, getNurburgringWeatherScenarios } from '../utils/calculations';
import {
  buildLapServiceHistoryProfiles,
  classifyTrackSurfaceCondition,
  classifyTyreCategoryFromCompound,
  evaluateLapTirePressureLog,
  filterAndSortLapHistory,
  getDefaultLapTirePressureLog,
  getLapServiceHistoryRecord,
  getNurburgringLapHistory,
  HistoricalWeatherCondition,
  LapHistorySortOrder,
  LapServiceSupportFilter,
  LapServiceSupportType,
  LapSourceFilter,
  LapTirePressureLog,
  NurburgringHistoricalLap,
  summarizeNurburgringEvolution,
  TrackSurfaceCondition,
} from '../data/saNurburgringHistory';
import {
  fetchNurburgringWeatherForDate,
  NurburgringHistoricalWeatherResult,
} from '../utils/nurburgringWeatherApi';
import { getNurburgringCompetitorComparison } from '../data/saNurburgringCompetitors';
import { buildNurburgringGlobalLeaderboard } from '../data/saNurburgringLeaderboard';
import { getOtherTrackTimesByVehicleId } from '../data/saOtherTrackTimes';
import { NurburgringLapComparisonChart } from './NurburgringLapComparisonChart';
import { NurburgringGlobalLeaderboard } from './NurburgringGlobalLeaderboard';
import { NurburgringGlobalCircuitRegistry } from './NurburgringGlobalCircuitRegistry';

interface NurburgringTelemetryPanelProps {
  vehicleId: string;
  nurburgring: NurburgringData;
  vehicleLabel: string;
  powerKw?: number;
  drivetrain?: string;
  allVehicles?: VehicleListing[];
  onSelectVehicle?: (vehicle: VehicleListing) => void;
  activeTelemetryLapId?: string | null;
  telemetryLoadingLapId?: string | null;
  telemetryError?: string | null;
  onToggleLapTelemetry?: (lap: NurburgringHistoricalLap) => void;
  onSyncActiveLapTelemetry?: (lap: NurburgringHistoricalLap) => void;
  onJumpToDyno?: () => void;
}

type NurburgringSubTab =
  | 'telemetry'
  | 'history'
  | 'comparison'
  | 'leaderboard'
  | 'circuit-registry';

const SECTOR_PATHS: Record<string, { d: string; labelX: number; labelY: number }> = {
  s1: {
    d: 'M 44 128 C 66 96, 84 62, 120 44 C 146 31, 178 36, 206 54',
    labelX: 112,
    labelY: 28,
  },
  s2: {
    d: 'M 206 54 C 244 78, 268 50, 304 42 C 338 35, 368 62, 354 96',
    labelX: 292,
    labelY: 26,
  },
  s3: {
    d: 'M 354 96 C 340 128, 300 144, 258 134 C 228 126, 206 146, 172 150',
    labelX: 284,
    labelY: 162,
  },
  s4: {
    d: 'M 172 150 C 132 154, 96 154, 62 146 C 48 142, 36 138, 44 128',
    labelX: 102,
    labelY: 166,
  },
};

function surfaceToneClasses(surface: TrackSurfaceCondition): {
  badge: string;
  bar: string;
  dotHex: string;
  textHex: string;
} {
  switch (surface) {
    case 'Wet':
      return {
        badge:
          'bg-sky-50 dark:bg-sky-950/50 border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-300',
        bar: 'border-sky-200 dark:border-sky-800/80 bg-sky-50/70 dark:bg-sky-950/30',
        dotHex: '#0284C7',
        textHex: '#0369A1',
      };
    case 'Damp':
      return {
        badge:
          'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300',
        bar: 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25',
        dotHex: '#D97706',
        textHex: '#B45309',
      };
    case 'Dry':
    default:
      return {
        badge:
          'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300',
        bar: 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/20',
        dotHex: '#059669',
        textHex: '#047857',
      };
  }
}

function WeatherScenarioIcon({
  iconType,
  className = 'w-4 h-4',
}: {
  iconType: NurburgringWeatherScenario['iconType'];
  className?: string;
}) {
  switch (iconType) {
    case 'sunny':
      return <Sun className={`${className} text-amber-500`} aria-hidden="true" />;
    case 'overcast':
      return <Cloud className={`${className} text-slate-500 dark:text-slate-300`} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-600 dark:text-sky-400`} aria-hidden="true" />;
    case 'partly-cloudy':
    default:
      return <CloudSun className={`${className} text-amber-500`} aria-hidden="true" />;
  }
}

function HistoricalWeatherIcon({
  condition,
  className = 'w-3 h-3',
}: {
  condition: HistoricalWeatherCondition;
  className?: string;
}) {
  switch (condition) {
    case 'Sunny':
      return <Sun className={`${className} text-amber-500`} aria-hidden="true" />;
    case 'Light Rain':
      return <CloudRain className={`${className} text-sky-600 dark:text-sky-400`} aria-hidden="true" />;
    case 'Overcast':
      return <Cloud className={`${className} text-slate-500 dark:text-slate-300`} aria-hidden="true" />;
    case 'Partly Cloudy':
    default:
      return <CloudSun className={`${className} text-amber-500`} aria-hidden="true" />;
  }
}

function SurfaceIcon({
  surface,
  className = 'w-3.5 h-3.5',
}: {
  surface: TrackSurfaceCondition;
  className?: string;
}) {
  if (surface === 'Wet') {
    return <CloudRain className={`${className} text-sky-600 dark:text-sky-400`} aria-hidden="true" />;
  }
  if (surface === 'Damp') {
    return <Droplets className={`${className} text-amber-600 dark:text-amber-400`} aria-hidden="true" />;
  }
  return <Sun className={`${className} text-emerald-600 dark:text-emerald-400`} aria-hidden="true" />;
}

function WeatherAtmosphericSvg({
  iconType,
}: {
  iconType: NurburgringWeatherScenario['iconType'];
}) {
  if (iconType === 'rain') {
    return (
      <svg
        viewBox="0 0 240 120"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20 dark:opacity-25"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <g stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round">
          <line x1="25" y1="10" x2="12" y2="42" />
          <line x1="65" y1="18" x2="52" y2="50" />
          <line x1="108" y1="8" x2="95" y2="40" />
          <line x1="148" y1="24" x2="135" y2="56" />
          <line x1="188" y1="12" x2="175" y2="44" />
          <line x1="224" y1="20" x2="211" y2="52" />
          <line x1="42" y1="68" x2="29" y2="100" />
          <line x1="88" y1="74" x2="75" y2="106" />
          <line x1="132" y1="66" x2="119" y2="98" />
          <line x1="176" y1="76" x2="163" y2="108" />
          <line x1="212" y1="68" x2="199" y2="100" />
        </g>
      </svg>
    );
  }
  if (iconType === 'overcast') {
    return (
      <svg
        viewBox="0 0 240 120"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20 dark:opacity-20"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <path
          d="M28 52 C28 38, 44 30, 56 36 C64 22, 88 22, 96 36 C108 36, 116 44, 116 54 L28 54 Z"
          fill="#64748B"
        />
        <path
          d="M132 76 C132 62, 148 54, 160 60 C168 46, 194 46, 202 60 C214 60, 224 68, 224 78 L132 78 Z"
          fill="#64748B"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 240 120"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-20 dark:opacity-20"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <circle cx="208" cy="24" r="22" fill="#F59E0B" />
      <g stroke="#F59E0B" strokeWidth="2" strokeLinecap="round">
        <line x1="172" y1="24" x2="158" y2="24" />
        <line x1="182" y1="48" x2="170" y2="58" />
        <line x1="208" y1="56" x2="208" y2="70" />
        <line x1="230" y1="44" x2="238" y2="52" />
      </g>
    </svg>
  );
}

function LapEvolutionChart({
  laps,
  showTrackSurfaceOverlay,
  selectedLapId,
  onSelectLap,
}: {
  laps: NurburgringHistoricalLap[];
  showTrackSurfaceOverlay: boolean;
  selectedLapId: string | null;
  onSelectLap: (lapId: string) => void;
}) {
  const chronological = useMemo(
    () => [...laps].sort((a, b) => a.year - b.year),
    [laps]
  );

  if (chronological.length === 0) return null;

  const width = 680;
  const height = 248;
  const axisLabelX = 38;
  const gridLeft = 46;
  const gridRight = width - 14;
  const padLeft = 88;
  const padRight = 50;
  const padTop = 36;
  const padBottom = 56;

  const times = chronological.map((l) => l.lapTimeSec);
  const minTime = Math.min(...times) - 3;
  const maxTime = Math.max(...times) + 3;
  const timeSpan = Math.max(maxTime - minTime, 5);

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // Higher on chart = faster lap time (lower seconds)
  const getX = (idx: number) =>
    chronological.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (chronological.length - 1)) * plotW;

  const getY = (sec: number) =>
    padTop + ((sec - minTime) / timeSpan) * plotH;

  const polylinePoints = chronological
    .map((lap, idx) => `${getX(idx).toFixed(1)},${getY(lap.lapTimeSec).toFixed(1)}`)
    .join(' ');

  const formatAxisSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.round(sec - m * 60)
      .toString()
      .padStart(2, '0');
    return `${m}:${s}`;
  };

  const yTicks = [minTime + 2, minTime + timeSpan / 2, maxTime - 2];

  return (
    <div
      data-testid="nurb-evolution-chart"
      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
          <span className="font-semibold text-slate-900 dark:text-white">
            Multi-Year Lap Time Evolution (Higher = Faster)
          </span>
        </div>
        {showTrackSurfaceOverlay ? (
          <div
            data-testid="nurb-chart-overlay-legend"
            className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-600 dark:text-slate-300"
          >
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
              Dry
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" />
              Damp
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />
              Wet
            </span>
            <span className="text-slate-400">· Tarmac °C overlaid</span>
          </div>
        ) : (
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Enable Track Temp & Surface Overlay to inspect tarmac °C & Dry/Damp/Wet grip
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label="Historical Nürburgring lap time evolution across model years"
      >
        {/* Horizontal grid lines */}
        {yTicks.map((tick, idx) => {
          const y = getY(tick);
          return (
            <g key={idx}>
              <line
                x1={gridLeft}
                x2={gridRight}
                y1={y}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeDasharray="3 3"
              />
              <text
                x={axisLabelX}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
              >
                {formatAxisSec(tick)}
              </text>
            </g>
          );
        })}

        {/* Evolution connector polyline */}
        <polyline
          fill="none"
          points={polylinePoints}
          stroke="#C93B2B"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Historical lap nodes */}
        {chronological.map((lap, idx) => {
          const cx = getX(idx);
          const cy = getY(lap.lapTimeSec);
          const tone = surfaceToneClasses(lap.surfaceCondition);
          const isSelected = selectedLapId === lap.id;
          const badgeText = `${lap.trackTempC}°C · ${lap.surfaceCondition}`;
          const badgeW = lap.surfaceCondition === 'Damp' ? 76 : 70;
          const badgeH = 18;
          const badgeY = cy + 14;

          return (
            <g
              key={lap.id}
              onClick={() => onSelectLap(lap.id)}
              className="cursor-pointer"
            >
              {/* Surface condition thermal halo when overlay is active */}
              {showTrackSurfaceOverlay && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 11.5 : 9.5}
                  fill={tone.dotHex}
                  fillOpacity={0.16}
                  stroke={tone.dotHex}
                  strokeWidth={1.6}
                />
              )}

              <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 5.8 : 4.8}
                fill={showTrackSurfaceOverlay ? tone.dotHex : '#C93B2B'}
                className="stroke-white dark:stroke-[#131822]"
                strokeWidth={2}
              />

              {/* Lap time label cleanly above node & halo */}
              <text
                x={cx}
                y={cy - (showTrackSurfaceOverlay ? 16 : 12)}
                textAnchor="middle"
                className="fill-slate-900 dark:fill-white font-mono text-[10.5px] font-bold"
              >
                {lap.lapTime}
              </text>

              {/* Overlaid Track Temp & Dry/Damp/Wet surface callout badge cleanly below node */}
              {showTrackSurfaceOverlay && (
                <g data-testid="nurb-chart-temp-overlay">
                  <rect
                    x={cx - badgeW / 2}
                    y={badgeY}
                    width={badgeW}
                    height={badgeH}
                    rx={4}
                    className="fill-white dark:fill-[#0F141D]"
                    stroke={tone.dotHex}
                    strokeWidth={1}
                    strokeOpacity={0.65}
                  />
                  <text
                    x={cx}
                    y={badgeY + 12.5}
                    textAnchor="middle"
                    fill={tone.dotHex}
                    className="font-mono text-[9.5px] font-bold"
                  >
                    {badgeText}
                  </text>
                </g>
              )}

              {/* Year tick along X-axis */}
              <text
                x={cx}
                y={height - 8}
                textAnchor="middle"
                className="fill-slate-600 dark:fill-slate-300 font-mono text-[10.5px] font-semibold"
              >
                {lap.year}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function NurburgringTelemetryPanel({
  vehicleId,
  nurburgring,
  vehicleLabel,
  powerKw = 250,
  drivetrain = 'AWD',
  allVehicles,
  onSelectVehicle,
  activeTelemetryLapId = null,
  telemetryLoadingLapId = null,
  telemetryError = null,
  onToggleLapTelemetry,
  onSyncActiveLapTelemetry,
  onJumpToDyno,
}: NurburgringTelemetryPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<NurburgringSubTab>('telemetry');
  const [showTrackSurfaceOverlay, setShowTrackSurfaceOverlay] = useState<boolean>(false);
  const [selectedSectorId, setSelectedSectorId] = useState<string>(
    nurburgring.sectors[0]?.id ?? 's1'
  );
  const [activeWeatherId, setActiveWeatherId] =
    useState<NurburgringWeatherPresetId>('recorded');
  const [surfaceFilter, setSurfaceFilter] = useState<'All' | TrackSurfaceCondition>('All');
  const [lapSourceFilter, setLapSourceFilter] = useState<LapSourceFilter>('all');
  const [serviceSupportFilter, setServiceSupportFilter] =
    useState<LapServiceSupportFilter>('all');
  const [lapSupportOverrides, setLapSupportOverrides] = useState<
    Record<string, LapServiceSupportType>
  >({});
  const [lapConditionOverrides, setLapConditionOverrides] = useState<
    Record<string, { surfaceCondition: TrackSurfaceCondition; surfaceNote: string }>
  >({});
  const [customTirePressureLogs, setCustomTirePressureLogs] = useState<
    Record<
      string,
      {
        coldFrontBar: number;
        coldRearBar: number;
        hotFrontBar: number;
        hotRearBar: number;
      }
    >
  >({});
  const [userLoggedLaps, setUserLoggedLaps] = useState<NurburgringHistoricalLap[]>([]);
  const [showLogLapForm, setShowLogLapForm] = useState<boolean>(false);
  const [newLapTime, setNewLapTime] = useState<string>('');
  const [newLapDriver, setNewLapDriver] = useState<string>('');
  const [newLapTrimSpec, setNewLapTrimSpec] = useState<string>(`${vehicleLabel} Track Session`);
  const [newLapDateIso, setNewLapDateIso] = useState<string>('2026-12-06');
  const [newLapTrackCondition, setNewLapTrackCondition] =
    useState<TrackSurfaceCondition>('Dry');
  const [newLapConditionNote, setNewLapConditionNote] = useState<string>('');
  const [newLapSupportType, setNewLapSupportType] =
    useState<LapServiceSupportType>('Private Support');
  const [newLapColdFrontBar, setNewLapColdFrontBar] = useState<string>('2.05');
  const [newLapColdRearBar, setNewLapColdRearBar] = useState<string>('1.95');
  const [newLapHotFrontBar, setNewLapHotFrontBar] = useState<string>('2.45');
  const [newLapHotRearBar, setNewLapHotRearBar] = useState<string>('2.35');
  const [logLapFormError, setLogLapFormError] = useState<string | null>(null);

  const [historySortOrder, setHistorySortOrder] = useState<LapHistorySortOrder>('newest');
  const [selectedHistoryLapId, setSelectedHistoryLapId] = useState<string | null>(null);

  const rawHistoricalLaps = useMemo(
    () => getNurburgringLapHistory(vehicleId, nurburgring),
    [vehicleId, nurburgring]
  );

  const defaultLookupDate = useMemo(
    () =>
      rawHistoricalLaps.find((l) => l.isCurrentBenchmark)?.recordedDateIso ??
      rawHistoricalLaps[0]?.recordedDateIso ??
      '2024-08-22',
    [rawHistoricalLaps]
  );

  const [weatherLookupDateIso, setWeatherLookupDateIso] = useState<string>(defaultLookupDate);
  const [weatherTargetLapId, setWeatherTargetLapId] = useState<string>('auto');
  const [apiWeatherByLapId, setApiWeatherByLapId] = useState<
    Record<string, NurburgringHistoricalWeatherResult>
  >({});
  const [lastFetchedWeather, setLastFetchedWeather] =
    useState<NurburgringHistoricalWeatherResult | null>(null);
  const [weatherApiLoading, setWeatherApiLoading] = useState<boolean>(false);
  const [weatherApiError, setWeatherApiError] = useState<string | null>(null);

  useEffect(() => {
    setWeatherLookupDateIso(defaultLookupDate);
    setWeatherTargetLapId('auto');
    setApiWeatherByLapId({});
    setLastFetchedWeather(null);
    setWeatherApiError(null);
    setSelectedHistoryLapId(null);
    setServiceSupportFilter('all');
    setLapSupportOverrides({});
    setLapConditionOverrides({});
    setUserLoggedLaps([]);
    setShowLogLapForm(false);
    setNewLapTrimSpec(`${vehicleLabel} Track Session`);
    setLogLapFormError(null);
  }, [vehicleId, defaultLookupDate, vehicleLabel]);

  const combinedHistoricalLaps = useMemo(
    () => [...userLoggedLaps, ...rawHistoricalLaps],
    [userLoggedLaps, rawHistoricalLaps]
  );

  const allHistoricalLaps = useMemo(
    () =>
      combinedHistoricalLaps.map((lap) => {
        const synced = apiWeatherByLapId[lap.id];
        const condOverride = lapConditionOverrides[lap.id];
        let updated = lap;
        if (synced) {
          updated = {
            ...updated,
            ambientTempC: synced.ambientTempC,
            trackTempC: synced.trackTempC,
            humidityPct: synced.humidityPct,
            trackWeatherCondition: synced.condition,
            surfaceCondition: synced.surfaceCondition,
            surfaceNote: `${synced.summaryNote} · ${synced.sourceLabel}`,
          };
        }
        if (condOverride) {
          updated = {
            ...updated,
            surfaceCondition: condOverride.surfaceCondition,
            surfaceNote: condOverride.surfaceNote,
            trackWeatherCondition:
              condOverride.surfaceCondition === 'Wet'
                ? 'Light Rain'
                : condOverride.surfaceCondition === 'Damp'
                ? 'Overcast'
                : updated.trackWeatherCondition === 'Light Rain'
                ? 'Partly Cloudy'
                : updated.trackWeatherCondition,
          };
        }
        return updated;
      }),
    [combinedHistoricalLaps, apiWeatherByLapId, lapConditionOverrides]
  );

  const handleLogNewLap = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTime = newLapTime.trim();
    const trimmedDriver = newLapDriver.trim();
    const timeMatch = trimmedTime.match(/^(\d{1,2}):([0-5]\d(?:\.\d{1,3})?)$/);
    if (!timeMatch) {
      setLogLapFormError(
        'Enter a valid Nürburgring lap time in m:ss.xx format (for example 7:42.80).'
      );
      return;
    }
    if (!trimmedDriver) {
      setLogLapFormError('Enter the driver name for this logged lap session.');
      return;
    }

    const minutes = Number.parseInt(timeMatch[1], 10);
    const seconds = Number.parseFloat(timeMatch[2]);
    const lapTimeSec = Number((minutes * 60 + seconds).toFixed(2));
    if (lapTimeSec < 330 || lapTimeSec > 1200) {
      setLogLapFormError(
        'Lap time must be between 5:30.00 and 20:00.00 for the 20.8 km Nordschleife.'
      );
      return;
    }

    const coldF = Number.parseFloat(newLapColdFrontBar);
    const coldR = Number.parseFloat(newLapColdRearBar);
    const hotF = Number.parseFloat(newLapHotFrontBar);
    const hotR = Number.parseFloat(newLapHotRearBar);
    if (
      [coldF, coldR, hotF, hotR].some(
        (v) => Number.isNaN(v) || v < 1.1 || v > 4.2
      )
    ) {
      setLogLapFormError('Tire pressures must be valid numbers between 1.10 and 4.20 bar.');
      return;
    }

    const parsedYear = Number.parseInt(newLapDateIso.slice(0, 4), 10) || 2026;
    const id = `user-lap-${Date.now()}`;
    const ambientTempC =
      newLapTrackCondition === 'Wet' ? 12 : newLapTrackCondition === 'Damp' ? 14 : 19;
    const trackTempC =
      newLapTrackCondition === 'Wet' ? 14 : newLapTrackCondition === 'Damp' ? 17 : 26;
    const humidityPct =
      newLapTrackCondition === 'Wet' ? 89 : newLapTrackCondition === 'Damp' ? 78 : 54;
    const weatherCond: HistoricalWeatherCondition =
      newLapTrackCondition === 'Wet'
        ? 'Light Rain'
        : newLapTrackCondition === 'Damp'
        ? 'Overcast'
        : 'Partly Cloudy';

    const defaultNote =
      newLapTrackCondition === 'Wet'
        ? 'Wet track condition logged - standing water in shaded Eifel sections'
        : newLapTrackCondition === 'Damp'
        ? 'Damp drying racing line - moist kerbs through Hatzenbach & Adenauer Forst'
        : 'Dry high-grip Nordschleife asphalt across all 4 timing sectors';

    const tyreCompound = nurburgring.weather.tyreCompound;
    const tyreCategory = classifyTyreCategoryFromCompound(tyreCompound);
    const tirePressureLog: LapTirePressureLog = {
      hasFactoryTelemetryData: true,
      coldFrontBar: Number(coldF.toFixed(2)),
      coldRearBar: Number(coldR.toFixed(2)),
      hotFrontBar: Number(hotF.toFixed(2)),
      hotRearBar: Number(hotR.toFixed(2)),
      optimalHotTargetFrontBar: 2.35,
      optimalHotTargetRearBar: 2.25,
      carcassTempFrontC: newLapTrackCondition === 'Wet' ? 58 : 84,
      carcassTempRearC: newLapTrackCondition === 'Wet' ? 55 : 80,
      telemetryNotes: 'User Trackside TPMS & Pyrometer Log',
    };

    const seedForService = {
      id,
      vehicleId,
      year: parsedYear,
      modelGeneration: newLapTrimSpec.trim() || `${vehicleLabel} Track Log`,
      trimOrSpec: `${powerKw} kW · ${drivetrain}`,
      driver: trimmedDriver,
      source:
        newLapSupportType === 'Official Support'
          ? 'Factory Motorsport Trackside Support Log'
          : 'Independent Trackday / Bridge-to-Gantry Timing Log',
      lapSourceCategory:
        newLapSupportType === 'Official Support'
          ? ('official-manufacturer' as const)
          : ('independent-media' as const),
      tyreCategory,
      tyreCompound,
      octaneRatingRon: '98 RON Super Plus',
    };
    const serviceHistoryProfiles = buildLapServiceHistoryProfiles(seedForService);
    const serviceHistory =
      newLapSupportType === 'Official Support'
        ? serviceHistoryProfiles.official
        : serviceHistoryProfiles.privateSupport;

    const createdLap: NurburgringHistoricalLap = {
      id,
      vehicleId,
      year: parsedYear,
      dateLabel: new Date(`${newLapDateIso}T12:00:00Z`).toLocaleDateString('en-ZA', {
        month: 'short',
        year: 'numeric',
      }),
      recordedDateIso: newLapDateIso,
      modelGeneration: seedForService.modelGeneration,
      trimOrSpec: seedForService.trimOrSpec,
      lapTime: trimmedTime,
      lapTimeSec,
      driver: trimmedDriver,
      trackLengthKm: nurburgring.trackLengthKm ?? 20.832,
      configuration: nurburgring.configuration,
      trackTempC,
      ambientTempC,
      humidityPct,
      trackWeatherCondition: weatherCond,
      surfaceCondition: newLapTrackCondition,
      surfaceNote: newLapConditionNote.trim() || defaultNote,
      tyreCompound,
      tyreCategory,
      fuelUsed: 'Unleaded Track Petrol',
      octaneRatingRon: '98 RON Super Plus',
      source: seedForService.source,
      lapSourceCategory: seedForService.lapSourceCategory,
      trackSurfaceStatus: parsedYear >= 2019 ? 'Resurfaced/Updated' : 'Legacy',
      trackSurfaceMaintenanceNote:
        parsedYear >= 2019
          ? 'Recorded on resurfaced FIA-homologated Nordschleife tarmac'
          : 'Recorded on legacy pre-2019 tarmac',
      isCurrentBenchmark: false,
      tirePressureLog,
      serviceHistoryProfiles,
      serviceHistory,
    };

    setUserLoggedLaps((prev) => [createdLap, ...prev]);
    setLapSupportOverrides((prev) => ({
      ...prev,
      [id]: newLapSupportType,
    }));
    setSurfaceFilter('All');
    setLogLapFormError(null);
    setNewLapTime('');
    setNewLapDriver('');
    setNewLapConditionNote('');
    setShowLogLapForm(false);
    setSelectedHistoryLapId(id);
  };

  const handleFetchHistoricalWeather = async () => {
    if (!weatherLookupDateIso) return;
    setWeatherApiLoading(true);
    setWeatherApiError(null);
    try {
      const result = await fetchNurburgringWeatherForDate(weatherLookupDateIso);
      setLastFetchedWeather(result);

      setApiWeatherByLapId((prev) => {
        const next = { ...prev };
        if (weatherTargetLapId === 'all') {
          for (const lap of rawHistoricalLaps) {
            next[lap.id] = result;
          }
          return next;
        }
        const explicitTarget =
          weatherTargetLapId !== 'auto'
            ? rawHistoricalLaps.find((l) => l.id === weatherTargetLapId)
            : undefined;
        const matchedDateLap = rawHistoricalLaps.find(
          (l) => l.recordedDateIso === weatherLookupDateIso
        );
        const selectedLap = selectedHistoryLapId
          ? rawHistoricalLaps.find((l) => l.id === selectedHistoryLapId)
          : undefined;
        const benchmarkLap =
          rawHistoricalLaps.find((l) => l.isCurrentBenchmark) ?? rawHistoricalLaps[0];
        const targetLap = explicitTarget ?? matchedDateLap ?? selectedLap ?? benchmarkLap;
        if (targetLap) {
          next[targetLap.id] = result;
        }
        return next;
      });
    } catch (err) {
      setWeatherApiError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch historical Nürburgring weather.'
      );
    } finally {
      setWeatherApiLoading(false);
    }
  };

  const weatherScenarios = useMemo(
    () => getNurburgringWeatherScenarios(nurburgring),
    [nurburgring]
  );

  const activeWeather =
    weatherScenarios.find((s) => s.id === activeWeatherId) ?? weatherScenarios[0];

  const activeSurfaceClass = classifyTrackSurfaceCondition(
    activeWeather.surfaceGrip,
    activeWeather.conditionTitle
  );
  const activeSurfaceTone = surfaceToneClasses(activeSurfaceClass);

  const competitorComparison = useMemo(
    () =>
      getNurburgringCompetitorComparison(
        vehicleId,
        vehicleLabel,
        nurburgring,
        powerKw,
        drivetrain
      ),
    [vehicleId, vehicleLabel, nurburgring, powerKw, drivetrain]
  );

  const effectiveCatalog = allVehicles && allVehicles.length > 0 ? allVehicles : SA_VEHICLES;

  const globalLeaderboard = useMemo(
    () =>
      buildNurburgringGlobalLeaderboard(
        vehicleId,
        vehicleLabel,
        nurburgring,
        powerKw,
        drivetrain,
        effectiveCatalog,
        HISTORICAL_MODELS
      ),
    [vehicleId, vehicleLabel, nurburgring, powerKw, drivetrain, effectiveCatalog]
  );

  const globalCircuitCount = useMemo(
    () => getOtherTrackTimesByVehicleId(vehicleId).length,
    [vehicleId]
  );

  const evolutionSummary = useMemo(
    () => summarizeNurburgringEvolution(allHistoricalLaps),
    [allHistoricalLaps]
  );

  const visibleHistoricalLaps = useMemo(
    () =>
      filterAndSortLapHistory(
        allHistoricalLaps,
        surfaceFilter,
        historySortOrder,
        lapSourceFilter,
        serviceSupportFilter,
        lapSupportOverrides
      ),
    [
      allHistoricalLaps,
      surfaceFilter,
      historySortOrder,
      lapSourceFilter,
      serviceSupportFilter,
      lapSupportOverrides,
    ]
  );

  const selectedSector =
    nurburgring.sectors.find((s) => s.id === selectedSectorId) ??
    nurburgring.sectors[0];
  const maxSplit = Math.max(...nurburgring.sectors.map((s) => s.splitTimeSec));

  const lapSurfaceAccent =
    activeWeather.iconType === 'rain'
      ? 'border-sky-300 dark:border-sky-800/80 bg-sky-50/70 dark:bg-[#0D1824]'
      : activeWeather.iconType === 'overcast'
      ? 'border-slate-300 dark:border-slate-700 bg-slate-100/80 dark:bg-[#131924]'
      : 'border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-[#181512]';

  return (
    <section
      data-testid="nurburgring-telemetry-panel"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5 bg-slate-50/50 dark:bg-[#0E121A]"
    >
      {/* Top Nürburgring Navigation Bar: Sub-Tabs + Track Temp & Surface Overlay Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
            <span>Nürburgring Nordschleife Record Telemetry & Lap History</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            {nurburgring.configuration} · {nurburgring.trackLengthKm} km · Verified {nurburgring.year} benchmark & historical evolution
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          {/* Sub-Tab Switcher: Telemetry & Sectors vs Lap History */}
          <div
            role="tablist"
            aria-label="Nürburgring section sub-tabs"
            className="inline-flex flex-wrap items-center gap-0.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'telemetry'}
              data-testid="nurb-subtab-telemetry"
              onClick={() => setActiveSubTab('telemetry')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'telemetry'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Telemetry & Sectors</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'history'}
              data-testid="nurb-subtab-history"
              onClick={() => setActiveSubTab('history')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'history'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lap History ({allHistoricalLaps.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'comparison'}
              data-testid="nurb-lap-comparison-btn"
              onClick={() => setActiveSubTab('comparison')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'comparison'
                  ? 'bg-[#C93B2B] text-white dark:bg-[#EF5340] dark:text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:text-[#C93B2B] dark:hover:text-[#EF5340]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lap Comparison</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'leaderboard'}
              data-testid="nurb-subtab-leaderboard"
              onClick={() => setActiveSubTab('leaderboard')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'leaderboard'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Global Leaderboard ({globalLeaderboard.totalCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'circuit-registry'}
              data-testid="nurb-subtab-circuit-registry"
              onClick={() => setActiveSubTab('circuit-registry')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'circuit-registry'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Global Circuit Registry ({globalCircuitCount})</span>
            </button>
          </div>

          {/* Dedicated Toggle: Track Temperature & Surface Conditions Overlay (Dry/Damp/Wet) */}
          {activeSubTab !== 'comparison' &&
            activeSubTab !== 'leaderboard' &&
            activeSubTab !== 'circuit-registry' && (
            <button
              type="button"
              role="switch"
              aria-checked={showTrackSurfaceOverlay}
              data-testid="nurb-surface-overlay-toggle"
              onClick={() => setShowTrackSurfaceOverlay((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                showTrackSurfaceOverlay
                  ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Track Temp & Surface Overlay</span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                  showTrackSurfaceOverlay
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {showTrackSurfaceOverlay ? 'ON' : 'OFF'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Lap Verification Source Filter Bar: Official Manufacturer Laps vs Independent/Media Test Laps */}
      <div
        data-testid="nurb-lap-source-filter-bar"
        className="no-print flex flex-wrap items-center justify-between gap-2.5 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md px-3.5 py-2.5"
      >
        <div
          role="group"
          aria-label="Filter Nürburgring laps by Official Manufacturer vs Independent Media test"
          className="flex flex-wrap items-center gap-1.5"
        >
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
            Lap Source:
          </span>
          {(
            [
              {
                id: 'all' as const,
                testId: 'nurb-source-filter-all',
                label: `All Laps (${allHistoricalLaps.length})`,
              },
              {
                id: 'official-manufacturer' as const,
                testId: 'nurb-source-filter-official',
                label: `Official Manufacturer Laps (${evolutionSummary?.officialCount ?? 0})`,
              },
              {
                id: 'independent-media' as const,
                testId: 'nurb-source-filter-independent',
                label: `Independent / Media Test Laps (${evolutionSummary?.independentCount ?? 0})`,
              },
            ]
          ).map((item) => {
            const isSelected = lapSourceFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={item.testId}
                aria-pressed={isSelected}
                onClick={() => setLapSourceFilter(item.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white border-[#C93B2B] dark:border-[#EF5340]'
                    : 'bg-slate-50 dark:bg-[#0E121A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                {item.id === 'official-manufacturer' && (
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {item.id === 'independent-media' && (
                  <Newspaper className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {lapSourceFilter === 'all'
            ? 'Showing factory & independent press timings'
            : lapSourceFilter === 'official-manufacturer'
            ? 'Filtered to OEM notarised factory runs'
            : 'Filtered to Sport Auto & independent press supertests'}
        </span>
      </div>

      {/* =================================================================== */}
      {/* SUB-TAB 1: OFFICIAL TELEMETRY, WEATHER & 4-SECTOR CIRCUIT           */}
      {/* =================================================================== */}
      {activeSubTab === 'telemetry' && (
        <div className="space-y-5">
          {/* Official Lap Header + Interactive Historical Weather Overlay */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Driver:{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {nurburgring.driver}
                  </span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span>{nurburgring.configuration}</span>
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {nurburgring.verifiedSource} · {nurburgring.trackLengthKm} km ({nurburgring.year})
                </p>
              </div>

              {/* Interactive Historical Weather Overlay Switcher */}
              <div className="no-print mt-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <span>Interactive Historical Weather Overlay</span>
                  {activeWeather.id !== 'recorded' && (
                    <button
                      type="button"
                      data-testid="weather-overlay-reset-btn"
                      onClick={() => setActiveWeatherId('recorded')}
                      className="inline-flex items-center gap-1 text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Reset to Recorded Lap</span>
                    </button>
                  )}
                </div>
                <div
                  role="group"
                  aria-label="Select historical Nürburgring weather overlay"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
                >
                  {weatherScenarios.map((scenario) => {
                    const isSelected = scenario.id === activeWeather.id;
                    return (
                      <button
                        key={scenario.id}
                        type="button"
                        data-testid={`weather-preset-${scenario.id}`}
                        aria-pressed={isSelected}
                        onClick={() => setActiveWeatherId(scenario.id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'border-[#C93B2B] dark:border-[#EF5340] bg-white dark:bg-[#131822] text-slate-900 dark:text-white ring-1 ring-[#C93B2B]/40 dark:ring-[#EF5340]/40'
                            : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#131822]/70 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#131822]'
                        }`}
                      >
                        <WeatherScenarioIcon iconType={scenario.iconType} className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{scenario.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Lap Time Hero Card with Active Weather Overlay */}
            <div
              data-testid="nurburgring-weather-overlay"
              data-weather-preset={activeWeather.id}
              className={`lg:col-span-6 relative overflow-hidden rounded-lg border p-4 flex flex-col justify-between gap-2.5 ${lapSurfaceAccent}`}
            >
              <WeatherAtmosphericSvg iconType={activeWeather.iconType} />

              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {activeWeather.isRecordedBenchmark
                      ? 'Official Full-Lap Time'
                      : 'Official Lap Time (vs. Selected Weather Pace)'}
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2.5 mt-0.5">
                    <div
                      data-testid="nurburgring-official-laptime"
                      className="font-mono text-2xl sm:text-3xl font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums"
                    >
                      {nurburgring.lapTime}
                    </div>
                    {!activeWeather.isRecordedBenchmark && (
                      <div
                        data-testid="nurburgring-overlay-adjusted-time"
                        className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums"
                      >
                        Est. {activeWeather.estimatedLapTimeLabel} ({activeWeather.deltaLabel})
                      </div>
                    )}
                  </div>
                </div>

                {/* Active Historical Weather Overlay Badge */}
                <div
                  data-testid="nurburgring-overlay-badge"
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-slate-200/90 dark:border-slate-700 bg-white/90 dark:bg-[#131822]/90 shrink-0"
                >
                  <WeatherScenarioIcon iconType={activeWeather.iconType} className="w-5 h-5" />
                  <div className="text-left">
                    <div className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight">
                      {activeWeather.conditionTitle}
                    </div>
                    <div className="font-mono text-[10px] text-slate-600 dark:text-slate-300 tabular-nums">
                      {activeWeather.ambientTempC}°C Air · {activeWeather.trackTempC}°C Track
                    </div>
                  </div>
                </div>
              </div>

              <p
                data-testid="nurburgring-overlay-context"
                className="relative z-10 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed bg-white/75 dark:bg-[#0E121A]/75 rounded px-2.5 py-1.5 border border-slate-200/70 dark:border-slate-800/80"
              >
                {activeWeather.contextNote}
              </p>
            </div>
          </div>

          {/* Active Track Temp & Surface Overlay Banner (When Toggle ON) */}
          {showTrackSurfaceOverlay && (
            <div
              data-testid="nurb-telemetry-surface-overlay"
              className={`rounded-md border p-3.5 flex flex-wrap items-center justify-between gap-3 ${activeSurfaceTone.bar}`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <div
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-bold ${activeSurfaceTone.badge}`}
                >
                  <SurfaceIcon surface={activeSurfaceClass} className="w-3.5 h-3.5" />
                  <span>Surface: {activeSurfaceClass}</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                  <Thermometer className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                  <span>{activeWeather.trackTempC}°C Track Asphalt</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    {activeWeather.ambientTempC}°C Air
                  </span>
                </div>
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  Grip Profile: <strong className="text-slate-900 dark:text-white">{activeWeather.surfaceGrip}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveSubTab('history')}
                className="text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
              >
                Compare {allHistoricalLaps.length} Historical Laps (Dry / Damp / Wet) →
              </button>
            </div>
          )}

          {/* Weather & Track Surface Conditions (Synced with Overlay) */}
          <div
            data-testid="nurburgring-weather-strip"
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <WeatherScenarioIcon iconType={activeWeather.iconType} className="w-3.5 h-3.5" />
                <span>Weather & Grip</span>
              </div>
              <div className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white mt-1">
                {activeWeather.conditionTitle}
              </div>
              <div
                className={`text-[11px] font-mono mt-0.5 ${
                  activeWeather.surfaceGrip === 'Wet / Standing Water'
                    ? 'text-sky-700 dark:text-sky-400'
                    : activeWeather.surfaceGrip === 'Cold Dry'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                Track Surface: {activeWeather.surfaceGrip}
              </div>
            </div>

            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <Thermometer className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" />
                <span>Ambient / Track Temp</span>
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                {activeWeather.ambientTempC}°C Air / {activeWeather.trackTempC}°C Tarmac
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {activeWeather.isRecordedBenchmark
                  ? 'Recorded during record run'
                  : 'Historical condition overlay'}
              </div>
            </div>

            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <Wind className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Wind & Humidity</span>
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                {activeWeather.windKmh} km/h · {activeWeather.humidityPct}% RH
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                <Droplets className="w-3 h-3" />
                <span>Eifel Microclimate</span>
              </div>
            </div>

            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <Gauge className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                <span>Homologated Tyre</span>
              </div>
              <div className="font-semibold text-xs text-slate-900 dark:text-white mt-1 leading-snug">
                {nurburgring.weather.tyreCompound}
              </div>
            </div>
          </div>

          {/* Interactive Sector Schematic + Sector Split Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Track Map SVG with Optional Track Temp & Surface Overlay */}
            <div className="lg:col-span-5 relative overflow-hidden bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Interactive Circuit Sectors
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                  <WeatherScenarioIcon iconType={activeWeather.iconType} className="w-3.5 h-3.5" />
                  <span>{activeWeather.surfaceGrip}</span>
                </span>
              </div>

              <div className="relative">
                {showTrackSurfaceOverlay && (
                  <div
                    data-testid="nurb-schematic-surface-badge"
                    className={`absolute top-0 right-0 z-10 inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[10px] font-mono font-bold shadow-xs ${activeSurfaceTone.badge}`}
                  >
                    <Thermometer className="w-3 h-3" aria-hidden="true" />
                    <span>
                      {activeWeather.trackTempC}°C Tarmac · {activeSurfaceClass.toUpperCase()}
                    </span>
                  </div>
                )}

                <svg
                  viewBox="0 0 400 185"
                  className="w-full h-auto select-none"
                  role="img"
                  aria-label={`Nürburgring Nordschleife 4-sector map for ${vehicleLabel} under ${activeWeather.conditionTitle}`}
                >
                  {nurburgring.sectors.map((sector, idx) => {
                    const geom = SECTOR_PATHS[sector.id];
                    if (!geom) return null;
                    const isSelected = sector.id === selectedSector?.id;
                    return (
                      <g
                        key={sector.id}
                        onClick={() => setSelectedSectorId(sector.id)}
                        className="cursor-pointer"
                      >
                        {showTrackSurfaceOverlay && (
                          <path
                            d={geom.d}
                            fill="none"
                            strokeWidth={isSelected ? 12 : 9}
                            strokeLinecap="round"
                            stroke={activeSurfaceTone.dotHex}
                            strokeOpacity={0.18}
                          />
                        )}
                        <path
                          d={geom.d}
                          fill="none"
                          strokeWidth={isSelected ? 7 : 4.5}
                          strokeLinecap="round"
                          className={
                            isSelected
                              ? activeWeather.iconType === 'rain'
                                ? 'stroke-sky-600 dark:stroke-sky-400 transition-all'
                                : 'stroke-[#C93B2B] dark:stroke-[#EF5340] transition-all'
                              : 'stroke-slate-300 dark:stroke-slate-700 hover:stroke-slate-500 dark:hover:stroke-slate-500 transition-all'
                          }
                        />
                        <text
                          x={geom.labelX}
                          y={geom.labelY}
                          textAnchor="middle"
                          className={`font-mono text-[11px] font-bold ${
                            isSelected
                              ? activeWeather.iconType === 'rain'
                                ? 'fill-sky-700 dark:fill-sky-400'
                                : 'fill-[#C93B2B] dark:fill-[#EF5340]'
                              : 'fill-slate-500 dark:fill-slate-400'
                          }`}
                        >
                          S{idx + 1} · {formatSectorSplit(sector.splitTimeSec)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {selectedSector && (
                <div
                  data-testid="nurburgring-selected-sector-summary"
                  className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {selectedSector.name}: {selectedSector.landmarks}
                    </span>
                    <span className="font-mono font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums">
                      {formatSectorSplit(selectedSector.splitTimeSec)}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {selectedSector.distanceKm.toFixed(2)} km · Trap Speed:{' '}
                    {selectedSector.sectorSpeedTrapKmh} km/h · Elevation:{' '}
                    {selectedSector.elevationDeltaM >= 0
                      ? `+${selectedSector.elevationDeltaM}`
                      : selectedSector.elevationDeltaM}
                    m
                  </div>
                </div>
              )}
            </div>

            {/* 4-Sector Split Rows */}
            <div className="lg:col-span-7 space-y-2.5">
              {nurburgring.sectors.map((sector) => {
                const isSelected = sector.id === selectedSector?.id;
                const pctWidth = Math.round((sector.splitTimeSec / maxSplit) * 100);
                const shareOfLapPct = ((sector.splitTimeSec / nurburgring.lapTimeSec) * 100).toFixed(1);
                return (
                  <button
                    key={sector.id}
                    type="button"
                    onClick={() => setSelectedSectorId(sector.id)}
                    className={`w-full text-left rounded-md border p-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#C93B2B] dark:border-[#EF5340] bg-white dark:bg-[#131822]'
                        : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#131822]/70 hover:bg-white dark:hover:bg-[#131822]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {sector.name}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 ml-2">
                          {sector.landmarks}
                        </span>
                      </div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatSectorSplit(sector.splitTimeSec)}{' '}
                        <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          ({shareOfLapPct}%)
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isSelected
                            ? 'bg-[#C93B2B] dark:bg-[#EF5340]'
                            : 'bg-slate-400 dark:bg-slate-600'
                        }`}
                        style={{ width: `${pctWidth}%` }}
                      />
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>Distance: {sector.distanceKm.toFixed(2)} km</span>
                      <span>Peak Speed Trap: {sector.sectorSpeedTrapKmh} km/h</span>
                      <span>
                        Net Elevation:{' '}
                        {sector.elevationDeltaM >= 0
                          ? `+${sector.elevationDeltaM}m`
                          : `${sector.elevationDeltaM}m`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 2: LAP HISTORY & PERFORMANCE EVOLUTION LOG                  */}
      {/* =================================================================== */}
      {activeSubTab === 'history' && evolutionSummary && (
        <div data-testid="nurb-lap-history-panel" className="space-y-4">
          {/* Evolution KPI Strip */}
          <div
            data-testid="nurb-evolution-summary"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Fastest Recorded Lap
              </div>
              <div className="font-mono text-lg font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-0.5">
                {evolutionSummary.fastestLap.lapTime}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                {evolutionSummary.fastestLap.year} · {evolutionSummary.fastestLap.modelGeneration}
              </div>
            </div>

            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Evolution Window
              </div>
              <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {evolutionSummary.earliestYear} - {evolutionSummary.latestYear}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                {evolutionSummary.totalLaps} verified historical runs
              </div>
            </div>

            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Pace Gain Since {evolutionSummary.earliestYear}
              </div>
              <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                {evolutionSummary.evolutionGainSec > 0
                  ? `−${evolutionSummary.evolutionGainSec.toFixed(2)}s`
                  : 'Baseline'}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                vs. {evolutionSummary.earliestLap.lapTime} ({evolutionSummary.earliestYear})
              </div>
            </div>

            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Recorded Surface & Temp Range
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                {evolutionSummary.minTrackTempC}°C - {evolutionSummary.maxTrackTempC}°C Tarmac
              </div>
              <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 mt-0.5">
                {evolutionSummary.dryCount} Dry · {evolutionSummary.dampCount} Damp · {evolutionSummary.wetCount} Wet
              </div>
            </div>
          </div>

          {/* Multi-Year Evolution Line Chart (with Optional Track Temp & Surface Overlay) */}
          <LapEvolutionChart
            laps={visibleHistoricalLaps.length > 0 ? visibleHistoricalLaps : allHistoricalLaps}
            showTrackSurfaceOverlay={showTrackSurfaceOverlay}
            selectedLapId={selectedHistoryLapId}
            onSelectLap={(id) =>
              setSelectedHistoryLapId((prev) => (prev === id ? null : id))
            }
          />

          {/* Log New Nürburgring Lap Record (with Track Conditions Dry/Damp/Wet, Service Support & Tire Pressures) */}
          <div
            data-testid="nurb-log-lap-panel"
            className="no-print bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3.5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Plus className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                  <span>Log Nürburgring Lap Record & Track Conditions</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Record a new Nordschleife lap with Dry, Damp, or Wet track conditions, Cold/Hot TPMS tire pressures, and Official vs. Private support.
                </p>
              </div>
              <button
                type="button"
                data-testid="nurb-toggle-log-lap-btn"
                aria-expanded={showLogLapForm}
                onClick={() => {
                  setShowLogLapForm((prev) => !prev);
                  setLogLapFormError(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showLogLapForm ? 'Close Lap Logger' : 'Log New Lap'}</span>
              </button>
            </div>

            {showLogLapForm && (
              <form
                onSubmit={handleLogNewLap}
                data-testid="nurb-log-lap-form"
                className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs"
                noValidate
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor="nurb-new-lap-time"
                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
                    >
                      Lap Time (m:ss.xx) *
                    </label>
                    <input
                      id="nurb-new-lap-time"
                      data-testid="nurb-new-lap-time"
                      type="text"
                      placeholder="e.g. 7:44.80"
                      value={newLapTime}
                      onChange={(e) => setNewLapTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="nurb-new-lap-driver"
                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
                    >
                      Driver Name *
                    </label>
                    <input
                      id="nurb-new-lap-driver"
                      data-testid="nurb-new-lap-driver"
                      type="text"
                      placeholder="e.g. Sheldon van der Linde"
                      value={newLapDriver}
                      onChange={(e) => setNewLapDriver(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="nurb-new-lap-trim"
                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
                    >
                      Vehicle Trim / Session Label
                    </label>
                    <input
                      id="nurb-new-lap-trim"
                      data-testid="nurb-new-lap-trim"
                      type="text"
                      value={newLapTrimSpec}
                      onChange={(e) => setNewLapTrimSpec(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="nurb-new-lap-date"
                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
                    >
                      Session Date
                    </label>
                    <input
                      id="nurb-new-lap-date"
                      data-testid="nurb-new-lap-date"
                      type="date"
                      value={newLapDateIso}
                      onChange={(e) => setNewLapDateIso(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Track Conditions Input (Dry / Damp / Wet + Surface Condition Notes) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
                  <div className="lg:col-span-5">
                    <label
                      htmlFor="nurb-new-lap-track-conditions"
                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
                    >
                      Track Conditions (Dry / Damp / Wet)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <select
                        id="nurb-new-lap-track-conditions"
                        data-testid="nurb-new-lap-track-conditions"
                        value={newLapTrackCondition}
                        onChange={(e) =>
                          setNewLapTrackCondition(e.target.value as TrackSurfaceCondition)
                        }
                        className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
                      >
                        <option value="Dry">Dry - Optimal Tarmac</option>
                        <option value="Damp">Damp - Moist / Drying Line</option>
                        <option value="Wet">Wet - Rain / Standing Water</option>
                      </select>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        <SurfaceIcon surface={newLapTrackCondition} className="w-3.5 h-3.5" />
                        <span>{newLapTrackCondition}</span>
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <label
                      htmlFor="nurb-new-lap-condition-note"
                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
                    >
                      Track Conditions Note (Optional)
                    </label>
                    <input
                      id="nurb-new-lap-condition-note"
                      data-testid="nurb-new-lap-condition-note"
                      type="text"
                      placeholder="e.g. Damp shaded patches at Adenauer Forst, dry Döttinger Höhe"
                      value={newLapConditionNote}
                      onChange={(e) => setNewLapConditionNote(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Service Support + Cold/Hot Tire Pressures for Logged Lap */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-end">
                  <div className="col-span-2 sm:col-span-1">
                    <label
                      htmlFor="nurb-new-lap-support"
                      className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
                    >
                      Service Support
                    </label>
                    <select
                      id="nurb-new-lap-support"
                      data-testid="nurb-new-lap-support"
                      value={newLapSupportType}
                      onChange={(e) =>
                        setNewLapSupportType(e.target.value as LapServiceSupportType)
                      }
                      className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
                    >
                      <option value="Official Support">Official Support</option>
                      <option value="Private Support">Private Support</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="nurb-new-cold-front"
                      className="block text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Cold Front (bar)
                    </label>
                    <input
                      id="nurb-new-cold-front"
                      type="number"
                      step="0.05"
                      value={newLapColdFrontBar}
                      onChange={(e) => setNewLapColdFrontBar(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="nurb-new-cold-rear"
                      className="block text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Cold Rear (bar)
                    </label>
                    <input
                      id="nurb-new-cold-rear"
                      type="number"
                      step="0.05"
                      value={newLapColdRearBar}
                      onChange={(e) => setNewLapColdRearBar(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="nurb-new-hot-front"
                      className="block text-[10.5px] font-semibold text-[#C93B2B] dark:text-[#EF5340] mb-1"
                    >
                      Hot Front (bar)
                    </label>
                    <input
                      id="nurb-new-hot-front"
                      type="number"
                      step="0.05"
                      value={newLapHotFrontBar}
                      onChange={(e) => setNewLapHotFrontBar(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="nurb-new-hot-rear"
                      className="block text-[10.5px] font-semibold text-[#C93B2B] dark:text-[#EF5340] mb-1"
                    >
                      Hot Rear (bar)
                    </label>
                    <input
                      id="nurb-new-hot-rear"
                      type="number"
                      step="0.05"
                      value={newLapHotRearBar}
                      onChange={(e) => setNewLapHotRearBar(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {logLapFormError && (
                  <div
                    role="alert"
                    data-testid="nurb-log-lap-error"
                    className="rounded border border-[#C93B2B]/50 bg-red-50/80 dark:bg-red-950/30 px-3 py-2 text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340]"
                  >
                    {logLapFormError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLogLapForm(false);
                      setLogLapFormError(null);
                    }}
                    className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="nurb-submit-new-lap-btn"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#C93B2B] dark:bg-[#EF5340] text-white text-xs font-semibold hover:opacity-95 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save Lap to History Log</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Live Historical Nürburgring Weather API Lookup (Open-Meteo Nürburg Coordinates) */}
          <div
            data-testid="nurb-weather-api-bar"
            className="no-print bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                <span className="font-semibold text-slate-900 dark:text-white">
                  Real-Time Historical Nürburgring Weather Sync (Open-Meteo Eifel API)
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                50.3356°N, 6.9475°E · Auto-updates lap log weather badges
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="nurb-weather-date-input"
                  className="text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap"
                >
                  Track Date:
                </label>
                <input
                  id="nurb-weather-date-input"
                  data-testid="nurb-weather-date-input"
                  type="date"
                  min="1950-01-01"
                  max={new Date().toISOString().slice(0, 10)}
                  value={weatherLookupDateIso}
                  onChange={(e) => setWeatherLookupDateIso(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white font-mono text-xs"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="nurb-weather-target-select"
                  className="text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap"
                >
                  Apply to Lap:
                </label>
                <select
                  id="nurb-weather-target-select"
                  data-testid="nurb-weather-target-select"
                  value={weatherTargetLapId}
                  onChange={(e) => setWeatherTargetLapId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white text-xs font-medium cursor-pointer"
                >
                  <option value="auto">Matching Date / Selected Lap</option>
                  {rawHistoricalLaps.map((lap) => (
                    <option key={lap.id} value={lap.id}>
                      {lap.year} {lap.modelGeneration} ({lap.recordedDateIso})
                    </option>
                  ))}
                  <option value="all">Apply Weather to All Listed Laps</option>
                </select>
              </div>

              <button
                type="button"
                data-testid="nurb-weather-fetch-btn"
                disabled={weatherApiLoading || !weatherLookupDateIso}
                onClick={handleFetchHistoricalWeather}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {weatherApiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <CloudSun className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {weatherApiLoading ? 'Fetching Eifel Weather…' : 'Fetch Track Weather'}
                </span>
              </button>
            </div>

            {weatherApiError && (
              <div
                data-testid="nurb-weather-api-error"
                className="text-xs text-[#C93B2B] dark:text-[#EF5340] font-medium"
              >
                {weatherApiError}
              </div>
            )}

            {lastFetchedWeather && !weatherApiError && (
              <div
                data-testid="nurb-weather-api-result"
                className="rounded border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
              >
                <div className="font-mono text-slate-900 dark:text-white font-semibold tabular-nums">
                  {lastFetchedWeather.sourceLabel}: {lastFetchedWeather.summaryNote}
                </div>
                <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  Surface: {lastFetchedWeather.surfaceCondition} · {lastFetchedWeather.precipitationMm} mm rain
                </span>
              </div>
            )}
          </div>

          {telemetryError && (
            <div
              data-testid="nurb-telemetry-api-error"
              className="rounded-md border border-[#C93B2B]/40 bg-red-50/70 dark:bg-red-950/30 px-3.5 py-2 text-xs text-[#C93B2B] dark:text-[#EF5340]"
            >
              {telemetryError}
            </div>
          )}

          {/* Surface Filter, Trackside Service Support Filter & Chronological Sort Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Filter historical laps by track surface condition"
                className="flex flex-wrap items-center gap-1.5"
              >
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                  Surface:
                </span>
                {(['All', 'Dry', 'Damp', 'Wet'] as const).map((surf) => {
                  const isSelected = surfaceFilter === surf;
                  return (
                    <button
                      key={surf}
                      type="button"
                      data-testid={`lap-history-surface-${surf.toLowerCase()}`}
                      aria-pressed={isSelected}
                      onClick={() => setSurfaceFilter(surf)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white'
                          : 'bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      {surf !== 'All' && <SurfaceIcon surface={surf} className="w-3 h-3" />}
                      <span>{surf}</span>
                    </button>
                  );
                })}
              </div>

              {/* Service Support Filter: All vs Official Support vs Private Support */}
              <div
                role="group"
                data-testid="nurb-service-support-filter-bar"
                aria-label="Filter historical laps by trackside service support"
                className="flex flex-wrap items-center gap-1.5 border-l border-slate-200 dark:border-slate-800 pl-3"
              >
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                  Service Support:
                </span>
                {(
                  [
                    { id: 'all', label: 'All Support', testId: 'service-support-filter-all' },
                    {
                      id: 'Official Support',
                      label: 'Official Support (Factory Tools)',
                      testId: 'service-support-filter-official',
                    },
                    {
                      id: 'Private Support',
                      label: 'Private Support (Independent Garages)',
                      testId: 'service-support-filter-private',
                    },
                  ] as const
                ).map((opt) => {
                  const isSelected = serviceSupportFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={opt.testId}
                      aria-pressed={isSelected}
                      onClick={() => setServiceSupportFilter(opt.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#C93B2B] text-white border-[#C93B2B] dark:bg-[#EF5340] dark:border-[#EF5340]'
                          : 'bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <Wrench className="w-3 h-3" aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label
                htmlFor="nurb-history-sort"
                className="text-slate-500 dark:text-slate-400 font-medium"
              >
                Order:
              </label>
              <select
                id="nurb-history-sort"
                data-testid="nurb-history-sort"
                value={historySortOrder}
                onChange={(e) => setHistorySortOrder(e.target.value as LapHistorySortOrder)}
                className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-medium cursor-pointer"
              >
                <option value="newest">Newest Year First</option>
                <option value="oldest">Oldest Year First</option>
                <option value="fastest">Fastest Lap First</option>
              </select>
            </div>
          </div>

          {/* Historical Lap Log Rows */}
          {visibleHistoricalLaps.length === 0 ? (
            <div
              data-testid="nurb-lap-history-empty"
              className="rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] p-6 text-center text-xs text-slate-500 dark:text-slate-400"
            >
              No historical Nürburgring laps match the active surface ({surfaceFilter}), lap source, and service support ({serviceSupportFilter}) filters.
            </div>
          ) : (
            <div data-testid="nurb-lap-history-list" className="space-y-3">
              {visibleHistoricalLaps.map((lap) => {
                const deltaFromFastest = Number(
                  (lap.lapTimeSec - evolutionSummary.fastestLap.lapTimeSec).toFixed(2)
                );
                const isFastest = lap.id === evolutionSummary.fastestLap.id;
                const isSelected = selectedHistoryLapId === lap.id;
                const tone = surfaceToneClasses(lap.surfaceCondition);
                const isResurfaced = lap.trackSurfaceStatus === 'Resurfaced/Updated';
                const isOfficial = lap.lapSourceCategory === 'official-manufacturer';
                const apiSyncedWeather = apiWeatherByLapId[lap.id];
                const isTelemetryActive = activeTelemetryLapId === lap.id;
                const isTelemetryLoading = telemetryLoadingLapId === lap.id;
                const isPerformanceTyre =
                  lap.tyreCategory === 'Performance / Semi-Slick Tyres';

                // Resolve active Service History ('Official Support' vs 'Private Support')
                const activeServiceHistory = getLapServiceHistoryRecord(
                  lap,
                  lapSupportOverrides[lap.id]
                );
                const isOfficialSupportActive =
                  activeServiceHistory.supportType === 'Official Support';

                // Resolve Tire Pressure Logging (default recorded TPMS log + user custom overrides)
                const basePressureLog =
                  lap.tirePressureLog ?? getDefaultLapTirePressureLog(lap);
                const customPressure = customTirePressureLogs[lap.id];
                const currentColdFrontBar =
                  customPressure?.coldFrontBar ?? basePressureLog.coldFrontBar;
                const currentColdRearBar =
                  customPressure?.coldRearBar ?? basePressureLog.coldRearBar;
                const currentHotFrontBar =
                  customPressure?.hotFrontBar ?? basePressureLog.hotFrontBar;
                const currentHotRearBar =
                  customPressure?.hotRearBar ?? basePressureLog.hotRearBar;

                const pressureEvaluation = evaluateLapTirePressureLog({
                  coldFrontBar: currentColdFrontBar,
                  coldRearBar: currentColdRearBar,
                  hotFrontBar: currentHotFrontBar,
                  hotRearBar: currentHotRearBar,
                  optimalHotTargetFrontBar: basePressureLog.optimalHotTargetFrontBar,
                  optimalHotTargetRearBar: basePressureLog.optimalHotTargetRearBar,
                });

                const updateLapPressureField = (
                  field: 'coldFrontBar' | 'coldRearBar' | 'hotFrontBar' | 'hotRearBar',
                  rawVal: string
                ) => {
                  const parsed = Number.parseFloat(rawVal);
                  if (Number.isNaN(parsed)) return;
                  const nextPressures = {
                    coldFrontBar:
                      customTirePressureLogs[lap.id]?.coldFrontBar ??
                      basePressureLog.coldFrontBar,
                    coldRearBar:
                      customTirePressureLogs[lap.id]?.coldRearBar ??
                      basePressureLog.coldRearBar,
                    hotFrontBar:
                      customTirePressureLogs[lap.id]?.hotFrontBar ??
                      basePressureLog.hotFrontBar,
                    hotRearBar:
                      customTirePressureLogs[lap.id]?.hotRearBar ??
                      basePressureLog.hotRearBar,
                    [field]: parsed,
                  };
                  setCustomTirePressureLogs((prev) => ({
                    ...prev,
                    [lap.id]: nextPressures,
                  }));
                  if (isTelemetryActive && onSyncActiveLapTelemetry) {
                    onSyncActiveLapTelemetry({
                      ...lap,
                      tirePressureLog: {
                        ...basePressureLog,
                        ...nextPressures,
                      },
                      serviceHistory: activeServiceHistory,
                    });
                  }
                };

                return (
                  <article
                    key={lap.id}
                    data-testid={`nurb-lap-row-${lap.id}`}
                    data-lap-source={lap.lapSourceCategory}
                    data-service-support={activeServiceHistory.supportType}
                    data-surface-maintenance={lap.trackSurfaceStatus}
                    data-track-condition={lap.surfaceCondition}
                    className={`rounded-md border bg-white dark:bg-[#131822] p-3.5 transition-colors space-y-3 ${
                      isTelemetryActive
                        ? 'border-emerald-500 dark:border-emerald-400 ring-1 ring-emerald-500/30'
                        : isSelected
                        ? 'border-[#C93B2B] dark:border-[#EF5340] ring-1 ring-[#C93B2B]/30 dark:ring-[#EF5340]/30'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-slate-900 dark:text-white px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 tabular-nums">
                            {lap.year}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {lap.modelGeneration}
                          </span>
                          {/* Always-Visible Track Conditions Visual Icon & Status (Dry / Damp / Wet) */}
                          <span
                            data-testid={`lap-track-condition-badge-${lap.id}`}
                            title={lap.surfaceNote}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10.5px] font-bold ${tone.badge}`}
                          >
                            <SurfaceIcon surface={lap.surfaceCondition} className="w-3 h-3 shrink-0" />
                            <span>Track: {lap.surfaceCondition}</span>
                          </span>
                          {/* Official vs Independent/Media Badge */}
                          <span
                            data-testid={`lap-source-badge-${lap.id}`}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-semibold ${
                              isOfficial
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                                : 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300'
                            }`}
                          >
                            {isOfficial ? (
                              <ShieldCheck className="w-2.5 h-2.5" aria-hidden="true" />
                            ) : (
                              <Newspaper className="w-2.5 h-2.5" aria-hidden="true" />
                            )}
                            <span>{isOfficial ? 'Official OEM' : 'Independent / Media'}</span>
                          </span>
                          {/* Track Surface Maintenance Status Badge */}
                          <span
                            data-testid={`lap-surface-maint-${lap.id}`}
                            title={lap.trackSurfaceMaintenanceNote}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-semibold ${
                              isResurfaced
                                ? 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300'
                                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            <Wrench className="w-2.5 h-2.5" aria-hidden="true" />
                            <span>Track Surface: {lap.trackSurfaceStatus}</span>
                          </span>
                          {lap.isCurrentBenchmark && (
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#C93B2B] dark:text-[#EF5340]">
                              Current Benchmark
                            </span>
                          )}
                          {isFastest && (
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                              Fastest Logged
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {lap.trimOrSpec} · Driver:{' '}
                          <strong className="text-slate-800 dark:text-slate-100">
                            {lap.driver}
                          </strong>{' '}
                          <span className="text-slate-400">·</span>{' '}
                          <span className="text-slate-500 dark:text-slate-400">{lap.source}</span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 pt-0.5">
                          <span>
                            {lap.dateLabel} ({lap.recordedDateIso}) · {lap.configuration}
                          </span>
                          {/* Historical Track Weather Data-Point Badge (Ambient Temp & Humidity, auto-synced via Open-Meteo API) */}
                          <span
                            data-testid={`lap-track-weather-${lap.id}`}
                            data-api-synced={apiSyncedWeather ? 'true' : 'false'}
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border font-mono text-[10.5px] font-semibold tabular-nums ${
                              apiSyncedWeather
                                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/35 text-slate-900 dark:text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-700 dark:text-slate-200'
                            }`}
                            title={
                              apiSyncedWeather
                                ? `Synced from Open-Meteo for ${apiSyncedWeather.dateIso}: ${apiSyncedWeather.summaryNote}`
                                : `Historical Track Weather (${lap.dateLabel}): ${lap.trackWeatherCondition}, ${lap.ambientTempC}°C ambient, ${lap.humidityPct}% relative humidity`
                            }
                          >
                            <HistoricalWeatherIcon
                              condition={lap.trackWeatherCondition}
                              className="w-3 h-3 shrink-0"
                            />
                            <span className="text-slate-500 dark:text-slate-400 font-sans font-medium">
                              {apiSyncedWeather ? `Live API (${apiSyncedWeather.dateIso}):` : 'Track Weather:'}
                            </span>
                            <span>{lap.ambientTempC}°C</span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-sky-700 dark:text-sky-400">
                              <Droplets className="w-2.5 h-2.5" aria-hidden="true" />
                              {lap.humidityPct}% RH
                            </span>
                          </span>
                        </div>

                        {/* Factory vs Performance Tyre Classification & Fuel / Octane Rating Strip */}
                        <div
                          data-testid={`lap-tyre-fuel-${lap.id}`}
                          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300 pt-0.5"
                        >
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isPerformanceTyre
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <Gauge className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{lap.tyreCategory}:</span>
                            <span className="font-normal text-slate-600 dark:text-slate-300">
                              {lap.tyreCompound}
                            </span>
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-slate-700 dark:text-slate-200">
                            <Fuel className="w-3 h-3 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
                            <span>
                              {lap.fuelUsed} ({lap.octaneRatingRon})
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 space-y-2">
                        <div>
                          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums flex items-center justify-end gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                            <span>{lap.lapTime}</span>
                          </div>
                          <div
                            className={`font-mono text-[11px] font-semibold tabular-nums ${
                              deltaFromFastest === 0
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {deltaFromFastest === 0
                              ? 'Fastest Pace'
                              : `+${deltaFromFastest.toFixed(2)}s vs fastest`}
                          </div>
                        </div>

                        {onToggleLapTelemetry && (
                          <div className="no-print flex flex-col items-end gap-1">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isTelemetryActive}
                              data-testid={`lap-telemetry-toggle-${lap.id}`}
                              disabled={isTelemetryLoading}
                              onClick={() => {
                                const enrichedLap: NurburgringHistoricalLap = {
                                  ...lap,
                                  tirePressureLog: {
                                    ...basePressureLog,
                                    coldFrontBar: currentColdFrontBar,
                                    coldRearBar: currentColdRearBar,
                                    hotFrontBar: currentHotFrontBar,
                                    hotRearBar: currentHotRearBar,
                                  },
                                  serviceHistory: activeServiceHistory,
                                };
                                onToggleLapTelemetry(enrichedLap);
                              }}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                isTelemetryActive
                                  ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950'
                                  : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-800 dark:text-slate-200 hover:border-emerald-600 dark:hover:border-emerald-400'
                              }`}
                            >
                              {isTelemetryLoading ? (
                                <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                              ) : (
                                <Activity className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>
                                {isTelemetryLoading
                                  ? 'Loading Trace…'
                                  : isTelemetryActive
                                  ? 'Telemetry Mode: ON'
                                  : 'Telemetry Mode'}
                              </span>
                            </button>

                            {isTelemetryActive && onJumpToDyno && (
                              <button
                                type="button"
                                data-testid={`lap-telemetry-jump-${lap.id}`}
                                onClick={onJumpToDyno}
                                className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
                              >
                                Inspect on Dyno Curve ↑
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* =================================================================== */}
                    {/* TRACK CONDITIONS LOGGING INPUT (DRY / DAMP / WET + NOTES)           */}
                    {/* =================================================================== */}
                    <div
                      data-testid={`lap-track-conditions-editor-${lap.id}`}
                      className="no-print rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] px-3 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <SurfaceIcon surface={lap.surfaceCondition} className="w-4 h-4 shrink-0" />
                        <label
                          htmlFor={`lap-track-condition-select-${lap.id}`}
                          className="font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap"
                        >
                          Track Conditions:
                        </label>
                        <select
                          id={`lap-track-condition-select-${lap.id}`}
                          data-testid={`lap-track-condition-select-${lap.id}`}
                          value={lap.surfaceCondition}
                          onChange={(e) => {
                            const nextCond = e.target.value as TrackSurfaceCondition;
                            const nextNote =
                              lapConditionOverrides[lap.id]?.surfaceNote ?? lap.surfaceNote;
                            setLapConditionOverrides((prev) => ({
                              ...prev,
                              [lap.id]: {
                                surfaceCondition: nextCond,
                                surfaceNote: nextNote,
                              },
                            }));
                            if (isTelemetryActive && onSyncActiveLapTelemetry) {
                              onSyncActiveLapTelemetry({
                                ...lap,
                                surfaceCondition: nextCond,
                                surfaceNote: nextNote,
                                tirePressureLog: {
                                  ...basePressureLog,
                                  coldFrontBar: currentColdFrontBar,
                                  coldRearBar: currentColdRearBar,
                                  hotFrontBar: currentHotFrontBar,
                                  hotRearBar: currentHotRearBar,
                                },
                                serviceHistory: activeServiceHistory,
                              });
                            }
                          }}
                          className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
                        >
                          <option value="Dry">Dry</option>
                          <option value="Damp">Damp</option>
                          <option value="Wet">Wet</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                        <label
                          htmlFor={`lap-track-condition-note-${lap.id}`}
                          className="text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap"
                        >
                          Surface Note:
                        </label>
                        <input
                          id={`lap-track-condition-note-${lap.id}`}
                          data-testid={`lap-track-condition-note-${lap.id}`}
                          type="text"
                          value={lapConditionOverrides[lap.id]?.surfaceNote ?? lap.surfaceNote}
                          onChange={(e) => {
                            const nextNote = e.target.value;
                            setLapConditionOverrides((prev) => ({
                              ...prev,
                              [lap.id]: {
                                surfaceCondition:
                                  prev[lap.id]?.surfaceCondition ?? lap.surfaceCondition,
                                surfaceNote: nextNote,
                              },
                            }));
                          }}
                          className="w-full px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-xs text-slate-800 dark:text-slate-200"
                        />
                      </div>
                    </div>

                    {/* =================================================================== */}
                    {/* SERVICE HISTORY SECTION: OFFICIAL SUPPORT VS PRIVATE SUPPORT TOGGLE */}
                    {/* =================================================================== */}
                    <div
                      data-testid={`lap-service-history-section-${lap.id}`}
                      className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 rounded-md bg-slate-50/70 dark:bg-[#0E121A] p-3 space-y-2.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Wrench className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
                          <span className="font-bold text-slate-900 dark:text-white">
                            Service History & Trackside Engineering Support:
                          </span>
                          <span
                            data-testid={`lap-service-active-badge-${lap.id}`}
                            className={`px-2 py-0.5 rounded font-mono text-[10.5px] font-bold ${
                              isOfficialSupportActive
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                            }`}
                          >
                            {activeServiceHistory.supportType}
                          </span>
                        </div>

                        <div
                          role="group"
                          aria-label={`Toggle Official Support vs Private Support for ${lap.year} ${lap.modelGeneration}`}
                          className="no-print inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131822] p-0.5"
                        >
                          <button
                            type="button"
                            data-testid={`lap-service-official-btn-${lap.id}`}
                            aria-pressed={isOfficialSupportActive}
                            onClick={() => {
                              setLapSupportOverrides((prev) => ({
                                ...prev,
                                [lap.id]: 'Official Support',
                              }));
                              if (isTelemetryActive && onSyncActiveLapTelemetry) {
                                onSyncActiveLapTelemetry({
                                  ...lap,
                                  tirePressureLog: {
                                    ...basePressureLog,
                                    coldFrontBar: currentColdFrontBar,
                                    coldRearBar: currentColdRearBar,
                                    hotFrontBar: currentHotFrontBar,
                                    hotRearBar: currentHotRearBar,
                                  },
                                  serviceHistory: getLapServiceHistoryRecord(
                                    lap,
                                    'Official Support'
                                  ),
                                });
                              }
                            }}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                              isOfficialSupportActive
                                ? 'bg-emerald-600 text-white'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            Official Support (Factory Team Tools)
                          </button>
                          <button
                            type="button"
                            data-testid={`lap-service-private-btn-${lap.id}`}
                            aria-pressed={!isOfficialSupportActive}
                            onClick={() => {
                              setLapSupportOverrides((prev) => ({
                                ...prev,
                                [lap.id]: 'Private Support',
                              }));
                              if (isTelemetryActive && onSyncActiveLapTelemetry) {
                                onSyncActiveLapTelemetry({
                                  ...lap,
                                  tirePressureLog: {
                                    ...basePressureLog,
                                    coldFrontBar: currentColdFrontBar,
                                    coldRearBar: currentColdRearBar,
                                    hotFrontBar: currentHotFrontBar,
                                    hotRearBar: currentHotRearBar,
                                  },
                                  serviceHistory: getLapServiceHistoryRecord(
                                    lap,
                                    'Private Support'
                                  ),
                                });
                              }
                            }}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                              !isOfficialSupportActive
                                ? 'bg-amber-600 text-white'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            Private Support (Independent Garage)
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        <div className="space-y-1 bg-white dark:bg-[#131822] border border-slate-200/80 dark:border-slate-800 rounded p-2.5">
                          <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {isOfficialSupportActive
                              ? 'Factory Motorsport Team & Facility'
                              : 'Independent Nürburgring Garage & Crew'}
                          </div>
                          <div
                            data-testid={`lap-service-team-name-${lap.id}`}
                            className="font-semibold text-slate-900 dark:text-white"
                          >
                            {activeServiceHistory.supportTeamOrGarage}
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300">
                            {activeServiceHistory.locationFacility} · Lead:{' '}
                            <span className="font-mono font-medium">
                              {activeServiceHistory.leadEngineerOrMechanic}
                            </span>
                          </div>
                          <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 pt-0.5">
                            Geometry: {activeServiceHistory.alignmentAndCornerWeightSpec}
                          </div>
                        </div>

                        <div className="space-y-1 bg-white dark:bg-[#131822] border border-slate-200/80 dark:border-slate-800 rounded p-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Diagnostic, Alignment & Setup Tools Used
                            </span>
                            <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                              {activeServiceHistory.verificationStamp}
                            </span>
                          </div>
                          <ul
                            data-testid={`lap-service-tools-list-${lap.id}`}
                            className="space-y-0.5 text-[11px] text-slate-700 dark:text-slate-200 list-disc pl-4"
                          >
                            {activeServiceHistory.diagnosticAndSetupTools.map((tool) => (
                              <li key={tool}>{tool}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 pt-0.5">
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200">
                            Pre-Lap Service Log:
                          </strong>{' '}
                          {activeServiceHistory.preLapServiceChecklist.slice(0, 2).join(' · ')}
                        </div>
                        <span className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                          Fluids: {activeServiceHistory.fluidsAndConsumablesUsed}
                        </span>
                      </div>
                    </div>

                    {/* =================================================================== */}
                    {/* TELEMETRY MODE - TIRE PRESSURE LOGGING (COLD VS. HOT INPUT FIELDS)  */}
                    {/* =================================================================== */}
                    <div
                      data-testid={`lap-tire-pressure-logging-${lap.id}`}
                      className={`rounded-md border p-3 space-y-2.5 text-xs transition-colors ${
                        isTelemetryActive
                          ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/25'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0D1117]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Gauge className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                          <span className="font-bold text-slate-900 dark:text-white">
                            Telemetry Mode - Tire Pressure Logging (Cold vs. Hot):
                          </span>
                          <span
                            data-testid={`lap-tire-pressure-status-${lap.id}`}
                            className={`px-2 py-0.5 rounded font-mono text-[10.5px] font-bold ${
                              pressureEvaluation.statusLabel === 'Optimal Track Window'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                : pressureEvaluation.statusLabel ===
                                  'Over-Pressured (Bleed Recommended)'
                                ? 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300'
                                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            {pressureEvaluation.statusLabel}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            Carcass Temp: {basePressureLog.carcassTempFrontC}°C F /{' '}
                            {basePressureLog.carcassTempRearC}°C R
                          </span>
                        </div>

                        {customPressure && (
                          <button
                            type="button"
                            data-testid={`lap-tire-pressure-reset-${lap.id}`}
                            onClick={() =>
                              setCustomTirePressureLogs((prev) => {
                                const next = { ...prev };
                                delete next[lap.id];
                                return next;
                              })
                            }
                            className="no-print inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-[10.5px] font-semibold text-slate-700 dark:text-slate-300 hover:border-[#C93B2B] cursor-pointer"
                          >
                            <RotateCcw className="w-2.5 h-2.5" aria-hidden="true" />
                            <span>Reset to Recorded TPMS</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded p-2">
                          <label
                            htmlFor={`lap-cold-front-${lap.id}`}
                            className="block text-[10.5px] font-semibold text-slate-500 dark:text-slate-400"
                          >
                            Cold Front (bar)
                          </label>
                          <div className="flex items-center justify-between gap-1.5 mt-1">
                            <input
                              id={`lap-cold-front-${lap.id}`}
                              data-testid={`lap-tire-cold-front-${lap.id}`}
                              type="number"
                              step="0.05"
                              min="1.1"
                              max="3.8"
                              value={currentColdFrontBar}
                              onChange={(e) =>
                                updateLapPressureField('coldFrontBar', e.target.value)
                              }
                              className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs font-bold text-slate-900 dark:text-white"
                            />
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {pressureEvaluation.coldFrontPsi} PSI
                            </span>
                          </div>
                        </div>

                        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded p-2">
                          <label
                            htmlFor={`lap-cold-rear-${lap.id}`}
                            className="block text-[10.5px] font-semibold text-slate-500 dark:text-slate-400"
                          >
                            Cold Rear (bar)
                          </label>
                          <div className="flex items-center justify-between gap-1.5 mt-1">
                            <input
                              id={`lap-cold-rear-${lap.id}`}
                              data-testid={`lap-tire-cold-rear-${lap.id}`}
                              type="number"
                              step="0.05"
                              min="1.1"
                              max="3.8"
                              value={currentColdRearBar}
                              onChange={(e) =>
                                updateLapPressureField('coldRearBar', e.target.value)
                              }
                              className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs font-bold text-slate-900 dark:text-white"
                            />
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {pressureEvaluation.coldRearPsi} PSI
                            </span>
                          </div>
                        </div>

                        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded p-2">
                          <label
                            htmlFor={`lap-hot-front-${lap.id}`}
                            className="block text-[10.5px] font-semibold text-[#C93B2B] dark:text-[#EF5340]"
                          >
                            Hot Front (bar)
                          </label>
                          <div className="flex items-center justify-between gap-1.5 mt-1">
                            <input
                              id={`lap-hot-front-${lap.id}`}
                              data-testid={`lap-tire-hot-front-${lap.id}`}
                              type="number"
                              step="0.05"
                              min="1.2"
                              max="4.2"
                              value={currentHotFrontBar}
                              onChange={(e) =>
                                updateLapPressureField('hotFrontBar', e.target.value)
                              }
                              className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs font-bold text-slate-900 dark:text-white"
                            />
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {pressureEvaluation.hotFrontPsi} PSI
                            </span>
                          </div>
                        </div>

                        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded p-2">
                          <label
                            htmlFor={`lap-hot-rear-${lap.id}`}
                            className="block text-[10.5px] font-semibold text-[#C93B2B] dark:text-[#EF5340]"
                          >
                            Hot Rear (bar)
                          </label>
                          <div className="flex items-center justify-between gap-1.5 mt-1">
                            <input
                              id={`lap-hot-rear-${lap.id}`}
                              data-testid={`lap-tire-hot-rear-${lap.id}`}
                              type="number"
                              step="0.05"
                              min="1.2"
                              max="4.2"
                              value={currentHotRearBar}
                              onChange={(e) =>
                                updateLapPressureField('hotRearBar', e.target.value)
                              }
                              className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs font-bold text-slate-900 dark:text-white"
                            />
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {pressureEvaluation.hotRearPsi} PSI
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        data-testid={`lap-tire-pressure-advice-${lap.id}`}
                        className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 pt-0.5"
                      >
                        <span>{pressureEvaluation.adviceNote}</span>
                        <span className="font-mono text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-400">
                          ΔP Rise: +{pressureEvaluation.deltaFrontBar.toFixed(2)} bar F / +
                          {pressureEvaluation.deltaRearBar.toFixed(2)} bar R
                        </span>
                      </div>
                    </div>

                    {/* Overlaid Track Temp & Dry/Damp/Wet Surface Conditions Telemetry Strip */}
                    {showTrackSurfaceOverlay && (
                      <div
                        data-testid={`lap-surface-overlay-${lap.id}`}
                        className={`mt-3 pt-2.5 border-t rounded-md border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs ${tone.bar}`}
                      >
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-semibold text-[11px] ${tone.badge}`}
                          >
                            <SurfaceIcon surface={lap.surfaceCondition} className="w-3 h-3" />
                            <span>{lap.surfaceCondition}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                            <Thermometer className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                            <span>{lap.trackTempC}°C Tarmac</span>
                          </span>
                          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                            ({lap.ambientTempC}°C Air · {lap.humidityPct}% RH)
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-700 dark:text-slate-200">
                          {lap.surfaceNote}
                        </span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 3: SIDE-BY-SIDE D3 LAP COMPARISON VS TOP 3 COMPETITORS     */}
      {/* =================================================================== */}
      {activeSubTab === 'comparison' && (
        <NurburgringLapComparisonChart
          comparison={competitorComparison}
          vehicleLabel={vehicleLabel}
        />
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 4: GLOBAL LEADERBOARD (PRODUCTION VS MODIFIED BUILDS)       */}
      {/* =================================================================== */}
      {activeSubTab === 'leaderboard' && (
        <NurburgringGlobalLeaderboard
          leaderboard={globalLeaderboard}
          lapSourceFilter={lapSourceFilter}
          allVehicles={effectiveCatalog}
          onSelectVehicle={onSelectVehicle}
        />
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 5: GLOBAL CIRCUIT REGISTRY (ROAD AMERICA, BATHURST, ETC.)   */}
      {/* =================================================================== */}
      {activeSubTab === 'circuit-registry' && (
        <NurburgringGlobalCircuitRegistry
          vehicleId={vehicleId}
          vehicleLabel={vehicleLabel}
          lapSourceFilter={lapSourceFilter}
        />
      )}
    </section>
  );
}
