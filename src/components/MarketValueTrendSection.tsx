import { useId, useMemo, useState } from 'react';
import * as d3 from 'd3';
import { TrendingDown } from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { formatZar } from '../utils/calculations';
import {
  buildFiveYearMarketValueTrend,
  MarketTrendAnnualMileagePreset,
  MarketValueTrendPoint,
} from '../utils/oemTyreAndMarketTrend';

interface MarketValueTrendSectionProps {
  vehicle: VehicleListing;
  activeTrimId?: string;
}

type TrendAxisMode = 'zar' | 'pct';

const MILEAGE_PRESETS: MarketTrendAnnualMileagePreset[] = [12000, 18000, 25000];

function formatCompactZarAxis(val: number): string {
  if (val >= 1_000_000) {
    return `R ${(val / 1_000_000).toFixed(2)}m`;
  }
  return `R ${Math.round(val / 1000)}k`;
}

export function MarketValueTrendSection({
  vehicle,
  activeTrimId,
}: MarketValueTrendSectionProps) {
  const [annualMileageKm, setAnnualMileageKm] =
    useState<MarketTrendAnnualMileagePreset>(18000);
  const [axisMode, setAxisMode] = useState<TrendAxisMode>('zar');
  const [selectedYearOffset, setSelectedYearOffset] = useState<number>(5);
  const areaGradId = useId();

  const trend = useMemo(
    () =>
      buildFiveYearMarketValueTrend(vehicle, {
        activeTrimId,
        annualMileageKm,
        referenceEndYear: 2026,
      }),
    [vehicle, activeTrimId, annualMileageKm]
  );

  const isMotorbike = vehicle.category === 'motorbike';
  const activePoint: MarketValueTrendPoint =
    trend.points[selectedYearOffset] ?? trend.points[trend.points.length - 1];

  // D3 Linear Scales & Monotone Curve Generators for 5-Year Depreciation Chart
  const chartGeometry = useMemo(() => {
    const width = 760;
    const height = 268;
    const margin = { top: 22, right: 46, bottom: 38, left: axisMode === 'zar' ? 76 : 56 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const xScale = d3
      .scaleLinear()
      .domain([trend.startCalendarYear, trend.referenceAnchorYear])
      .range([0, innerW]);

    const getVal = (
      pt: MarketValueTrendPoint,
      series: 'retail' | 'trade' | 'segment'
    ) => {
      if (axisMode === 'pct') {
        if (series === 'retail') return pt.retentionPct;
        if (series === 'trade') return pt.tradeRetentionPct;
        return pt.segmentAvgRetentionPct;
      }
      if (series === 'retail') return pt.retailValueZar;
      if (series === 'trade') return pt.tradeValueZar;
      return pt.segmentAvgRetailZar;
    };

    const allVals = trend.points.flatMap((pt) => [
      getVal(pt, 'retail'),
      getVal(pt, 'trade'),
      getVal(pt, 'segment'),
    ]);

    const minVal = Math.min(...allVals);
    const maxVal = Math.max(...allVals);
    const pad = Math.max(axisMode === 'pct' ? 6 : maxVal * 0.06, (maxVal - minVal) * 0.16);

    const yScale = d3
      .scaleLinear()
      .domain([
        axisMode === 'pct' ? Math.max(20, Math.floor((minVal - pad) / 5) * 5) : Math.max(0, minVal - pad),
        axisMode === 'pct' ? 104 : maxVal + pad * 0.5,
      ])
      .nice(5)
      .range([innerH, 0]);

    const retailLine =
      d3
        .line<MarketValueTrendPoint>()
        .x((d) => xScale(d.calendarYear))
        .y((d) => yScale(getVal(d, 'retail')))
        .curve(d3.curveMonotoneX)(trend.points) ?? '';

    const retailArea =
      d3
        .area<MarketValueTrendPoint>()
        .x((d) => xScale(d.calendarYear))
        .y0(innerH)
        .y1((d) => yScale(getVal(d, 'retail')))
        .curve(d3.curveMonotoneX)(trend.points) ?? '';

    const segmentLine =
      d3
        .line<MarketValueTrendPoint>()
        .x((d) => xScale(d.calendarYear))
        .y((d) => yScale(getVal(d, 'segment')))
        .curve(d3.curveMonotoneX)(trend.points) ?? '';

    const tradeLine =
      d3
        .line<MarketValueTrendPoint>()
        .x((d) => xScale(d.calendarYear))
        .y((d) => yScale(getVal(d, 'trade')))
        .curve(d3.curveMonotoneX)(trend.points) ?? '';

    const yTicks = yScale.ticks(5).map((t) => ({
      value: t,
      y: yScale(t),
      label: axisMode === 'pct' ? `${Math.round(t)}%` : formatCompactZarAxis(t),
    }));

    const nodes = trend.points.map((pt) => ({
      pt,
      x: xScale(pt.calendarYear),
      yRetail: yScale(getVal(pt, 'retail')),
      ySegment: yScale(getVal(pt, 'segment')),
      yTrade: yScale(getVal(pt, 'trade')),
    }));

    return {
      width,
      height,
      margin,
      innerW,
      innerH,
      retailLine,
      retailArea,
      segmentLine,
      tradeLine,
      yTicks,
      nodes,
    };
  }, [axisMode, trend]);

  const segmentDeltaPositive = trend.retentionDeltaVsSegmentPct >= 0;

  return (
    <section
      data-testid="market-value-trend-section"
      aria-labelledby={`market-value-trend-heading-${vehicle.id}`}
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-5"
    >
      {/* Header + Interactive Mileage & Axis Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1 flex-1 min-w-[280px] max-w-xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              {trend.startCalendarYear}-{trend.referenceAnchorYear} SA Resale Data
            </span>
            <span aria-hidden="true">·</span>
            <span>{trend.saLiquidityTier}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              5-Yr Retention {trend.year5RetentionPct.toFixed(1)}%
            </span>
          </div>

          <h3
            id={`market-value-trend-heading-${vehicle.id}`}
            className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
          >
            <TrendingDown
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
              aria-hidden="true"
            />
            <span>
              Market Value Trend - 5-Year SA Depreciation ({trend.startCalendarYear}-{trend.referenceAnchorYear})
            </span>
          </h3>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            {trend.methodologyNote}
          </p>
        </div>

        {/* Controls: Annual Mileage + Y-Axis Mode */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Select annual South African mileage"
            className="inline-flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0E121A]"
          >
            {MILEAGE_PRESETS.map((km) => {
              const displayKm = isMotorbike ? Math.round(km * 0.5) : km;
              const isActive = annualMileageKm === km;
              return (
                <button
                  key={km}
                  type="button"
                  data-testid={`market-trend-km-${km}`}
                  aria-pressed={isActive}
                  onClick={() => setAnnualMileageKm(km)}
                  className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    isActive
                      ? 'bg-white dark:bg-[#1A2130] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {(displayKm / 1000).toFixed(0)}k km/yr
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Toggle market value chart Y-axis"
            className="inline-flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0E121A]"
          >
            <button
              type="button"
              data-testid="market-trend-axis-zar"
              aria-pressed={axisMode === 'zar'}
              onClick={() => setAxisMode('zar')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                axisMode === 'zar'
                  ? 'bg-white dark:bg-[#1A2130] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Value (ZAR)
            </button>
            <button
              type="button"
              data-testid="market-trend-axis-pct"
              aria-pressed={axisMode === 'pct'}
              onClick={() => setAxisMode('pct')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                axisMode === 'pct'
                  ? 'bg-white dark:bg-[#1A2130] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Retention (%)
            </button>
          </div>
        </div>
      </div>

      {/* 4-Column 5-Year Depreciation KPI Strip */}
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-4 border-b border-slate-200 dark:border-slate-800 text-xs">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">
            Baseline List ({trend.startCalendarYear} / Yr 0)
          </dt>
          <dd
            data-testid="market-trend-starting-zar"
            className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
          >
            {formatZar(trend.startingRetailZar)}
          </dd>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {trend.activeTrimName}
          </div>
        </div>

        <div>
          <dt className="text-slate-500 dark:text-slate-400">
            3-Year SA Retail ({trend.startCalendarYear + 3})
          </dt>
          <dd className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {formatZar(trend.year3RetailZar)}
          </dd>
          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {trend.year3RetentionPct.toFixed(1)}% retained
          </div>
        </div>

        <div>
          <dt className="text-slate-500 dark:text-slate-400">
            5-Year SA Retail ({trend.referenceAnchorYear})
          </dt>
          <dd
            data-testid="market-trend-year5-zar"
            className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
          >
            {formatZar(trend.year5RetailZar)}
          </dd>
          <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
            {trend.year5RetentionPct.toFixed(1)}% · Trade {formatZar(trend.year5TradeZar)}
          </div>
        </div>

        <div>
          <dt className="text-slate-500 dark:text-slate-400">
            5-Year Cumulative Loss
          </dt>
          <dd
            data-testid="market-trend-5yr-loss-zar"
            className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
          >
            -{formatZar(trend.total5YearDepreciationZar)}
          </dd>
          <div
            className={`font-mono text-[11px] font-semibold tabular-nums ${
              segmentDeltaPositive
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            ~{formatZar(trend.avgMonthlyDepreciationZar)}/mo ·{' '}
            {segmentDeltaPositive ? '+' : ''}
            {trend.retentionDeltaVsSegmentPct.toFixed(1)}% vs {vehicle.bodyStyle} avg
          </div>
        </div>
      </dl>

      {/* Legend + D3 Multi-Series Depreciation Line Graph */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600 dark:text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block w-4 h-0.5 bg-[#C93B2B] dark:bg-[#EF5340]"
              />
              <span>
                <strong className="text-slate-900 dark:text-white">
                  {vehicle.brand} {vehicle.model}
                </strong>{' '}
                SA Retail Book
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block w-4 border-t-2 border-dashed border-slate-500 dark:border-slate-400"
              />
              <span>{vehicle.bodyStyle} SA Class Average</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block w-4 border-t-2 border-dotted border-sky-600 dark:border-sky-400"
              />
              <span>SA Dealer Trade-In Book</span>
            </span>
          </div>

          <span className="text-slate-500 dark:text-slate-400">
            Click any year node ({trend.startCalendarYear}-{trend.referenceAnchorYear}) to inspect valuation
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            data-testid="market-value-trend-chart"
            viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
            role="img"
            aria-label={`5-year South African depreciation line graph for ${vehicle.brand} ${vehicle.model} from ${trend.startCalendarYear} to ${trend.referenceAnchorYear}, retaining ${trend.year5RetentionPct.toFixed(1)}% (${formatZar(trend.year5RetailZar)}) at Year 5`}
            className="w-full h-auto min-w-[540px] rounded-md bg-slate-50/70 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 select-none"
          >
            <defs>
              <linearGradient id={areaGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#C93B2B" stopOpacity="0.20" />
                <stop offset="100%" stopColor="#C93B2B" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            <g
              transform={`translate(${chartGeometry.margin.left},${chartGeometry.margin.top})`}
            >
              {/* Horizontal Y Gridlines & Labels */}
              {chartGeometry.yTicks.map((tick) => (
                <g key={tick.value}>
                  <line
                    x1={0}
                    x2={chartGeometry.innerW}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeWidth={1}
                  />
                  <text
                    x={-10}
                    y={tick.y + 3.5}
                    textAnchor="end"
                    className="fill-slate-500 dark:fill-slate-400 text-[10.5px] font-mono tabular-nums"
                  >
                    {tick.label}
                  </text>
                </g>
              ))}

              {/* Active Selected Year Vertical Guide Line */}
              {chartGeometry.nodes[selectedYearOffset] && (
                <line
                  x1={chartGeometry.nodes[selectedYearOffset].x}
                  x2={chartGeometry.nodes[selectedYearOffset].x}
                  y1={0}
                  y2={chartGeometry.innerH}
                  stroke="currentColor"
                  className="text-slate-300 dark:text-slate-700"
                  strokeWidth={1.2}
                  strokeDasharray="3 3"
                />
              )}

              {/* Retail Area Fill */}
              <path d={chartGeometry.retailArea} fill={`url(#${areaGradId})`} />

              {/* SA Segment Average Dashed Line */}
              <path
                data-testid="market-trend-segment-line"
                d={chartGeometry.segmentLine}
                fill="none"
                stroke="currentColor"
                className="text-slate-400 dark:text-slate-500"
                strokeWidth={1.8}
                strokeDasharray="6 4"
              />

              {/* SA Dealer Trade-In Dotted Line */}
              <path
                data-testid="market-trend-trade-line"
                d={chartGeometry.tradeLine}
                fill="none"
                stroke="#0284C7"
                strokeWidth={1.8}
                strokeDasharray="2.5 3.5"
              />

              {/* Primary Vehicle SA Retail Market Value Line */}
              <path
                data-testid="market-trend-retail-line"
                d={chartGeometry.retailLine}
                fill="none"
                stroke="#C93B2B"
                strokeWidth={2.6}
              />

              {/* Interactive Year Nodes & X-Axis Labels */}
              {chartGeometry.nodes.map(({ pt, x, yRetail, yTrade }) => {
                const isSelected = pt.yearOffset === selectedYearOffset;
                return (
                  <g key={pt.calendarYear}>
                    {/* X-Axis Year Tick Label */}
                    <text
                      x={x}
                      y={chartGeometry.innerH + 22}
                      textAnchor="middle"
                      className={`text-[10.5px] font-mono tabular-nums ${
                        isSelected
                          ? 'fill-slate-900 dark:fill-white font-bold'
                          : 'fill-slate-500 dark:fill-slate-400'
                      }`}
                    >
                      {pt.axisLabel}
                    </text>

                    {/* Trade Node Dot */}
                    <circle
                      cx={x}
                      cy={yTrade}
                      r={2.8}
                      className="fill-sky-600 dark:fill-sky-400"
                    />

                    {/* Value Callout Above Active Node */}
                    {isSelected && (
                      <text
                        x={
                          pt.yearOffset === 0
                            ? x + 6
                            : pt.yearOffset === 5
                            ? x - 6
                            : x
                        }
                        y={Math.max(12, yRetail - 11)}
                        textAnchor={
                          pt.yearOffset === 0
                            ? 'start'
                            : pt.yearOffset === 5
                            ? 'end'
                            : 'middle'
                        }
                        className="fill-slate-900 dark:fill-white text-[10.5px] font-mono font-bold tabular-nums"
                      >
                        {axisMode === 'pct'
                          ? `${pt.retentionPct.toFixed(1)}%`
                          : formatCompactZarAxis(pt.retailValueZar)}
                      </text>
                    )}

                    {/* Clickable Retail Data Point */}
                    <g
                      role="button"
                      tabIndex={0}
                      data-testid={`market-trend-node-${pt.yearOffset}`}
                      aria-label={`Inspect ${pt.calendarYear} (Year ${pt.yearOffset}): Retail ${formatZar(pt.retailValueZar)} (${pt.retentionPct.toFixed(1)}% retained)`}
                      onClick={() => setSelectedYearOffset(pt.yearOffset)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedYearOffset(pt.yearOffset);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      <circle cx={x} cy={yRetail} r={13} fill="transparent" />
                      <circle
                        cx={x}
                        cy={yRetail}
                        r={isSelected ? 5.5 : 4}
                        className="fill-[#C93B2B] dark:fill-[#EF5340] stroke-white dark:stroke-[#0E121A]"
                        strokeWidth={2}
                      />
                    </g>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Selected Year Inspection Readout */}
        <div
          data-testid="market-trend-selected-year-summary"
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-2 text-xs"
        >
          <div className="md:col-span-5 space-y-0.5">
            <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
              {activePoint.calendarYear} · Year {activePoint.yearOffset} (
              {activePoint.cumulativeMileageKm.toLocaleString()} km est.)
            </div>
            <div className="text-slate-600 dark:text-slate-300">
              {activePoint.milestoneNote}
            </div>
          </div>

          <dl className="md:col-span-7 grid grid-cols-3 gap-3 md:border-l md:border-slate-200 md:dark:border-slate-800 md:pl-4">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">SA Retail Value</dt>
              <dd className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {formatZar(activePoint.retailValueZar)} ({activePoint.retentionPct.toFixed(1)}%)
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">SA Trade-In Book</dt>
              <dd className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums mt-0.5">
                {formatZar(activePoint.tradeValueZar)} ({activePoint.tradeRetentionPct.toFixed(1)}%)
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Annual Step Drop</dt>
              <dd className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums mt-0.5">
                {activePoint.yearOffset === 0
                  ? 'Baseline (0%)'
                  : `-${formatZar(activePoint.annualDepreciationZar)}/yr`}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* SA Market Drivers Commentary */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-1.5 text-xs">
        <div className="font-semibold text-slate-900 dark:text-white">
          South African Secondary Market Resale Drivers
        </div>
        <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
          {trend.saMarketDrivers.map((driver) => (
            <li key={driver}>{driver}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
