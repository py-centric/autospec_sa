import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Disc, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { TrimTyreComparisonProfile, VehicleListing } from '../types/vehicle';
import {
  computeFactoryVsAftermarketTyreRadar,
  TyreRadarAxisKey,
} from '../data/saCircuitVisualLibrary';
import { formatZar } from '../utils/calculations';

interface TireGripLongevityRadarChartProps {
  vehicle: VehicleListing;
  trimTyreProfile: TrimTyreComparisonProfile;
  trimName?: string;
}

export function TireGripLongevityRadarChart({
  vehicle,
  trimTyreProfile,
  trimName,
}: TireGripLongevityRadarChartProps) {
  const [selectedAftermarketId, setSelectedAftermarketId] = useState<string | null>(null);
  const [hoveredAxisKey, setHoveredAxisKey] = useState<TyreRadarAxisKey | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const radarComparison = useMemo(
    () =>
      computeFactoryVsAftermarketTyreRadar(
        vehicle,
        trimTyreProfile,
        selectedAftermarketId
      ),
    [vehicle, trimTyreProfile, selectedAftermarketId]
  );

  // Reset selected aftermarket ID when trim profile changes
  useEffect(() => {
    setSelectedAftermarketId(null);
    setHoveredAxisKey(null);
  }, [trimTyreProfile.trimId]);

  const { factoryTyre, aftermarketTyre, aftermarketOptions, axes } = radarComparison;

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const width = 440;
    const height = 360;
    const centerX = width / 2;
    const centerY = height / 2 + 4;
    const maxRadius = 118;
    const levels = [2, 4, 6, 8, 10];
    const totalAxes = axes.length;
    const angleSlice = (Math.PI * 2) / totalAxes;

    const rScale = d3.scaleLinear().domain([0, 10]).range([0, maxRadius]);

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${centerX}, ${centerY})`);

    // 1. Concentric hexagonal grid rings using d3.lineRadial
    const ringGenerator = d3
      .lineRadial<number>()
      .angle((_, i) => i * angleSlice)
      .radius((d) => rScale(d))
      .curve(d3.curveLinearClosed);

    levels.forEach((level) => {
      const levelPoints = axes.map(() => level);
      g.append('path')
        .datum(levelPoints)
        .attr('d', ringGenerator)
        .attr('fill', level === 10 ? 'rgba(148, 163, 184, 0.04)' : 'none')
        .attr('stroke', 'currentColor')
        .attr('stroke-opacity', level === 10 ? 0.28 : 0.16)
        .attr('stroke-width', level === 10 ? 1.25 : 1)
        .attr('stroke-dasharray', level < 10 ? '2,2' : 'none')
        .attr('class', 'text-slate-400 dark:text-slate-600');

      g.append('text')
        .attr('x', 4)
        .attr('y', -rScale(level) + 3)
        .attr('font-size', '9px')
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('fill', 'currentColor')
        .attr('class', 'text-slate-400 dark:text-slate-500')
        .text(`${level}`);
    });

    // 2. Radial axis spokes & labels
    axes.forEach((axis, i) => {
      const angle = i * angleSlice - Math.PI / 2;
      const lineX = Math.cos(angle) * maxRadius;
      const lineY = Math.sin(angle) * maxRadius;

      g.append('line')
        .attr('x1', 0)
        .attr('y1', 0)
        .attr('x2', lineX)
        .attr('y2', lineY)
        .attr('stroke', 'currentColor')
        .attr('stroke-opacity', 0.25)
        .attr('stroke-width', 1)
        .attr('class', 'text-slate-400 dark:text-slate-600');

      const labelRadius = maxRadius + 26;
      const labelX = Math.cos(angle) * labelRadius;
      const labelY = Math.sin(angle) * labelRadius;

      const textAnchor =
        Math.abs(labelX) < 12 ? 'middle' : labelX > 0 ? 'start' : 'end';

      const labelGroup = g
        .append('g')
        .attr('transform', `translate(${labelX}, ${labelY})`)
        .style('cursor', 'pointer')
        .on('mouseenter', () => setHoveredAxisKey(axis.key))
        .on('mouseleave', () => setHoveredAxisKey(null));

      labelGroup
        .append('text')
        .attr('text-anchor', textAnchor)
        .attr('dy', '-0.15em')
        .attr('font-size', '10.5px')
        .attr('font-weight', '700')
        .attr('fill', 'currentColor')
        .attr(
          'class',
          axis.category === 'Grip & Handling'
            ? 'text-slate-800 dark:text-slate-100'
            : 'text-emerald-800 dark:text-emerald-300'
        )
        .text(axis.shortLabel);

      const sign = axis.delta > 0 ? '+' : '';
      labelGroup
        .append('text')
        .attr('text-anchor', textAnchor)
        .attr('dy', '1.05em')
        .attr('font-size', '9.5px')
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('fill', 'currentColor')
        .attr(
          'class',
          axis.delta > 0
            ? 'text-emerald-600 dark:text-emerald-400'
            : axis.delta < 0
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-slate-500 dark:text-slate-400'
        )
        .text(
          `${axis.factoryScore.toFixed(1)} → ${axis.aftermarketScore.toFixed(1)} (${sign}${axis.delta.toFixed(1)})`
        );
    });

    // 3. Radial polygon generator for Factory vs Aftermarket series
    const radarPolygon = d3
      .lineRadial<number>()
      .angle((_, i) => i * angleSlice)
      .radius((d) => rScale(d))
      .curve(d3.curveLinearClosed);

    const factoryValues = axes.map((a) => a.factoryScore);
    const aftermarketValues = axes.map((a) => a.aftermarketScore);

    // Factory Fitment Polygon (Standard OEM)
    g.append('path')
      .datum(factoryValues)
      .attr('data-testid', 'radar-polygon-factory')
      .attr('data-series-id', 'factory-tyre-radar')
      .attr('d', radarPolygon)
      .attr('fill', 'rgba(59, 130, 246, 0.16)')
      .attr('stroke', '#3B82F6')
      .attr('stroke-width', 2.25)
      .attr('stroke-dasharray', '4,2');

    // Aftermarket Performance Polygon (Optional Upgrade)
    g.append('path')
      .datum(aftermarketValues)
      .attr('data-testid', 'radar-polygon-aftermarket')
      .attr('data-series-id', 'aftermarket-tyre-radar')
      .attr('d', radarPolygon)
      .attr('fill', 'rgba(201, 59, 43, 0.22)')
      .attr('stroke', '#C93B2B')
      .attr('stroke-width', 2.5);

    // 4. Vertex nodes for Factory & Aftermarket
    axes.forEach((axis, i) => {
      const angle = i * angleSlice - Math.PI / 2;

      const fx = Math.cos(angle) * rScale(axis.factoryScore);
      const fy = Math.sin(angle) * rScale(axis.factoryScore);
      g.append('circle')
        .attr('cx', fx)
        .attr('cy', fy)
        .attr('r', 4)
        .attr('fill', '#3B82F6')
        .attr('stroke', '#0F172A')
        .attr('stroke-width', 1.25)
        .attr('data-testid', `radar-vertex-factory-${axis.key}`)
        .style('cursor', 'pointer')
        .on('mouseenter', () => setHoveredAxisKey(axis.key))
        .on('mouseleave', () => setHoveredAxisKey(null));

      const ax = Math.cos(angle) * rScale(axis.aftermarketScore);
      const ay = Math.sin(angle) * rScale(axis.aftermarketScore);
      g.append('circle')
        .attr('cx', ax)
        .attr('cy', ay)
        .attr('r', 4.5)
        .attr('fill', '#C93B2B')
        .attr('stroke', '#FFFFFF')
        .attr('stroke-width', 1.5)
        .attr('data-testid', `radar-vertex-aftermarket-${axis.key}`)
        .style('cursor', 'pointer')
        .on('mouseenter', () => setHoveredAxisKey(axis.key))
        .on('mouseleave', () => setHoveredAxisKey(null));
    });
  }, [axes]);

  const activeHoveredAxis = axes.find((a) => a.key === hoveredAxisKey) ?? axes[0];

  return (
    <section
      data-testid="tire-grip-longevity-radar-section"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822] space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Disc className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>
              D3.js Factory vs. Aftermarket Tire Grip & Longevity Radar
              {trimName ? ` (${trimName})` : ''}
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Multi-axis D3.js spider comparison of dry/wet grip, lateral cornering stability, thermal track fade resistance, treadwear life, and SA replacement cost efficiency.
          </p>
        </div>

        {aftermarketOptions.length > 1 && (
          <div className="flex items-center gap-2 text-xs">
            <label
              htmlFor="radar-aftermarket-tyre-select"
              className="font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
            >
              Aftermarket Variant:
            </label>
            <select
              id="radar-aftermarket-tyre-select"
              data-testid="radar-aftermarket-tyre-select"
              value={aftermarketTyre.id}
              onChange={(e) => setSelectedAftermarketId(e.target.value)}
              className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white font-medium cursor-pointer"
            >
              {aftermarketOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.brand} {opt.model} ({opt.categoryLabel})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Legend Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div
          data-testid="radar-factory-card"
          className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-3 flex items-start justify-between gap-3"
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 font-semibold text-blue-800 dark:text-blue-300">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Factory Fitment (Standard OEM)</span>
            </div>
            <div className="font-bold text-slate-900 dark:text-white text-sm">
              {factoryTyre.brand} {factoryTyre.model}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              {factoryTyre.categoryLabel} · {factoryTyre.frontSize}
            </div>
          </div>
          <div className="text-right font-mono shrink-0">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              ~{factoryTyre.expectedLifeKm.toLocaleString()} km
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {formatZar(factoryTyre.avgReplacementSet4Zar)}
            </div>
          </div>
        </div>

        <div
          data-testid="radar-aftermarket-card"
          className="rounded-lg border border-[#C93B2B]/35 dark:border-[#EF5340]/40 bg-[#C93B2B]/[0.05] dark:bg-[#EF5340]/[0.08] p-3 flex items-start justify-between gap-3"
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 font-semibold text-[#C93B2B] dark:text-[#EF5340]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Aftermarket Performance Variant</span>
            </div>
            <div className="font-bold text-slate-900 dark:text-white text-sm">
              {aftermarketTyre.brand} {aftermarketTyre.model}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              {aftermarketTyre.categoryLabel} · {aftermarketTyre.frontSize}
            </div>
          </div>
          <div className="text-right font-mono shrink-0">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              ~{aftermarketTyre.expectedLifeKm.toLocaleString()} km
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {formatZar(aftermarketTyre.avgReplacementSet4Zar)}
            </div>
          </div>
        </div>
      </div>

      {/* Main Radar Chart + Quantitative Axis Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-6 flex flex-col items-center justify-center bg-slate-50/70 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
          <svg
            ref={svgRef}
            data-testid="tire-radar-chart-svg"
            role="img"
            aria-label={`D3 radar chart comparing factory ${factoryTyre.brand} ${factoryTyre.model} against aftermarket ${aftermarketTyre.brand} ${aftermarketTyre.model}`}
            className="w-full max-w-[440px] h-auto select-none"
          />

          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] pt-1">
            <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-300">
              <span className="w-3 h-0.5 bg-blue-500 inline-block border-b border-dashed border-blue-500" />
              <span>Factory OEM ({factoryTyre.brand})</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#C93B2B] dark:text-[#EF5340]">
              <span className="w-3 h-1 bg-[#C93B2B] dark:bg-[#EF5340] rounded-sm inline-block" />
              <span>Aftermarket ({aftermarketTyre.brand})</span>
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-2.5">
              <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                Avg Grip & Dynamic Delta
              </div>
              <div
                data-testid="radar-grip-delta-value"
                className={`text-sm font-bold mt-0.5 ${
                  radarComparison.gripGainAvg >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {radarComparison.gripGainAvg >= 0 ? '+' : ''}
                {radarComparison.gripGainAvg.toFixed(2)} pts / 10
              </div>
            </div>

            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-2.5">
              <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                Longevity & Value Delta
              </div>
              <div
                data-testid="radar-longevity-delta-value"
                className={`text-sm font-bold mt-0.5 ${
                  radarComparison.longevityDeltaAvg >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {radarComparison.longevityDeltaAvg >= 0 ? '+' : ''}
                {radarComparison.longevityDeltaAvg.toFixed(2)} pts / 10
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
            <table
              data-testid="tire-radar-breakdown-table"
              className="w-full text-left text-xs border-collapse"
            >
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-2.5">Attribute Axis</th>
                  <th className="py-2 px-2 text-right font-mono">Factory</th>
                  <th className="py-2 px-2 text-right font-mono">Aftermarket</th>
                  <th className="py-2 px-2.5 text-right font-mono">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {axes.map((axis) => {
                  const isFocused = activeHoveredAxis?.key === axis.key;
                  return (
                    <tr
                      key={axis.key}
                      data-testid={`radar-axis-row-${axis.key}`}
                      onMouseEnter={() => setHoveredAxisKey(axis.key)}
                      className={`transition-colors cursor-pointer ${
                        isFocused
                          ? 'bg-slate-100/80 dark:bg-slate-800/50'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <td className="py-2 px-2.5">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {axis.label}
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                          {axis.category}
                        </div>
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums text-blue-700 dark:text-blue-300 font-semibold">
                        {axis.factoryScore.toFixed(1)}
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums text-[#C93B2B] dark:text-[#EF5340] font-bold">
                        {axis.aftermarketScore.toFixed(1)}
                      </td>
                      <td
                        className={`py-2 px-2.5 text-right font-mono tabular-nums font-bold ${
                          axis.delta > 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : axis.delta < 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-500'
                        }`}
                      >
                        {axis.delta > 0 ? '+' : ''}
                        {axis.delta.toFixed(1)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 text-[11px] space-y-1">
            <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>Focused Axis: {activeHoveredAxis.label}</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">{activeHoveredAxis.unitNote}</p>
            <p className="text-slate-700 dark:text-slate-200 font-medium pt-0.5">
              {radarComparison.summaryVerdict}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
