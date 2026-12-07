// Exact integer-cent BigInt SA Balloon Payment vs. Residual True-Cost Stress-Tester.
// Uses 10^12 fixed-point BigInt scaling to avoid IEEE-754 float drift on ZAR cents.

export type StressTermMonths = 48 | 60 | 72;

export interface BalloonStressInput {
  vehiclePriceCents: bigint;
  depositPct: number;
  balloonPct: number;
  termMonths: StressTermMonths;
  basePrimeRatePct: number;
  primeDeltaPct: number;
  initiationFeeCents?: bigint;
  monthlyAdminFeeCents?: bigint;
}

export interface BalloonScenarioBreakdown {
  annualRatePct: number;
  principalCents: bigint;
  depositCents: bigint;
  balloonLumpSumCents: bigint;
  monthlyInstalmentExclAdminCents: bigint;
  monthlyInstalmentInclAdminCents: bigint;
  totalInterestCents: bigint;
  totalAdminFeesCents: bigint;
  totalCostOfCreditCents: bigint;
  totalPayableCents: bigint;
}

export type BalloonShockLevel = 'none' | 'moderate' | 'severe';

export interface BalloonStressResult {
  effectiveRatePct: number;
  withBalloon: BalloonScenarioBreakdown;
  withoutBalloon: BalloonScenarioBreakdown;
  basePrimeWithBalloon: BalloonScenarioBreakdown;
  monthlyReliefCents: bigint;
  extraInterestPenaltyCents: bigint;
  rateShockMonthlyDeltaCents: bigint;
  balloonToPricePct: number;
  shockLevel: BalloonShockLevel;
  shockWarningMessage: string;
}

const SCALE = 1_000_000_000_000n; // 10^12 fixed-point scale
const DEFAULT_INITIATION_FEE_CENTS = 120_750n; // R1,207.50 NCA cap
const DEFAULT_MONTHLY_ADMIN_FEE_CENTS = 6_900n; // R69.00 NCA cap

function clampNumber(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function pctToBps(pct: number): bigint {
  return BigInt(Math.round(pct * 100));
}

function divRoundHalfUp(numerator: bigint, denominator: bigint): bigint {
  if (denominator === 0n) return 0n;
  const neg = (numerator < 0n) !== (denominator < 0n);
  const absNum = numerator < 0n ? -numerator : numerator;
  const absDen = denominator < 0n ? -denominator : denominator;
  const q = (absNum + absDen / 2n) / absDen;
  return neg ? -q : q;
}

function powFixed(baseFixed: bigint, exp: number): bigint {
  let result = SCALE;
  let b = baseFixed;
  let e = exp;
  while (e > 0) {
    if ((e & 1) === 1) {
      result = divRoundHalfUp(result * b, SCALE);
    }
    b = divRoundHalfUp(b * b, SCALE);
    e >>= 1;
  }
  return result;
}

export function calculateBigIntScenario(params: {
  vehiclePriceCents: bigint;
  depositPct: number;
  balloonPct: number;
  termMonths: StressTermMonths;
  annualRatePct: number;
  initiationFeeCents: bigint;
  monthlyAdminFeeCents: bigint;
}): BalloonScenarioBreakdown {
  const safePrice = params.vehiclePriceCents > 0n ? params.vehiclePriceCents : 0n;
  const safeDepPct = clampNumber(params.depositPct, 0, 50);
  const safeBalloonPct = clampNumber(params.balloonPct, 0, 45);
  const safeRatePct = clampNumber(params.annualRatePct, 0, 35);

  const depositCents = divRoundHalfUp(safePrice * pctToBps(safeDepPct), 10_000n);
  const balloonLumpSumCents = divRoundHalfUp(safePrice * pctToBps(safeBalloonPct), 10_000n);
  const rawPrincipal = safePrice - depositCents + params.initiationFeeCents;
  const principalCents = rawPrincipal > 0n ? rawPrincipal : 0n;

  const n = params.termMonths;
  const effectiveBalloon =
    balloonLumpSumCents > principalCents ? principalCents : balloonLumpSumCents;

  let monthlyExclAdminCents = 0n;
  if (principalCents > 0n) {
    if (safeRatePct === 0) {
      monthlyExclAdminCents = divRoundHalfUp(principalCents - effectiveBalloon, BigInt(n));
    } else {
      // Monthly rate r = (annualRatePct / 100) / 12 in 10^12 fixed-point
      const rateBps = pctToBps(safeRatePct); // annualRatePct * 100
      // rFixed = rateBps * SCALE / (10_000 * 12)
      const rFixed = divRoundHalfUp(rateBps * SCALE, 120_000n);
      const onePlusR = SCALE + rFixed;
      const powN = powFixed(onePlusR, n);
      const pvBalloon = divRoundHalfUp(effectiveBalloon * SCALE, powN);
      const amortizedPrincipal = principalCents > pvBalloon ? principalCents - pvBalloon : 0n;

      // PMT = amortizedPrincipal * r * (1+r)^n / ((1+r)^n - 1)
      const factorNum = divRoundHalfUp(rFixed * powN, SCALE);
      const factorDen = powN - SCALE;
      if (factorDen > 0n) {
        monthlyExclAdminCents = divRoundHalfUp(amortizedPrincipal * factorNum, factorDen);
      } else {
        monthlyExclAdminCents = divRoundHalfUp(amortizedPrincipal, BigInt(n));
      }
    }
  }

  const monthlyInclAdminCents = monthlyExclAdminCents + params.monthlyAdminFeeCents;
  const totalInstalmentsExclAdmin = monthlyExclAdminCents * BigInt(n);
  const totalRepaidExclAdmin = totalInstalmentsExclAdmin + effectiveBalloon;
  const rawInterest = totalRepaidExclAdmin - principalCents;
  const totalInterestCents = rawInterest > 0n ? rawInterest : 0n;
  const totalAdminFeesCents = params.monthlyAdminFeeCents * BigInt(n);
  const totalCostOfCreditCents =
    totalInterestCents + totalAdminFeesCents + params.initiationFeeCents;
  const totalPayableCents =
    depositCents + totalInstalmentsExclAdmin + totalAdminFeesCents + effectiveBalloon;

  return {
    annualRatePct: safeRatePct,
    principalCents,
    depositCents,
    balloonLumpSumCents: effectiveBalloon,
    monthlyInstalmentExclAdminCents: monthlyExclAdminCents,
    monthlyInstalmentInclAdminCents: monthlyInclAdminCents,
    totalInterestCents,
    totalAdminFeesCents,
    totalCostOfCreditCents,
    totalPayableCents,
  };
}

export function evaluateBalloonStress(input: BalloonStressInput): BalloonStressResult {
  const initiationFeeCents = input.initiationFeeCents ?? DEFAULT_INITIATION_FEE_CENTS;
  const monthlyAdminFeeCents = input.monthlyAdminFeeCents ?? DEFAULT_MONTHLY_ADMIN_FEE_CENTS;
  const safeBasePrime = clampNumber(input.basePrimeRatePct, 5, 25);
  const safeDelta = clampNumber(input.primeDeltaPct, -2, 2);
  const effectiveRatePct = Number((safeBasePrime + safeDelta).toFixed(2));
  const safeBalloonPct = clampNumber(input.balloonPct, 0, 45);

  const withBalloon = calculateBigIntScenario({
    vehiclePriceCents: input.vehiclePriceCents,
    depositPct: input.depositPct,
    balloonPct: safeBalloonPct,
    termMonths: input.termMonths,
    annualRatePct: effectiveRatePct,
    initiationFeeCents,
    monthlyAdminFeeCents,
  });

  const withoutBalloon = calculateBigIntScenario({
    vehiclePriceCents: input.vehiclePriceCents,
    depositPct: input.depositPct,
    balloonPct: 0,
    termMonths: input.termMonths,
    annualRatePct: effectiveRatePct,
    initiationFeeCents,
    monthlyAdminFeeCents,
  });

  const basePrimeWithBalloon = calculateBigIntScenario({
    vehiclePriceCents: input.vehiclePriceCents,
    depositPct: input.depositPct,
    balloonPct: safeBalloonPct,
    termMonths: input.termMonths,
    annualRatePct: safeBasePrime,
    initiationFeeCents,
    monthlyAdminFeeCents,
  });

  const monthlyReliefCents =
    withoutBalloon.monthlyInstalmentInclAdminCents - withBalloon.monthlyInstalmentInclAdminCents;
  const extraInterestPenaltyCents =
    withBalloon.totalInterestCents - withoutBalloon.totalInterestCents;
  const rateShockMonthlyDeltaCents =
    withBalloon.monthlyInstalmentInclAdminCents -
    basePrimeWithBalloon.monthlyInstalmentInclAdminCents;

  let shockLevel: BalloonShockLevel = 'none';
  let shockWarningMessage =
    'Zero balloon selected. You own the vehicle outright at the end of the term with no lump-sum cliff.';

  if (safeBalloonPct >= 30 || (safeBalloonPct >= 20 && input.termMonths >= 72)) {
    shockLevel = 'severe';
    shockWarningMessage = `Severe balloon shock: ${formatZarCents(withBalloon.balloonLumpSumCents)} due in month ${input.termMonths}, plus ${formatZarCents(extraInterestPenaltyCents)} in extra interest vs. a 0% balloon loan.`;
  } else if (safeBalloonPct > 0) {
    shockLevel = 'moderate';
    shockWarningMessage = `Moderate residual exposure: ${formatZarCents(withBalloon.balloonLumpSumCents)} final lump sum due in month ${input.termMonths} (+${formatZarCents(extraInterestPenaltyCents)} extra interest).`;
  }

  return {
    effectiveRatePct,
    withBalloon,
    withoutBalloon,
    basePrimeWithBalloon,
    monthlyReliefCents,
    extraInterestPenaltyCents,
    rateShockMonthlyDeltaCents,
    balloonToPricePct: safeBalloonPct,
    shockLevel,
    shockWarningMessage,
  };
}

export function formatZarCents(cents: bigint): string {
  const neg = cents < 0n;
  const abs = neg ? -cents : cents;
  const rands = abs / 100n;
  const rem = abs % 100n;
  const randsStr = rands.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const remStr = rem.toString().padStart(2, '0');
  return `${neg ? '-' : ''}R ${randsStr}.${remStr}`;
}
