import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ensureDom } from './test/dom';

ensureDom();

const { render, screen, cleanup } = await import('@testing-library/react');
const { default: App } = await import('./App');

const THEME_KEY = 'autospec-enterprise-theme-v2';
const POPIA_KEY = 'autospec-popia-prefs-v2';
const SAVED_KEY = 'autospec-saved-vehicles';

function setLocation(search: string): void {
  window.history.replaceState({}, '', `/${search}`);
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  setLocation('');
});

test('App renders the catalog workspace by default', () => {
  render(<App />);
  assert.ok(screen.getByTestId('catalog-workspace'));
});

test('App honours the section query parameter for direct entry', () => {
  setLocation('?section=compare');
  render(<App />);
  assert.ok(screen.getByTestId('compare-tco-workspace'));
});

test('App persists the resolved theme preference on mount', () => {
  render(<App />);
  const stored = window.localStorage.getItem(THEME_KEY);
  assert.ok(stored === 'dark' || stored === 'light' || stored === 'contrast', `unexpected theme: ${stored}`);
});

test('App does not persist workspace data when local persistence is disabled', () => {
  window.localStorage.setItem(
    POPIA_KEY,
    JSON.stringify({ localPersistenceEnabled: false, cookielessTelemetryEnabled: false }),
  );

  render(<App />);

  assert.equal(
    window.localStorage.getItem(SAVED_KEY),
    null,
    'saved vehicles must not be written while persistence is disabled',
  );
});

test('App persists workspace data when local persistence is enabled', () => {
  window.localStorage.setItem(
    POPIA_KEY,
    JSON.stringify({ localPersistenceEnabled: true, cookielessTelemetryEnabled: true }),
  );

  render(<App />);

  assert.notEqual(
    window.localStorage.getItem(SAVED_KEY),
    null,
    'saved vehicles should be written when persistence is enabled',
  );
});
