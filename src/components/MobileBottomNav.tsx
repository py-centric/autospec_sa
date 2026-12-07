import { useEffect } from 'react';
import {
  Bookmark,
  BookOpen,
  Calculator,
  CalendarDays,
  CarFront,
  Compass,
  GitCompare,
  HelpCircle,
  History,
  LayoutGrid,
  Menu,
  MessageSquarePlus,
  Sparkles,
  TrendingDown,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { AppSection } from './TopBar';

interface MobileBottomNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  compareCount: number;
  savedCount: number;
  myGarageCount: number;
  moreSheetOpen: boolean;
  onSetMoreSheetOpen: (open: boolean) => void;
  hidden?: boolean;
}

const PRIMARY_MOBILE_TABS: Array<{
  id: AppSection;
  label: string;
}> = [
  { id: 'directory', label: 'Directory' },
  { id: 'events', label: 'Events' },
  { id: 'compare', label: 'Compare' },
  { id: 'my-garage', label: 'Garage' },
];

const MORE_DRAWER_DESTINATIONS: Array<{
  id: AppSection;
  label: string;
  subtitle: string;
}> = [
  { id: 'saved', label: 'Saved Watchlist', subtitle: 'Pinned cars & launches' },
  { id: 'upgrades', label: 'Upgrade Roadmap', subtitle: 'Stage 1-3 SA mod plans' },
  { id: 'quiz', label: 'Enthusiast Quiz', subtitle: 'Find your SA match' },
  { id: 'finance', label: 'Finance Calc', subtitle: 'SA instalments & balloon' },
  { id: 'resale', label: 'Resale Value', subtitle: '5-year ZAR depreciation' },
  { id: 'friends', label: 'Friend Match', subtitle: 'Share picks with friends' },
  { id: 'garage', label: 'Dream Garage', subtitle: 'Multi-year roadmap' },
  { id: 'archive', label: 'Archive', subtitle: 'Historical generations' },
  { id: 'brands', label: 'SA Brands', subtitle: 'OEM brand index' },
  { id: 'blog', label: 'Editorial Blog', subtitle: 'News, dyno & reviews' },
  { id: 'feedback', label: 'Feedback', subtitle: 'Request SA specs' },
];

function renderMoreIcon(id: AppSection) {
  const cls = 'w-4 h-4 shrink-0';
  switch (id) {
    case 'saved':
      return <Bookmark className={cls} aria-hidden="true" />;
    case 'upgrades':
      return <Wrench className={cls} aria-hidden="true" />;
    case 'quiz':
      return <HelpCircle className={cls} aria-hidden="true" />;
    case 'finance':
      return <Calculator className={cls} aria-hidden="true" />;
    case 'resale':
      return <TrendingDown className={cls} aria-hidden="true" />;
    case 'friends':
      return <Users className={cls} aria-hidden="true" />;
    case 'garage':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'archive':
      return <History className={cls} aria-hidden="true" />;
    case 'brands':
      return <Compass className={cls} aria-hidden="true" />;
    case 'blog':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'feedback':
      return <MessageSquarePlus className={cls} aria-hidden="true" />;
    default:
      return <LayoutGrid className={cls} aria-hidden="true" />;
  }
}

export function MobileBottomNav({
  activeSection,
  onNavigate,
  compareCount,
  savedCount,
  myGarageCount,
  moreSheetOpen,
  onSetMoreSheetOpen,
  hidden = false,
}: MobileBottomNavProps) {
  useEffect(() => {
    if (!moreSheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSetMoreSheetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moreSheetOpen, onSetMoreSheetOpen]);

  if (hidden) return null;

  const isMoreSectionActive = MORE_DRAWER_DESTINATIONS.some(
    (item) => item.id === activeSection
  );

  const handleSelectSection = (section: AppSection) => {
    onSetMoreSheetOpen(false);
    onNavigate(section);
  };

  return (
    <>
      {/* Mobile Slide-Up Bottom Sheet Drawer for Secondary Destinations */}
      {moreSheetOpen && (
        <div
          data-testid="mobile-more-sheet-backdrop"
          className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end"
          onClick={() => onSetMoreSheetOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="More AutoSpec SA sections"
            data-testid="mobile-more-sheet"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[82dvh] flex flex-col rounded-t-3xl bg-white dark:bg-[#131822] border-t border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden pb-safe"
          >
            {/* Drag Handle Affordance */}
            <div className="pt-3 pb-1 flex justify-center">
              <div
                aria-hidden="true"
                className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"
              />
            </div>

            <div className="px-5 py-2.5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Explore AutoSpec SA
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Calculators, tools, editorial &amp; saved vehicles
                </p>
              </div>
              <button
                type="button"
                data-testid="mobile-more-sheet-close"
                aria-label="Close navigation menu"
                onClick={() => onSetMoreSheetOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-2 gap-2.5">
              {MORE_DRAWER_DESTINATIONS.map((dest) => {
                const active = activeSection === dest.id;
                const countSuffix =
                  dest.id === 'saved' && savedCount > 0
                    ? ` (${savedCount})`
                    : '';
                return (
                  <button
                    key={dest.id}
                    type="button"
                    data-testid={`mobile-nav-${dest.id}`}
                    onClick={() => handleSelectSection(dest.id)}
                    className={`min-h-[58px] p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-2.5 ${
                      active
                        ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340]'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] text-slate-800 dark:text-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <div className="mt-0.5">{renderMoreIcon(dest.id)}</div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {dest.label}
                        {countSuffix}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {dest.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Tab Bar (Thumb Zone Anchor: h-[60px] -> combined with 52px header = 112px <= 15% of 844px) */}
      <nav
        aria-label="Mobile bottom navigation"
        data-testid="mobile-bottom-nav"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0B0E14]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800"
      >
        <div className="grid grid-cols-5 items-center h-[60px] px-1">
          {PRIMARY_MOBILE_TABS.map((tab) => {
            const isActive = activeSection === tab.id && !moreSheetOpen;
            const badgeCount =
              tab.id === 'compare'
                ? compareCount
                : tab.id === 'my-garage'
                ? myGarageCount
                : 0;

            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`mobile-nav-${tab.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectSection(tab.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#C93B2B] dark:text-[#EF5340]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.id === 'directory' && (
                  <LayoutGrid className="w-5 h-5" aria-hidden="true" />
                )}
                {tab.id === 'events' && (
                  <CalendarDays className="w-5 h-5" aria-hidden="true" />
                )}
                {tab.id === 'compare' && (
                  <GitCompare className="w-5 h-5" aria-hidden="true" />
                )}
                {tab.id === 'my-garage' && (
                  <CarFront className="w-5 h-5" aria-hidden="true" />
                )}
                <span className="text-[10px] font-semibold tracking-tight leading-none whitespace-nowrap">
                  {tab.label}
                  {badgeCount > 0 ? ` (${badgeCount})` : ''}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            data-testid="mobile-nav-more-btn"
            aria-expanded={moreSheetOpen}
            onClick={() => onSetMoreSheetOpen(!moreSheetOpen)}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors cursor-pointer ${
              moreSheetOpen || isMoreSectionActive
                ? 'text-[#C93B2B] dark:text-[#EF5340]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-tight leading-none whitespace-nowrap">
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
