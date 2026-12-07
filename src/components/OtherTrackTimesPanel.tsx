import { useMemo, useState } from 'react';
import { Clock, Flag, Globe, Layers, MapPin, Mountain, ShieldCheck, Newspaper } from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { getOtherTrackTimesForVehicle } from '../data/saOtherTrackTimes';
import { getCircuitVisualReference } from '../data/saCircuitVisualLibrary';

interface OtherTrackTimesPanelProps {
  vehicle: VehicleListing;
}

export function OtherTrackTimesPanel({ vehicle }: OtherTrackTimesPanelProps) {
  const [regionFilter, setRegionFilter] = useState<'All' | 'International' | 'South Africa'>('All');

  const records = useMemo(() => getOtherTrackTimesForVehicle(vehicle), [vehicle]);

  const filteredRecords = useMemo(
    () =>
      regionFilter === 'All'
        ? records
        : records.filter((r) => r.region === regionFilter),
    [records, regionFilter]
  );

  if (records.length === 0) return null;

  const intlCount = records.filter((r) => r.region === 'International').length;
  const saCount = records.filter((r) => r.region === 'South Africa').length;

  return (
    <section
      data-testid="other-track-times-panel"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-slate-50/50 dark:bg-[#0E121A] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Flag className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>International & South African Circuit Lap Times ({records.length})</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Recorded benchmarks across Road America, Brands Hatch, Mount Panorama (Bathurst), Kyalami & local SA tracks.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter circuit lap times by region"
          className="no-print inline-flex rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-0.5 text-xs"
        >
          {(
            [
              { id: 'All' as const, label: `All (${records.length})` },
              { id: 'International' as const, label: `International (${intlCount})` },
              { id: 'South Africa' as const, label: `South Africa (${saCount})` },
            ]
          ).map((tab) => {
            const active = regionFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`other-tracks-filter-${tab.id.toLowerCase().replace(/\s+/g, '-')}`}
                aria-pressed={active}
                onClick={() => setRegionFilter(tab.id)}
                className={`px-2.5 py-1 rounded font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredRecords.map((record) => {
          const isOfficial = record.sourceType === 'Official Manufacturer';
          const circuitVisual = getCircuitVisualReference(record.circuitName);
          return (
            <article
              key={record.id}
              data-testid={`circuit-lap-${record.id}`}
              className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    {record.region === 'South Africa' ? (
                      <MapPin className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{record.circuitName}</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                    {record.country} · {record.trackLengthKm.toFixed(3)} km · Δ {circuitVisual.elevationDeltaM}m · {record.year}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono text-base font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums flex items-center justify-end gap-1">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{record.lapTime}</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.5 rounded border text-[10px] font-semibold ${
                      isOfficial
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                        : 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300'
                    }`}
                  >
                    {isOfficial ? (
                      <ShieldCheck className="w-2.5 h-2.5" aria-hidden="true" />
                    ) : (
                      <Newspaper className="w-2.5 h-2.5" aria-hidden="true" />
                    )}
                    <span>{record.sourceType}</span>
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] space-y-1">
                <div className="text-slate-700 dark:text-slate-200">
                  <span className="text-slate-500 dark:text-slate-400">Driver / Source: </span>
                  <strong className="font-semibold">{record.driver}</strong> · {record.sourceName}
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  <strong className="text-slate-800 dark:text-slate-200">{record.tyreCategory}:</strong>{' '}
                  {record.tyreOrNote}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                    Fuel: {record.fuelUsed} · {record.octaneRatingRon}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
