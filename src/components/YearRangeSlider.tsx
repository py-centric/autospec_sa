import { YEAR_RANGE_BOUNDS } from '../utils/calculations';

interface YearRangeSliderProps {
  yearMin: number;
  yearMax: number;
  yearFilterMode: 'listing-year' | 'generation-span';
  onChange: (next: {
    yearMin: number;
    yearMax: number;
    yearFilterMode: 'listing-year' | 'generation-span';
  }) => void;
  testIdPrefix?: string;
}

export function YearRangeSlider({
  yearMin,
  yearMax,
  yearFilterMode,
  onChange,
  testIdPrefix = 'year',
}: YearRangeSliderProps) {
  const minBound = YEAR_RANGE_BOUNDS.min;
  const maxBound = YEAR_RANGE_BOUNDS.max;
  const span = maxBound - minBound;

  const safeMin = Math.max(minBound, Math.min(yearMin, yearMax));
  const safeMax = Math.min(maxBound, Math.max(yearMin, yearMax));

  const leftPct = ((safeMin - minBound) / span) * 100;
  const rightPct = ((safeMax - minBound) / span) * 100;
  const widthPct = Math.max(0, rightPct - leftPct);

  const isCustom =
    safeMin !== minBound ||
    safeMax !== maxBound ||
    yearFilterMode !== 'listing-year';

  return (
    <div
      data-testid={`${testIdPrefix}-range-control`}
      className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B0E14] px-3.5 py-2.5 space-y-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Year Range
          </span>
          <span
            data-testid={`${testIdPrefix}-range-readout`}
            className="font-mono font-bold text-slate-900 dark:text-white tabular-nums"
          >
            {safeMin} - {safeMax}
          </span>
          {isCustom && (
            <button
              type="button"
              data-testid={`${testIdPrefix}-range-reset`}
              onClick={() =>
                onChange({
                  yearMin: minBound,
                  yearMax: maxBound,
                  yearFilterMode: 'listing-year',
                })
              }
              className="text-[11px] font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Year filter mode"
          className="inline-flex items-center p-0.5 rounded bg-slate-200/80 dark:bg-[#131822] border border-slate-200 dark:border-slate-800"
        >
          <button
            type="button"
            data-testid={`${testIdPrefix}-mode-listing`}
            aria-pressed={yearFilterMode === 'listing-year'}
            onClick={() =>
              onChange({
                yearMin: safeMin,
                yearMax: safeMax,
                yearFilterMode: 'listing-year',
              })
            }
            className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
              yearFilterMode === 'listing-year'
                ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Production Year
          </button>
          <button
            type="button"
            data-testid={`${testIdPrefix}-mode-generation`}
            aria-pressed={yearFilterMode === 'generation-span'}
            onClick={() =>
              onChange({
                yearMin: safeMin,
                yearMax: safeMax,
                yearFilterMode: 'generation-span',
              })
            }
            className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
              yearFilterMode === 'generation-span'
                ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Model Generation
          </button>
        </div>
      </div>

      <div className="relative h-6 flex items-center select-none">
        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 relative">
          <div
            className="absolute top-0 h-1.5 rounded-full bg-[#C93B2B] dark:bg-[#EF5340]"
            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
          />
        </div>

        <input
          type="range"
          min={minBound}
          max={maxBound}
          step={1}
          value={safeMin}
          aria-label="Minimum production or generation year"
          data-testid={`${testIdPrefix}-min-slider`}
          onChange={(e) => {
            const nextMin = Math.min(Number(e.target.value), safeMax);
            onChange({
              yearMin: nextMin,
              yearMax: safeMax,
              yearFilterMode,
            });
          }}
          style={{ zIndex: safeMin > maxBound - 2 ? 25 : 15 }}
          className="absolute inset-0 w-full h-6 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#C93B2B] dark:[&::-webkit-slider-thumb]:border-[#EF5340] [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#C93B2B] dark:[&::-moz-range-thumb]:border-[#EF5340] [&::-moz-range-thumb]:cursor-pointer"
        />

        <input
          type="range"
          min={minBound}
          max={maxBound}
          step={1}
          value={safeMax}
          aria-label="Maximum production or generation year"
          data-testid={`${testIdPrefix}-max-slider`}
          onChange={(e) => {
            const nextMax = Math.max(Number(e.target.value), safeMin);
            onChange({
              yearMin: safeMin,
              yearMax: nextMax,
              yearFilterMode,
            });
          }}
          style={{ zIndex: 20 }}
          className="absolute inset-0 w-full h-6 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#C93B2B] dark:[&::-webkit-slider-thumb]:border-[#EF5340] [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#C93B2B] dark:[&::-moz-range-thumb]:border-[#EF5340] [&::-moz-range-thumb]:cursor-pointer"
        />
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
        <span>{minBound}</span>
        <span>2019</span>
        <span>2023</span>
        <span>{maxBound}</span>
      </div>
    </div>
  );
}
