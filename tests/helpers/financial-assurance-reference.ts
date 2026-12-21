type SettlementReferenceInput = {
  grossLinehaulCents: number;
  accessorialPassThroughCents: number;
  contractorPercent: number;
  revenueProducingWorkAcceptedCompleted: boolean;
  tractorPaymentCents: number;
  trailerRentalCents: number;
  irpChargeCents: number;
  eldChargeCents: number;
  fuelAdministrationChargeCents: number;
  insuranceChargeCents: number;
  iftaAdministrationChargeCents: number;
  supplementalInsuranceChargeCents: number;
  authorizedDeductionCents: number;
  maintenanceReserveContributionCents: number;
  tireReserveContributionCents: number;
  adjustmentCreditCents: number;
  adjustmentDebitCents: number;
  adjustmentDebitProtectionClass?: string;
  ancillaryServiceCharges?: Array<{ amountCents: number }>;
};

export function referenceSettlement(input: SettlementReferenceInput) {
  const percentBasisPoints = BigInt(Math.round(input.contractorPercent * 100));
  const linehaulCompensationCents = Number((BigInt(input.grossLinehaulCents) * percentBasisPoints + 5000n) / 10000n);
  const contractorCompensationCents = linehaulCompensationCents + input.accessorialPassThroughCents;
  const protectedFloorApplies = input.revenueProducingWorkAcceptedCompleted && input.grossLinehaulCents > 0;
  const floorBasisPoints = 1000n;
  const protectedFloorCents = protectedFloorApplies ? Number((BigInt(input.grossLinehaulCents) * floorBasisPoints + 5000n) / 10000n) : 0;
  let cashBeforeRecoupmentCents = contractorCompensationCents;
  let totalDeductionsCents = 0;
  let tractorPaymentLineCents = 0;
  let adjustmentDebitLineCents = 0;

  const collect = (amountCents: number, treatment: 'nondeferrable' | 'deferrable' | 'reserve') => {
    if (amountCents <= 0) return 0;
    let collectedCents = amountCents;
    if (treatment === 'reserve') {
      const thresholdCents = protectedFloorApplies ? protectedFloorCents : 0;
      collectedCents = cashBeforeRecoupmentCents - amountCents < thresholdCents ? 0 : amountCents;
    } else if (treatment === 'deferrable' && protectedFloorApplies && cashBeforeRecoupmentCents - amountCents < protectedFloorCents) {
      collectedCents = Math.max(0, cashBeforeRecoupmentCents - protectedFloorCents);
    }
    cashBeforeRecoupmentCents -= collectedCents;
    totalDeductionsCents += collectedCents;
    return collectedCents;
  };

  collect(input.fuelAdministrationChargeCents, 'deferrable');
  tractorPaymentLineCents = collect(input.tractorPaymentCents, 'nondeferrable');
  collect(input.trailerRentalCents, 'deferrable');
  collect(input.eldChargeCents, 'deferrable');
  collect(input.insuranceChargeCents, 'deferrable');
  collect(input.supplementalInsuranceChargeCents, 'deferrable');
  const ancillaryDeductionCents = (input.ancillaryServiceCharges ?? []).reduce((sum, charge) => sum + collect(charge.amountCents, 'deferrable'), 0);
  collect(input.irpChargeCents, 'deferrable');
  collect(input.iftaAdministrationChargeCents, 'deferrable');
  collect(input.maintenanceReserveContributionCents, 'reserve');
  collect(input.tireReserveContributionCents, 'reserve');
  collect(input.authorizedDeductionCents, 'deferrable');
  adjustmentDebitLineCents = collect(input.adjustmentDebitCents, input.adjustmentDebitProtectionClass === 'carrier_controlled_market_driven' ? 'deferrable' : 'nondeferrable');

  const netSettlementCents = contractorCompensationCents - totalDeductionsCents + input.adjustmentCreditCents;
  return {
    linehaulCompensationCents,
    contractorCompensationCents,
    totalDeductionsCents,
    adjustmentCreditsCents: input.adjustmentCreditCents,
    ancillaryDeductionCents,
    netSettlementCents,
    negativeSettlement: netSettlementCents < 0,
    negativeHandling: netSettlementCents < 0 ? 'requires_review' : 'not_negative',
    tractorPaymentLineCents: -tractorPaymentLineCents,
    adjustmentDebitLineCents: -adjustmentDebitLineCents
  };
}

function isoDayNumber(dateIso: string) {
  return Math.floor(Date.parse(`${dateIso}T00:00:00Z`) / 86_400_000);
}

function isoFromDayNumber(dayNumber: number) {
  return new Date(dayNumber * 86_400_000).toISOString().slice(0, 10);
}

function leapYear(year: number) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function referenceDailyPrincipalBalances(
  transactions: Array<{ transactionDate: string; principalEffectCents: number }>,
  periodStart: string,
  periodEnd: string
) {
  const byDate = new Map<string, bigint>();
  let opening = 0n;
  for (const transaction of transactions) {
    const amount = BigInt(transaction.principalEffectCents);
    if (transaction.transactionDate < periodStart) opening += amount;
    else byDate.set(transaction.transactionDate, (byDate.get(transaction.transactionDate) ?? 0n) + amount);
  }
  const rows: Array<{ balanceDate: string; closingPrincipalCents: bigint; sourceTransactionCount: number }> = [];
  let principal = opening;
  for (let day = isoDayNumber(periodStart); day < isoDayNumber(periodEnd); day += 1) {
    const balanceDate = isoFromDayNumber(day);
    const todaysAmount = byDate.get(balanceDate) ?? 0n;
    principal += todaysAmount;
    rows.push({
      balanceDate,
      closingPrincipalCents: principal,
      sourceTransactionCount: transactions.filter((transaction) => transaction.transactionDate === balanceDate).length
    });
  }
  return rows;
}

export function referenceExactSimpleInterestCents(
  dailyBalances: Array<{ balanceDate: string; closingPrincipalCents: bigint | number | string }>,
  ratePercent: string
) {
  const rateMillionths = BigInt(Math.round(Number(ratePercent) * 1_000_000));
  const principalDaysByDenominator = new Map<bigint, bigint>();
  for (const row of dailyBalances) {
    const denominator = leapYear(Number(row.balanceDate.slice(0, 4))) ? 366n : 365n;
    principalDaysByDenominator.set(denominator, (principalDaysByDenominator.get(denominator) ?? 0n) + BigInt(row.closingPrincipalCents));
  }
  const commonDenominator = 100_000_000n * 365n * 366n;
  let numerator = 0n;
  for (const [denominator, principalDays] of principalDaysByDenominator) {
    numerator += principalDays * rateMillionths * (365n * 366n / denominator);
  }
  return {
    interestCents: (numerator + commonDenominator / 2n) / commonDenominator,
    principalDayCents: [...principalDaysByDenominator.values()].reduce((sum, value) => sum + value, 0n)
  };
}

const TERM_WEEKS: Record<number, number> = { 12: 52, 18: 78, 24: 104, 30: 130, 36: 156 };
const centsFromDollars = (value: number) => Math.round(value * 100);
const dollarsFromCents = (value: number) => Math.round((value / 100 + Number.EPSILON) * 100) / 100;

function presentValue(balanceCents: number, weeklyRate: number, payments: Array<{ week: number; amountCents: number }>) {
  return payments.reduce((sum, payment) => sum + payment.amountCents / Math.pow(1 + weeklyRate, payment.week), 0) - balanceCents;
}

function referenceSolveWeeklyRate(balanceCents: number, payments: Array<{ week: number; amountCents: number }>) {
  let low = 0;
  let high = 0.02;
  for (let iteration = 0; iteration < 100; iteration += 1) {
    const mid = (low + high) / 2;
    if (presentValue(balanceCents, mid, payments) > 0) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export type EquipmentFinancingReferenceInput = {
  equipment_fair_market_value: number;
  equipment_auction_discount_percent: number;
  equipment_auction_purchase_price: number;
  equipment_reconditioning_repairs_cost: number;
  equipment_financing_down_payment: number;
  equipment_financing_term_months: number;
  equipment_financing_weekly_installment: number;
  equipment_financing_startup_deferral_weeks: number;
  equipment_financing_residual_payment: number;
  equipment_financing_interest_rate_percent: number;
};

export function referenceEquipmentFinancing(input: EquipmentFinancingReferenceInput) {
  const auctionPurchasePriceCents = input.equipment_auction_purchase_price > 0
    ? centsFromDollars(input.equipment_auction_purchase_price)
    : Math.round(centsFromDollars(input.equipment_fair_market_value) * (1 - input.equipment_auction_discount_percent / 100));
  const documentedAcquisitionCostBasisCents = auctionPurchasePriceCents + centsFromDollars(input.equipment_reconditioning_repairs_cost);
  const fixedProgramMarkupCents = Math.round(documentedAcquisitionCostBasisCents * 0.25);
  const cashPriceCents = documentedAcquisitionCostBasisCents + fixedProgramMarkupCents;
  const financedBalanceCents = Math.max(0, cashPriceCents - centsFromDollars(input.equipment_financing_down_payment));
  const termWeeks = TERM_WEEKS[input.equipment_financing_term_months];
  if (!termWeeks) throw new Error('unsupported golden financing term');
  const deferralWeeks = input.equipment_financing_startup_deferral_weeks;
  const installmentCents = centsFromDollars(input.equipment_financing_weekly_installment);
  const residualCents = centsFromDollars(input.equipment_financing_residual_payment);
  const paymentDates = Array.from({ length: termWeeks - deferralWeeks }, (_, index) => ({ week: deferralWeeks + index + 1, amountCents: installmentCents }));
  for (let deferredIndex = 0; deferredIndex < deferralWeeks; deferredIndex += 1) paymentDates.push({ week: termWeeks - deferredIndex, amountCents: installmentCents });
  if (residualCents) paymentDates.push({ week: termWeeks, amountCents: residualCents });
  const contractualPaymentsCents = paymentDates.reduce((sum, payment) => sum + payment.amountCents, 0);
  const explicitWeeklyRate = input.equipment_financing_interest_rate_percent / 100 / 52;
  const implicitWeeklyRate = contractualPaymentsCents > financedBalanceCents && financedBalanceCents > 0 ? referenceSolveWeeklyRate(financedBalanceCents, paymentDates) : 0;
  const weeklyRate = explicitWeeklyRate > 0 ? explicitWeeklyRate : implicitWeeklyRate;

  let principalCents = financedBalanceCents;
  let accruedIncomeCents = 0;
  const schedule = [];
  for (let week = 1; week <= termWeeks; week += 1) {
    const contractualPaymentCents = week <= deferralWeeks ? 0 : paymentDates.filter((payment) => payment.week === week).reduce((sum, payment) => sum + payment.amountCents, 0);
    const financingIncomeCents = Math.round(principalCents * weeklyRate);
    accruedIncomeCents += financingIncomeCents;
    let paymentCents = contractualPaymentCents;
    let finalRoundingAdjustmentCents = 0;
    if (week === termWeeks) {
      const payoffRequirementCents = principalCents + accruedIncomeCents;
      if (paymentCents > payoffRequirementCents) {
        finalRoundingAdjustmentCents = paymentCents - payoffRequirementCents;
        paymentCents = payoffRequirementCents;
      }
    }
    const incomePaymentCents = Math.min(paymentCents, accruedIncomeCents);
    accruedIncomeCents -= incomePaymentCents;
    const principalPaymentCents = Math.min(principalCents, paymentCents - incomePaymentCents);
    principalCents -= principalPaymentCents;
    schedule.push({
      week,
      paymentCents,
      principalCents: principalPaymentCents,
      financingIncomeCents,
      incomePaymentCents,
      endingPrincipalCents: principalCents,
      accruedIncomeCents,
      finalRoundingAdjustmentCents
    });
  }

  const totalScheduledPaymentsCents = schedule.reduce((sum, row) => sum + row.paymentCents, 0);
  const scheduleFinancingIncomeCents = schedule.reduce((sum, row) => sum + row.financingIncomeCents, 0);
  return {
    financedBalanceCents,
    totalScheduledPaymentsCents,
    totalFinancingChargesCents: Math.max(scheduleFinancingIncomeCents, Math.max(0, totalScheduledPaymentsCents - financedBalanceCents)),
    finalOutstandingPrincipalCents: principalCents,
    finalUncollectedAccruedIncomeCents: accruedIncomeCents,
    finalOutstandingBalanceCents: principalCents + accruedIncomeCents,
    principalPaymentSumCents: schedule.reduce((sum, row) => sum + row.principalCents, 0),
    schedule,
    financedBalanceDollars: dollarsFromCents(financedBalanceCents),
    totalScheduledPaymentsDollars: dollarsFromCents(totalScheduledPaymentsCents),
    totalFinancingChargesDollars: dollarsFromCents(Math.max(scheduleFinancingIncomeCents, Math.max(0, totalScheduledPaymentsCents - financedBalanceCents))),
    finalOutstandingPrincipalDollars: dollarsFromCents(principalCents),
    finalUncollectedAccruedIncomeDollars: dollarsFromCents(accruedIncomeCents),
    finalOutstandingBalanceDollars: dollarsFromCents(principalCents + accruedIncomeCents)
  };
}
