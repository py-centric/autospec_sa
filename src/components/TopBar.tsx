import { Contrast, Moon, Sun } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';

export type ThemeMode = 'light' | 'dark' | 'contrast';

export type AppSection =
  | 'directory'
  | 'events'
  | 'saved'
  | 'my-garage'
  | 'compare'
  | 'upgrades'
  | 'quiz'
  | 'finance'
  | 'resale'
  | 'friends'
  | 'garage'
  | 'archive'
  | 'brands'
  | 'blog'
  | 'feedback';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  compareCount: number;
  savedCount: number;
  myGarageCount?: number;
}

const NAV_ITEMS: Array<{ id: AppSection; label: string }> = [
  { id: 'directory', label: 'Directory' },
  { id: 'events', label: 'Events' },
  { id: 'saved', label: 'Saved' },
  { id: 'my-garage', label: 'My Garage' },
  { id: 'compare', label: 'Compare' },
  { id: 'upgrades', label: 'Upgrades' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'finance', label: 'Finance' },
  { id: 'resale', label: 'Resale' },
  { id: 'friends', label: 'Friends' },
  { id: 'garage', label: 'Dream' },
  { id: 'archive', label: 'Archive' },
  { id: 'brands', label: 'Brands' },
  { id: 'blog', label: 'Blog' },
  { id: 'feedback', label: 'Feedback' },
];

export function TopBar({
  activeSection,
  onNavigate,
  theme,
  onChangeTheme,
  compareCount,
  savedCount,
  myGarageCount = 0,
}: TopBarProps) {
  const formatItemLabel = (item: { id: AppSection; label: string }) => {
    if (item.id === 'compare' && compareCount > 0) {
      return `${item.label} (${compareCount})`;
    }
    if (item.id === 'saved' && savedCount > 0) {
      return `${item.label} (${savedCount})`;
    }
    if (item.id === 'my-garage' && myGarageCount > 0) {
      return `${item.label} (${myGarageCount})`;
    }
    return item.label;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B0E14]/95 backdrop-blur-sm">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-[52px] md:h-14 flex items-center justify-between gap-3">
        {/* Zone 1: Single text element wordmark driven by centralized BRAND_CONFIG */}
        <button
          type="button"
          onClick={() => onNavigate('directory')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B] rounded"
        >
          {BRAND_CONFIG.name}
        </button>

        {/* Zone 2: Concise single-line nav links (desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 lg:gap-2 text-xs lg:text-[13px] font-medium overflow-x-auto no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const label = formatItemLabel(item);
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`nav-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className={`px-1.5 py-1 rounded-t whitespace-nowrap shrink-0 transition-all cursor-pointer border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B] ${
                  isActive
                    ? 'border-[#C93B2B] dark:border-[#EF5340] text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Tri-Theme Light / Dark / High-Glare selector */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-slate-500 dark:text-slate-400 hidden sm:inline-flex" aria-hidden="true">
            {theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5" />
            ) : theme === 'contrast' ? (
              <Contrast className="w-3.5 h-3.5" />
            ) : (
              <Sun className="w-3.5 h-3.5" />
            )}
          </span>
          <select
            aria-label="Theme mode"
            value={theme}
            onChange={(e) => onChangeTheme(e.target.value as ThemeMode)}
            className="min-h-[36px] px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#141922] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B]"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="contrast">High-Glare</option>
          </select>
        </div>
      </div>
    </header>
  );
}
