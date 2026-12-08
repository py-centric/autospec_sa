// Zero-CDN deterministic SVG Amortisation & Balloon Waterfall Chart.
// Matches za_money_rs exact BigInt integer-cent math and chart_core_rs M3E WCAG AAA SVG layout.

import {
  formatZarCents,
  type BalloonScenarioBreakdown,
  type BalloonStressResult,
} from './balloonStressTester';

export type WaterfallTheme = 'light' | 'dark';

export interface WaterfallStep {
  id: 'deposit' | 'amortised_capital' | 'interest' | 'admin_fees' | 'balloon_cliff' | 'total_payable';
  label: string;
  amountCents: bigint;
  startCents: bigint;
  endCents: bigint;
  isTotal: boolean;
  fillHex: string;
  strokeHex: string;
}

export interface AmortisationWaterfallModel {
  vehicleLabel: string;
  effectiveRatePct: number;
  termMonths: number;
  steps: WaterfallStep[];
  totalPayableCents: bigint;
  extraInterestPenaltyCents: bigint;
  balloonLumpSumCents: bigint;
  maxValueCents: bigint;
}

export interface AmortisationWaterfallOptions {
  vehicleLabel: string;
  termMonths: number;
  stress: BalloonStressResult;
  theme?: WaterfallTheme;
  width?: number;
  height?: number;
}

interface ThemePalette {
  bg: string;
  surface: string;
  grid: string;
  textPrimary: string;
  textSecondary: string;
  connector: string;
  deposit: { fill: string; stroke: string };
  capital: { fill: string; stroke: string };
  interest: { fill: string; stroke: string };
  admin: { fill: string; stroke: string };
  balloon: { fill: string; stroke: string };
  total: { fill: string; stroke: string };
}

// M3E WCAG AAA (>= 7:1 text contrast on surface) zero-CDN palette matching chart_core_rs
const LIGHT_PALETTE: ThemePalette = {
  bg: '#FFFFFF',
  surface: '#F8FAFC',
  grid: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  connector: '#64748B',
  deposit: { fill: '#1D4ED8', stroke: '#1E3A8A' },
  capital: { fill: '#047857', stroke: '#064E3B' },
  interest: { fill: '#B45309', stroke: '#78350F' },
  admin: { fill: '#475569', stroke: '#1E293B' },
  balloon: { fill: '#BE123C', stroke: '#881337' },
  total: { fill: '#4C1D95', stroke: '#2E1065' },
};

const DARK_PALETTE: ThemePalette = {
  bg: '#0F172A',
  surface: '#1E293B',
  grid: '#334155',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  connector: '#94A3B8',
  deposit: { fill: '#60A5FA', stroke: '#93C5FD' },
  capital: { fill: '#34D399', stroke: '#6EE7B7' },
  interest: { fill: '#FBBF24', stroke: '#FDE68A' },
  admin: { fill: '#94A3B8', stroke: '#CBD5E1' },
  balloon: { fill: '#FB7185', stroke: '#FDA4AF' },
  total: { fill: '#A78BFA', stroke: '#C4B5FD' },
};

function escapeXml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function formatCompactZarCents(cents: bigint): string {
  const neg = cents < 0n;
  const abs = neg ? -cents : cents;
  const rands = Number(abs) / 100;
  const prefix = neg ? '-R' : 'R';
  if (rands >= 1_000_000) {
    return `${prefix}${(rands / 1_000_000).toFixed(2)}M`;
  }
  if (rands >= 1_000) {
    return `${prefix}${(rands / 1_000).toFixed(1)}k`;
  }
  return `${prefix}${rands.toFixed(0)}`;
}

/**
 * Builds the exact BigInt integer-cent waterfall decomposition for a balloon finance scenario.
 * Guarantees exact cent conservation:
 * deposit + amortisedCapital + totalInterest + totalAdminFees + balloonCliff === totalPayable.
 */
export function buildAmortisationWaterfallModel(
  vehicleLabel: string,
  termMonths: number,
  stress: BalloonStressResult,
  theme: WaterfallTheme = 'light'
): AmortisationWaterfallModel {
  const palette = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
  const b: BalloonScenarioBreakdown = stress.withBalloon;

  const depositCents = b.depositCents > 0n ? b.depositCents : 0n;
  const balloonCents = b.balloonLumpSumCents > 0n ? b.balloonLumpSumCents : 0n;
  const amortisedCapitalCents =
    b.principalCents > balloonCents ? b.principalCents - balloonCents : 0n;
  const interestCents = b.totalInterestCents > 0n ? b.totalInterestCents : 0n;
  const adminCents = b.totalAdminFeesCents > 0n ? b.totalAdminFeesCents : 0n;

  let running = 0n;
  const nextStep = (
    id: WaterfallStep['id'],
    label: string,
    amountCents: bigint,
    colors: { fill: string; stroke: string }
  ): WaterfallStep => {
    const startCents = running;
    running += amountCents;
    return {
      id,
      label,
      amountCents,
      startCents,
      endCents: running,
      isTotal: false,
      fillHex: colors.fill,
      strokeHex: colors.stroke,
    };
  };

  const steps: WaterfallStep[] = [
    nextStep('deposit', 'Deposit', depositCents, palette.deposit),
    nextStep('amortised_capital', 'Amortised Capital', amortisedCapitalCents, palette.capital),
    nextStep('interest', 'Total Interest', interestCents, palette.interest),
    nextStep('admin_fees', 'NCA Admin Fees', adminCents, palette.admin),
    nextStep('balloon_cliff', 'Balloon Cliff', balloonCents, palette.balloon),
    {
      id: 'total_payable',
      label: 'Total Payable',
      amountCents: running,
      startCents: 0n,
      endCents: running,
      isTotal: true,
      fillHex: palette.total.fill,
      strokeHex: palette.total.stroke,
    },
  ];

  const maxValueCents = running > 0n ? running : 100n;

  return {
    vehicleLabel,
    effectiveRatePct: stress.effectiveRatePct,
    termMonths,
    steps,
    totalPayableCents: running,
    extraInterestPenaltyCents: stress.extraInterestPenaltyCents,
    balloonLumpSumCents: balloonCents,
    maxValueCents,
  };
}

/**
 * Renders a standalone, zero-CDN, deterministic WCAG AAA SVG Amortisation & Balloon Waterfall Chart.
 */
export function renderAmortisationWaterfallSvg(options: AmortisationWaterfallOptions): string {
  const theme = options.theme ?? 'light';
  const palette = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
  const width = Math.max(480, Math.round(options.width ?? 760));
  const height = Math.max(260, Math.round(options.height ?? 320));

  const model = buildAmortisationWaterfallModel(
    options.vehicleLabel,
    options.termMonths,
    options.stress,
    theme
  );

  const marginLeft = 74;
  const marginRight = 24;
  const marginTop = 58;
  const marginBottom = 64;
  const plotWidth = width - marginLeft - marginRight;
  const plotHeight = height - marginTop - marginBottom;

  // Scale using BigInt -> integer permille ratio to keep deterministic pixel coordinates.
  const yForCents = (cents: bigint): number => {
    const ratioScaled = Number((cents * 10_000n) / model.maxValueCents) / 10_000;
    const clamped = Math.min(1, Math.max(0, ratioScaled));
    return Number((marginTop + plotHeight * (1 - clamped)).toFixed(2));
  };

  const gridLines: string[] = [];
  const tickCount = 4;
  for (let i = 0; i <= tickCount; i += 1) {
    const tickCents = (model.maxValueCents * BigInt(i)) / BigInt(tickCount);
    const y = yForCents(tickCents);
    gridLines.push(
      `<line x1="${marginLeft}" y1="${y}" x2="${width - marginRight}" y2="${y}" stroke="${palette.grid}" stroke-width="1" stroke-dasharray="${i === 0 ? 'none' : '3,3'}" />` +
        `<text x="${marginLeft - 8}" y="${(y + 4).toFixed(2)}" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" fill="${palette.textSecondary}">${escapeXml(formatCompactZarCents(tickCents))}</text>`
    );
  }

  const slotWidth = plotWidth / model.steps.length;
  const barWidth = Math.max(36, Math.min(84, Number((slotWidth * 0.62).toFixed(2))));

  const barsAndConnectors: string[] = [];
  model.steps.forEach((step, idx) => {
    const centerX = marginLeft + slotWidth * idx + slotWidth / 2;
    const x = Number((centerX - barWidth / 2).toFixed(2));
    const yTop = yForCents(step.endCents);
    const yBottom = yForCents(step.startCents);
    const rawH = Math.max(2, Number((yBottom - yTop).toFixed(2)));
    const rectY = Number((yBottom - rawH).toFixed(2));

    barsAndConnectors.push(
      `<g data-step="${step.id}">` +
        `<rect x="${x}" y="${rectY}" width="${barWidth}" height="${rawH}" rx="4" fill="${step.fillHex}" stroke="${step.strokeHex}" stroke-width="1.25">` +
        `<title>${escapeXml(`${step.label}: ${formatZarCents(step.amountCents)}`)}</title>` +
        `</rect>` +
        `<text x="${centerX.toFixed(2)}" y="${Math.max(marginTop - 6, rectY - 6).toFixed(2)}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10.5" font-weight="700" fill="${palette.textPrimary}">${escapeXml(formatCompactZarCents(step.amountCents))}</text>` +
        `<text x="${centerX.toFixed(2)}" y="${(marginTop + plotHeight + 18).toFixed(2)}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="${palette.textPrimary}">${escapeXml(step.label)}</text>` +
        `</g>`
    );

    if (idx < model.steps.length - 1) {
      const nextCenterX = marginLeft + slotWidth * (idx + 1) + slotWidth / 2;
      const nextX = Number((nextCenterX - barWidth / 2).toFixed(2));
      const connY = yForCents(step.endCents);
      barsAndConnectors.push(
        `<line x1="${(x + barWidth).toFixed(2)}" y1="${connY}" x2="${nextX}" y2="${connY}" stroke="${palette.connector}" stroke-width="1" stroke-dasharray="2,2" />`
      );
    }
  });

  const title = `Amortisation & Balloon Waterfall (${model.termMonths}m @ ${model.effectiveRatePct.toFixed(2)}%)`;
  const subtitle = `${model.vehicleLabel} | Total Payable: ${formatZarCents(model.totalPayableCents)} | Extra Balloon Interest: +${formatZarCents(model.extraInterestPenaltyCents)}`;
  const ariaLabel = `${title} for ${model.vehicleLabel}`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(ariaLabel)}" viewBox="0 0 ${width} ${height}" width="100%" height="auto">`,
    `<rect x="0" y="0" width="${width}" height="${height}" rx="12" fill="${palette.bg}" stroke="${palette.grid}" stroke-width="1" />`,
    `<rect x="${marginLeft}" y="${marginTop}" width="${plotWidth}" height="${plotHeight}" fill="${palette.surface}" rx="6" />`,
    `<text x="20" y="24" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="${palette.textPrimary}">${escapeXml(title)}</text>`,
    `<text x="20" y="42" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" fill="${palette.textSecondary}">${escapeXml(subtitle)}</text>`,
    ...gridLines,
    ...barsAndConnectors,
    `<text x="20" y="${height - 14}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" fill="${palette.textSecondary}">Exact BigInt integer-cent ZAR waterfall (zero-CDN SVG, WCAG AAA palette)</text>`,
    `</svg>`,
  ].join('');
}
