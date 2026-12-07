import {
  ExternalLink,
  MessageSquare,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  Youtube,
} from 'lucide-react';
import { MarketSentiment, SocialPlatform, SocialReviewLink } from '../types/vehicle';
import { getSentimentTone } from '../utils/calculations';

interface MarketSentimentPanelProps {
  sentiment: MarketSentiment;
  reviewLinks: SocialReviewLink[];
  vehicleName: string;
}

function getPlatformAccent(platform: SocialPlatform): string {
  switch (platform) {
    case 'YouTube':
      return 'text-[#C93B2B] dark:text-[#EF5340]';
    case 'TikTok':
      return 'text-slate-900 dark:text-white';
    case 'Instagram':
      return 'text-pink-700 dark:text-pink-400';
    case 'X':
      return 'text-sky-700 dark:text-sky-400';
    case 'Reddit':
      return 'text-amber-700 dark:text-amber-400';
  }
}

export function MarketSentimentPanel({
  sentiment,
  reviewLinks,
  vehicleName,
}: MarketSentimentPanelProps) {
  const tone = getSentimentTone(sentiment.overallScorePct);
  const youtubeReviews = reviewLinks.filter((r) => r.platform === 'YouTube');
  const socialReviews = reviewLinks.filter((r) => r.platform !== 'YouTube');

  return (
    <section
      data-testid="market-sentiment-panel"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5 bg-slate-50/50 dark:bg-[#0E121A]"
    >
      {/* Header + Sentiment Score */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
            <span>South African & Global Market Sentiment ({vehicleName})</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Aggregated owner reception, local automotive journalist consensus, and community feedback.
          </p>
        </div>

        <div className="text-left sm:text-right">
          <div
            data-testid="market-sentiment-score"
            className={`font-mono text-2xl font-bold tabular-nums ${
              tone === 'positive'
                ? 'text-emerald-700 dark:text-emerald-400'
                : tone === 'mixed'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-[#C93B2B] dark:text-[#EF5340]'
            }`}
          >
            {sentiment.overallScorePct}% Positive
          </div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {sentiment.verdictLabel}
          </div>
        </div>
      </div>

      {/* Sentiment Distribution Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
            Positive {sentiment.sentimentBreakdown.positivePct}%
          </span>
          <span>Neutral {sentiment.sentimentBreakdown.neutralPct}%</span>
          <span className="text-[#C93B2B] dark:text-[#EF5340] font-semibold">
            Critical {sentiment.sentimentBreakdown.negativePct}%
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full bg-emerald-600 dark:bg-emerald-500"
            style={{ width: `${sentiment.sentimentBreakdown.positivePct}%` }}
          />
          <div
            className="h-full bg-slate-400 dark:bg-slate-600"
            style={{ width: `${sentiment.sentimentBreakdown.neutralPct}%` }}
          />
          <div
            className="h-full bg-[#C93B2B] dark:bg-[#EF5340]"
            style={{ width: `${sentiment.sentimentBreakdown.negativePct}%` }}
          />
        </div>
      </div>

      {/* Buyer Consensus vs Enthusiast Verdict */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-2">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            SA Buyer & Ownership Consensus
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {sentiment.saBuyerConsensus}
          </p>
        </div>

        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-2">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Enthusiast & Driver Verdict
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {sentiment.enthusiastVerdict}
          </p>
        </div>
      </div>

      {/* Praised vs Criticised */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-2">
          <div className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Most Praised Across Owners & Press</span>
          </div>
          <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc pl-4">
            {sentiment.praisedPoints.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-2">
          <div className="font-semibold text-[#C93B2B] dark:text-[#EF5340] flex items-center gap-1.5">
            <ThumbsDown className="w-3.5 h-3.5" />
            <span>Common Criticisms & Watch-Outs</span>
          </div>
          <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc pl-4">
            {sentiment.criticisedPoints.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* YouTube & Social Media Reviews */}
      <div
        data-testid="review-links-grid"
        className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2"
      >
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Youtube className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
            <span>YouTube Video Reviews</span>
          </div>
          <div className="space-y-2">
            {youtubeReviews.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-3 p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] hover:border-[#C93B2B] dark:hover:border-[#EF5340] transition-colors group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className={getPlatformAccent(link.platform)}>
                      {link.platform}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {link.channelOrAuthor}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400 font-normal">
                      {link.focusTag}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 group-hover:text-[#C93B2B] dark:group-hover:text-[#EF5340] transition-colors">
                    {link.title}
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#C93B2B] dark:group-hover:text-[#EF5340] shrink-0 mt-1" />
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Social Media & Owner Communities</span>
          </div>
          <div className="space-y-2">
            {socialReviews.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-3 p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] hover:border-sky-600 dark:hover:border-sky-400 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className={getPlatformAccent(link.platform)}>
                      {link.platform}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {link.channelOrAuthor}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400 font-normal">
                      {link.focusTag}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                    {link.title}
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0 mt-1" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
