import { describe, expect, it } from 'vitest';
import { calculateContractorWeeklyFinancialMeasures, contractorFinancialMeasuresComplete } from '@/lib/contractor-earnings';
import { formatCents } from '@/lib/lifecycle';

describe('contractor earnings versus cash-flow methodology', () => {
  it('separates operating income, financing principal, financing expense, reserves, spendable cash, and ownership economics', () => {
    expect(calculateContractorWeeklyFinancialMeasures({
      settlementCashCents: 250000,
      outsideBusinessExpenseCents: 70000,
      financingPrincipalCents: 30000,
      financingExpenseCents: 5000,
      refundableReserveContributionCents: 10000,
      depreciationExpenseCents: 10000,
      otherCurrentPaymentObligationCents: 20000
    })).toEqual({
      netSettlementCashCents: 250000,
      expensesPaidOutsideSettlementCents: 70000,
      operatingIncomeBeforeIncomeTaxCents: 165000,
      financingPrincipalReductionCents: 30000,
      financingExpenseCents: 5000,
      refundableEscrowReserveContributionCents: 10000,
      cashAvailableAfterCurrentPaymentObligationsCents: 115000,
      equipmentOwnershipEconomicsCents: 20000
    });
  });

  it('preserves missing-data state instead of treating unknown financing or obligations as zero', () => {
    const input = {
      settlementCashCents: 250000,
      outsideBusinessExpenseCents: 70000,
      financingPrincipalCents: 30000,
      financingExpenseCents: null,
      refundableReserveContributionCents: 10000,
      depreciationExpenseCents: 10000,
      otherCurrentPaymentObligationCents: 20000
    };
    expect(contractorFinancialMeasuresComplete(input)).toBe(false);
    expect(calculateContractorWeeklyFinancialMeasures(input)).toBeNull();
  });
  // FINDING-2 pins (CTO adjudication 2026-12-27): negative net settlement cash is a real,
  // adjudicated-reachable financial state. It must flow through exactly — never suppressed
  // as missing — while the six inherently non-negative inputs keep their unsigned rejection.

  it('computes exact negative measures for a negative-net week instead of suppressing them', () => {
    const input = {
      settlementCashCents: -45000,
      outsideBusinessExpenseCents: 70000,
      financingPrincipalCents: 30000,
      financingExpenseCents: 5000,
      refundableReserveContributionCents: 10000,
      depreciationExpenseCents: 10000,
      otherCurrentPaymentObligationCents: 20000
    };
    expect(contractorFinancialMeasuresComplete(input)).toBe(true);
    expect(calculateContractorWeeklyFinancialMeasures(input)).toEqual({
      netSettlementCashCents: -45000,
      expensesPaidOutsideSettlementCents: 70000,
      operatingIncomeBeforeIncomeTaxCents: -45000 - 70000 - 5000 - 10000,
      financingPrincipalReductionCents: 30000,
      financingExpenseCents: 5000,
      refundableEscrowReserveContributionCents: 10000,
      cashAvailableAfterCurrentPaymentObligationsCents: -45000 - 70000 - 30000 - 5000 - 10000 - 20000,
      equipmentOwnershipEconomicsCents: 20000
    });
  });

  it('keeps fail-closed rejection for negative input in the six inherently non-negative fields', () => {
    const base = {
      settlementCashCents: 250000,
      outsideBusinessExpenseCents: 70000,
      financingPrincipalCents: 30000,
      financingExpenseCents: 5000,
      refundableReserveContributionCents: 10000,
      depreciationExpenseCents: 10000,
      otherCurrentPaymentObligationCents: 20000
    };
    const unsignedFields = [
      'outsideBusinessExpenseCents',
      'financingPrincipalCents',
      'financingExpenseCents',
      'refundableReserveContributionCents',
      'depreciationExpenseCents',
      'otherCurrentPaymentObligationCents'
    ] as const;
    for (const field of unsignedFields) {
      const input = { ...base, [field]: -1 };
      expect(contractorFinancialMeasuresComplete(input)).toBe(false);
      expect(calculateContractorWeeklyFinancialMeasures(input)).toBeNull();
    }
  });

  it('treats zero settlement cash as present data, distinct from missing', () => {
    const input = {
      settlementCashCents: 0,
      outsideBusinessExpenseCents: 70000,
      financingPrincipalCents: 30000,
      financingExpenseCents: 5000,
      refundableReserveContributionCents: 10000,
      depreciationExpenseCents: 10000,
      otherCurrentPaymentObligationCents: 20000
    };
    expect(contractorFinancialMeasuresComplete(input)).toBe(true);
    expect(calculateContractorWeeklyFinancialMeasures(input)?.netSettlementCashCents).toBe(0);
  });

  it('formatCents renders negative positions exactly under the canonical contract — never clamped or zero-substituted', () => {
    // the canonical contract pins sign-after-dollar as a deliberate design decision
    // (tests/unit/format-cents.test.ts — 'behavior pin, not endorsement'); the FINDING-2
    // requirement is exactness: sign present, magnitude exact, nothing suppressed
    expect(formatCents(-130000)).toBe('$-1,300.00');
    expect(formatCents(-1)).toBe('$-0.01');
    expect(formatCents(0)).toBe('$0.00');
    expect(formatCents(250000)).toBe('$2,500.00');
  });

});
