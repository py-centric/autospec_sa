import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Activity, Check, Download, X } from 'lucide-react';
import { TorquePowerPoint } from '../types/vehicle';
import type { LapTelemetryPayload, LapTelemetryPoint } from '../data/saLapTelemetry';
import {
  buildDynoCsvFilename,
  dynoCurvesToCsv,
  triggerFileDownload,
} from '../utils/exports';

export interface DynoSeries {
  id: string;
  label: string;
  curve: TorquePowerPoint[];
  redlineRpm?: number | null;
}

interface DynoChartProps {
  primaryLabel?: string;
  primaryCurve?: TorquePowerPoint[];
  primaryRedlineRpm?: number | null;
  secondaryLabel?: string;
  secondaryCurve?: TorquePowerPoint[];
  secondaryRedlineRpm?: number | null;
  series?: DynoSeries[];
  height?: number;
  exportFilenamePrefix?: string;
  telemetryOverlay?: LapTelemetryPayload | null;
  onClearTelemetryOverlay?: () => void;
}

const SERIES_COLORS = [
  {
    powerHex: '#C93B2B',
    powerDarkHex: '#EF5340',
    torqueHex: '#0284C7',
    torqueDarkHex: '#38BDF8',
    powerSwatch: 'bg-[#C93B2B] dark:bg-[#EF5340]',
    powerText: 'text-[#C93B2B] dark:text-[#EF5340]',
    torqueBorder: 'border-sky-600 dark:border-sky-400',
  },
  {
    powerHex: '#D97706',
    powerDarkHex: '#FBBF24',
    torqueHex: '#059669',
    torqueDarkHex: '#34D399',
    powerSwatch: 'bg-amber-600 dark:bg-amber-400',
    powerText: 'text-amber-700 dark:text-amber-400',
    torqueBorder: 'border-emerald-600 dark:border-emerald-400',
  },
  {
    powerHex: '#7C3AED',
    powerDarkHex: '#A78BFA',
    torqueHex: '#0D9488',
    torqueDarkHex: '#2DD4BF',
    powerSwatch: 'bg-violet-600 dark:bg-violet-400',
    powerText: 'text-violet-700 dark:text-violet-400',
    torqueBorder: 'border-teal-600 dark:border-teal-400',
  },
  {
    powerHex: '#4F46E5',
    powerDarkHex: '#818CF8',
    torqueHex: '#EA580C',
    torqueDarkHex: '#FB923C',
    powerSwatch: 'bg-indigo-600 dark:bg-indigo-400',
    powerText: 'text-indigo-700 dark:text-indigo-400',
    torqueBorder: 'border-orange-500 dark:border-orange-400',
  },
];

function interpolateAtRpm(
  curve: TorquePowerPoint[],
  rpm: number
): TorquePowerPoint | null {
  if (curve.length === 0) return null;
  const sorted = [...curve].sort((a, b) => a.rpm - b.rpm);
  const exact = sorted.find((p) => p.rpm === rpm);
  if (exact) return exact;
  if (rpm <= sorted[0].rpm) return sorted[0];
  if (rpm >= sorted[sorted.length - 1].rpm) return sorted[sorted.length - 1];

  const bisect = d3.bisector<TorquePowerPoint, number>((d) => d.rpm).left;
  const idx = bisect(sorted, rpm);
  const a = sorted[Math.max(0, idx - 1)];
  const b = sorted[Math.min(sorted.length - 1, idx)];
  if (!a || !b || a.rpm === b.rpm) return a ?? sorted[0];

  const t = (rpm - a.rpm) / Math.max(1, b.rpm - a.rpm);
  return {
    rpm,
    powerKw: Number((a.powerKw + t * (b.powerKw - a.powerKw)).toFixed(1)),
    torqueNm: Number((a.torqueNm + t * (b.torqueNm - a.torqueNm)).toFixed(1)),
  };
}

function interpolateTelemetryAtRpm(
  points: LapTelemetryPoint[],
  rpm: number
): LapTelemetryPoint | null {
  if (points.length === 0) return null;
  const sorted = [...points].sort((a, b) => a.rpm - b.rpm);
  const exact = sorted.find((p) => p.rpm === rpm);
  if (exact) return exact;
  if (rpm <= sorted[0].rpm) return sorted[0];
  if (rpm >= sorted[sorted.length - 1].rpm) return sorted[sorted.length - 1];

  const bisect = d3.bisector<LapTelemetryPoint, number>((d) => d.rpm).left;
  const idx = bisect(sorted, rpm);
  const a = sorted[Math.max(0, idx - 1)];
  const b = sorted[Math.min(sorted.length - 1, idx)];
  if (!a || !b || a.rpm === b.rpm) return a ?? sorted[0];

  const t = (rpm - a.rpm) / Math.max(1, b.rpm - a.rpm);
  return {
    rpm,
    powerKw: Math.round(a.powerKw + t * (b.powerKw - a.powerKw)),
    torqueNm: Math.round(a.torqueNm + t * (b.torqueNm - a.torqueNm)),
    speedKmh: Math.round(a.speedKmh + t * (b.speedKmh - a.speedKmh)),
    gear: t < 0.5 ? a.gear : b.gear,
    throttlePct: Math.round(a.throttlePct + t * (b.throttlePct - a.throttlePct)),
    sectorHint: t < 0.5 ? a.sectorHint : b.sectorHint,
  };
}

export function DynoChart({
  primaryLabel = '',
  primaryCurve = [],
  primaryRedlineRpm,
  secondaryLabel,
  secondaryCurve,
  secondaryRedlineRpm,
  series,
  height = 250,
  exportFilenamePrefix,
  telemetryOverlay = null,
  onClearTelemetryOverlay,
}: DynoChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverRpm, setHoverRpm] = useState<number | null>(null);
  const [csvExportedPts, setCsvExportedPts] = useState<number | null>(null);
  const exportTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current !== null) {
        window.clearTimeout(exportTimerRef.current);
      }
    };
  }, []);

  const normalizedSeries: DynoSeries[] = useMemo(() => {
    if (series && series.length > 0) {
      return series.filter((s) => s.curve.length > 0);
    }
    const items: DynoSeries[] = [];
    if (primaryCurve.length > 0) {
      items.push({
        id: 'primary',
        label: primaryLabel,
        curve: primaryCurve,
        redlineRpm: primaryRedlineRpm,
      });
    }
    if (secondaryLabel && secondaryCurve && secondaryCurve.length > 0) {
      items.push({
        id: 'secondary',
        label: secondaryLabel,
        curve: secondaryCurve,
        redlineRpm: secondaryRedlineRpm,
      });
    }
    return items;
  }, [
    series,
    primaryLabel,
    primaryCurve,
    primaryRedlineRpm,
    secondaryLabel,
    secondaryCurve,
    secondaryRedlineRpm,
  ]);

  const uniqueRpms = useMemo(() => {
    const set = new Set<number>();
    for (const s of normalizedSeries) {
      for (const pt of s.curve) {
        set.add(pt.rpm);
      }
    }
    if (telemetryOverlay) {
      for (const pt of telemetryOverlay.pointsByRpm) {
        set.add(pt.rpm);
      }
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [normalizedSeries, telemetryOverlay]);

  const width = 680;
  const padLeft = 48;
  const padRight = telemetryOverlay ? 84 : 48;
  const padTop = telemetryOverlay ? 34 : 26;
  const padBottom = 34;

  // Render D3.js scales, monotone spline paths, dual/triple axes, redline markers, lap telemetry & interactive crosshair
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || normalizedSeries.length === 0) return;

    const isDark = document.documentElement.classList.contains('dark');
    const axisColor = isDark ? '#94A3B8' : '#64748B';
    const gridColor = isDark ? '#1E293B' : '#E2E8F0';
    const crosshairColor = isDark ? '#64748B' : '#94A3B8';
    const telemetrySpeedColor = isDark ? '#34D399' : '#059669';

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const allPoints = normalizedSeries.flatMap((s) => s.curve);
    const allRedlines = normalizedSeries
      .map((s) => s.redlineRpm)
      .filter((r): r is number => typeof r === 'number' && r > 0);
    const telemetryRpms = telemetryOverlay
      ? telemetryOverlay.pointsByRpm.map((p) => p.rpm)
      : [];

    const minRpm =
      d3.min([...allPoints.map((d) => d.rpm), ...telemetryRpms]) ?? 1000;
    const maxCurveRpm =
      d3.max([...allPoints.map((d) => d.rpm), ...telemetryRpms]) ?? 7000;
    const maxRpm = Math.max(maxCurveRpm, ...allRedlines);

    const rawMaxPower = d3.max(allPoints, (d) => d.powerKw) ?? 100;
    const rawMaxTorque = d3.max(allPoints, (d) => d.torqueNm) ?? 100;
    const maxPower = Math.ceil((rawMaxPower * 1.08) / 50) * 50 || 100;
    const maxTorque = Math.ceil((rawMaxTorque * 1.08) / 50) * 50 || 100;

    const xScale = d3
      .scaleLinear()
      .domain([minRpm, maxRpm])
      .range([padLeft, width - padRight]);

    const yPowerScale = d3
      .scaleLinear()
      .domain([0, maxPower])
      .range([height - padBottom, padTop]);

    const yTorqueScale = d3
      .scaleLinear()
      .domain([0, maxTorque])
      .range([height - padBottom, padTop]);

    const rawMaxSpeed = telemetryOverlay
      ? Math.max(telemetryOverlay.peakSpeedKmh, 180)
      : 300;
    const maxSpeed = Math.ceil((rawMaxSpeed * 1.12) / 50) * 50 || 300;
    const ySpeedScale = d3
      .scaleLinear()
      .domain([0, maxSpeed])
      .range([height - padBottom, padTop]);

    // Gridlines (5 ticks aligned with power axis)
    const gridGroup = svg.append('g').attr('class', 'd3-grid');
    const yTicks = yPowerScale.ticks(4);
    gridGroup
      .selectAll('line')
      .data(yTicks)
      .join('line')
      .attr('x1', padLeft)
      .attr('x2', width - padRight)
      .attr('y1', (d) => yPowerScale(d))
      .attr('y2', (d) => yPowerScale(d))
      .attr('stroke', gridColor)
      .attr('stroke-width', 1);

    // Subtle shaded redline warning zone beyond lowest plotted redline if present
    const redlineGroup = svg.append('g').attr('class', 'd3-redlines');
    const plottedRedlines = new Map<number, { label: string; color: string; offsetY: number }>();
    normalizedSeries.forEach((s, idx) => {
      if (typeof s.redlineRpm === 'number' && s.redlineRpm >= minRpm) {
        const pal = SERIES_COLORS[idx % SERIES_COLORS.length];
        const color = isDark ? pal.powerDarkHex : pal.powerHex;
        if (!plottedRedlines.has(s.redlineRpm)) {
          plottedRedlines.set(s.redlineRpm, {
            label: `${(s.redlineRpm / 1000).toFixed(1)}k Redline`,
            color,
            offsetY: plottedRedlines.size * 12,
          });
        }
      }
    });

    plottedRedlines.forEach((meta, rpmVal) => {
      const rx = xScale(rpmVal);
      if (rx < width - padRight) {
        redlineGroup
          .append('rect')
          .attr('x', rx)
          .attr('y', padTop)
          .attr('width', Math.max(4, width - padRight - rx))
          .attr('height', height - padTop - padBottom)
          .attr('fill', meta.color)
          .attr('fill-opacity', isDark ? 0.09 : 0.06);
      }
      redlineGroup
        .append('line')
        .attr('x1', rx)
        .attr('x2', rx)
        .attr('y1', padTop)
        .attr('y2', height - padBottom)
        .attr('stroke', meta.color)
        .attr('stroke-width', 1.4)
        .attr('stroke-dasharray', '3 3');

      redlineGroup
        .append('text')
        .attr('x', Math.min(rx - 8, width - padRight - 8))
        .attr('y', padTop + 10 + meta.offsetY)
        .attr('text-anchor', 'end')
        .attr('fill', meta.color)
        .attr('stroke', isDark ? '#0B0E14' : '#FFFFFF')
        .attr('stroke-width', 3)
        .attr('paint-order', 'stroke')
        .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
        .attr('font-size', '9.5px')
        .attr('font-weight', '700')
        .text(meta.label);
    });

    // D3 Axes (Bottom RPM, Left kW, Right Nm, Optional Telemetry Speed km/h)
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickFormat((d) => `${(Number(d) / 1000).toFixed(1)}k`);

    const yLeftAxis = d3.axisLeft(yPowerScale).ticks(4).tickSize(0);
    const yRightAxis = d3.axisRight(yTorqueScale).ticks(4).tickSize(0);

    const xAxisG = svg
      .append('g')
      .attr('transform', `translate(0,${height - padBottom})`)
      .call(xAxis);
    xAxisG.selectAll('path, line').attr('stroke', gridColor);
    xAxisG
      .selectAll('text')
      .attr('fill', axisColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '10px');

    const yLeftG = svg
      .append('g')
      .attr('transform', `translate(${padLeft},0)`)
      .call(yLeftAxis);
    yLeftG.select('.domain').remove();
    yLeftG
      .selectAll('text')
      .attr('dx', '-4')
      .attr('fill', axisColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '10px');

    const yRightG = svg
      .append('g')
      .attr('transform', `translate(${width - padRight},0)`)
      .call(yRightAxis);
    yRightG.select('.domain').remove();
    yRightG
      .selectAll('text')
      .attr('dx', '4')
      .attr('fill', axisColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '10px');

    if (telemetryOverlay) {
      const ySpeedAxis = d3.axisRight(ySpeedScale).ticks(4).tickSize(0);
      const ySpeedG = svg
        .append('g')
        .attr('class', 'd3-speed-axis')
        .attr('transform', `translate(${width - 36},0)`)
        .call(ySpeedAxis);
      ySpeedG.select('.domain').remove();
      ySpeedG
        .selectAll('text')
        .attr('dx', '4')
        .attr('fill', telemetrySpeedColor)
        .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
        .attr('font-size', '9.5px')
        .attr('font-weight', '700');

      svg
        .append('text')
        .attr('x', width - 32)
        .attr('y', 13)
        .attr('text-anchor', 'start')
        .attr('fill', telemetrySpeedColor)
        .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
        .attr('font-size', '9.5px')
        .attr('font-weight', '700')
        .text('km/h');
    }

    // Axis Unit Headers
    svg
      .append('text')
      .attr('x', padLeft - 6)
      .attr('y', 13)
      .attr('text-anchor', 'end')
      .attr('fill', axisColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .text('kW');

    svg
      .append('text')
      .attr('x', width - padRight + 6)
      .attr('y', 13)
      .attr('text-anchor', 'start')
      .attr('fill', axisColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .text('Nm');

    svg
      .append('text')
      .attr('x', (padLeft + (width - padRight)) / 2)
      .attr('y', height - 4)
      .attr('text-anchor', 'middle')
      .attr('fill', axisColor)
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-size', '9.5px')
      .text(
        telemetryOverlay
          ? `Engine Speed (RPM) · Telemetry Mode: ${telemetryOverlay.lapTime} (Gear & km/h Overlay)`
          : 'Engine Speed (RPM) · D3.js Dyno Overlay'
      );

    // D3 Curve Generators (MonotoneX spline interpolation)
    const powerLine = d3
      .line<TorquePowerPoint>()
      .x((d) => xScale(d.rpm))
      .y((d) => yPowerScale(d.powerKw))
      .curve(d3.curveMonotoneX);

    const torqueLine = d3
      .line<TorquePowerPoint>()
      .x((d) => xScale(d.rpm))
      .y((d) => yTorqueScale(d.torqueNm))
      .curve(d3.curveMonotoneX);

    // Draw series (reverse order so primary sits cleanly on top)
    const curvesGroup = svg.append('g').attr('class', 'd3-dyno-curves');
    [...normalizedSeries].reverse().forEach((s) => {
      const originalIdx = normalizedSeries.findIndex((item) => item.id === s.id);
      const pal = SERIES_COLORS[originalIdx % SERIES_COLORS.length];
      const powerColor = isDark ? pal.powerDarkHex : pal.powerHex;
      const torqueColor = isDark ? pal.torqueDarkHex : pal.torqueHex;
      const sortedCurve = [...s.curve].sort((a, b) => a.rpm - b.rpm);

      // Dashed Torque curve
      curvesGroup
        .append('path')
        .datum(sortedCurve)
        .attr('data-series-id', `${s.id}-torque`)
        .attr('fill', 'none')
        .attr('stroke', torqueColor)
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '5 4')
        .attr('d', torqueLine);

      // Solid Power curve
      curvesGroup
        .append('path')
        .datum(sortedCurve)
        .attr('data-series-id', `${s.id}-power`)
        .attr('fill', 'none')
        .attr('stroke', powerColor)
        .attr('stroke-width', 2.6)
        .attr('d', powerLine);

      // Key data point dots
      curvesGroup
        .selectAll(`circle.power-dot-${originalIdx}`)
        .data(sortedCurve)
        .join('circle')
        .attr('cx', (d) => xScale(d.rpm))
        .attr('cy', (d) => yPowerScale(d.powerKw))
        .attr('r', 2.6)
        .attr('fill', powerColor);

      curvesGroup
        .selectAll(`circle.torque-dot-${originalIdx}`)
        .data(sortedCurve)
        .join('circle')
        .attr('cx', (d) => xScale(d.rpm))
        .attr('cy', (d) => yTorqueScale(d.torqueNm))
        .attr('r', 2.4)
        .attr('fill', torqueColor);
    });

    // Lap Telemetry Mode Overlay: Speed (km/h) trace + Gear-Shift Markers
    if (telemetryOverlay && telemetryOverlay.pointsByRpm.length > 0) {
      const sortedTelemetry = [...telemetryOverlay.pointsByRpm].sort(
        (a, b) => a.rpm - b.rpm
      );

      const gearGroup = svg.append('g').attr('class', 'd3-telemetry-gears');
      telemetryOverlay.shiftMarkers.forEach((marker, idx) => {
        const gx = xScale(marker.shiftRpm);
        if (gx < padLeft || gx > width - padRight) return;
        gearGroup
          .append('line')
          .attr('x1', gx)
          .attr('x2', gx)
          .attr('y1', padTop)
          .attr('y2', height - padBottom)
          .attr('stroke', telemetrySpeedColor)
          .attr('stroke-opacity', 0.4)
          .attr('stroke-width', 1)
          .attr('stroke-dasharray', '2 3');

        gearGroup
          .append('text')
          .attr('x', gx)
          .attr('y', padTop - 4 - (idx % 2 === 0 ? 0 : 10))
          .attr('text-anchor', 'middle')
          .attr('fill', telemetrySpeedColor)
          .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
          .attr('font-size', '9px')
          .attr('font-weight', '700')
          .text(`G${marker.gear}→G${marker.nextGear}`);
      });

      const speedLine = d3
        .line<LapTelemetryPoint>()
        .x((d) => xScale(d.rpm))
        .y((d) => ySpeedScale(d.speedKmh))
        .curve(d3.curveMonotoneX);

      const telemetryGroup = svg.append('g').attr('class', 'd3-lap-telemetry');
      telemetryGroup
        .append('path')
        .datum(sortedTelemetry)
        .attr('data-series-id', 'lap-telemetry-speed')
        .attr('fill', 'none')
        .attr('stroke', telemetrySpeedColor)
        .attr('stroke-width', 2.3)
        .attr('stroke-dasharray', '7 3')
        .attr('d', speedLine);

      telemetryGroup
        .selectAll('circle.telemetry-speed-dot')
        .data(sortedTelemetry)
        .join('circle')
        .attr('class', 'telemetry-speed-dot')
        .attr('cx', (d) => xScale(d.rpm))
        .attr('cy', (d) => ySpeedScale(d.speedKmh))
        .attr('r', 2.8)
        .attr('fill', telemetrySpeedColor);
    }

    // Hover Crosshair Group
    const hoverGroup = svg.append('g').attr('class', 'd3-hover-crosshair');
    if (hoverRpm !== null) {
      const hx = xScale(hoverRpm);
      hoverGroup
        .append('line')
        .attr('x1', hx)
        .attr('x2', hx)
        .attr('y1', padTop)
        .attr('y2', height - padBottom)
        .attr('stroke', crosshairColor)
        .attr('stroke-width', 1.2)
        .attr('stroke-dasharray', '3 2');

      normalizedSeries.forEach((s, idx) => {
        const pt = interpolateAtRpm(s.curve, hoverRpm);
        if (!pt) return;
        const pal = SERIES_COLORS[idx % SERIES_COLORS.length];
        const powerColor = isDark ? pal.powerDarkHex : pal.powerHex;
        const torqueColor = isDark ? pal.torqueDarkHex : pal.torqueHex;

        hoverGroup
          .append('circle')
          .attr('cx', hx)
          .attr('cy', yPowerScale(pt.powerKw))
          .attr('r', 5)
          .attr('fill', powerColor)
          .attr('stroke', isDark ? '#0E121A' : '#FFFFFF')
          .attr('stroke-width', 1.5);

        hoverGroup
          .append('circle')
          .attr('cx', hx)
          .attr('cy', yTorqueScale(pt.torqueNm))
          .attr('r', 4.5)
          .attr('fill', torqueColor)
          .attr('stroke', isDark ? '#0E121A' : '#FFFFFF')
          .attr('stroke-width', 1.5);
      });

      if (telemetryOverlay) {
        const telPt = interpolateTelemetryAtRpm(telemetryOverlay.pointsByRpm, hoverRpm);
        if (telPt) {
          hoverGroup
            .append('circle')
            .attr('cx', hx)
            .attr('cy', ySpeedScale(telPt.speedKmh))
            .attr('r', 5)
            .attr('fill', telemetrySpeedColor)
            .attr('stroke', isDark ? '#0E121A' : '#FFFFFF')
            .attr('stroke-width', 1.5);
        }
      }
    }

    // Transparent D3 pointer capture overlay
    svg
      .append('rect')
      .attr('x', padLeft)
      .attr('y', padTop)
      .attr('width', width - padLeft - padRight)
      .attr('height', height - padTop - padBottom)
      .attr('fill', 'transparent')
      .attr('cursor', 'crosshair')
      .on('mousemove', (event: MouseEvent) => {
        const [mx] = d3.pointer(event);
        const targetRpm = xScale.invert(mx);
        if (uniqueRpms.length === 0) return;
        const nearest = uniqueRpms.reduce((best, curr) =>
          Math.abs(curr - targetRpm) < Math.abs(best - targetRpm) ? curr : best
        );
        setHoverRpm(nearest);
      })
      .on('mouseleave', () => {
        setHoverRpm(null);
      });
  }, [normalizedSeries, uniqueRpms, hoverRpm, height, telemetryOverlay, padRight, padTop]);

  if (normalizedSeries.length === 0) {
    return (
      <div className="p-6 text-sm text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-lg">
        No dyno curve data available for this model.
      </div>
    );
  }

  const hoverDelta =
    hoverRpm !== null && normalizedSeries.length === 2
      ? (() => {
          const pA = interpolateAtRpm(normalizedSeries[0].curve, hoverRpm);
          const pB = interpolateAtRpm(normalizedSeries[1].curve, hoverRpm);
          if (!pA || !pB) return null;
          return {
            kwDiff: Number((pB.powerKw - pA.powerKw).toFixed(1)),
            nmDiff: Number((pB.torqueNm - pA.torqueNm).toFixed(1)),
          };
        })()
      : null;

  const hoverTelemetryPoint =
    hoverRpm !== null && telemetryOverlay
      ? interpolateTelemetryAtRpm(telemetryOverlay.pointsByRpm, hoverRpm)
      : null;

  return (
    <div className="w-full space-y-2.5" data-testid="dyno-chart" data-renderer="d3">
      {/* Telemetry Mode Banner when Lap Telemetry is overlaid */}
      {telemetryOverlay && (
        <div
          data-testid="dyno-telemetry-banner"
          className="rounded-md border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/80 dark:bg-emerald-950/30 px-3.5 py-2.5 space-y-1.5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Activity className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="font-bold text-slate-900 dark:text-white">
                Telemetry Mode: {telemetryOverlay.lapLabel} ({telemetryOverlay.lapTime})
              </span>
              <span className="font-mono text-[11px] text-emerald-800 dark:text-emerald-300 tabular-nums">
                Peak {telemetryOverlay.peakSpeedKmh} km/h ·{' '}
                {telemetryOverlay.maxGear === 1
                  ? 'Single-Speed EV'
                  : `G2-G${telemetryOverlay.maxGear}`}{' '}
                · Avg {telemetryOverlay.avgRpm.toLocaleString()} RPM
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-300">
                Track: <strong>{telemetryOverlay.surfaceCondition}</strong> ·{' '}
                {telemetryOverlay.tyreCategory} · {telemetryOverlay.fuelUsed} (
                {telemetryOverlay.octaneRatingRon})
              </span>
            </div>

            {onClearTelemetryOverlay && (
              <button
                type="button"
                data-testid="dyno-clear-telemetry-btn"
                onClick={onClearTelemetryOverlay}
                className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-[#131822] text-emerald-800 dark:text-emerald-300 hover:border-[#C93B2B] hover:text-[#C93B2B] text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <X className="w-3 h-3" aria-hidden="true" />
                <span>Clear Lap Telemetry</span>
              </button>
            )}
          </div>

          <div
            data-testid="dyno-telemetry-pressures-support"
            className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-emerald-200/80 dark:border-emerald-800/60 font-mono text-[11px] text-slate-700 dark:text-slate-200 tabular-nums"
          >
            <span>
              Logged Tire Pressures: Cold {telemetryOverlay.tirePressureLog.coldFrontBar.toFixed(2)} /{' '}
              {telemetryOverlay.tirePressureLog.coldRearBar.toFixed(2)} bar → Hot{' '}
              {telemetryOverlay.tirePressureLog.hotFrontBar.toFixed(2)} /{' '}
              {telemetryOverlay.tirePressureLog.hotRearBar.toFixed(2)} bar (F/R)
            </span>
            <span>
              {telemetryOverlay.serviceHistory.supportType}:{' '}
              {telemetryOverlay.serviceHistory.supportTeamOrGarage}
            </span>
          </div>
        </div>
      )}

      {/* Legend & Live RPM Readout */}
      <div className="flex flex-wrap items-start justify-between gap-3 text-xs">
        <div
          data-testid="dyno-legend"
          className="flex flex-wrap items-center gap-x-4 gap-y-1.5"
        >
          {normalizedSeries.map((s, idx) => {
            const pal = SERIES_COLORS[idx % SERIES_COLORS.length];
            return (
              <div key={s.id} className="inline-flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                  <span className={`w-3 h-0.5 ${pal.powerSwatch} inline-block`} />
                  {s.label} Power (kW)
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-400">
                  <span className={`w-3 h-0.5 border-b-2 border-dashed ${pal.torqueBorder} inline-block`} />
                  Torque (Nm)
                </span>
                {s.redlineRpm && (
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    · Redline {s.redlineRpm.toLocaleString()} RPM
                  </span>
                )}
              </div>
            );
          })}
          {telemetryOverlay && (
            <div className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="w-3 h-0.5 border-b-2 border-dashed border-emerald-600 dark:border-emerald-400 inline-block" />
              <span>Lap Speed (km/h) & Gear Shifts</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-end gap-2 ml-auto">
          {hoverRpm !== null && (
            <div
              data-testid="dyno-hover-readout"
              className="font-mono text-[11px] text-slate-700 dark:text-slate-200 tabular-nums space-y-0.5 text-right bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5"
            >
              <div className="font-bold">@ {hoverRpm.toLocaleString()} RPM</div>
              {normalizedSeries.map((s, idx) => {
                const pt = interpolateAtRpm(s.curve, hoverRpm);
                if (!pt) return null;
                const pal = SERIES_COLORS[idx % SERIES_COLORS.length];
                return (
                  <div key={s.id} className={pal.powerText}>
                    {s.label}: {pt.powerKw} kW / {pt.torqueNm} Nm
                  </div>
                );
              })}
              {hoverTelemetryPoint && telemetryOverlay && (
                <div
                  data-testid="dyno-hover-telemetry-readout"
                  className="pt-0.5 border-t border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-400 font-semibold"
                >
                  Lap Telemetry ({telemetryOverlay.lapTime}):{' '}
                  {telemetryOverlay.maxGear === 1
                    ? 'EV'
                    : `Gear G${hoverTelemetryPoint.gear}`}{' '}
                  · {hoverTelemetryPoint.speedKmh} km/h · {hoverTelemetryPoint.throttlePct}% thr
                </div>
              )}
              {hoverDelta && (
                <div className="pt-0.5 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  Delta (B − A): {hoverDelta.kwDiff >= 0 ? '+' : ''}
                  {hoverDelta.kwDiff} kW · {hoverDelta.nmDiff >= 0 ? '+' : ''}
                  {hoverDelta.nmDiff} Nm
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            data-testid="dyno-export-csv-btn"
            onClick={() => {
              const csv = dynoCurvesToCsv(normalizedSeries);
              const filename = buildDynoCsvFilename(
                normalizedSeries,
                exportFilenamePrefix
              );
              triggerFileDownload(csv, filename, 'text/csv;charset=utf-8;');
              setCsvExportedPts(uniqueRpms.length);
              if (exportTimerRef.current !== null) {
                window.clearTimeout(exportTimerRef.current);
              }
              exportTimerRef.current = window.setTimeout(() => {
                setCsvExportedPts(null);
                exportTimerRef.current = null;
              }, 2500);
            }}
            aria-label="Export raw dyno curve data as CSV"
            title={`Download raw RPM, kW, hp & Nm data (${uniqueRpms.length} RPM points) as CSV for Excel/pandas analysis`}
            className="no-print inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] hover:border-[#C93B2B] dark:hover:border-[#EF5340] hover:text-[#C93B2B] dark:hover:text-[#EF5340] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {csvExportedPts !== null ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-700 dark:text-emerald-400">
                  CSV Exported ({csvExportedPts} pts)
                </span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export Dyno CSV</span>
              </>
            )}
          </button>
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label={`D3.js dyno torque and power overlay for ${normalizedSeries.map((s) => s.label).join(' vs ')}`}
      />
    </div>
  );
}
