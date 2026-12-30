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

// CG-3 multi-week chain vectors (gino cg3-multiweek-chain-vectors-2026-12-30) — termination
// arithmetic pre-discharged at the engine plane. The chain simulation iterates the genuine
// engine week-over-week carrying the derived outstanding forward, exactly the composition
// the DB plane executes through settlement posting. All arithmetic integer-exact — any
// one-cent deviation is defect, no tolerance band exists.
describe('CG-3 multi-week chain termination vectors', () => {
  function simulateWeek(balanceOutstanding: number, deferralOutstanding = 0, revenueProducing = true) {
    const result = calculateSettlement({
      ...baseInput,
      revenueProducingWorkAcceptedCompleted: revenueProducing,
      priorNegativeBalances: balanceOutstanding > 0 ? [{ balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: balanceOutstanding, negativeHandling: 'deduct_future_settlement' }] : [],
      priorFloorDeferrals: deferralOutstanding > 0 ? [{ deferralId: 'bbbbbbbb-0000-4000-8000-000000000001', amountOutstandingCents: deferralOutstanding }] : []
    }, `chain-week-${balanceOutstanding}-${deferralOutstanding}`);
    const recovery = result.lines.filter((line) => line.lineType === 'negative_balance_recovery').reduce((sum, line) => sum + -line.amountCents, 0);
    const recoupment = result.lines.filter((line) => line.lineType === 'protected_floor_recoupment').reduce((sum, line) => sum + -line.amountCents, 0);
    return { recovery, recoupment };
  }

  it('V-CHAIN-1 — balance 50000 terminates cleanly in exactly 3 weeks with zero residue', () => {
    let outstanding = 50_000;
    const recovered: number[] = [];
    for (let week = 0; week < 3; week++) {
      const { recovery } = simulateWeek(outstanding);
      recovered.push(recovery);
      outstanding -= recovery;
    }
    expect(recovered).toEqual([16_750, 16_750, 16_500]);
    expect(outstanding).toBe(0);
    expect(recovered.reduce((sum, row) => sum + row, 0)).toBe(50_000);
  });

  it('V-CHAIN-2 — one-cent residue boundary: balance 16751 strands nothing across the week boundary', () => {
    let outstanding = 16_751;
    const week1 = simulateWeek(outstanding);
    expect(week1.recovery).toBe(16_750);
    outstanding -= week1.recovery;
    expect(outstanding).toBe(1);
    const week2 = simulateWeek(outstanding);
    expect(week2.recovery).toBe(1);
    outstanding -= week2.recovery;
    expect(outstanding).toBe(0);
  });

  it('V-CHAIN-3 — shared cap composition: balance 50000 + deferral 8000 terminates week 4; combined recovery never exceeds 16750 in any week', () => {
    let balance = 50_000;
    let deferral = 8_000;
    const weekly: Array<{ recovery: number; recoupment: number }> = [];
    for (let week = 0; week < 4; week++) {
      const result = simulateWeek(balance, deferral);
      weekly.push(result);
      expect(result.recovery + result.recoupment).toBeLessThanOrEqual(16_750);
      balance -= result.recovery;
      deferral -= result.recoupment;
    }
    expect(weekly[0]).toEqual({ recovery: 8_750, recoupment: 8_000 });
    expect(weekly[1]).toEqual({ recovery: 16_750, recoupment: 0 });
    expect(weekly[2]).toEqual({ recovery: 16_750, recoupment: 0 });
    expect(weekly[3]).toEqual({ recovery: 7_750, recoupment: 0 });
    expect(balance).toBe(0);
    expect(deferral).toBe(0);
  });

  it('V-CHAIN-4 — stall-and-resume honesty: zero-capacity week recovers exactly zero and the chain terminates one week later', () => {
    let outstanding = 30_000;
    const stalled = simulateWeek(outstanding, 0, false);
    expect(stalled.recovery).toBe(0);
    outstanding -= stalled.recovery;
    expect(outstanding).toBe(30_000);
    const week2 = simulateWeek(outstanding);
    expect(week2.recovery).toBe(16_750);
    outstanding -= week2.recovery;
    const week3 = simulateWeek(outstanding);
    expect(week3.recovery).toBe(13_250);
    outstanding -= week3.recovery;
    expect(outstanding).toBe(0);
  });

  it('V-CHAIN-5 — species uniformity: identical chains under each species produce identical recovery amounts week-over-week', () => {
    for (const species of ['deduct_future_settlement', 'carrier_receivable'] as const) {
      let outstanding = 50_000;
      const recovered: number[] = [];
      while (outstanding > 0 && recovered.length < 10) {
        const result = calculateSettlement({
          ...baseInput,
          priorNegativeBalances: [{ balanceId: 'aaaaaaaa-0000-4000-8000-000000000001', amountOutstandingCents: outstanding, negativeHandling: species }]
        }, `species-chain-${species}-${outstanding}`);
        const recovery = result.lines.filter((line) => line.lineType === 'negative_balance_recovery').reduce((sum, line) => sum + -line.amountCents, 0);
        recovered.push(recovery);
        outstanding -= recovery;
      }
      expect(recovered).toEqual([16_750, 16_750, 16_500]);
      expect(outstanding).toBe(0);
    }
  });
});
