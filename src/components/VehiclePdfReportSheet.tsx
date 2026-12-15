import { useMemo } from 'react';
import { Printer, X } from 'lucide-react';
import { VehicleListing, VehicleTrim, ViewPersona } from '../types/vehicle';
import { formatZar, getEffectivePrice } from '../utils/calculations';
import {
  calculatePowerToWeight,
  formatDimensionMmUnit,
  formatPowerUnit,
  formatTorqueUnit,
  getChassisAlignmentAndBalance,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';
import {
  formatGroundClearanceSummary,
  getVehicleGroundClearance,
} from '../data/saGroundClearance';
import {
  buildVehicleComponentWeightBreakdown,
  formatWeightValue,
} from '../utils/vehicleComponentWeights';
import {
  buildFiveYearMarketValueTrend,
  buildOemTyreComparisonSuite,
} from '../utils/oemTyreAndMarketTrend';

interface VehiclePdfReportSheetProps {
  vehicle: VehicleListing;
  activeTrim?: VehicleTrim;
  unitSystem: UnitSystemConfig;
  persona: ViewPersona;
  printDateLabel: string;
  showScreenPreview: boolean;
  onCloseScreenPreview: () => void;
  onTriggerPrint: () => void;
}

export function VehiclePdfReportSheet({
  vehicle,
  activeTrim,
  unitSystem,
  persona,
  printDateLabel,
  showScreenPreview,
  onCloseScreenPreview,
  onTriggerPrint,
}: VehiclePdfReportSheetProps) {
  const effectiveTrim = activeTrim ?? vehicle.trims[0];
  const effectivePrice = effectiveTrim?.priceZar ?? getEffectivePrice(vehicle);
  const effectivePowerKw = effectiveTrim?.powerKw ?? vehicle.powerKw;
  const effectiveTorqueNm = effectiveTrim?.torqueNm ?? vehicle.torqueNm;

  const chassisSpec = useMemo(
    () => getChassisAlignmentAndBalance(vehicle),
    [vehicle]
  );
  const groundClearance = useMemo(
    () => getVehicleGroundClearance(vehicle),
    [vehicle]
  );
  const ptw = useMemo(
    () =>
      calculatePowerToWeight(
        effectivePowerKw,
        Math.round(effectivePowerKw * 1.341),
        vehicle.performance.kerbWeightKg,
        unitSystem
      ),
    [effectivePowerKw, vehicle.performance.kerbWeightKg, unitSystem]
  );
  const weightBreakdown = useMemo(
    () => buildVehicleComponentWeightBreakdown(vehicle, effectiveTrim),
    [vehicle, effectiveTrim]
  );
  const oemTyreSuite = useMemo(
    () => buildOemTyreComparisonSuite(vehicle, effectiveTrim?.id),
    [vehicle, effectiveTrim?.id]
  );
  const marketTrend = useMemo(
    () =>
      buildFiveYearMarketValueTrend(vehicle, {
        activeTrimId: effectiveTrim?.id,
        annualMileageKm: 18000,
      }),
    [vehicle, effectiveTrim?.id]
  );

  const isImperial = unitSystem.massUnit === 'lbs';

  // Build crisp SVG polyline coordinates for the 5-year SA market value trend chart
  const chartGeometry = useMemo(() => {
    const width = 620;
    const height = 175;
    const padLeft = 72;
    const padRight = 22;
    const padTop = 18;
    const padBottom = 30;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const allValues = marketTrend.points.flatMap((p) => [
      p.retailValueZar,
      p.tradeValueZar,
      p.segmentAvgRetailZar,
    ]);
    const maxVal = Math.max(...allValues, marketTrend.startingRetailZar);
    const minVal = Math.max(0, Math.min(...allValues) * 0.85);
    const span = Math.max(1, maxVal - minVal);

    const xFor = (idx: number) =>
      padLeft + (idx / Math.max(1, marketTrend.points.length - 1)) * innerW;
    const yFor = (val: number) =>
      padTop + innerH - ((val - minVal) / span) * innerH;

    const retailPoints = marketTrend.points
      .map((p, idx) => `${xFor(idx).toFixed(1)},${yFor(p.retailValueZar).toFixed(1)}`)
      .join(' ');
    const tradePoints = marketTrend.points
      .map((p, idx) => `${xFor(idx).toFixed(1)},${yFor(p.tradeValueZar).toFixed(1)}`)
      .join(' ');
    const segmentPoints = marketTrend.points
      .map(
        (p, idx) =>
          `${xFor(idx).toFixed(1)},${yFor(p.segmentAvgRetailZar).toFixed(1)}`
      )
      .join(' ');

    const yTicks = [0, 0.5, 1].map((t) => {
      const value = Math.round((minVal + span * t) / 1000) * 1000;
      return {
        value,
        y: yFor(value),
      };
    });

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      retailPoints,
      tradePoints,
      segmentPoints,
      yTicks,
      coords: marketTrend.points.map((p, idx) => ({
        point: p,
        x: xFor(idx),
        yRetail: yFor(p.retailValueZar),
        yTrade: yFor(p.tradeValueZar),
      })),
    };
  }, [marketTrend]);

  return (
    <div
      data-testid="vehicle-pdf-report-sheet"
      aria-label="Formatted vehicle specification PDF report"
      className={
        showScreenPreview
          ? 'print-pdf-report-sheet print-pdf-preview-active rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-950 dark:text-slate-100 p-5 sm:p-7 shadow-md space-y-6'
          : 'print-pdf-report-sheet print-only-pdf-report bg-white text-slate-950 space-y-6'
      }
    >
      {/* Screen-only Preview Controls Bar */}
      {showScreenPreview && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              A4 Print-Styled Specification Report Preview
            </div>
            <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Includes Technical Specs, Elemental Weights, OEM Tyre Comparison &amp; 5-Year Market Value Trend
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="pdf-preview-print-now-btn"
              onClick={onTriggerPrint}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-md bg-[#C93B2B] text-white text-xs font-semibold hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              data-testid="pdf-preview-close-btn"
              onClick={onCloseScreenPreview}
              aria-label="Close PDF report preview"
              className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Report Masthead */}
      <div className="print-keep-together flex items-center justify-between gap-4 border-b-2 border-slate-900 pb-3">
        <div className="flex items-center gap-3">
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="AutoSpec SA Logo"
            className="shrink-0"
          >
            <rect width="36" height="36" rx="6" fill="#0F172A" />
            <path d="M7 25L18 9L29 25H23.5L18 16.5L12.5 25H7Z" fill="#EF5340" />
            <rect x="14.5" y="21.5" width="7" height="3.5" fill="#FFFFFF" />
          </svg>
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
              AutoSpec SA · Official Vehicle Specification PDF Report
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-950 leading-tight">
              {vehicle.year} {vehicle.brand} {vehicle.model} - {effectiveTrim?.name ?? 'Standard Spec'}
            </h2>
          </div>
        </div>
        <div className="text-right font-mono text-[11px] text-slate-700 tabular-nums shrink-0">
          <div className="font-bold text-slate-950">{formatZar(effectivePrice)}</div>
          <div>Generated: {printDateLabel}</div>
          <div>
            {vehicle.generation} · {persona.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Vehicle Reference Photography Figure (never splits across A4 page boundaries) */}
      <figure
        data-testid="pdf-report-vehicle-figure"
        className="print-figure rounded-md border border-slate-300 overflow-hidden bg-slate-50"
      >
        <div className="print-hero-image-frame aspect-[16/7] w-full bg-slate-100 overflow-hidden">
          <img
            loading="lazy"
            decoding="async"
            src={vehicle.imageUrl}
            alt={`${vehicle.year} ${vehicle.brand} ${vehicle.model} ${effectiveTrim?.name ?? ''}`.trim()}
            referrerPolicy="no-referrer"
            className="print-hero-image w-full h-full object-cover"
          />
        </div>
        <figcaption className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px] text-slate-700 border-t border-slate-200 bg-slate-50">
          <span className="font-semibold text-slate-900">
            {vehicle.year} {vehicle.brand} {vehicle.model} · {effectiveTrim?.name ?? 'Standard Spec'}
          </span>
          <span className="font-mono text-[10.5px] text-slate-600">
            {vehicle.bodyStyle} · {vehicle.powertrainType} · {vehicle.dealerLocation}
          </span>
        </figcaption>
      </figure>

      {/* SECTION 1: Technical Specifications & Elemental Weight Breakdown */}
      <section
        data-testid="pdf-report-technical-specs"
        className="print-flow-section space-y-4"
      >
        <div className="print-section-heading flex items-baseline justify-between border-b border-slate-300 pb-1.5">
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-950">
            01. Technical Specifications &amp; Elemental Weight Breakdown
          </h3>
          <span className="font-mono text-[11px] text-slate-600">
            {vehicle.bodyStyle} · {vehicle.powertrainType}
          </span>
        </div>

        {/* Core Engineering Spec Grid */}
        <div className="print-table-wrapper overflow-x-auto">
          <table className="print-long-table w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-700">
                <th className="py-1.5 px-2 font-semibold w-1/4">Specification</th>
                <th className="py-1.5 px-2 font-semibold w-1/4">Factory Value</th>
                <th className="py-1.5 px-2 font-semibold w-1/4">Specification</th>
                <th className="py-1.5 px-2 font-semibold w-1/4">Factory Value</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <th className="py-1.5 px-2 font-semibold text-slate-600">Engine / Motor Code</th>
                <td className="py-1.5 px-2 font-mono font-bold text-slate-950">{vehicle.engineCode}</td>
                <th className="py-1.5 px-2 font-semibold text-slate-600">Peak Output</th>
                <td className="py-1.5 px-2 font-mono font-bold text-slate-950 tabular-nums">
                  {formatPowerUnit(effectivePowerKw, Math.round(effectivePowerKw * 1.341), unitSystem)}
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <th className="py-1.5 px-2 font-semibold text-slate-600">Peak Torque</th>
                <td className="py-1.5 px-2 font-mono font-bold text-slate-950 tabular-nums">
                  {formatTorqueUnit(effectiveTorqueNm, unitSystem)}
                </td>
                <th className="py-1.5 px-2 font-semibold text-slate-600">Transmission</th>
                <td className="py-1.5 px-2 font-semibold text-slate-950">
                  {effectiveTrim?.gearbox ?? vehicle.gearbox}
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <th className="py-1.5 px-2 font-semibold text-slate-600">Drivetrain</th>
                <td className="py-1.5 px-2 font-semibold text-slate-950">
                  {effectiveTrim?.drivetrain ?? vehicle.drivetrain}
                </td>
                <th className="py-1.5 px-2 font-semibold text-slate-600">0-100 km/h · Top Speed</th>
                <td className="py-1.5 px-2 font-mono font-bold text-slate-950 tabular-nums">
                  {vehicle.performance.zeroTo100Sec}s · {vehicle.performance.topSpeedKmh} km/h
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <th className="py-1.5 px-2 font-semibold text-slate-600">Kerb Weight · P/W Ratio</th>
                <td className="py-1.5 px-2 font-mono font-bold text-slate-950 tabular-nums">
                  {formatWeightValue(weightBreakdown.kerbWeightKg, isImperial)} · {ptw.primaryLabel}
                </td>
                <th className="py-1.5 px-2 font-semibold text-slate-600">Wheelbase · Clearance</th>
                <td className="py-1.5 px-2 font-mono font-bold text-slate-950 tabular-nums">
                  {formatDimensionMmUnit(chassisSpec.wheelbaseMm, unitSystem)} ·{' '}
                  {formatGroundClearanceSummary(groundClearance)}
                </td>
              </tr>
              <tr>
                <th className="py-1.5 px-2 font-semibold text-slate-600">Sprung / Unsprung Mass</th>
                <td className="py-1.5 px-2 font-mono text-slate-950 tabular-nums">
                  {formatWeightValue(weightBreakdown.sprungMassKg, isImperial)} /{' '}
                  {formatWeightValue(weightBreakdown.unsprungMassKg, isImperial)} ({weightBreakdown.unsprungSharePct}%)
                </td>
                <th className="py-1.5 px-2 font-semibold text-slate-600">Warranty &amp; Service Plan</th>
                <td className="py-1.5 px-2 text-slate-950">
                  {vehicle.warranty} · {vehicle.servicePlan}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Elemental Weight Breakdown Long-Form Table (supports multi-page A4 flow with repeated headers) */}
        <div className="space-y-1.5">
          <div className="print-keep-with-next text-xs font-bold text-slate-800">
            Elemental Weight Breakdown (100% of {formatWeightValue(weightBreakdown.kerbWeightKg, isImperial)} Kerb Weight)
          </div>
          <div className="print-table-wrapper overflow-x-auto">
            <table
              data-testid="pdf-report-elemental-weight-table"
              className="print-long-table w-full text-left border-collapse text-[11px]"
            >
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-slate-700">
                  <th className="py-1.5 px-2 font-semibold">Component / Element</th>
                  <th className="py-1.5 px-2 font-semibold">Subsystem</th>
                  <th className="py-1.5 px-2 font-semibold">Material</th>
                  <th className="py-1.5 px-2 font-semibold text-right">Weight</th>
                  <th className="py-1.5 px-2 font-semibold text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {weightBreakdown.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-1 px-2 font-semibold text-slate-950">{item.name}</td>
                    <td className="py-1 px-2 text-slate-600">{item.category}</td>
                    <td className="py-1 px-2 text-slate-600">{item.material}</td>
                    <td className="py-1 px-2 text-right font-mono font-bold text-slate-950 tabular-nums whitespace-nowrap">
                      {formatWeightValue(item.weightKg, isImperial)}
                    </td>
                    <td className="py-1 px-2 text-right font-mono text-slate-700 tabular-nums">
                      {item.sharePct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 border-t-2 border-slate-400 font-bold text-slate-950">
                  <td colSpan={3} className="py-1.5 px-2">
                    Total Verified Vehicle Kerb Weight ({weightBreakdown.items.length} Sub-Assemblies)
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                    {formatWeightValue(weightBreakdown.kerbWeightKg, isImperial)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums">100.0%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 2: OEM Tyre Comparison */}
      <section
        data-testid="pdf-report-tyre-comparison"
        className="print-flow-section print-page-break-before space-y-3"
      >
        <div className="print-section-heading flex items-baseline justify-between border-b border-slate-300 pb-1.5">
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-950">
            02. OEM Tyre Comparison ({oemTyreSuite.setupTypeLabel})
          </h3>
          <span className="font-mono text-[11px] text-slate-600">
            {oemTyreSuite.entries.length} Factory Homologated Fitments
          </span>
        </div>

        <div className="print-table-wrapper overflow-x-auto">
          <table className="print-long-table print-tyre-comparison-table w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-700">
                <th className="py-1.5 px-2 font-semibold">OEM Tyre Model &amp; Spec</th>
                <th className="py-1.5 px-2 font-semibold">Size</th>
                <th className="py-1.5 px-2 font-semibold text-right">Dry Grip</th>
                <th className="py-1.5 px-2 font-semibold text-right">Wet Grip</th>
                <th className="py-1.5 px-2 font-semibold text-right">Tread Wear</th>
                <th className="py-1.5 px-2 font-semibold text-right">Noise</th>
                <th className="py-1.5 px-2 font-semibold text-center">Fuel Grade</th>
                <th className="py-1.5 px-2 font-semibold text-right">SA Set (ZAR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {oemTyreSuite.entries.map((tyre) => (
                <tr key={tyre.id}>
                  <td className="py-1.5 px-2">
                    <div className="font-semibold text-slate-950">
                      {tyre.brand} {tyre.model} ({tyre.oemHomologationCode})
                    </div>
                    <div className="text-[10px] text-slate-600">
                      {tyre.fitmentTier} · {tyre.categoryLabel}
                    </div>
                  </td>
                  <td className="py-1.5 px-2 font-mono text-slate-800 whitespace-nowrap">
                    {tyre.sizeLabel}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono font-bold text-slate-950 tabular-nums">
                    {tyre.dryGripScore.toFixed(1)}/10
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono font-bold text-slate-950 tabular-nums">
                    {tyre.wetGripScore.toFixed(1)}/10 ({tyre.euWetGripGrade})
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono text-slate-800 tabular-nums">
                    UTQG {tyre.treadWearIndexUtqg}
                    <div className="text-[10px] text-slate-500">
                      ~{(tyre.expectedLifeKm / 1000).toFixed(0)}k km
                    </div>
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono text-slate-800 tabular-nums">
                    {tyre.passByNoiseDb} dB
                  </td>
                  <td className="py-1.5 px-2 text-center font-mono font-bold text-slate-950">
                    Class {tyre.fuelEfficiencyClass}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono font-bold text-slate-950 tabular-nums whitespace-nowrap">
                    {formatZar(tyre.replacementSetZar)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 3: 5-Year South African Market Value Trend */}
      <section
        data-testid="pdf-report-market-value-trend"
        className="print-flow-section space-y-3"
      >
        <div className="print-section-heading flex items-baseline justify-between border-b border-slate-300 pb-1.5">
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-950">
            03. 5-Year South African Market Value Trend ({marketTrend.startCalendarYear}-{marketTrend.referenceAnchorYear})
          </h3>
          <span className="font-mono text-[11px] text-slate-600">
            {marketTrend.saLiquidityTier} · 18,000 km/yr
          </span>
        </div>

        {/* Keep Summary KPI Strip + Vector Line Graph together on the same A4 page */}
        <div className="print-keep-together space-y-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded border border-slate-300 bg-slate-50 p-2">
              <div className="text-[10px] text-slate-600">Starting SA Retail</div>
              <div className="font-mono font-bold text-slate-950 tabular-nums">
                {formatZar(marketTrend.startingRetailZar)}
              </div>
            </div>
            <div className="rounded border border-slate-300 bg-slate-50 p-2">
              <div className="text-[10px] text-slate-600">Year 3 Retail ({marketTrend.year3RetentionPct}%)</div>
              <div className="font-mono font-bold text-slate-950 tabular-nums">
                {formatZar(marketTrend.year3RetailZar)}
              </div>
            </div>
            <div className="rounded border border-slate-300 bg-slate-50 p-2">
              <div className="text-[10px] text-slate-600">Year 5 Retail ({marketTrend.year5RetentionPct}%)</div>
              <div className="font-mono font-bold text-slate-950 tabular-nums">
                {formatZar(marketTrend.year5RetailZar)}
              </div>
            </div>
            <div className="rounded border border-slate-300 bg-slate-50 p-2">
              <div className="text-[10px] text-slate-600">5-Yr Depreciation</div>
              <div className="font-mono font-bold text-[#C93B2B] tabular-nums">
                -{formatZar(marketTrend.total5YearDepreciationZar)}
              </div>
            </div>
          </div>

          {/* Print-Safe Vector Line Graph */}
          <div className="print-chart-frame rounded border border-slate-300 bg-white p-2.5">
            <svg
              viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
              className="w-full h-auto"
              role="img"
              aria-label="5-year South African resale value depreciation line graph"
            >
              {chartGeometry.yTicks.map((tick) => (
                <g key={tick.value}>
                  <line
                    x1={chartGeometry.padLeft}
                    y1={tick.y}
                    x2={chartGeometry.width - chartGeometry.padRight}
                    y2={tick.y}
                    stroke="#CBD5E1"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <text
                    x={chartGeometry.padLeft - 8}
                    y={tick.y + 3}
                    textAnchor="end"
                    fontSize="9"
                    fill="#475569"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    R {Math.round(tick.value / 1000)}k
                  </text>
                </g>
              ))}

              {/* Segment Average Reference Line */}
              <polyline
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.75"
                strokeDasharray="4 3"
                points={chartGeometry.segmentPoints}
              />

              {/* Trade-in Curve */}
              <polyline
                fill="none"
                stroke="#0F172A"
                strokeWidth="1.75"
                points={chartGeometry.tradePoints}
              />

              {/* SA Retail Resale Value Curve */}
              <polyline
                fill="none"
                stroke="#C93B2B"
                strokeWidth="2.5"
                points={chartGeometry.retailPoints}
              />

              {chartGeometry.coords.map(({ point, x, yRetail }) => (
                <g key={point.calendarYear}>
                  <circle cx={x} cy={yRetail} r="3.5" fill="#C93B2B" />
                  <text
                    x={x}
                    y={chartGeometry.height - 8}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#334155"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {point.calendarYear}
                  </text>
                </g>
              ))}
            </svg>
            <div className="flex flex-wrap items-center gap-4 text-[10px] text-slate-600 mt-1 px-2">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-0.5 bg-[#C93B2B]" aria-hidden="true" />
                SA Retail Value
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-0.5 bg-slate-900" aria-hidden="true" />
                SA Trade-In Value
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-0.5 bg-slate-400" aria-hidden="true" />
                Segment Average Benchmark
              </span>
            </div>
          </div>
        </div>

        {/* Yearly Market Value Table */}
        <div className="print-table-wrapper overflow-x-auto">
          <table className="print-long-table w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-700">
                <th className="py-1.5 px-2 font-semibold">Year</th>
                <th className="py-1.5 px-2 font-semibold text-right">SA Retail Value</th>
                <th className="py-1.5 px-2 font-semibold text-right">SA Trade-In</th>
                <th className="py-1.5 px-2 font-semibold text-right">Value Retained</th>
                <th className="py-1.5 px-2 font-semibold text-right">Annual Drop</th>
                <th className="py-1.5 px-2 font-semibold">Market Milestone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {marketTrend.points.map((pt) => (
                <tr key={pt.calendarYear}>
                  <td className="py-1 px-2 font-mono font-semibold text-slate-950 whitespace-nowrap">
                    {pt.axisLabel}
                  </td>
                  <td className="py-1 px-2 text-right font-mono font-bold text-slate-950 tabular-nums whitespace-nowrap">
                    {formatZar(pt.retailValueZar)}
                  </td>
                  <td className="py-1 px-2 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap">
                    {formatZar(pt.tradeValueZar)}
                  </td>
                  <td className="py-1 px-2 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                    {pt.retentionPct.toFixed(1)}%
                  </td>
                  <td className="py-1 px-2 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap">
                    {pt.annualDepreciationZar > 0 ? `-${formatZar(pt.annualDepreciationZar)}` : ' - '}
                  </td>
                  <td className="py-1 px-2 text-slate-600">{pt.milestoneNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

