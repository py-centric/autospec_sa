import { Star } from 'lucide-react';

interface TranslucentStarRatingProps {
  rating: number;
  reviewCount?: number;
  testId?: string;
  compact?: boolean;
}

export function TranslucentStarRating({
  rating,
  reviewCount,
  testId,
  compact = false,
}: TranslucentStarRatingProps) {
  const clamped = Math.max(0, Math.min(5, rating));

  return (
    <div
      data-testid={testId}
      aria-label={`User rating ${clamped.toFixed(1)} out of 5 stars${
        reviewCount ? ` from ${reviewCount} reviews` : ''
      }`}
      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-950/45 backdrop-blur-xs border border-white/20 text-white/95 shadow-xs select-none pointer-events-none"
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((idx) => {
          const fillRatio = Math.max(0, Math.min(1, clamped - idx));
          const fillPct = Math.round(fillRatio * 100);
          return (
            <span key={idx} className="relative inline-flex w-3 h-3">
              <Star className="w-3 h-3 text-white/35 stroke-[1.75]" />
              {fillPct > 0 && (
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${fillPct}%` }}
                >
                  <Star className="w-3 h-3 text-amber-300/90 fill-amber-300/85 stroke-amber-200/90 stroke-[1.5]" />
                </span>
              )}
            </span>
          );
        })}
      </div>
      <span className="font-mono text-[11px] font-bold tabular-nums leading-none text-white/95">
        {clamped.toFixed(1)}
      </span>
      {!compact && typeof reviewCount === 'number' && (
        <span className="font-mono text-[10px] text-white/75 tabular-nums leading-none">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
