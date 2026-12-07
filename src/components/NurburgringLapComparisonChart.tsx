import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { BarChart3, Trophy } from 'lucide-react';
import {
  NurburgringLapComparisonEntry,
  NurburgringLapComparisonResult,
} from '../data/saNurburgringCompetitors';

interface NurburgringLapComparisonChartProps {
  comparison: NurburgringLapComparisonResult;
  vehicleLabel: string;
}

function formatAxisTime(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = Math.round(sec - mins * 60)
    .toString()
    .padStart(2, '0');
  return `${mins}:${rem}`;
}

export function NurburgringLapComparisonChart({
  comparison,
  vehicleLabel,
}: NurburgringLapComparisonChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const selectedModelEntry = useMemo(
    () =>
      comparison.entries.find((e) => e.isSelectedModel) ?? comparison.entries[0],
    [comparison.entries]
  );
  const [focusedId, setFocusedId] = useState<string>(
    () => selectedModelEntry?.id ?? ''
  );

  useEffect(() => {
    setFocusedId(selectedModelEntry?.id ?? '');
  }, [selectedModelEntry?.id]);

  const focusedEntry: NurburgringLapComparisonEntry | undefined =
    comparison.entries.find((e) => e.id === focusedId) ?? selectedModelEntry;

  const width = 680;
  const height = 278;
  const padLeft = 58;
  const padRight = 24;
  const padTop = 44;
  const padBottom = 60;

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || comparison.entries.length === 0) return;

    const isDark = document.documentElement.classList.contains('dark');
    const axisColor = isDark ? '#94A3B8' : '#64748B';
    const gridColor = isDark ? '#1E293B' : '#E2E8F0';
    const labelColor = isDark ? '#F8FAFC' : '#0F172A';
    const selectedFill = isDark ? '#EF5340' : '#C93B2B';
    const fasterRivalFill = isDark ? '#34D399' : '#059669';
    const slowerRivalFill = isDark ? '#475569' : '#94A3B8';
    const focusedStroke = isDark ? '#FFFFFF' : '#0F172A';

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const times = comparison.entries.map((e) => e.lapTimeSec);
    const minSec = Math.min(...times);
    const maxSec = Math.max(...times);
    const spread = Math.max(8, maxSec - minSec);
    // Zoomed Y-axis baseline so 2-15s Nürburgring pace gaps are visually clear
    const yMin = Math.max(0, Math.floor((minSec - Math.max(4, spread * 0.35)) / 5) * 5);
    const yMax = Math.ceil((maxSec + Math.max(4, spread * 0.25)) / 5) * 5;

    const xScale = d3
      .scaleBand<string>()
      .domain(comparison.entries.map((e) => e.id))
      .range([padLeft, width - padRight])
      .padding(0.32);

    const yScale = d3
      .scaleLinear()
      .domain([yMin, yMax])
      .range([height - padBottom, padTop]);

    // Horizontal gridlines
    const yTicks = yScale.ticks(5);
    svg
      .append('g')
      .attr('class', 'd3-nurb-grid')
      .selectAll('line')
      .data(yTicks)
      .join('line')
      .attr('x1', padLeft)
      .attr('x2', width - padRight)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', gridColor)
      .attr('stroke-dasharray', '3 3')
      .attr('stroke-width', 1);

    // Selected model horizontal benchmark reference line
    if (selectedModelEntry) {
      const refY = yScale(selectedModelEntry.lapTimeSec);
      svg
        .append('line')
        .attr('x1', padLeft)
        .attr('x2', width - padRight)
        .attr('y1', refY)
        .attr('y2', refY)
        .attr('stroke', selectedFill)
        .attr('stroke-width', 1.4)
        .attr('stroke-dasharray', '5 4')
        .attr('stroke-opacity', 0.8);
    }

    // Y-Axis (Lap Time M:SS)
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(5)
      .tickSize(0)
      .tickFormat((d) => formatAxisTime(Number(d)));

    const yAxisG = svg
      .append('g')
      .attr('transform', `translate(${padLeft},0)`)
      .call(yAxis);
    yAxisG.select('.domain').remove();
    yAxisG
      .selectAll('text')
      .attr('dx', '-6')
      .attr('fill', axisColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '10px');

    // X-Axis baseline
    svg
      .append('line')
      .attr('x1', padLeft)
      .attr('x2', width - padRight)
      .attr('y1', height - padBottom)
      .attr('y2', height - padBottom)
      .attr('stroke', gridColor)
      .attr('stroke-width', 1.2);

    // Y-axis header note
    svg
      .append('text')
      .attr('x', padLeft)
      .attr('y', 16)
      .attr('text-anchor', 'start')
      .attr('fill', axisColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .text('Lap Time (M:SS) · Shorter Bar = Faster Lap');

    // Side-by-side D3 Bars
    const barsG = svg.append('g').attr('class', 'd3-nurb-bars');
    const barGroups = barsG
      .selectAll<SVGGElement, NurburgringLapComparisonEntry>('g.nurb-bar-group')
      .data(comparison.entries)
      .join('g')
      .attr('class', 'nurb-bar-group')
      .attr('data-entry-id', (d) => d.id)
      .style('cursor', 'pointer')
      .on('click', (_, d) => setFocusedId(d.id))
      .on('mouseenter', (_, d) => setFocusedId(d.id));

    barGroups
      .append('rect')
      .attr('x', (d) => xScale(d.id) ?? padLeft)
      .attr('y', (d) => yScale(d.lapTimeSec))
      .attr('width', xScale.bandwidth())
      .attr('height', (d) =>
        Math.max(12, height - padBottom - yScale(d.lapTimeSec))
      )
      .attr('rx', 5)
      .attr('fill', (d) => {
        if (d.isSelectedModel) return selectedFill;
        return d.deltaVsSelectedSec < 0 ? fasterRivalFill : slowerRivalFill;
      })
      .attr('fill-opacity', (d) => (d.id === focusedId ? 1 : 0.82))
      .attr('stroke', (d) =>
        d.id === focusedId ? focusedStroke : 'transparent'
      )
      .attr('stroke-width', (d) => (d.id === focusedId ? 2 : 0));

    // Lap time value cleanly above each bar
    barGroups
      .append('text')
      .attr('x', (d) => (xScale(d.id) ?? padLeft) + xScale.bandwidth() / 2)
      .attr('y', (d) => yScale(d.lapTimeSec) - 18)
      .attr('text-anchor', 'middle')
      .attr('fill', labelColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '11.5px')
      .attr('font-weight', '700')
      .text((d) => d.lapTime);

    // Delta vs Selected Model badge text right beneath lap time
    barGroups
      .append('text')
      .attr('x', (d) => (xScale(d.id) ?? padLeft) + xScale.bandwidth() / 2)
      .attr('y', (d) => yScale(d.lapTimeSec) - 5)
      .attr('text-anchor', 'middle')
      .attr('fill', (d) => {
        if (d.isSelectedModel) return selectedFill;
        return d.deltaVsSelectedSec < 0 ? fasterRivalFill : axisColor;
      })
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '9.5px')
      .attr('font-weight', '700')
      .text((d) => {
        if (d.isSelectedModel) return 'SELECTED';
        const sign = d.deltaVsSelectedSec > 0 ? '+' : '';
        return `${sign}${d.deltaVsSelectedSec.toFixed(2)}s`;
      });

    // Rank badge inside bar bottom
    barGroups
      .append('text')
      .attr('x', (d) => (xScale(d.id) ?? padLeft) + xScale.bandwidth() / 2)
      .attr('y', height - padBottom - 8)
      .attr('text-anchor', 'middle')
      .attr('fill', '#FFFFFF')
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .text((d) => `#${d.rank}`);

    // Model label + kW below X-axis
    barGroups
      .append('text')
      .attr('x', (d) => (xScale(d.id) ?? padLeft) + xScale.bandwidth() / 2)
      .attr('y', height - padBottom + 18)
      .attr('text-anchor', 'middle')
      .attr('fill', (d) => (d.isSelectedModel ? selectedFill : labelColor))
      .attr('font-family', 'system-ui, -apple-system, sans-serif')
      .attr('font-size', '11px')
      .attr('font-weight', (d) => (d.isSelectedModel ? '700' : '600'))
      .text((d) => d.shortLabel);

    barGroups
      .append('text')
      .attr('x', (d) => (xScale(d.id) ?? padLeft) + xScale.bandwidth() / 2)
      .attr('y', height - padBottom + 33)
      .attr('text-anchor', 'middle')
      .attr('fill', axisColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '9.5px')
      .text((d) => `${d.powerKw} kW · ${d.year}`);
  }, [comparison.entries, focusedId, selectedModelEntry]);

  return (
    <div
      data-testid="nurb-lap-comparison-panel"
      className="space-y-4"
    >
      {/* Header & Ranking Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Class Position vs. Top 3 Rivals
          </div>
          <div className="font-mono text-lg font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-0.5">
            #{comparison.selectedRank} of {comparison.entries.length}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
            {comparison.segmentLabel}
          </div>
        </div>

        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Fastest in Group
          </div>
          <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
            {comparison.fastestEntry.lapTime}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
            {comparison.fastestEntry.modelName}
          </div>
        </div>

        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Spread Across Top 4 Field
          </div>
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {(
              comparison.slowestEntry.lapTimeSec -
              comparison.fastestEntry.lapTimeSec
            ).toFixed(2)}
            s
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300">
            Hover or click any bar to inspect specs
          </div>
        </div>
      </div>

      {/* Interactive Side-by-Side D3.js Comparison Chart */}
      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <BarChart3
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]"
              aria-hidden="true"
            />
            <span className="font-semibold text-slate-900 dark:text-white">
              Side-by-Side D3.js Lap Comparison: {vehicleLabel} vs. Top 3 Direct Competitors
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#C93B2B] dark:bg-[#EF5340] inline-block" />
              Selected Model
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-400 inline-block" />
              Faster Rival
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-400 dark:bg-slate-600 inline-block" />
              Slower Rival
            </span>
          </div>
        </div>

        <svg
          ref={svgRef}
          data-testid="nurb-lap-comparison-chart"
          data-renderer="d3"
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          role="img"
          aria-label={`D3 side-by-side Nürburgring lap time chart comparing ${vehicleLabel} against its top 3 direct competitors`}
        />

        {/* Focused Competitor Telemetry Callout */}
        {focusedEntry && (
          <div
            data-testid="nurb-lap-comparison-focused"
            className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Trophy
                  className={`w-3.5 h-3.5 ${
                    focusedEntry.isSelectedModel
                      ? 'text-[#C93B2B] dark:text-[#EF5340]'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-bold text-slate-900 dark:text-white">
                  #{focusedEntry.rank} {focusedEntry.modelName} ({focusedEntry.year})
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {focusedEntry.segment}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                {focusedEntry.powerKw} kW · {focusedEntry.drivetrain} · Tyre:{' '}
                <span className="font-medium text-slate-800 dark:text-slate-100">
                  {focusedEntry.tyreCompound}
                </span>
              </div>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {focusedEntry.lapTime}
              </div>
              <div
                className={`text-[11px] font-semibold ${
                  focusedEntry.isSelectedModel
                    ? 'text-[#C93B2B] dark:text-[#EF5340]'
                    : focusedEntry.deltaVsSelectedSec < 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {focusedEntry.deltaLabel}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Structured Side-by-Side Comparison Table */}
      <div className="overflow-x-auto bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-[11px] text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-3 font-semibold">Rank</th>
              <th className="py-2.5 px-3 font-semibold">Model & Spec</th>
              <th className="py-2.5 px-3 font-semibold">Output & Drivetrain</th>
              <th className="py-2.5 px-3 font-semibold">Homologated Tyre</th>
              <th className="py-2.5 px-3 font-semibold text-right">Official Lap</th>
              <th className="py-2.5 px-3 font-semibold text-right">Delta vs. Selected</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {comparison.entries.map((entry) => (
              <tr
                key={entry.id}
                onClick={() => setFocusedId(entry.id)}
                className={`cursor-pointer transition-colors ${
                  entry.isSelectedModel
                    ? 'bg-[#C93B2B]/5 dark:bg-[#EF5340]/10 font-semibold'
                    : entry.id === focusedId
                    ? 'bg-slate-50 dark:bg-slate-800/40'
                    : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/25'
                }`}
              >
                <td className="py-2.5 px-3 font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  #{entry.rank}
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>{entry.modelName}</span>
                    {entry.isSelectedModel && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#C93B2B] dark:bg-[#EF5340] text-white">
                        SELECTED
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {entry.year} · {entry.segment}
                  </div>
                </td>
                <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {entry.powerKw} kW
                  </span>{' '}
                  · {entry.drivetrain}
                </td>
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                  {entry.tyreCompound}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {entry.lapTime}
                </td>
                <td
                  className={`py-2.5 px-3 text-right font-mono font-semibold tabular-nums ${
                    entry.isSelectedModel
                      ? 'text-[#C93B2B] dark:text-[#EF5340]'
                      : entry.deltaVsSelectedSec < 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {entry.deltaLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
