import { useState } from 'react';
import { CheckCircle2, Download, Shield, Trash2 } from 'lucide-react';
import { EnterpriseTheme } from './EnterpriseShellHeader';
import { triggerFileDownload } from '../../utils/exports';

export interface PopiaPreferences {
  localPersistenceEnabled: boolean;
  cookielessTelemetryEnabled: boolean;
  dealerContactConsent: boolean;
  lastUpdatedIso: string;
}

interface SettingsPopiaWorkspaceProps {
  theme: EnterpriseTheme;
  onChangeTheme: (theme: EnterpriseTheme) => void;
  petrol95CentsPerLitre: bigint;
  diesel50PpmCentsPerLitre: bigint;
  electricityCentsPerKwh: bigint;
  onChangeEnergyRates: (rates: {
    petrol95CentsPerLitre: bigint;
    diesel50PpmCentsPerLitre: bigint;
    electricityCentsPerKwh: bigint;
  }) => void;
  popia: PopiaPreferences;
  onChangePopia: (next: PopiaPreferences) => void;
  onPurgeLocalData: () => void;
  onExportWorkspaceBackup: () => string;
}

export function SettingsPopiaWorkspace({
  theme,
  onChangeTheme,
  petrol95CentsPerLitre,
  diesel50PpmCentsPerLitre,
  electricityCentsPerKwh,
  onChangeEnergyRates,
  popia,
  onChangePopia,
  onPurgeLocalData,
  onExportWorkspaceBackup,
}: SettingsPopiaWorkspaceProps) {
  const [statusNotice, setStatusNotice] = useState<string>('');

  const updatePopiaField = (
    field: 'localPersistenceEnabled' | 'cookielessTelemetryEnabled' | 'dealerContactConsent',
    value: boolean
  ) => {
    onChangePopia({
      ...popia,
      [field]: value,
      lastUpdatedIso: new Date().toISOString(),
    });
    setStatusNotice('POPIA consent preferences updated.');
  };

  return (
    <div className="space-y-6" data-testid="settings-popia-workspace">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Platform Settings &amp; POPIA Data Governance
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
          Configure display surfaces, South African energy tariffs, and POPIA Section 18 privacy controls.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Display & Energy Tariff Settings */}
        <section className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-5 space-y-5">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Display Theme &amp; SA Energy Tariffs
          </h2>

          <div>
            <p className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-2">
              Enterprise Surface Theme
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'dark', label: 'Obsidian Dark' },
                  { id: 'light', label: 'Daylight Ivory' },
                  { id: 'contrast', label: 'High-Contrast AAA' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`settings-theme-${item.id}`}
                  onClick={() => onChangeTheme(item.id)}
                  className={`px-3 py-2 rounded-md border text-xs font-semibold cursor-pointer transition-colors ${
                    theme === item.id
                      ? 'bg-[#5B21B6] text-white border-[#5B21B6]'
                      : 'border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[#E2DFEE] dark:border-[#1F2937]">
            <p className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
              TCO Energy Rates (Integer ZAR Cents)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="rate-petrol" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Petrol 95 (c/L)
                </label>
                <input
                  id="rate-petrol"
                  type="number"
                  value={Number(petrol95CentsPerLitre)}
                  onChange={(e) =>
                    onChangeEnergyRates({
                      petrol95CentsPerLitre: BigInt(Math.max(500, Number(e.target.value) || 2245)),
                      diesel50PpmCentsPerLitre,
                      electricityCentsPerKwh,
                    })
                  }
                  className="w-full rounded border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="rate-diesel" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Diesel 50ppm (c/L)
                </label>
                <input
                  id="rate-diesel"
                  type="number"
                  value={Number(diesel50PpmCentsPerLitre)}
                  onChange={(e) =>
                    onChangeEnergyRates({
                      petrol95CentsPerLitre,
                      diesel50PpmCentsPerLitre: BigInt(Math.max(500, Number(e.target.value) || 2015)),
                      electricityCentsPerKwh,
                    })
                  }
                  className="w-full rounded border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="rate-elec" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Eskom EV (c/kWh)
                </label>
                <input
                  id="rate-elec"
                  type="number"
                  value={Number(electricityCentsPerKwh)}
                  onChange={(e) =>
                    onChangeEnergyRates({
                      petrol95CentsPerLitre,
                      diesel50PpmCentsPerLitre,
                      electricityCentsPerKwh: BigInt(Math.max(100, Number(e.target.value) || 320)),
                    })
                  }
                  className="w-full rounded border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
            </div>
          </div>
        </section>

        {/* POPIA Section 18 Governance */}
        <section className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#5B21B6] dark:text-[#A78BFA]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                POPIA Section 18 Privacy Controls
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-semibold border border-emerald-200 dark:border-emerald-800">
              Zero Third-Party Cookies
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              {
                key: 'localPersistenceEnabled' as const,
                title: 'Local Workspace Persistence',
                desc: 'Store your shortlist, garage inventory, and theme preferences strictly in browser localStorage.',
                checked: popia.localPersistenceEnabled,
              },
              {
                key: 'cookielessTelemetryEnabled' as const,
                title: 'Cookieless Aggregate Telemetry',
                desc: 'Permit redacted, zero-PII pageview metrics (emails and 13-digit SA IDs stripped automatically).',
                checked: popia.cookielessTelemetryEnabled,
              },
              {
                key: 'dealerContactConsent' as const,
                title: 'Dealer Quote & Trade-In Contact Consent',
                desc: 'Allow exporting contact-ready inquiry bundles to franchise dealerships (opt-in only).',
                checked: popia.dealerContactConsent,
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-4 p-3 rounded-md border border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19] cursor-pointer"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  data-testid={`popia-toggle-${item.key}`}
                  checked={item.checked}
                  onChange={(e) => updatePopiaField(item.key, e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#5B21B6] cursor-pointer shrink-0"
                />
              </label>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E2DFEE] dark:border-[#1F2937] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="popia-export-backup-btn"
                onClick={() => {
                  const json = onExportWorkspaceBackup();
                  triggerFileDownload(json, 'autospec-sa-popia-export.json', 'application/json');
                  setStatusNotice('Downloaded POPIA workspace data export.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] text-xs font-semibold hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Export My Data (JSON)
              </button>

              <button
                type="button"
                data-testid="popia-purge-btn"
                onClick={() => {
                  onPurgeLocalData();
                  setStatusNotice('Purged all local AutoSpec SA workspace data.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/40 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Purge Local Data
              </button>
            </div>

            {statusNotice && (
              <span
                data-testid="settings-status-notice"
                className="inline-flex items-center gap-1 text-xs font-mono text-emerald-700 dark:text-emerald-400"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {statusNotice}
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
