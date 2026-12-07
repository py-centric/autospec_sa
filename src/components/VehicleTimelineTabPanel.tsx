import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { CalendarRange, CheckCircle2, GitCommitHorizontal } from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import {
  DEFAULT_UNIT_SYSTEM,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';
import { formatZar } from '../utils/calculations';
import {
  getVehicleProductionTimeline,
  TimelineChartMetric,
  TimelineEventCategory,
  VehicleTimelineEventPoint,
} from '../utils/saInsuranceAndTimeline';

export interface VehicleTimelineTabPanelProps {
  vehicle: VehicleListing;
  unitSystem?: UnitSystemConfig;
}

type TimelineFilterMode = 'all' | TimelineEventCategory;

const EVENT_TYPE_META: Record<
  TimelineEventCategory,
  {
    label: string;
    shortBadge: string;
    strokeHex: string;
    fillHex: string;
    textClass: string;
  }
> = {
  'production-launch': {
    label: 'Production Launch / New Gen',
    shortBadge: 'Production Launch',
    strokeHex: '#0284C7',
    fillHex: '#0284C7',
    textClass: 'text-sky-700 dark:text-sky-400',
  },
  'model-year-update': {
    label: 'Model Year Update (MY)',
    shortBadge: 'Model Year Update',
    strokeHex: '#059669',
    fillHex: '#10B981',
    textClass: 'text-emerald-700 dark:text-emerald-400',
  },
  'major-facelift': {
    label: 'Major Facelift (LCI)',
    shortBadge: 'Major Facelift',
    strokeHex: '#C93B2B',
    fillHex: '#EF5340',
    textClass: 'text-[#C93B2B] dark:text-[#EF5340]',
  },
};

function getMetricNumericValue(
  point: VehicleTimelineEventPoint,
  metric: TimelineChartMetric,
  unitSystem: UnitSystemConfig
): number {
  if (metric === 'powerKw') {
    return unitSystem.powerUnit === 'hp'
      ? Math.round(point.powerKw * 1.34102)
      : point.powerKw;
  }
  if (metric === 'torqueNm') {
    return unitSystem.torqueUnit === 'lb-ft'
      ? Math.round(point.torqueNm * 0.737562)
      : point.torqueNm;
  }
  return point.saPriceZar;
}

function formatMetricValue(
  point: VehicleTimelineEventPoint,
  metric: TimelineChartMetric,
  unitSystem: UnitSystemConfig
): string {
  const val = getMetricNumericValue(point, metric, unitSystem);
  if (metric === 'powerKw') {
    return `${val} ${unitSystem.powerUnit === 'hp' ? 'hp' : 'kW'}`;
  }
  if (metric === 'torqueNm') {
    return `${val} ${unitSystem.torqueUnit === 'lb-ft' ? 'lb-ft' : 'Nm'}`;
  }
  return formatZar(val);
}

export function VehicleTimelineTabPanel({
  vehicle,
  unitSystem = DEFAULT_UNIT_SYSTEM,
}: VehicleTimelineTabPanelProps) {
  const timeline = useMemo(
    () => getVehicleProductionTimeline(vehicle),
    [vehicle]
  );

  const [metric, setMetric] = useState<TimelineChartMetric>('powerKw');
  const [filterMode, setFilterMode] = useState<TimelineFilterMode>('all');
  const [selectedEventId, setSelectedEventId] = useState<string>(
    () =>
      timeline.events.find((e) => e.isCurrentVehicleEra)?.id ??
      timeline.events[timeline.events.length - 1]?.id ??
      ''
  );
  const [chartWidth, setChartWidth] = useState<number>(820);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const defaultEvent =
      timeline.events.find((e) => e.isCurrentVehicleEra) ??
      timeline.events[timeline.events.length - 1];
    if (defaultEvent) {
      setSelectedEventId(defaultEvent.id);
    }
    setFilterMode('all');
  }, [vehicle.id, timeline]);

  // Responsive width observer with 2px delta guard so ResizeObserver never loops
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let prevW = Math.max(320, Math.round(el.clientWidth || 820));
    setChartWidth(prevW);

    const obs = new ResizeObserver((entries) => {
      const next = Math.max(
        320,
        Math.round(entries[0]?.contentRect.width || el.clientWidth || 820)
      );
      if (Math.abs(next - prevW) >= 2) {
        prevW = next;
        setChartWidth(next);
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const selectedEvent = useMemo(
    () =>
      timeline.events.find((e) => e.id === selectedEventId) ??
      timeline.events[timeline.events.length - 1],
    [timeline.events, selectedEventId]
  );

  const filteredEvents = useMemo(
    () =>
      filterMode === 'all'
        ? timeline.events
        : timeline.events.filter((e) => e.eventType === filterMode),
    [timeline.events, filterMode]
  );

  const statsSummary = useMemo(() => {
    const events = timeline.events;
    const first = events[0];
    const last = events[events.length - 1];
    const launchCount = events.filter(
      (e) => e.eventType === 'production-launch'
    ).length;
    const faceliftCount = events.filter(
      (e) => e.eventType === 'major-facelift'
    ).length;
    const myUpdateCount = events.filter(
      (e) => e.eventType === 'model-year-update'
    ).length;
    const powerDeltaKw =
      first && last ? Number((last.powerKw - first.powerKw).toFixed(1)) : 0;
    return {
      startYear: first?.year ?? vehicle.productionStartYear,
      endYear: last?.year ?? vehicle.productionEndYear,
      launchCount,
      faceliftCount,
      myUpdateCount,
      powerDeltaKw,
    };
  }, [timeline.events, vehicle.productionStartYear, vehicle.productionEndYear]);

  // Render D3 Line Chart of production history, model year updates, and major facelifts
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || timeline.events.length === 0) return;

    const isDark =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark');

    const width = chartWidth;
    const height = 304;
    const margin = {
      top: 42,
      right: 36,
      bottom: 44,
      left: metric === 'saPriceZar' ? 76 : 56,
    };
    const innerW = Math.max(180, width - margin.left - margin.right);
    const innerH = Math.max(140, height - margin.top - margin.bottom);

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)';
    const axisTextColor = isDark ? '#94A3B8' : '#475569';
    const lineStroke = isDark ? '#EF5340' : '#C93B2B';
    const nodeBgFill = isDark ? '#0E121A' : '#FFFFFF';

    // Subtle area gradient under the D3 trajectory line
    const defs = svg.append('defs');
    const gradId = `timeline-area-grad-${vehicle.id}`;
    const areaGrad = defs
      .append('linearGradient')
      .attr('id', gradId)
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    areaGrad
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', lineStroke)
      .attr('stop-opacity', isDark ? 0.28 : 0.18);
    areaGrad
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', lineStroke)
      .attr('stop-opacity', 0.01);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const years = timeline.events.map((d) => d.year);
    const minY = Math.min(...years);
    const maxY = Math.max(...years);
    const yearPad = Math.max(0.6, (maxY - minY) * 0.06);

    const xScale = d3
      .scaleLinear()
      .domain([minY - yearPad, maxY + yearPad])
      .range([0, innerW]);

    const values = timeline.events.map((d) =>
      getMetricNumericValue(d, metric, unitSystem)
    );
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const span = Math.max(minVal * 0.15, maxVal - minVal, 10);

    const yScale = d3
      .scaleLinear()
      .domain([Math.max(0, minVal - span * 0.25), maxVal + span * 0.28])
      .nice(5)
      .range([innerH, 0]);

    // Horizontal Y gridlines
    const yTicks = yScale.ticks(5);
    g.append('g')
      .attr('class', 'timeline-y-grid')
      .selectAll('line')
      .data(yTicks)
      .join('line')
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', gridColor)
      .attr('stroke-width', 1);

    // Current vehicle production era shaded band
    const prodStart = Math.max(minY - yearPad, vehicle.productionStartYear);
    const prodEnd = Math.min(maxY + yearPad, Math.max(vehicle.productionEndYear, vehicle.year));
    if (prodEnd >= prodStart) {
      const x0 = xScale(prodStart);
      const bandW = Math.max(12, xScale(prodEnd) - x0);
      g.append('rect')
        .attr('x', x0)
        .attr('y', 0)
        .attr('width', bandW)
        .attr('height', innerH)
        .attr('rx', 4)
        .attr('fill', isDark ? 'rgba(56, 189, 248, 0.06)' : 'rgba(2, 132, 199, 0.05)');
    }

    // Vertical dashed reference lines & labels for Major Facelifts (LCI)
    const facelifts = timeline.events.filter(
      (d) => d.eventType === 'major-facelift'
    );
    const faceliftGroup = g.append('g').attr('class', 'timeline-facelift-guides');
    facelifts.forEach((fl, idx) => {
      const cx = xScale(fl.year);
      faceliftGroup
        .append('line')
        .attr('x1', cx)
        .attr('x2', cx)
        .attr('y1', 4)
        .attr('y2', innerH)
        .attr('stroke', isDark ? 'rgba(239, 83, 64, 0.45)' : 'rgba(201, 59, 43, 0.38)')
        .attr('stroke-width', 1.25)
        .attr('stroke-dasharray', '4 3');

      faceliftGroup
        .append('text')
        .attr('x', cx)
        .attr('y', idx % 2 === 0 ? -18 : -7)
        .attr('text-anchor', 'middle')
        .attr('fill', isDark ? '#EF5340' : '#C93B2B')
        .attr('font-size', '9.5px')
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('font-weight', '700')
        .text(`FACELIFT '${String(fl.year).slice(-2)}`);
    });

    // D3 Area & Monotone Line Generators
    const areaGen = d3
      .area<VehicleTimelineEventPoint>()
      .x((d) => xScale(d.year))
      .y0(innerH)
      .y1((d) => yScale(getMetricNumericValue(d, metric, unitSystem)))
      .curve(d3.curveMonotoneX);

    const lineGen = d3
      .line<VehicleTimelineEventPoint>()
      .x((d) => xScale(d.year))
      .y((d) => yScale(getMetricNumericValue(d, metric, unitSystem)))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(timeline.events)
      .attr('fill', `url(#${gradId})`)
      .attr('d', areaGen);

    g.append('path')
      .datum(timeline.events)
      .attr('data-testid', 'timeline-d3-line-path')
      .attr('fill', 'none')
      .attr('stroke', lineStroke)
      .attr('stroke-width', 2.5)
      .attr('d', lineGen);

    // X Axis (Unique milestone years)
    const uniqueYears = Array.from(new Set(years));
    const xAxis = d3
      .axisBottom(xScale)
      .tickValues(uniqueYears)
      .tickFormat((d) => String(Math.round(Number(d))))
      .tickSizeOuter(0);

    const xAxisG = g
      .append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(xAxis);
    xAxisG.select('.domain').attr('stroke', gridColor);
    xAxisG.selectAll('.tick line').attr('stroke', gridColor);
    xAxisG
      .selectAll('text')
      .attr('fill', axisTextColor)
      .attr('font-size', '11px')
      .attr('font-family', 'JetBrains Mono, monospace');

    // Y Axis
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(5)
      .tickFormat((d) => {
        const num = Number(d);
        if (metric === 'saPriceZar') {
          return num >= 1000000
            ? `R${(num / 1000000).toFixed(1)}m`
            : `R${Math.round(num / 1000)}k`;
        }
        return `${Math.round(num)}`;
      })
      .tickSizeOuter(0);

    const yAxisG = g.append('g').call(yAxis);
    yAxisG.select('.domain').remove();
    yAxisG.selectAll('.tick line').remove();
    yAxisG
      .selectAll('text')
      .attr('fill', axisTextColor)
      .attr('font-size', '11px')
      .attr('font-family', 'JetBrains Mono, monospace');

    // Interactive Milestone Nodes (distinct shape per category: circle = launch, ring = MY update, diamond = major facelift)
    const nodesG = g.append('g').attr('class', 'timeline-d3-nodes');

    timeline.events.forEach((ev, idx) => {
      const cx = xScale(ev.year);
      const cy = yScale(getMetricNumericValue(ev, metric, unitSystem));
      const isSelected = ev.id === selectedEvent?.id;
      const matchesFilter =
        filterMode === 'all' || ev.eventType === filterMode;
      const meta = EVENT_TYPE_META[ev.eventType];

      const nodeItem = nodesG
        .append('g')
        .attr('transform', `translate(${cx},${cy})`)
        .attr('data-testid', `timeline-node-${ev.year}`)
        .style('cursor', 'pointer')
        .style('opacity', matchesFilter ? '1' : '0.32')
        .on('click', () => setSelectedEventId(ev.id))
        .on('mouseenter', () => setSelectedEventId(ev.id));

      // Invisible enlarged hit target (>= 28px) for easy pointer selection
      nodeItem
        .append('circle')
        .attr('r', 15)
        .attr('fill', 'transparent');

      if (isSelected) {
        nodeItem
          .append('circle')
          .attr('r', 12)
          .attr('fill', 'none')
          .attr('stroke', meta.strokeHex)
          .attr('stroke-width', 1.75)
          .attr('stroke-opacity', 0.55);
      }

      if (ev.eventType === 'major-facelift') {
        // Rotated diamond marker for Major Facelifts
        const size = isSelected ? 7.5 : 6;
        nodeItem
          .append('polygon')
          .attr('points', `0,${-size} ${size},0 0,${size} ${-size},0`)
          .attr('fill', meta.fillHex)
          .attr('stroke', nodeBgFill)
          .attr('stroke-width', 2);
      } else if (ev.eventType === 'model-year-update') {
        // Ring marker for Model Year Updates
        nodeItem
          .append('circle')
          .attr('r', isSelected ? 6.5 : 5.2)
          .attr('fill', nodeBgFill)
          .attr('stroke', meta.strokeHex)
          .attr('stroke-width', 2.6);
      } else {
        // Solid circle for Production Launches / New Generations
        nodeItem
          .append('circle')
          .attr('r', isSelected ? 7 : 5.8)
          .attr('fill', meta.fillHex)
          .attr('stroke', nodeBgFill)
          .attr('stroke-width', 2);
      }

      // Generation code callout - stagger below node when within 1 year of predecessor
      if (isSelected || timeline.events.length <= 7) {
        const prevEv = idx > 0 ? timeline.events[idx - 1] : null;
        const placeBelow =
          Boolean(prevEv && ev.year - prevEv.year <= 1 && idx % 2 === 1) &&
          cy < innerH - 26;
        nodeItem
          .append('text')
          .attr('y', placeBelow ? 21 : -14)
          .attr('text-anchor', 'middle')
          .attr(
            'fill',
            isSelected
              ? isDark
                ? '#FFFFFF'
                : '#0F172A'
              : axisTextColor
          )
          .attr('font-size', isSelected ? '10.5px' : '9.5px')
          .attr('font-weight', isSelected ? '700' : '500')
          .attr('font-family', 'JetBrains Mono, monospace')
          .text(ev.generationCode);
      }
    });
  }, [
    chartWidth,
    filterMode,
    metric,
    selectedEvent?.id,
    timeline.events,
    unitSystem,
    vehicle.id,
    vehicle.productionEndYear,
    vehicle.productionStartYear,
    vehicle.year,
  ]);

  const metricLabel =
    metric === 'powerKw'
      ? `Peak Output (${unitSystem.powerUnit === 'hp' ? 'hp' : 'kW'})`
      : metric === 'torqueNm'
      ? `Peak Torque (${unitSystem.torqueUnit === 'lb-ft' ? 'lb-ft' : 'Nm'})`
      : 'SA Retail Launch Price (ZAR)';

  return (
    <div
      data-testid="detail-timeline-tab-content"
      className="space-y-6"
    >
      {/* Production Lineage Summary Header */}
      <section className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <CalendarRange
                className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
                aria-hidden="true"
              />
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                {timeline.productionSpanLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{timeline.architectureLineage}</span>
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {timeline.nameplateTitle} - Production, Model Year & Facelift Timeline
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Interactive D3 trajectory mapping generation launches, running model-year specification updates, and major mid-cycle facelifts (LCI) sold in South Africa. Click or hover any milestone marker on the chart to inspect engineering changes.
            </p>
          </div>

          {/* Metric Selector for D3 Line Chart Y-Axis */}
          <div className="no-print flex flex-col sm:items-end gap-2 shrink-0">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Chart Y-Axis Metric:
            </span>
            <div
              role="group"
              aria-label="Timeline D3 chart metric"
              className="inline-flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800"
            >
              {(
                [
                  {
                    id: 'powerKw',
                    label: `Output (${unitSystem.powerUnit === 'hp' ? 'HP' : 'kW'})`,
                  },
                  {
                    id: 'torqueNm',
                    label: `Torque (${unitSystem.torqueUnit === 'lb-ft' ? 'lb-ft' : 'Nm'})`,
                  },
                  { id: 'saPriceZar', label: 'SA Launch Price' },
                ] as const
              ).map((m) => {
                const active = metric === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`timeline-metric-${m.id}`}
                    aria-pressed={active}
                    onClick={() => setMetric(m.id)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white dark:bg-[#1A2230] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Tracked SA Production Span</dt>
            <dd className="font-mono text-base font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {statsSummary.startYear} - {statsSummary.endYear}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Generation Launches</dt>
            <dd className="font-mono text-base font-bold text-sky-700 dark:text-sky-400 mt-0.5 tabular-nums">
              {statsSummary.launchCount} Launch{statsSummary.launchCount === 1 ? '' : 'es'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Major Facelifts & MY Updates</dt>
            <dd className="font-mono text-base font-bold text-[#C93B2B] dark:text-[#EF5340] mt-0.5 tabular-nums">
              {statsSummary.faceliftCount} Facelift{statsSummary.faceliftCount === 1 ? '' : 's'} ·{' '}
              {statsSummary.myUpdateCount} MY
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Lineage Output Delta</dt>
            <dd className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
              {statsSummary.powerDeltaKw >= 0 ? `+${statsSummary.powerDeltaKw}` : statsSummary.powerDeltaKw} kW
            </dd>
          </div>
        </dl>
      </section>

      {/* D3 Line Chart Container & Event Filter Bar */}
      <section className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="font-semibold text-slate-900 dark:text-white">
              D3 Trajectory: {metricLabel}
            </span>
            {/* Shape + Color Accessible Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full bg-sky-600"
                  aria-hidden="true"
                />
                <span>Production Launch</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full border-2 border-emerald-600 bg-transparent"
                  aria-hidden="true"
                />
                <span>Model Year Update</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-2.5 h-2.5 rotate-45 bg-[#C93B2B] dark:bg-[#EF5340]"
                  aria-hidden="true"
                />
                <span>Major Facelift (LCI)</span>
              </span>
            </div>
          </div>

          {/* Filter by Milestone Category */}
          <div
            role="group"
            aria-label="Filter timeline milestones"
            className="no-print inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800"
          >
            {(
              [
                { id: 'all', label: `All (${timeline.events.length})` },
                { id: 'production-launch', label: 'Launches' },
                { id: 'model-year-update', label: 'MY Updates' },
                { id: 'major-facelift', label: 'Major Facelifts' },
              ] as const
            ).map((f) => {
              const active = filterMode === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  data-testid={`timeline-filter-${f.id}`}
                  aria-pressed={active}
                  onClick={() => setFilterMode(f.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-[#1A2230] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive D3 SVG Canvas */}
        <div
          ref={containerRef}
          className="w-full rounded-lg bg-slate-50/70 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 p-2 sm:p-3"
        >
          <svg
            ref={svgRef}
            data-testid="vehicle-timeline-d3-chart"
            role="img"
            aria-label={`D3 line chart of ${vehicle.brand} ${vehicle.model} production history, model year updates, and facelifts`}
            className="w-full h-[270px] sm:h-[300px] block select-none"
          />
        </div>

        {/* Selected Milestone Inspector */}
        {selectedEvent && (
          <div
            data-testid="timeline-selected-event-card"
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {selectedEvent.year}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span
                    className={`font-semibold ${
                      EVENT_TYPE_META[selectedEvent.eventType].textClass
                    }`}
                  >
                    {EVENT_TYPE_META[selectedEvent.eventType].label}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-300">
                    {selectedEvent.generationCode}
                  </span>
                  {selectedEvent.isCurrentVehicleEra && (
                    <>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Inspected Listing Era
                      </span>
                    </>
                  )}
                </div>
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {selectedEvent.title}
                </h4>
              </div>

              <div className="font-mono text-xs text-slate-700 dark:text-slate-200 tabular-nums">
                <span className="font-bold">
                  {formatMetricValue(selectedEvent, 'powerKw', unitSystem)}
                </span>
                <span aria-hidden="true" className="mx-1.5 text-slate-400">
                  ·
                </span>
                <span>
                  {formatMetricValue(selectedEvent, 'torqueNm', unitSystem)}
                </span>
                <span aria-hidden="true" className="mx-1.5 text-slate-400">
                  ·
                </span>
                <span>{formatZar(selectedEvent.saPriceZar)}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedEvent.summary}
            </p>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1 text-xs text-slate-700 dark:text-slate-200">
              {selectedEvent.keyUpdates.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Chronological Production, Model Year & Facelift Log */}
      <section className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GitCommitHorizontal
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]"
              aria-hidden="true"
            />
            <span>
              Chronological Production & Facelift Ledger ({filteredEvents.length}{' '}
              Milestone{filteredEvents.length === 1 ? '' : 's'})
            </span>
          </h4>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Select any milestone row to highlight it on the D3 chart
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredEvents.map((ev) => {
            const active = ev.id === selectedEvent?.id;
            const meta = EVENT_TYPE_META[ev.eventType];
            return (
              <button
                key={ev.id}
                type="button"
                data-testid={`timeline-ledger-row-${ev.year}`}
                onClick={() => setSelectedEventId(ev.id)}
                className={`w-full text-left py-3 px-3 rounded-md transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  active
                    ? 'bg-slate-100/90 dark:bg-[#1A2230]'
                    : 'hover:bg-slate-50 dark:hover:bg-[#0E121A]'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                      {ev.year}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className={`font-semibold ${meta.textClass}`}>
                      {meta.shortBadge}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {ev.generationCode}
                    </span>
                  </div>
                  <div className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white">
                    {ev.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {ev.summary}
                  </p>
                </div>

                <div className="font-mono text-xs text-slate-700 dark:text-slate-200 tabular-nums shrink-0 sm:text-right">
                  <div className="font-bold">
                    {formatMetricValue(ev, 'powerKw', unitSystem)} ·{' '}
                    {formatMetricValue(ev, 'torqueNm', unitSystem)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    SA Launch: {formatZar(ev.saPriceZar)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
