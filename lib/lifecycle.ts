export function cents(value: number) {
  return Math.round(value);
}

export function formatCents(value: number | bigint | null | undefined) {
  const amount = Number(value ?? 0) / 100;
  return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function newerModelEligibility(input: { modelYear: number | null; contractEffectiveDate: Date | string; conditionStatus: string; inspectionPassed: boolean }) {
  const effectiveDate = input.contractEffectiveDate instanceof Date ? input.contractEffectiveDate : new Date(input.contractEffectiveDate);
  const effectiveYear = effectiveDate.getUTCFullYear();
  const oldestEligibleModelYear = effectiveYear - 2;
  const modelYearEligible = input.modelYear !== null && input.modelYear >= oldestEligibleModelYear;
  const conditionEligible = input.conditionStatus === 'serviceable' && input.inspectionPassed;
  return {
    eligible: modelYearEligible && conditionEligible,
    modelYearEligible,
    conditionEligible,
    oldestEligibleModelYear,
    lockedReferenceYear: effectiveYear,
    rule: 'Trailer model year must be within three model years inclusive of the contract effective year (current year minus two or newer), and equipment must be serviceable with a passing inspection. Eligibility is locked to the contract effective date and is not retroactively downgraded as the calendar changes.'
  };
}

export type PurchaseScheduleInput = {
  agreedEquipmentValueCents: number;
  initialPaymentCents: number;
  weeklyPaymentCents: number;
  termWeeks: number;
  deferredPaymentWeeks: number;
  financingChargeCents: number;
  purchaseOptionCents: number;
  residualObligationCents: number;
  contractualMaturityDate?: string | null;
  projectedOwnershipDate?: string | null;
  voidedInstallmentCents?: number;
};

export type PurchasePaymentInput = { amountCents: number; principalCents: number; interestCents: number; feeCents: number; paymentDate?: string | null };

export function purchaseScheduleSummary(schedule: PurchaseScheduleInput, payments: PurchasePaymentInput[]) {
  const activePayments = payments.filter((payment) => payment.amountCents >= 0);
  const paidAmount = activePayments.reduce((sum, payment) => sum + payment.amountCents, 0);
  const principalPaid = activePayments.reduce((sum, payment) => sum + payment.principalCents, 0);
  const financingPaid = activePayments.reduce((sum, payment) => sum + payment.interestCents, 0);
  const feesPaid = activePayments.reduce((sum, payment) => sum + payment.feeCents, 0);
  const scheduledInstallmentTotal = exactLevelPaymentTotals(schedule).totalScheduledPaymentsCents;
  const totalContractualObligation = schedule.initialPaymentCents + scheduledInstallmentTotal + schedule.purchaseOptionCents + schedule.residualObligationCents;
  const voidedInstallmentCents = Math.max(0, schedule.voidedInstallmentCents ?? 0);
  const adjustedContractualObligation = Math.max(0, totalContractualObligation - voidedInstallmentCents);
  const remainingPrincipal = Math.max(0, schedule.agreedEquipmentValueCents - principalPaid);
  const remainingContractualObligation = Math.max(0, adjustedContractualObligation - paidAmount);
  const paymentProgressPercent = adjustedContractualObligation ? Math.min(100, Math.round(paidAmount / adjustedContractualObligation * 10000) / 100) : 0;
  const ownershipProgressPercent = schedule.agreedEquipmentValueCents ? Math.round(principalPaid / schedule.agreedEquipmentValueCents * 10000) / 100 : 0;
  const fullyPaid = remainingContractualObligation === 0 && remainingPrincipal === 0;
  return {
    scheduledInstallmentTotal,
    totalContractualObligation,
    voidedInstallmentCents,
    adjustedContractualObligation,
    paidAmount,
    principalPaid,
    financingPaid,
    feesPaid,
    remainingPrincipal,
    remainingContractualObligation,
    paymentProgressPercent,
    ownershipProgressPercent,
    fullyPaid,
    projectedOwnershipDate: schedule.projectedOwnershipDate ?? schedule.contractualMaturityDate ?? null,
    ownershipControl: 'Payment progress is contractual progress only; it is not vested ownership equity unless the counsel-approved transaction structure expressly provides it.'
  };
}

export function exactLevelPaymentTotals(schedule: PurchaseScheduleInput) {
  if (!Number.isSafeInteger(schedule.termWeeks) || schedule.termWeeks < 1) throw new Error('Level payment schedule is inconsistent: term must be at least one week');
  if (!Number.isSafeInteger(schedule.weeklyPaymentCents) || schedule.weeklyPaymentCents <= 0) throw new Error('Level payment schedule is inconsistent: weekly payment must be positive integer cents');
  const financedPrincipalCents = Math.max(0, schedule.agreedEquipmentValueCents - schedule.initialPaymentCents);
  const totalScheduledPaymentsCents = financedPrincipalCents + schedule.financingChargeCents;
  const levelPaymentTotalCents = schedule.weeklyPaymentCents * schedule.termWeeks;
  if (levelPaymentTotalCents !== totalScheduledPaymentsCents) {
    throw new Error('Level payment schedule is inconsistent: level payments must exactly equal financed principal plus financing charges; non-exact cent solutions are rejected rather than rounded');
  }
  return { financedPrincipalCents, totalScheduledPaymentsCents, finalPaymentCents: schedule.weeklyPaymentCents };
}

export function requiredLevelPaymentCount(financedPrincipalCents: number, weeklyPaymentCents: number) {
  if (!Number.isSafeInteger(financedPrincipalCents) || financedPrincipalCents <= 0) throw new Error('financed principal must be positive integer cents');
  if (!Number.isSafeInteger(weeklyPaymentCents) || weeklyPaymentCents <= 0) throw new Error('weekly payment must be positive integer cents');
  if (financedPrincipalCents % weeklyPaymentCents !== 0) throw new Error('financed principal must be exactly divisible by the level weekly payment; non-exact cent solutions are rejected rather than rounded');
  return financedPrincipalCents / weeklyPaymentCents;
}

export function allocateLevelPayment(schedule: PurchaseScheduleInput) {
  const totals = exactLevelPaymentTotals(schedule);
  const amounts = Array.from({ length: schedule.termWeeks }, (_, index) => index === schedule.termWeeks - 1 ? totals.finalPaymentCents : schedule.weeklyPaymentCents);
  const financingBase = amounts.map((amount) => Math.floor(schedule.financingChargeCents * amount / totals.totalScheduledPaymentsCents));
  let remainder = schedule.financingChargeCents - financingBase.reduce((sum, amount) => sum + amount, 0);
  return amounts.map((amount, index) => {
    const financing = financingBase[index]! + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    return { installmentNumber: index + 1 + schedule.deferredPaymentWeeks, principalCents: amount - financing, financingChargeCents: financing, scheduledAmountCents: amount };
  });
}
