// Cookieless POPIA-compliant analytics beacon aligned with pc_product_analytics PageviewSendRequest.

export interface CookielessAnalyticsPayload {
  website_id: string;
  url: string;
  hostname: string;
  event_name: string;
  referrer: string | null;
  revenue_zar_cents: number;
}

declare global {
  interface Window {
    __PC_ANALYTICS_ENDPOINT__?: string;
  }
}

export function sanitizeAnalyticsPath(rawPath: string): string {
  const withoutHash = rawPath.split('#')[0] ?? '/';
  const withoutQuery = withoutHash.split('?')[0] ?? '/';
  const cleaned = withoutQuery
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[redacted]')
    .replace(/\b\d{13}\b/g, '[redacted]');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function resolveAnalyticsEndpoint(): string {
  if (typeof window !== 'undefined' && typeof window.__PC_ANALYTICS_ENDPOINT__ === 'string') {
    return window.__PC_ANALYTICS_ENDPOINT__.trim();
  }
  if (typeof document !== 'undefined') {
    const meta = document.querySelector('meta[name="pc-analytics-endpoint"]');
    const content = meta?.getAttribute('content')?.trim() ?? '';
    if (content) return content;
  }
  return '';
}

export function buildPageviewPayload(
  websiteId: string,
  eventName = 'pageview',
  rawPath = typeof window !== 'undefined' ? window.location.pathname : '/',
  hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost',
  referrer = typeof document !== 'undefined' && document.referrer ? document.referrer.split('?')[0] : null,
): CookielessAnalyticsPayload {
  return {
    website_id: websiteId,
    url: sanitizeAnalyticsPath(rawPath),
    hostname: hostname || 'localhost',
    event_name: eventName,
    referrer,
    revenue_zar_cents: 0,
  };
}

// Must stay in sync with the `popia` key in src/App.tsx STORAGE_KEYS.
export const POPIA_PREFERENCES_STORAGE_KEY = 'autospec-popia-prefs-v2';

// POPIA gate: honour the operator's cookieless telemetry preference before any
// beacon leaves the browser. Defaults to true so behaviour is unchanged when no
// preferences have been recorded yet, matching DEFAULT_POPIA in src/App.tsx.
export function isCookielessTelemetryConsented(): boolean {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return false;
  }
  try {
    const raw = window.localStorage.getItem(POPIA_PREFERENCES_STORAGE_KEY);
    if (!raw) return true;
    const parsed = JSON.parse(raw) as { cookielessTelemetryEnabled?: unknown } | null;
    if (parsed === null || typeof parsed !== 'object') return true;
    return parsed.cookielessTelemetryEnabled !== false;
  } catch {
    return true;
  }
}

export function trackCookielessEvent(websiteId: string, eventName = 'pageview'): boolean {
  if (!isCookielessTelemetryConsented()) return false;
  const endpoint = resolveAnalyticsEndpoint();
  if (!endpoint) return false;
  const payload = buildPageviewPayload(websiteId, eventName);
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      return navigator.sendBeacon(endpoint, new Blob([body], { type: 'application/json' }));
    }
    if (typeof fetch === 'function') {
      void fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
        credentials: 'omit',
      }).catch(() => {});
      return true;
    }
  } catch {
    return false;
  }
  return false;
}
