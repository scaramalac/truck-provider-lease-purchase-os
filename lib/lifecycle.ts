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
  const scheduledInstallmentTotal = schedule.weeklyPaymentCents * schedule.termWeeks;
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

export function allocateLevelPayment(schedule: PurchaseScheduleInput) {
  const totalPrincipalCapacity = Math.max(0, schedule.agreedEquipmentValueCents - schedule.initialPaymentCents);
  const installments = Math.max(1, schedule.termWeeks);
  const scheduledTotal = schedule.weeklyPaymentCents * schedule.termWeeks;
  if (scheduledTotal !== totalPrincipalCapacity + schedule.financingChargeCents) {
    throw new Error('Level payment schedule is inconsistent: weekly payment × term must equal financed principal plus financing charges');
  }
  const baseFinancing = Math.floor(schedule.financingChargeCents / installments);
  let remainder = schedule.financingChargeCents - baseFinancing * installments;
  return Array.from({ length: schedule.termWeeks }, (_, index) => {
    const financing = baseFinancing + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    const principal = schedule.weeklyPaymentCents - financing;
    return { installmentNumber: index + 1 + schedule.deferredPaymentWeeks, principalCents: principal, financingChargeCents: financing, scheduledAmountCents: schedule.weeklyPaymentCents };
  });
}
