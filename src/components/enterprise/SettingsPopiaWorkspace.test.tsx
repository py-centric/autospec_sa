import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ensureDom } from '../../test/dom';

ensureDom();

const { render, screen, fireEvent, cleanup } = await import('@testing-library/react');
const { SettingsPopiaWorkspace } = await import('./SettingsPopiaWorkspace');

import type { PopiaPreferences } from './SettingsPopiaWorkspace';

const BASE_POPIA: PopiaPreferences = {
  localPersistenceEnabled: true,
  cookielessTelemetryEnabled: true,
  dealerContactConsent: false,
  lastUpdatedIso: '2026-12-07T00:00:00.000Z',
};

function renderWorkspace(overrides: { onChangePopia?: (next: PopiaPreferences) => void } = {}) {
  const calls: PopiaPreferences[] = [];
  const onChangePopia = overrides.onChangePopia ?? ((next: PopiaPreferences) => calls.push(next));
  const element = (
    <SettingsPopiaWorkspace
      theme="dark"
      onChangeTheme={() => undefined}
      petrol95CentsPerLitre={2350n}
      diesel50PpmCentsPerLitre={2210n}
      electricityCentsPerKwh={320n}
      onChangeEnergyRates={() => undefined}
      popia={BASE_POPIA}
      onChangePopia={onChangePopia}
      onPurgeLocalData={() => undefined}
      onExportWorkspaceBackup={() => '{}'}
    />
  );
  return { element, calls };
}

afterEach(() => {
  cleanup();
});

test('Settings workspace renders the POPIA governance section', () => {
  const { element } = renderWorkspace();
  render(element);
  assert.ok(screen.getByTestId('settings-popia-workspace'));
  assert.ok(screen.getByTestId('popia-toggle-localPersistenceEnabled'));
  assert.ok(screen.getByTestId('popia-toggle-cookielessTelemetryEnabled'));
  assert.ok(screen.getByTestId('popia-toggle-dealerContactConsent'));
});

test('Turning cookieless telemetry off emits a preference object with the flag disabled', () => {
  const { element, calls } = renderWorkspace();
  render(element);

  fireEvent.click(screen.getByTestId('popia-toggle-cookielessTelemetryEnabled'));

  assert.equal(calls.length, 1, 'exactly one preference update should be emitted');
  assert.equal(calls[0].cookielessTelemetryEnabled, false);
  assert.equal(calls[0].localPersistenceEnabled, true, 'unrelated flags must be preserved');
  assert.notEqual(calls[0].lastUpdatedIso, BASE_POPIA.lastUpdatedIso);
});

test('Turning local persistence off emits a preference object with persistence disabled', () => {
  const { element, calls } = renderWorkspace();
  render(element);

  fireEvent.click(screen.getByTestId('popia-toggle-localPersistenceEnabled'));

  assert.equal(calls.length, 1);
  assert.equal(calls[0].localPersistenceEnabled, false);
  assert.equal(calls[0].cookielessTelemetryEnabled, true);
});
