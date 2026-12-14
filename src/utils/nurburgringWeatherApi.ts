import { SERVER_API_ENABLED, SERVER_API_UNAVAILABLE_MESSAGE } from '../config/runtime';
import {
  HistoricalWeatherCondition,
  TrackSurfaceCondition,
} from '../data/saNurburgringHistory';

export const NURBURGRING_COORDS = {
  latitude: 50.3356,
  longitude: 6.9475,
  name: 'Nürburgring Nordschleife (Nürburg, Eifel, DE)',
} as const;

export interface NurburgringHistoricalWeatherResult {
  dateIso: string;
  condition: HistoricalWeatherCondition;
  surfaceCondition: TrackSurfaceCondition;
  ambientTempC: number;
  trackTempC: number;
  humidityPct: number;
  windKmh: number;
  precipitationMm: number;
  wmoCode: number;
  sourceLabel: string;
  summaryNote: string;
}

export function mapWmoCodeToNurbWeather(
  wmoCode: number,
  ambientTempC: number,
  humidityPct: number,
  precipitationMm: number,
  windKmh: number
): Omit<NurburgringHistoricalWeatherResult, 'dateIso' | 'sourceLabel' | 'summaryNote'> {
  let condition: HistoricalWeatherCondition = 'Partly Cloudy';

  if (
    wmoCode >= 51 ||
    precipitationMm >= 0.4
  ) {
    condition = 'Light Rain';
  } else if (wmoCode === 0 || wmoCode === 1) {
    condition = 'Sunny';
  } else if (wmoCode === 2) {
    condition = 'Partly Cloudy';
  } else {
    // 3 (overcast), 45/48 (fog)
    condition = 'Overcast';
  }

  let surfaceCondition: TrackSurfaceCondition = 'Dry';
  if (condition === 'Light Rain' || precipitationMm >= 0.4) {
    surfaceCondition = 'Wet';
  } else if (
    wmoCode === 45 ||
    wmoCode === 48 ||
    humidityPct >= 80 ||
    (condition === 'Overcast' && ambientTempC <= 12)
  ) {
    surfaceCondition = 'Damp';
  }

  const solarTrackOffset =
    condition === 'Sunny'
      ? 8
      : condition === 'Partly Cloudy'
      ? 5
      : condition === 'Overcast'
      ? 2
      : 1;

  const roundedAmbient = Math.round(ambientTempC);
  const trackTempC = Math.round(roundedAmbient + solarTrackOffset);

  return {
    condition,
    surfaceCondition,
    ambientTempC: roundedAmbient,
    trackTempC,
    humidityPct: Math.min(100, Math.max(20, Math.round(humidityPct))),
    windKmh: Math.max(0, Math.round(windKmh)),
    precipitationMm: Number(precipitationMm.toFixed(1)),
    wmoCode,
  };
}

export interface OpenMeteoNurbRawPayload {
  hourly?: {
    time?: string[];
    temperature_2m?: Array<number | null>;
    relative_humidity_2m?: Array<number | null>;
    weather_code?: Array<number | null>;
    wind_speed_10m?: Array<number | null>;
  };
  daily?: {
    time?: string[];
    temperature_2m_max?: Array<number | null>;
    temperature_2m_min?: Array<number | null>;
    precipitation_sum?: Array<number | null>;
    weather_code?: Array<number | null>;
  };
}

export function parseOpenMeteoNurbPayload(
  dateIso: string,
  payload: OpenMeteoNurbRawPayload,
  sourceLabel = 'Open-Meteo Eifel Weather Archive'
): NurburgringHistoricalWeatherResult {
  const hourlyTimes = payload.hourly?.time ?? [];
  // Prefer 14:00 (afternoon record track-session window) on the target date
  let idx = hourlyTimes.findIndex((t) => t.endsWith('T14:00'));
  if (idx < 0 && hourlyTimes.length > 0) {
    idx = Math.min(12, hourlyTimes.length - 1);
  }

  const dailyPrecip = Number(payload.daily?.precipitation_sum?.[0] ?? 0);
  const dailyMaxTemp = payload.daily?.temperature_2m_max?.[0];
  const dailyWmo = payload.daily?.weather_code?.[0];

  const hourlyTemp = idx >= 0 ? payload.hourly?.temperature_2m?.[idx] : null;
  const hourlyHumidity = idx >= 0 ? payload.hourly?.relative_humidity_2m?.[idx] : null;
  const hourlyWmo = idx >= 0 ? payload.hourly?.weather_code?.[idx] : null;
  const hourlyWind = idx >= 0 ? payload.hourly?.wind_speed_10m?.[idx] : null;

  const ambientTempC =
    typeof hourlyTemp === 'number'
      ? hourlyTemp
      : typeof dailyMaxTemp === 'number'
      ? dailyMaxTemp
      : 15;
  const humidityPct =
    typeof hourlyHumidity === 'number' ? hourlyHumidity : dailyPrecip > 0.4 ? 86 : 62;
  const wmoCode =
    typeof hourlyWmo === 'number'
      ? hourlyWmo
      : typeof dailyWmo === 'number'
      ? dailyWmo
      : 2;
  const windKmh = typeof hourlyWind === 'number' ? hourlyWind : 12;

  const mapped = mapWmoCodeToNurbWeather(
    wmoCode,
    ambientTempC,
    humidityPct,
    dailyPrecip,
    windKmh
  );

  return {
    dateIso,
    ...mapped,
    sourceLabel,
    summaryNote: `${mapped.condition} (${dateIso}, 14:00 Eifel) · ${mapped.ambientTempC}°C air / est. ${mapped.trackTempC}°C tarmac · ${mapped.humidityPct}% RH · ${mapped.windKmh} km/h wind`,
  };
}

export async function fetchNurburgringWeatherForDate(
  dateIso: string
): Promise<NurburgringHistoricalWeatherResult> {
  if (!SERVER_API_ENABLED) {
    throw new Error(SERVER_API_UNAVAILABLE_MESSAGE);
  }
  const res = await fetch(
    `/api/nurburgring/weather?date=${encodeURIComponent(dateIso)}`
  );
  const data = (await res.json()) as {
    ok?: boolean;
    error?: string;
    weather?: NurburgringHistoricalWeatherResult;
  };
  if (!res.ok || !data.ok || !data.weather) {
    throw new Error(
      data.error ?? 'Failed to fetch historical Nürburgring weather for the selected date.'
    );
  }
  return data.weather;
}
