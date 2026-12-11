import { describe, expect, it } from 'vitest';
import { calculateContractorWeeklyFinancialMeasures, contractorFinancialMeasuresComplete } from '@/lib/contractor-earnings';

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
});
