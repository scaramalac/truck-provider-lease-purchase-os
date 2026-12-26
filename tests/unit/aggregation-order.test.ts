import { describe, expect, it } from 'vitest';
import { calculateDailyPrincipalBalances, calculateExactSimpleInterestCents } from '../../lib/escrow';
import { calculateSettlement, type SettlementComponentInput } from '../../lib/settlements';

// Permutation-invariance pins (ADJ-7 canonical aggregation-order doctrine).
// Financial aggregation outcomes must not depend on input array ordering.
// Where order IS semantic (the waterfall tier sequence), it is declared in
// lib/settlements.ts and deliberately not pinned here.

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

function rotations<T>(items: T[]): T[][] {
  return items.map((_, i) => [...items.slice(i), ...items.slice(0, i)]);
}

describe('escrow aggregation - permutation invariance', () => {
  const transactions = [
    { transaction_date: '2026-01-05', principal_effect_cents: 10000n },
    { transaction_date: '2026-01-05', principal_effect_cents: -2500n },
    { transaction_date: '2026-01-03', principal_effect_cents: 5000n },
    { transaction_date: '2026-01-08', principal_effect_cents: 750n }
  ];

  it('daily principal balances are identical across all input permutations', () => {
    const baseline = calculateDailyPrincipalBalances(transactions, '2026-01-01', '2026-01-10');
    for (const perm of permutations(transactions)) {
      const result = calculateDailyPrincipalBalances(perm, '2026-01-01', '2026-01-10');
      expect(result.map((row) => [row.balanceDate, row.closingPrincipalCents.toString(), row.sourceTransactionCount])).toEqual(
        baseline.map((row) => [row.balanceDate, row.closingPrincipalCents.toString(), row.sourceTransactionCount])
      );
    }
  });

  it('exact simple interest is identical across rotations of daily-balance input', () => {
    const balances = calculateDailyPrincipalBalances(transactions, '2026-01-01', '2026-01-10');
    const baseline = calculateExactSimpleInterestCents(balances, '5');
    for (const rotated of rotations(balances)) {
      if (rotated === balances) continue;
      const result = calculateExactSimpleInterestCents(rotated, '5');
      expect(result.interestCents.toString()).toEqual(baseline.interestCents.toString());
      expect(result.principalDayCents.toString()).toEqual(baseline.principalDayCents.toString());
    }
  });
});

describe('settlement aggregation - permutation invariance', () => {
  const baseInput: SettlementComponentInput = {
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
    irpChargeCents: 0
  } as SettlementComponentInput;

  function summarize(result: ReturnType<typeof calculateSettlement>) {
    return {
      net: result.netSettlementCents,
      deductions: result.totalDeductionsCents,
      lines: result.lines.map((line) => [line.lineType, line.amountCents, line.description]),
      deferralsCreated: result.deferralsCreated.map((d) => [d.lineType, d.amountCents]),
      recoupments: result.recoupments.map((r) => [r.deferralId, r.amountCents]),
      waterfall: result.waterfallProof.map((w) => [w.lineType, w.collectedAmountCents, w.deferredAmountCents, w.skippedAmountCents])
    };
  }

  it('ancillary charge input permutation does not change waterfall outcomes', () => {
    const ancillary = [
      { description: 'Ancillary alpha', amountCents: 30000, contractualBasis: 'auth alpha', sourceReference: 'src:alpha', chargeEventId: 'evt-alpha' },
      { description: 'Ancillary beta', amountCents: 30000, contractualBasis: 'auth beta', sourceReference: 'src:beta', chargeEventId: 'evt-beta' },
      { description: 'Ancillary gamma', amountCents: 30000, contractualBasis: 'auth gamma', sourceReference: 'src:gamma', chargeEventId: 'evt-gamma' }
    ];
    // Compensation 140000; floor 20000; ancillary total 90000 - scarce enough that
    // collection order decides which charge defers (non-vacuity: outcomes differ
    // per-charge, so order-dependence would be observable).
    const input = { ...baseInput, ancillaryServiceCharges: ancillary };
    const baseline = summarize(calculateSettlement(input, 'perm-test'));
    for (const perm of permutations(ancillary)) {
      const result = summarize(calculateSettlement({ ...baseInput, ancillaryServiceCharges: perm }, 'perm-test'));
      expect(result).toEqual(baseline);
    }
  });

  it('prior deferral input permutation does not change scarce-capacity recoupment allocation', () => {
    const priorFloorDeferrals = [
      { deferralId: 'def-c', amountOutstandingCents: 40000 },
      { deferralId: 'def-a', amountOutstandingCents: 40000 },
      { deferralId: 'def-b', amountOutstandingCents: 40000 }
    ];
    // Capacity is 25% of positive-above-floor - deliberately scarce vs total outstanding,
    // so allocation order decides WHICH deferral is paid (non-vacuity witness).
    const input = { ...baseInput, priorFloorDeferrals };
    const baseline = summarize(calculateSettlement(input, 'perm-test'));
    const baselineRecoup = baseline.recoupments;
    expect(baselineRecoup.length).toBeGreaterThan(0);
    for (const perm of permutations(priorFloorDeferrals)) {
      const result = summarize(calculateSettlement({ ...baseInput, priorFloorDeferrals: perm }, 'perm-test'));
      expect(result.recoupments).toEqual(baselineRecoup);
      expect(result.net).toEqual(baseline.net);
    }
  });

  it('canonical order is ascending by stable identity - recoupment witnesses name the winner', () => {
    const priorFloorDeferrals = [
      { deferralId: 'def-z', amountOutstandingCents: 40000 },
      { deferralId: 'def-a', amountOutstandingCents: 40000 }
    ];
    const result = calculateSettlement({ ...baseInput, priorFloorDeferrals }, 'perm-test');
    expect(result.recoupments.length).toBeGreaterThan(0);
    expect(result.recoupments[0]!.deferralId).toEqual('def-a');
  });
});
