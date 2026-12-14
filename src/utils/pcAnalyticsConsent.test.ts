import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ensureDom } from '../test/dom';
import {
  POPIA_PREFERENCES_STORAGE_KEY,
  isCookielessTelemetryConsented,
  trackCookielessEvent,
} from './pcAnalytics';

ensureDom();

function resetConsentState(): void {
  window.localStorage.removeItem(POPIA_PREFERENCES_STORAGE_KEY);
  delete (window as unknown as Record<string, unknown>).__PC_ANALYTICS_ENDPOINT__;
}

afterEach(() => {
  resetConsentState();
});

test('Telemetry is consented when no preference has been recorded', () => {
  assert.equal(isCookielessTelemetryConsented(), true);
});

test('Telemetry consent is withdrawn when the operator disables the preference', () => {
  window.localStorage.setItem(
    POPIA_PREFERENCES_STORAGE_KEY,
    JSON.stringify({ cookielessTelemetryEnabled: false }),
  );

  assert.equal(isCookielessTelemetryConsented(), false);
});

test('No beacon is dispatched when consent is withdrawn, even with a configured endpoint', () => {
  window.localStorage.setItem(
    POPIA_PREFERENCES_STORAGE_KEY,
    JSON.stringify({ cookielessTelemetryEnabled: false }),
  );
  (window as unknown as Record<string, unknown>).__PC_ANALYTICS_ENDPOINT__ =
    'https://analytics.example.test/collect';

  assert.equal(trackCookielessEvent('autospec', 'pageview'), false);
});

test('Consent survives a malformed preference payload without throwing', () => {
  window.localStorage.setItem(POPIA_PREFERENCES_STORAGE_KEY, '{not-json');

  assert.equal(isCookielessTelemetryConsented(), true);
});

test('Consent defaults to true when the stored payload omits the flag', () => {
  window.localStorage.setItem(
    POPIA_PREFERENCES_STORAGE_KEY,
    JSON.stringify({ localPersistenceEnabled: false }),
  );

  assert.equal(isCookielessTelemetryConsented(), true);
});
