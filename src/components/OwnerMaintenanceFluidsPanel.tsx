import { useMemo } from 'react';
import {
  BookOpen,
  Disc,
  Droplet,
  ExternalLink,
  Gauge,
  Thermometer,
  Wrench,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { getOwnerMaintenanceFluidsSpec } from '../data/saSafetyAndMaintenanceSpecs';

interface OwnerMaintenanceFluidsPanelProps {
  vehicle: VehicleListing;
}

export function OwnerMaintenanceFluidsPanel({
  vehicle,
}: OwnerMaintenanceFluidsPanelProps) {
  const spec = useMemo(() => getOwnerMaintenanceFluidsSpec(vehicle), [vehicle]);

  const oilBadgeTone =
    spec.oilMeasurementMethod === 'Physical Dipstick'
      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
      : spec.oilMeasurementMethod === 'Electronic Cockpit Sensor (No Dipstick)'
      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
      : 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300';

  const spareBadgeTone =
    spec.spareWheelCategory === 'Full-Size Spare Wheel'
      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
      : spec.spareWheelCategory === 'Space-Saver ("Marie Biscuit") Spare'
      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
      : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200';

  return (
    <section
      data-testid="owner-maintenance-fluids-panel"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-slate-50/50 dark:bg-[#0E121A] space-y-4"
    >
      {/* Header + Owner's Manual Direct Link */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Fluids, Dipstick vs. Electronic Oil, Tyre Pressures, Spare Wheel & Owner’s Manual</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Practical South African owner workshop specs: engine oil & coolant grades, recommended cold pressures, spare wheel / repair kit speed limit, and official handbook.
          </p>
        </div>

        {spec.ownersManualAvailable && (
          <a
            href={spec.ownersManualUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="owners-manual-link"
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-[#C93B2B] hover:text-[#C93B2B] dark:hover:border-[#EF5340] dark:hover:text-[#EF5340] transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Official Owner’s Manual</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* 3-Column Practical Owner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Oil Measurement, Engine Oil & Coolant */}
        <div
          data-testid="maintenance-oil-coolant-card"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Droplet className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>Engine Oil & Coolant</span>
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Oil Level Measurement
            </div>
            <span
              data-testid="oil-measurement-badge"
              className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-semibold ${oilBadgeTone}`}
            >
              {spec.oilMeasurementMethod}
            </span>
            <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {spec.oilMeasurementDetail}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Engine Oil Grade & Capacity
              </div>
              <div
                data-testid="engine-oil-spec"
                className="font-mono text-[11.5px] font-semibold text-slate-900 dark:text-white mt-0.5"
              >
                {spec.engineOilSpec}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Thermometer className="w-3 h-3 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>Coolant Specification</span>
              </div>
              <div
                data-testid="coolant-spec"
                className="font-mono text-[11.5px] font-semibold text-slate-900 dark:text-white mt-0.5"
              >
                {spec.coolantSpec}
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Cold Tyre Pressure Recommendations */}
        <div
          data-testid="maintenance-tyre-pressure-card"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>Recommended Cold Tyre Pressures</span>
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-2.5 space-y-1.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Normal Load (1-2 Occupants)
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11.5px] tabular-nums">
                <div>
                  <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400 block">
                    Front Axle
                  </span>
                  <strong className="text-slate-900 dark:text-white">
                    {spec.tyrePressureNormalFront}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400 block">
                    Rear Axle
                  </span>
                  <strong className="text-slate-900 dark:text-white">
                    {spec.tyrePressureNormalRear}
                  </strong>
                </div>
              </div>
            </div>

            <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-2.5 space-y-1.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Full Load / Highway Touring
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11.5px] tabular-nums">
                <div>
                  <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400 block">
                    Front Axle
                  </span>
                  <strong className="text-slate-900 dark:text-white">
                    {spec.tyrePressureLoadedFront}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400 block">
                    Rear Axle
                  </span>
                  <strong className="text-slate-900 dark:text-white">
                    {spec.tyrePressureLoadedRear}
                  </strong>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {spec.tyrePressureNote}
            </p>
          </div>
        </div>

        {/* Card 3: Spare Wheel / Marie Biscuit / Repair Kit / Air Pump & Manual */}
        <div
          data-testid="maintenance-spare-wheel-card"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3 text-xs flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Disc className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                <span>Spare Wheel, Repair Kit & Speed Limit</span>
              </span>
            </div>

            <div className="space-y-1.5">
              <span
                data-testid="spare-wheel-category-badge"
                className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-semibold ${spareBadgeTone}`}
              >
                {spec.spareWheelCategory}
              </span>
              <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10.5px] font-mono">
                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Spare Wheel: {spec.hasPhysicalSpareWheel ? 'Included' : 'None'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Repair Kit: {spec.hasTyreRepairKit ? 'Included' : 'No'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  12V Air Pump: {spec.hasAirPumpCompressor ? 'Included' : 'No'}
                </span>
              </div>
              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {spec.spareWheelSizeOrKitDetail}
              </p>
            </div>

            <div className="rounded border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 px-2.5 py-2">
              <div className="text-[10.5px] font-semibold text-amber-900 dark:text-amber-300">
                Max Speed Rating on Spare / Repair
              </div>
              <div
                data-testid="spare-max-speed-rating"
                className="font-mono text-[11.5px] font-bold text-slate-900 dark:text-white mt-0.5"
              >
                {spec.spareMaxSpeedRating}
              </div>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
            <strong className="text-slate-800 dark:text-slate-100">Manual:</strong>{' '}
            {spec.ownersManualTitle} - {spec.ownersManualNote}
          </div>
        </div>
      </div>
    </section>
  );
}
