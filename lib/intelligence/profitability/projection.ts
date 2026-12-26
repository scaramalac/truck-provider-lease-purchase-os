// Profitability-intelligence read model (round-7 assignment 3).
//
// Intelligence-first overlay: OBSERVE and CLASSIFY only. This module is a pure
// deterministic projection over settlement canon surfaces - no write paths, no
// mutation, no autonomous action. It consumes the aggregation-order-pinned
// arithmetic of lib/settlements.ts (ADJ-7) and never re-implements the
// waterfall: the settlement engine computes outcomes; this projection READS them.
//
// Doctrine bindings:
// - Exact integer-cent arithmetic throughout; ratios in integer basis points.
// - Incomplete evidence classifies INCOMPLETE_EVIDENCE, never silently zero -
//   absent evidence can never yield a clean profitability verdict (the
//   round-5 UNKNOWN-never-compliant doctrine applied to analytics).
// - Aggregation across settlements follows canonical ascending-by-stable-
//   identity ordering (ADJ-7); rollup outcomes are input-permutation-invariant.
// - Zero settlements is NOT a zero-profitability verdict - vacuity fail-closed.

import type { calculateSettlement } from '../../settlements';

type SettlementResult = ReturnType<typeof calculateSettlement>;

export type ProfitabilityEvidenceClass = 'complete' | 'incomplete_evidence';

export type SettlementProfitabilityProjection = {
  settlementIdentity: string;
  evidenceClass: ProfitabilityEvidenceClass;
  incompletenessReasons: string[];
  grossRevenueCents: number;
  contractorCompensationCents: number;
  deductionRecoveryCents: number;
  recoupmentRecoveryCents: number;
  reserveCollectedCents: number;
  deferralPressureCents: number;
  carrierNetMarginCents: number;
  marginBasisPoints: number | null;
  protectedFloorActive: boolean;
};

export type ProfitabilityRollup = {
  settlementCount: number;
  incompleteCount: number;
  verdict: 'computed' | 'vacuous_no_evidence';
  totalGrossRevenueCents: number;
  totalContractorCompensationCents: number;
  totalDeductionRecoveryCents: number;
  totalCarrierNetMarginCents: number;
  aggregateMarginBasisPoints: number | null;
  orderingDeclaration: string;
};

const RESERVE_LINE_TYPES = new Set(['maintenance_reserve_contribution', 'tire_reserve_contribution']);

/** Integer basis points (1/100 of a percent), rounded half up; null when denominator is zero. */
export function basisPointsOf(numeratorCents: number, denominatorCents: number): number | null {
  if (!Number.isSafeInteger(numeratorCents) || !Number.isSafeInteger(denominatorCents)) throw new Error('basis-point inputs must be safe integer cents');
  if (denominatorCents <= 0) return null;
  const numerator = BigInt(numeratorCents) * 10000n;
  const denominator = BigInt(denominatorCents);
  // Sign-aware rounding, half away from zero: BigInt division truncates toward
  // zero, so the half-denominator correction must flip sign with the numerator.
  // Unconditional addition rounds every negative remainder +1 toward zero -
  // including exact negative divisions requiring no rounding - systematically
  // understating carrier losses. Symmetry declaration: half away from zero,
  // matching the round-half-up doctrine for positive amounts exactly.
  const half = denominator / 2n;
  const adjusted = numerator >= 0n ? numerator + half : numerator - half;
  return Number(adjusted / denominator);
}

/**
 * Projects the carrier-margin decomposition of one settlement result.
 * Read-only: consumes the waterfall outcome, never recomputes it.
 * identity must be stable across periods for canonical rollup ordering.
 */
export function projectSettlementProfitability(result: SettlementResult, settlementIdentity: string): SettlementProfitabilityProjection {
  if (!settlementIdentity.trim()) throw new Error('profitability projection requires stable settlement identity');
  const incompletenessReasons: string[] = [];
  if (!Number.isSafeInteger(result.grossLinehaulCents)) incompletenessReasons.push('gross_linehaul_missing');
  if (result.waterfallProof.length === 0 && result.totalDeductionsCents !== 0) incompletenessReasons.push('waterfall_proof_missing_with_nonzero_deductions');
  if (result.lines.length === 0) incompletenessReasons.push('settlement_lines_empty');

  let recoupmentRecoveryCents = 0;
  let reserveCollectedCents = 0;
  for (const line of result.lines) {
    if (line.lineType === 'protected_floor_recoupment') recoupmentRecoveryCents += -line.amountCents;
    if (RESERVE_LINE_TYPES.has(line.lineType)) reserveCollectedCents += -line.amountCents;
  }
  const deferralPressureCents = result.deferralsCreated.reduce((sum, deferral) => sum + deferral.amountCents, 0);

  // Carrier net margin: revenue retained after contractor compensation.
  // Deduction recovery is a passthrough of contractor-owed program costs, not
  // margin; the margin line is gross revenue minus compensation cost. Deferral
  // pressure is reported separately as forward obligation inventory.
  const carrierNetMarginCents = result.grossLinehaulCents + result.accessorialPassThroughCents - result.contractorCompensationCents;

  return {
    settlementIdentity,
    evidenceClass: incompletenessReasons.length === 0 ? 'complete' : 'incomplete_evidence',
    incompletenessReasons,
    grossRevenueCents: result.grossLinehaulCents,
    contractorCompensationCents: result.contractorCompensationCents,
    deductionRecoveryCents: result.totalDeductionsCents,
    recoupmentRecoveryCents,
    reserveCollectedCents,
    deferralPressureCents,
    carrierNetMarginCents,
    marginBasisPoints: basisPointsOf(carrierNetMarginCents, result.grossLinehaulCents),
    protectedFloorActive: result.protectedFloorApplies
  };
}

/**
 * Canonical rollup across settlements (ADJ-7): projections are ordered
 * ascending-by-stable-identity before aggregation. Addition of exact integer
 * cents commutes, so totals are permutation-invariant mathematically; the
 * canonical ordering governs any future order-sensitive extension and makes
 * the ordering declaration explicit rather than implicit.
 */
export function aggregateProfitability(projections: SettlementProfitabilityProjection[]): ProfitabilityRollup {
  if (projections.length === 0) {
    return {
      settlementCount: 0,
      incompleteCount: 0,
      verdict: 'vacuous_no_evidence',
      totalGrossRevenueCents: 0,
      totalContractorCompensationCents: 0,
      totalDeductionRecoveryCents: 0,
      totalCarrierNetMarginCents: 0,
      aggregateMarginBasisPoints: null,
      orderingDeclaration: 'vacuous - no evidence; zero settlements is never a zero-profitability verdict'
    };
  }
  const identities = projections.map((projection) => projection.settlementIdentity);
  if (new Set(identities).size !== identities.length) throw new Error('profitability rollup requires unique stable settlement identities');
  const canonical = [...projections].sort((a, b) => (a.settlementIdentity < b.settlementIdentity ? -1 : a.settlementIdentity > b.settlementIdentity ? 1 : 0));
  let totalGrossRevenueCents = 0;
  let totalContractorCompensationCents = 0;
  let totalDeductionRecoveryCents = 0;
  let totalCarrierNetMarginCents = 0;
  let incompleteCount = 0;
  for (const projection of canonical) {
    totalGrossRevenueCents += projection.grossRevenueCents;
    totalContractorCompensationCents += projection.contractorCompensationCents;
    totalDeductionRecoveryCents += projection.deductionRecoveryCents;
    totalCarrierNetMarginCents += projection.carrierNetMarginCents;
    if (projection.evidenceClass === 'incomplete_evidence') incompleteCount += 1;
  }
  return {
    settlementCount: canonical.length,
    incompleteCount,
    verdict: 'computed',
    totalGrossRevenueCents,
    totalContractorCompensationCents,
    totalDeductionRecoveryCents,
    totalCarrierNetMarginCents,
    aggregateMarginBasisPoints: basisPointsOf(totalCarrierNetMarginCents, totalGrossRevenueCents),
    orderingDeclaration: 'Canonical aggregation order (ADJ-7): ascending-by-stable-settlement-identity; exact integer-cent addition commutes, making rollup totals input-permutation-invariant.'
  };
}
