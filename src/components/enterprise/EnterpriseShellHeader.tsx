import { useEffect, useState } from 'react';
import {
  Building2,
  Calculator,
  Car,
  Contrast,
  FolderHeart,
  Keyboard,
  Moon,
  Scale,
  Settings,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';
import {
  ENTERPRISE_TENANTS,
  EnterpriseTenant,
  SESSION_ROLES,
  SessionProfile,
  SessionRole,
} from '../../utils/enterpriseValuation';

export type EnterpriseTheme = 'dark' | 'light' | 'contrast';
export type EnterpriseSection = 'catalog' | 'compare' | 'valuation' | 'garage' | 'settings';

interface EnterpriseShellHeaderProps {
  activeSection: EnterpriseSection;
  onNavigate: (section: EnterpriseSection) => void;
  theme: EnterpriseTheme;
  onChangeTheme: (theme: EnterpriseTheme) => void;
  tenant: EnterpriseTenant;
  onChangeTenant: (tenantId: string) => void;
  session: SessionProfile;
  onChangeSessionRole: (role: SessionRole) => void;
  compareCount: number;
  savedCount: number;
  onOpenShortcuts: () => void;
  shortcutsTriggerRef?: React.RefObject<HTMLElement | null>;
}

const NAV_ITEMS: Array<{
  id: EnterpriseSection;
  label: string;
  shortcut: string;
  icon: typeof Car;
}> = [
  { id: 'catalog', label: 'Catalog', shortcut: '1', icon: Car },
  { id: 'compare', label: 'Compare & TCO', shortcut: '2', icon: Scale },
  { id: 'valuation', label: 'Valuation', shortcut: '3', icon: Calculator },
  { id: 'garage', label: 'Garage & Export', shortcut: '4', icon: FolderHeart },
  { id: 'settings', label: 'Settings & POPIA', shortcut: '5', icon: Settings },
];

export function EnterpriseShellHeader({
  activeSection,
  onNavigate,
  theme,
  onChangeTheme,
  tenant,
  onChangeTenant,
  session,
  onChangeSessionRole,
  compareCount,
  savedCount,
  onOpenShortcuts,
  shortcutsTriggerRef,
}: EnterpriseShellHeaderProps) {
  const [calmMode, setCalmMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('pycentric_calm_mode') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.calm = calmMode ? 'true' : 'false';
    try {
      window.localStorage.setItem('pycentric_calm_mode', String(calmMode));
    } catch {
      // Ignore storage errors
    }
  }, [calmMode]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DFEE] dark:border-[#1F2937] bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-sm">
      {/* Row 1: Dealer/Fleet Tenant Switcher + Buyer/Dealer Session Bar */}
      <div className="border-b border-[#E2DFEE] dark:border-[#1F2937] bg-[#F1EFF8] dark:bg-[#111827]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 min-h-[38px] py-1 flex flex-wrap items-center justify-between gap-2 text-xs min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium min-w-0">
              <Building2 className="w-3.5 h-3.5 text-[#5B21B6] dark:text-[#A78BFA]" aria-hidden="true" />
              <label htmlFor="tenant-switcher" className="sr-only">
                Active dealer or fleet tenant
              </label>
              <select
                id="tenant-switcher"
                data-testid="tenant-switcher"
                value={tenant.id}
                onChange={(e) => onChangeTenant(e.target.value)}
                className="max-w-[150px] bg-white dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 border border-[#E2DFEE] dark:border-[#273247] rounded px-2 py-0.5 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] truncate"
              >
                {ENTERPRISE_TENANTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.region})
                  </option>
                ))}
              </select>
            </div>
            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded border border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#0B0F19] font-mono text-[11px] text-slate-600 dark:text-slate-300">
              {tenant.code}
            </span>
            {tenant.fleetDiscountBps > 0 && (
              <span
                data-testid="tenant-discount-badge"
                className="inline-flex items-center px-2 py-0.5 rounded bg-[#5B21B6]/10 dark:bg-[#7C3AED]/20 text-[#5B21B6] dark:text-[#C4B5FD] font-mono text-[11px] font-semibold"
              >
                Fleet -{(tenant.fleetDiscountBps / 100).toFixed(1)}%
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Session role selector"
              className="inline-flex items-center rounded border border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#0B0F19] p-0.5"
            >
              {SESSION_ROLES.map((item) => {
                const active = session.role === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    data-testid={`session-role-${item.role}`}
                    aria-pressed={active}
                    onClick={() => onChangeSessionRole(item.role)}
                    className={`px-2.5 py-1.5 min-h-[44px] rounded text-[11px] font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                      active
                        ? 'bg-[#5B21B6] text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {item.badge}
                  </button>
                );
              })}
            </div>
            <span
              data-testid="session-status-indicator"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 font-medium"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              {session.operatorName}
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Main Brand + Navigation + Theme & Shortcuts */}
      <div className="w-[92%] max-w-none mx-auto px-2 sm:px-6 min-h-14 py-2 sm:py-0 flex flex-wrap items-center justify-between gap-2 sm:gap-4 min-w-0">
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] rounded shrink-0 min-w-0"
        >
          <span className="w-8 h-8 rounded-md bg-[#5B21B6] text-white flex items-center justify-center font-display font-bold text-sm tracking-tight border border-[#7C3AED] shrink-0">
            AS
          </span>
          <span className="flex flex-col leading-tight min-w-0">
            <span className="font-display text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
              AutoSpec SA
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
              Enterprise Intelligence
            </span>
          </span>
        </button>

        <nav
          aria-label="Primary workspaces"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const count =
              item.id === 'compare'
                ? compareCount
                : item.id === 'garage'
                  ? savedCount
                  : 0;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`nav-${item.id}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                  active
                    ? 'bg-[#5B21B6]/10 dark:bg-[#7C3AED]/20 text-[#5B21B6] dark:text-[#C4B5FD] border border-[#5B21B6]/25 dark:border-[#7C3AED]/40'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] hover:text-slate-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{item.label}</span>
                {count > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-[#5B21B6] text-white font-mono text-[11px] tabular-nums">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
          <span className="hidden xl:inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 px-2 py-1 rounded">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Verified 2026-12-07
          </span>

          <div className="inline-flex items-center gap-1 sm:gap-1.5 min-w-0">
            <span className="text-slate-500 dark:text-slate-400 hidden sm:inline-flex" aria-hidden="true">
              {theme === 'dark' ? (
                <Moon className="w-3.5 h-3.5" />
              ) : theme === 'contrast' ? (
                <Contrast className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5" />
              )}
            </span>
            <label htmlFor="theme-selector" className="sr-only">
              Display theme
            </label>
            <select
              id="theme-selector"
              data-testid="theme-selector"
              value={theme}
              onChange={(e) => onChangeTheme(e.target.value as EnterpriseTheme)}
              className="min-h-[34px] max-w-[105px] sm:max-w-[140px] px-2 sm:px-2.5 py-1 text-xs font-semibold rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#111827] text-slate-800 dark:text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] truncate"
            >
              <option value="dark">Obsidian Dark</option>
              <option value="light">Daylight Ivory</option>
              <option value="contrast">High-Contrast AAA</option>
            </select>
          </div>

          <button
            type="button"
            data-testid="calm-mode-toggle"
            aria-pressed={calmMode}
            onClick={() => setCalmMode((prev) => !prev)}
            aria-label="Toggle Calm Mode"
            title="Calm Mode (reduce motion & visual contrast)"
            className={`min-h-[34px] px-2.5 inline-flex items-center justify-center rounded-md border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
              calmMode
                ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-[#5B21B6] dark:text-[#C4B5FD]'
                : 'border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#111827] text-slate-700 dark:text-slate-200 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30]'
            }`}
          >
            {calmMode ? 'Calm: On' : 'Calm'}
          </button>

          <button
            ref={shortcutsTriggerRef as unknown as React.Ref<HTMLButtonElement>}
            type="button"
            data-testid="shortcuts-trigger"
            onClick={onOpenShortcuts}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            className="min-h-[34px] min-w-[34px] px-2 inline-flex items-center justify-center gap-1 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#111827] text-slate-700 dark:text-slate-200 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
          >
            <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-mono text-xs font-bold">?</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet compact workspace nav */}
      <nav
        aria-label="Mobile workspace navigation"
        className="lg:hidden flex items-center gap-1 px-4 py-1.5 border-t border-[#E2DFEE] dark:border-[#1F2937] overflow-x-auto no-scrollbar bg-[#F8F7FC] dark:bg-[#0B0F19]"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'bg-[#5B21B6] text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
