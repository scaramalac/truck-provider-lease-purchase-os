export type ContractorWeeklyFinancialInput = {
  settlementCashCents: number | null;
  outsideBusinessExpenseCents: number | null;
  financingPrincipalCents: number | null;
  financingExpenseCents: number | null;
  refundableReserveContributionCents: number | null;
  depreciationExpenseCents: number | null;
  otherCurrentPaymentObligationCents: number | null;
};

export type ContractorWeeklyFinancialMeasures = {
  netSettlementCashCents: number;
  expensesPaidOutsideSettlementCents: number;
  operatingIncomeBeforeIncomeTaxCents: number;
  financingPrincipalReductionCents: number;
  financingExpenseCents: number;
  refundableEscrowReserveContributionCents: number;
  cashAvailableAfterCurrentPaymentObligationsCents: number;
  equipmentOwnershipEconomicsCents: number;
};

function cents(value: number | null) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

// FINDING-2 repair (CTO adjudication 2026-12-27, binding): net settlement cash is a SIGNED
// quantity — negative net is a real, adjudicated-reachable financial state (nondeferrable
// chargebacks collect in full regardless of floor; the negative-handling election governs
// exactly that state). Validating it with the unsigned constraint suppressed the measures
// entirely on the contractor's most financially adverse weeks — asymmetry-of-truth against
// the protected party. The six other inputs remain unsigned; negative input there is
// genuinely invalid data and the fail-closed rejection must not weaken.
function signedCents(value: number | null) {
  return typeof value === 'number' && Number.isSafeInteger(value) ? value : null;
}

export function contractorFinancialMeasuresComplete(input: ContractorWeeklyFinancialInput) {
  if (signedCents(input.settlementCashCents) === null) return false;
  return [
    input.outsideBusinessExpenseCents,
    input.financingPrincipalCents,
    input.financingExpenseCents,
    input.refundableReserveContributionCents,
    input.depreciationExpenseCents,
    input.otherCurrentPaymentObligationCents
  ].every((value) => cents(value) !== null);
}

/**
 * Authoritative synthetic methodology pending accounting approval.
 * Operating income uses expenses, not balance-sheet principal or refundable reserve allocations.
 * OutsideBusinessExpenseCents must therefore exclude financing principal, financing expense,
 * depreciation, and refundable reserve contributions to avoid double counting.
 */
export function calculateContractorWeeklyFinancialMeasures(input: ContractorWeeklyFinancialInput): ContractorWeeklyFinancialMeasures | null {
  if (!contractorFinancialMeasuresComplete(input)) return null;
  const settlementCash = signedCents(input.settlementCashCents)!;
  const outsideExpenses = cents(input.outsideBusinessExpenseCents)!;
  const principal = cents(input.financingPrincipalCents)!;
  const financingExpense = cents(input.financingExpenseCents)!;
  const reserve = cents(input.refundableReserveContributionCents)!;
  const depreciation = cents(input.depreciationExpenseCents)!;
  const otherObligations = cents(input.otherCurrentPaymentObligationCents)!;
  return {
    netSettlementCashCents: settlementCash,
    expensesPaidOutsideSettlementCents: outsideExpenses,
    operatingIncomeBeforeIncomeTaxCents: settlementCash - outsideExpenses - financingExpense - depreciation,
    financingPrincipalReductionCents: principal,
    financingExpenseCents: financingExpense,
    refundableEscrowReserveContributionCents: reserve,
    cashAvailableAfterCurrentPaymentObligationsCents: settlementCash - outsideExpenses - principal - financingExpense - reserve - otherObligations,
    equipmentOwnershipEconomicsCents: principal - depreciation
  };
}

export const CONTRACTOR_EARNINGS_METHODOLOGY = 'Operating income before income tax = net settlement cash - expenses paid outside settlement - financing expense - depreciation expense. Financing principal reduction is equity/balance-sheet improvement, not an expense. Refundable escrow/reserve contributions are contractor-owned cash allocations, not expenses. Cash available after current payment obligations separately deducts principal, financing expense, reserve contributions, outside expenses, and other current payment obligations. Equipment ownership economics = principal reduction - depreciation. Methodology requires final accounting approval before actual operational reporting.';
