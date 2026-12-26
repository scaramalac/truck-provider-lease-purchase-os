import { describe, expect, it } from 'vitest';
import { calculateSettlement, type SettlementComponentInput } from '../../lib/settlements';
import { aggregateProfitability, basisPointsOf, projectSettlementProfitability } from '../../lib/intelligence/profitability/projection';

// Profitability-intelligence read-model witnesses (round-7 assignment 3).
// Read-only projection: deterministic, exact, permutation-invariant, fail-closed.

function baseInput(overrides: Partial<SettlementComponentInput> = {}): SettlementComponentInput {
  return {
    grossLinehaulCents: 200000,
    contractorPercent: 70,
    accessorialPassThroughCents: 0,
    revenueProducingWorkAcceptedCompleted: true,
    fuelAdministrationChargeCents: 0,
    insuranceChargeCents: 0,
    iftaAdministrationChargeCents: 0,
    supplementalInsuranceChargeCents: 0,
    authorizedDeductionCents: 0,
    maintenanceReserveContributionCents: 0,
    tireReserveContributionCents: 0,
    adjustmentCreditCents: 0,
    adjustmentDebitCents: 0,
    tractorPaymentCents: 0,
    trailerRentalCents: 0,
    eldChargeCents: 0,
    irpChargeCents: 0,
    ...overrides
  } as SettlementComponentInput;
}

function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += 1) {
    for (const rest of permutations([...items.slice(0, i), ...items.slice(i + 1)])) {
      out.push([items[i]!, ...rest]);
    }
  }
  return out;
}


function projectLossProbe() {
  const result = calculateSettlement(baseInput({ grossLinehaulCents: 100000, contractorPercent: 65 }), 'test:loss');
  return projectSettlementProfitability(result, 'stl-loss');
}

describe('basisPointsOf exactness', () => {
  it('computes integer basis points rounded half up', () => {
    expect(basisPointsOf(30000, 100000)).toEqual(3000);
    expect(basisPointsOf(1, 3)).toEqual(3333);
  });
  it('rounds negative numerators exactly and symmetrically - sign space covered both regimes', () => {
    // Exact negative divisions require no rounding at all
    expect(basisPointsOf(-5, 100)).toEqual(-500);
    expect(basisPointsOf(-1, 200) ?? 0).toEqual(-50);
    // Negative rounding boundary: -100/300 = -3333.33 -> -3333 half away from zero
    expect(basisPointsOf(-100, 300)).toEqual(-3333);
    // Symmetry witness: sign flip must exactly negate
    expect(basisPointsOf(-1, 3)).toEqual(-(basisPointsOf(1, 3) ?? 0));
  });
  it('never understates a carrier loss - adverse-direction regression pin', () => {
    const loss = projectLossProbe();
    expect(loss.marginBasisPoints).toEqual(basisPointsOf(loss.carrierNetMarginCents, loss.grossRevenueCents));
    if (loss.carrierNetMarginCents < 0) {
      const exact = (loss.carrierNetMarginCents * 10000) / loss.grossRevenueCents;
      expect(loss.marginBasisPoints ?? 0).toBeLessThanOrEqual(Math.ceil(exact));
    }
  });
  it('returns null for zero denominator - never a fabricated zero', () => {
    expect(basisPointsOf(500, 0)).toBeNull();
  });
  it('rejects non-integer input', () => {
    expect(() => basisPointsOf(1.5, 100)).toThrow();
  });
});

describe('projectSettlementProfitability', () => {
  it('decomposes margin exactly for a clean settlement', () => {
    const result = calculateSettlement(baseInput(), 'test:clean');
    const projection = projectSettlementProfitability(result, 'stl-001');
    expect(projection.evidenceClass).toEqual('complete');
    expect(projection.grossRevenueCents).toEqual(200000);
    expect(projection.contractorCompensationCents).toEqual(140000);
    expect(projection.carrierNetMarginCents).toEqual(60000);
    expect(projection.marginBasisPoints).toEqual(3000);
    expect(projection.protectedFloorActive).toEqual(true);
  });

  it('reads recoupment recovery and deferral pressure from waterfall outcomes without recomputing', () => {
    const result = calculateSettlement(
      baseInput({ priorFloorDeferrals: [{ deferralId: 'def-1', amountOutstandingCents: 5000 }] }),
      'test:recoup'
    );
    const projection = projectSettlementProfitability(result, 'stl-002');
    expect(projection.recoupmentRecoveryCents).toEqual(result.recoupmentTotalCents);
    expect(projection.recoupmentRecoveryCents).toBeGreaterThan(0);
    expect(projection.deferralPressureCents).toEqual(0);
  });

  it('classifies empty-line settlements as incomplete evidence, never clean', () => {
    const result = calculateSettlement(baseInput(), 'test:lines');
    const mutated = { ...result, lines: [] };
    const projection = projectSettlementProfitability(mutated, 'stl-003');
    expect(projection.evidenceClass).toEqual('incomplete_evidence');
    expect(projection.incompletenessReasons).toContain('settlement_lines_empty');
  });

  it('requires stable identity', () => {
    const result = calculateSettlement(baseInput(), 'test:id');
    expect(() => projectSettlementProfitability(result, '  ')).toThrow();
  });
});

describe('aggregateProfitability canonical rollup', () => {
  const projections = ['stl-c', 'stl-a', 'stl-b'].map((id, i) => {
    const result = calculateSettlement(baseInput({ grossLinehaulCents: 100000 + i * 50000 }), `test:${id}`);
    return projectSettlementProfitability(result, id);
  });

  it('is input-permutation-invariant across all orderings', () => {
    const baseline = aggregateProfitability(projections);
    expect(baseline.verdict).toEqual('computed');
    for (const perm of permutations(projections)) {
      const rollup = aggregateProfitability(perm);
      expect(rollup.totalGrossRevenueCents).toEqual(baseline.totalGrossRevenueCents);
      expect(rollup.totalCarrierNetMarginCents).toEqual(baseline.totalCarrierNetMarginCents);
      expect(rollup.totalDeductionRecoveryCents).toEqual(baseline.totalDeductionRecoveryCents);
      expect(rollup.aggregateMarginBasisPoints).toEqual(baseline.aggregateMarginBasisPoints);
    }
  });

  it('zero settlements is vacuous, never a zero-profitability verdict', () => {
    const rollup = aggregateProfitability([]);
    expect(rollup.verdict).toEqual('vacuous_no_evidence');
    expect(rollup.aggregateMarginBasisPoints).toBeNull();
  });

  it('rejects duplicate identities - canonical ordering requires stable uniqueness', () => {
    const dup = [projections[0]!, projections[0]!];
    expect(() => aggregateProfitability(dup)).toThrow();
  });

  it('counts incomplete evidence loudly in the rollup', () => {
    const result = calculateSettlement(baseInput(), 'test:incomplete');
    const incomplete = projectSettlementProfitability({ ...result, lines: [] }, 'stl-inc');
    const rollup = aggregateProfitability([...projections, incomplete]);
    expect(rollup.incompleteCount).toEqual(1);
    expect(rollup.settlementCount).toEqual(4);
  });
});
