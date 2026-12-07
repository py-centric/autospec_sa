import { FormEvent, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';

interface DealershipPullPanelProps {
  pulledListings: VehicleListing[];
  onAddOrReplaceFeedListings: (listings: VehicleListing[]) => void;
  onAddSingleListing: (listing: VehicleListing) => void;
  onClearPulledListings: () => void;
  onInspectListing: (listing: VehicleListing) => void;
}

export function DealershipPullPanel({
  pulledListings,
  onAddOrReplaceFeedListings,
  onAddSingleListing,
  onClearPulledListings,
  onInspectListing,
}: DealershipPullPanelProps) {
  const [syncingFeed, setSyncingFeed] = useState(false);
  const [pullingUrl, setPullingUrl] = useState(false);
  const [showUrlForm, setShowUrlForm] = useState(false);
  const [dealerUrl, setDealerUrl] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const handleSyncDealershipFeeds = async () => {
    setSyncingFeed(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const response = await fetch('/api/dealership/listings');
      const data = (await response.json()) as {
        ok?: boolean;
        listings?: VehicleListing[];
        syncedAt?: string;
        error?: string;
      };
      if (!response.ok || !data.ok || !Array.isArray(data.listings)) {
        throw new Error(data.error ?? 'Failed to sync South African dealership pages.');
      }
      onAddOrReplaceFeedListings(data.listings);
      setLastSyncedAt(data.syncedAt ?? new Date().toISOString());
      setStatusMessage(
        `Synced ${data.listings.length} live dealership page listings into the searchable directory.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to reach dealership sync endpoint.'
      );
    } finally {
      setSyncingFeed(false);
    }
  };

  const handlePullCustomUrl = async (e: FormEvent) => {
    e.preventDefault();
    if (!dealerUrl.trim()) {
      setErrorMessage('Paste a dealership listing URL (https://...) first.');
      return;
    }
    setPullingUrl(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const response = await fetch('/api/dealership/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: dealerUrl.trim() }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        listing?: VehicleListing;
        error?: string;
      };
      if (!response.ok || !data.ok || !data.listing) {
        throw new Error(data.error ?? 'Could not pull listing from that dealership page.');
      }
      onAddSingleListing(data.listing);
      setDealerUrl('');
      setStatusMessage(
        `Imported "${data.listing.brand} ${data.listing.model}" from ${data.listing.dealershipName ?? 'dealership page'}.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to pull listing from the provided URL.'
      );
    } finally {
      setPullingUrl(false);
    }
  };

  const feedCount = pulledListings.filter(
    (l) => l.listingOrigin === 'dealership-feed'
  ).length;
  const customUrlCount = pulledListings.filter(
    (l) => l.listingOrigin === 'dealership-url'
  ).length;

  return (
    <div
      data-testid="dealership-pull-panel"
      className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
          <Building2
            className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
            aria-hidden="true"
          />
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            Dealership Page Stock Sync
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            Pull live stock directly from participating SA dealer pages or import a listing URL.
          </span>
          {pulledListings.length > 0 && (
            <span
              data-testid="dealership-synced-count"
              className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400 tabular-nums"
            >
              +{pulledListings.length} Dealership Listing{pulledListings.length === 1 ? '' : 's'} Active
              {feedCount > 0 && customUrlCount > 0
                ? ` (${feedCount} feed, ${customUrlCount} URL)`
                : ''}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="sync-dealerships-btn"
            onClick={handleSyncDealershipFeeds}
            disabled={syncingFeed}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-50 font-semibold cursor-pointer whitespace-nowrap"
          >
            {syncingFeed ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {syncingFeed
                ? 'Syncing Dealer Pages...'
                : feedCount > 0
                ? 'Refresh Dealership Feeds'
                : 'Sync SA Dealership Pages'}
            </span>
          </button>

          <button
            type="button"
            data-testid="toggle-dealer-url-btn"
            aria-expanded={showUrlForm}
            onClick={() => setShowUrlForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pull Dealership URL</span>
          </button>

          {pulledListings.length > 0 && (
            <button
              type="button"
              data-testid="clear-dealership-listings-btn"
              onClick={() => {
                onClearPulledListings();
                setStatusMessage(null);
                setErrorMessage(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#C93B2B] dark:hover:text-[#EF5340] cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3 h-3" aria-hidden="true" />
              <span>Clear Synced</span>
            </button>
          )}
        </div>
      </div>

      {showUrlForm && (
        <form
          onSubmit={handlePullCustomUrl}
          data-testid="dealer-url-form"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          <input
            type="url"
            value={dealerUrl}
            onChange={(e) => setDealerUrl(e.target.value)}
            placeholder="https://www.dealership.co.za/used-cars/2025-vw-golf-gti..."
            aria-label="South African dealership listing URL"
            data-testid="dealer-url-input"
            className="flex-1 min-w-[240px] px-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
          />
          <button
            type="submit"
            disabled={pullingUrl}
            data-testid="dealer-url-submit-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {pullingUrl ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{pullingUrl ? 'Importing...' : 'Import Listing'}</span>
          </button>
        </form>
      )}

      {statusMessage && (
        <div
          role="status"
          data-testid="dealership-sync-status"
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-md border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-300"
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </span>
          {pulledListings[0] && (
            <button
              type="button"
              onClick={() => onInspectListing(pulledListings[0])}
              className="font-semibold underline hover:no-underline cursor-pointer"
            >
              Inspect {pulledListings[0].brand} {pulledListings[0].model.split('·')[0].trim()}
            </button>
          )}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          data-testid="dealership-sync-error"
          className="px-3 py-2 rounded-md border border-[#C93B2B]/40 dark:border-[#EF5340]/40 bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-xs font-medium text-[#C93B2B] dark:text-[#EF5340]"
        >
          {errorMessage}
        </div>
      )}

      {lastSyncedAt && pulledListings.length > 0 && !statusMessage && (
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          Dealership feeds synced at {new Date(lastSyncedAt).toLocaleTimeString()} · Included in search, filters, CSV/PDF exports & comparisons.
        </div>
      )}
    </div>
  );
}
