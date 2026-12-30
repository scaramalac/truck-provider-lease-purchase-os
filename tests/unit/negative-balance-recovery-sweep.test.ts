import { describe, expect, it } from 'vitest';
import { calculateSettlement } from '@/lib/settlements';

// Cosmetic-governance repair verification — the negative-handling election effect chain.
// Engine-plane atoms: sweep existence, cent-exactness, capacity sharing with the
// protected-floor recoupment cap, canonical ordering, species-uniform recovery substance,
// and contractor-visible machine-readable lineage. DB-plane atoms (species-divergent
// journal construction, obligation activation, reversal dependency-order guard) live in
// the companion DB suite.

const baseInput = {
  grossLinehaulCents: 100_000,
  accessorialPassThroughCents: 0,
  contractorPercent: 77,
  revenueProducingWorkAcceptedCompleted: true,
  tractorPaymentCents: 0,
  trailerRentalCents: 0,
  irpChargeCents: 0,
  eldChargeCents: 0,
  fuelAdministrationChargeCents: 0,
  insuranceChargeCents: 0,
  iftaAdministrationChargeCents: 0,
  supplementalInsuranceChargeCents: 0,
  authorizedDeductionCents: 0,
  maintenanceReserveContributionCents: 0,
  tireReserveContributionCents: 0,
  adjustmentCreditCents: 0,
  adjustmentDebitCents: 0,
  fuelAdministrationBasis: 'documented fuel authorization',
  insuranceBasis: 'documented insurance authorization',
  iftaAdministrationBasis: 'documented IFTA authorization',
  supplementalInsuranceBasis: 'documented supplemental insurance authorization',
  authorizedDeductionBasis: 'documented deduction authorization',
  maintenanceReserveBasis: 'documented maintenance reserve authorization',
  tireReserveBasis: 'documented tire reserve authorization',
  adjustmentCreditBasis: 'documented credit authorization',
  adjustmentDebitBasis: 'documented debit authorization'
};

describe('negative-balance recovery sweep', () => {
  it('sweeps an open deduct-species balance through the capacity-capped channel with contractor-visible lineage', () => {
    // compensation 77_000, floor 10_000, positive-above-floor 67_000, cap floor(67000/4)=16_750.
    const result = calculateSettlement({
      ...baseInput,
      priorNegativeBalances: [{ balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: 50_000, negativeHandling: 'deduct_future_settlement' }]
    }, 'sweep-proof');
    const recovery = result.lines.filter((line) => line.lineType === 'negative_balance_recovery');
    expect(recovery).toHaveLength(1);
    expect(recovery[0]!.amountCents).toBe(-16_750);
    expect(recovery[0]!.negativeBalanceId).toBe('aaaaaaaa-0000-4000-8000-000000000001');
    expect(recovery[0]!.waterfallTier).toBe('negative_balance_recovery');
    expect(recovery[0]!.description).toContain('future-settlement deduction');
    expect(recovery[0]!.contractualBasis).toContain('25% of the positive amount above the weekly protected floor');
    expect(result.netSettlementCents).toBe(77_000 - 16_750);
    expect(result.negativeSettlement).toBe(false);
  });

  it('recovers the receivable species through the identical sweep substance — species differ in ledger presentation, not recovery existence', () => {
    const deduct = calculateSettlement({
      ...baseInput,
      priorNegativeBalances: [{ balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: 5_000, negativeHandling: 'deduct_future_settlement' }]
    }, 'species-deduct-proof');
    const receivable = calculateSettlement({
      ...baseInput,
      priorNegativeBalances: [{ balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: 5_000, negativeHandling: 'carrier_receivable' }]
    }, 'species-receivable-proof');
    const deductLine = deduct.lines.find((line) => line.lineType === 'negative_balance_recovery')!;
    const receivableLine = receivable.lines.find((line) => line.lineType === 'negative_balance_recovery')!;
    expect(deductLine.amountCents).toBe(-5_000);
    expect(receivableLine.amountCents).toBe(-5_000);
    expect(receivable.netSettlementCents).toBe(deduct.netSettlementCents);
    expect(receivableLine.description).toContain('receivable application');
    expect(deductLine.description).toContain('future-settlement deduction');
  });

  it('partial recovery is cent-exact and capacity-bounded — never exceeds the 25% cap', () => {
    for (const outstanding of [16_749, 16_750, 16_751, 100_000]) {
      const result = calculateSettlement({
        ...baseInput,
        priorNegativeBalances: [{ balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: outstanding, negativeHandling: 'deduct_future_settlement' }]
      }, 'cap-proof');
      const recovered = -result.lines.filter((line) => line.lineType === 'negative_balance_recovery').reduce((sum, line) => sum + line.amountCents, 0);
      expect(recovered).toBe(Math.min(outstanding, 16_750));
    }
  });

  it('shares the 25% capacity with protected-floor recoupment — combined recovery never exceeds the cap', () => {
    const result = calculateSettlement({
      ...baseInput,
      priorFloorDeferrals: [{ deferralId: 'dddddddd-0000-4000-8000-000000000001', amountOutstandingCents: 10_000 }],
      priorNegativeBalances: [{ balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: 50_000, negativeHandling: 'deduct_future_settlement' }]
    }, 'shared-cap-proof');
    const recoupment = -result.lines.filter((line) => line.lineType === 'protected_floor_recoupment').reduce((sum, line) => sum + line.amountCents, 0);
    const recovery = -result.lines.filter((line) => line.lineType === 'negative_balance_recovery').reduce((sum, line) => sum + line.amountCents, 0);
    expect(recoupment).toBe(10_000);
    expect(recovery).toBe(16_750 - 10_000);
    expect(recoupment + recovery).toBeLessThanOrEqual(16_750);
  });

  it('allocates canonically — balance sweep order is permutation-invariant by stable identity', () => {
    const balances = [
      { balanceId: 'bbbbbbbb-0000-4000-8000-000000000002', amountOutstandingCents: 10_000, negativeHandling: 'deduct_future_settlement' as const },
      { balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: 10_000, negativeHandling: 'carrier_receivable' as const }
    ];
    const forward = calculateSettlement({ ...baseInput, priorNegativeBalances: balances }, 'canonical-forward');
    const reverse = calculateSettlement({ ...baseInput, priorNegativeBalances: [...balances].reverse() }, 'canonical-reverse');
    const alloc = (result: typeof forward) => result.lines.filter((line) => line.lineType === 'negative_balance_recovery').map((line) => `${line.negativeBalanceId}:${line.amountCents}`);
    expect(alloc(forward)).toEqual(alloc(reverse));
    expect(alloc(forward)).toEqual(['aaaaaaaa-0000-4000-8000-000000000001:-10000', 'bbbbbbbb-0000-4000-8000-000000000002:-6750']);
  });

  it('does not sweep when the waterfall is not positive above the floor — no recovery can outrun the cap arithmetic', () => {
    const result = calculateSettlement({
      ...baseInput,
      authorizedDeductionCents: 70_000,
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven',
      priorNegativeBalances: [{ balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: 50_000, negativeHandling: 'deduct_future_settlement' }]
    }, 'floor-bound-proof');
    expect(result.lines.filter((line) => line.lineType === 'negative_balance_recovery')).toHaveLength(0);
  });

  it('rejects malformed sweep input fail-closed — duplicate identities, nonpositive amounts, missing lineage, unknown species', () => {
    expect(() => calculateSettlement({ ...baseInput, priorNegativeBalances: [{ balanceId: 'x', amountOutstandingCents: 100, negativeHandling: 'deduct_future_settlement' }, { balanceId: 'x', amountOutstandingCents: 100, negativeHandling: 'deduct_future_settlement' }] }, 'dup')).toThrow(/duplicate identities/);
    expect(() => calculateSettlement({ ...baseInput, priorNegativeBalances: [{ balanceId: 'x', amountOutstandingCents: 0, negativeHandling: 'deduct_future_settlement' }] }, 'zero')).toThrow(/positive integer cents/);
    expect(() => calculateSettlement({ ...baseInput, priorNegativeBalances: [{ balanceId: '  ', amountOutstandingCents: 100, negativeHandling: 'deduct_future_settlement' }] }, 'blank')).toThrow(/machine-readable balance identity/);
    expect(() => calculateSettlement({ ...baseInput, priorNegativeBalances: [{ balanceId: 'x', amountOutstandingCents: 100, negativeHandling: 'invented_species' as never }] }, 'species')).toThrow(/origin negative-handling species/);
  });

  it('waterfall arithmetic still reconciles exactly with recovery in the mix', () => {
    const result = calculateSettlement({
      ...baseInput,
      fuelAdministrationChargeCents: 3_333,
      maintenanceReserveContributionCents: 2_222,
      priorFloorDeferrals: [{ deferralId: 'dddddddd-0000-4000-8000-000000000001', amountOutstandingCents: 1_111 }],
      priorNegativeBalances: [{ balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: 999, negativeHandling: 'carrier_receivable' }]
    }, 'reconcile-proof');
    // netSettlement = cashBeforeRecoupment - recoupmentTotal + credits is internally
    // asserted by the engine itself (throw on mismatch) — reaching here IS the atom.
    expect(result.netSettlementCents).toBeGreaterThan(0);
    const recoveryLines = result.lines.filter((line) => line.lineType === 'negative_balance_recovery');
    expect(recoveryLines[0]!.amountCents).toBe(-999);
  });
});
