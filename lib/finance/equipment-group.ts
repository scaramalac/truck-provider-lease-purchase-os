export type EquipmentGroupValuationEvidence = {
  comparableEquipmentDescription: string;
  mileage: number;
  condition: string;
  specifications: string;
  valuationDate: string;
  source: string;
};

export type EquipmentGroupInputShape = {
  equipment_group_enabled: number;
  equipment_trucks_purchased_count: number;
  equipment_trucks_sold_count: number;
  equipment_initial_acquisition_capital: number;
  equipment_fair_market_value: number;
  equipment_auction_discount_percent: number;
  equipment_auction_purchase_price: number;
  equipment_auction_buyer_fees: number;
  equipment_transportation_cost: number;
  equipment_inspection_certification_cost: number;
  equipment_reconditioning_repairs_cost: number;
  equipment_taxes_title_cost: number;
  equipment_inventory_holding_cost: number;
  equipment_depreciation_before_placement: number;
  equipment_placement_delay_months: number;
  equipment_monthly_holding_cost_per_truck: number;
  equipment_financing_enabled: number;
  equipment_financing_down_payment: number;
  equipment_financing_term_months: number;
  equipment_financing_weekly_installment: number;
  equipment_financing_startup_deferral_weeks: number;
  equipment_financing_interest_rate_percent: number;
  equipment_financing_residual_payment: number;
  equipment_financing_early_payoff_month: number;
  equipment_financing_default_rate_percent: number;
  equipment_financing_credit_loss_percent: number;
  equipment_financing_cost_of_capital_percent: number;
  equipment_financing_repossession_recovery_cost_per_default: number;
  equipment_reinvest_collections_enabled: number;
  equipment_minimum_liquidity_reserve: number;
  equipment_external_funding_available: number;
  equipment_group_valuation_evidence?: EquipmentGroupValuationEvidence;
};

const TERM_WEEKS: Record<number, number> = { 12: 52, 18: 78, 24: 104, 30: 130, 36: 156 };
const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const cents = (value: number) => Math.round(value * 100);
const dollars = (value: number) => roundMoney(value / 100);

export const FIXED_PROGRAM_MARKUP_RATE = 0.25;
export const FIXED_PROGRAM_MARKUP_PERCENT = 25;

function centExactDocumentedAcquisitionCostBasis(inputs: EquipmentGroupInputShape) {
  if (!Number.isFinite(inputs.equipment_auction_purchase_price) || inputs.equipment_auction_purchase_price < 0) throw new Error('documented vehicle purchase cost must be a nonnegative finite dollar input');
  if (!Number.isFinite(inputs.equipment_reconditioning_repairs_cost) || inputs.equipment_reconditioning_repairs_cost < 0) throw new Error('documented pre-sale reconditioning cost must be a nonnegative finite dollar input');
  const fairMarketValue = cents(inputs.equipment_fair_market_value);
  const derivedAuctionPrice = Math.round(fairMarketValue * (1 - inputs.equipment_auction_discount_percent / 100));
  const documentedVehiclePurchaseCost = inputs.equipment_auction_purchase_price > 0 ? cents(inputs.equipment_auction_purchase_price) : derivedAuctionPrice;
  const documentedPreSaleReconditioningCost = cents(inputs.equipment_reconditioning_repairs_cost);
  const documentedAcquisitionCostBasis = documentedVehiclePurchaseCost + documentedPreSaleReconditioningCost;
  if (documentedAcquisitionCostBasis % 4 !== 0) throw new Error('documented acquisition-cost basis must support a cent-exact fixed markup of exactly 25 percent');
  return { documentedVehiclePurchaseCost, documentedPreSaleReconditioningCost, documentedAcquisitionCostBasis };
}

export function fixedProgramEquipmentPricing(inputs: EquipmentGroupInputShape) {
  const { documentedVehiclePurchaseCost, documentedPreSaleReconditioningCost, documentedAcquisitionCostBasis } = centExactDocumentedAcquisitionCostBasis(inputs);
  const fixedProgramMarkupAmount = documentedAcquisitionCostBasis / 4;
  return {
    documentedVehiclePurchaseCost,
    documentedPreSaleReconditioningCost,
    documentedAcquisitionCostBasis,
    fixedProgramMarkupRate: FIXED_PROGRAM_MARKUP_RATE,
    fixedProgramMarkupPercent: FIXED_PROGRAM_MARKUP_PERCENT,
    fixedProgramMarkupAmount,
    cashPrice: documentedAcquisitionCostBasis + fixedProgramMarkupAmount
  };
}

export function validateEquipmentGroupAssumptions(inputs: EquipmentGroupInputShape) {
  centExactDocumentedAcquisitionCostBasis(inputs);
  for (const key of ['equipment_trucks_purchased_count','equipment_trucks_sold_count','equipment_placement_delay_months','equipment_financing_early_payoff_month'] as const) {
    if (!Number.isSafeInteger(inputs[key]) || inputs[key] < 0 || inputs[key] > 10000) throw new Error(`${key} must be a nonnegative integer within supported range`);
  }
  if (!Object.hasOwn(TERM_WEEKS, inputs.equipment_financing_term_months)) throw new Error('equipment financing term must be 12, 18, 24, 30, or 36 months');
  if (inputs.equipment_financing_startup_deferral_weeks >= TERM_WEEKS[inputs.equipment_financing_term_months]!) throw new Error('startup deferral cannot consume the entire financing term');
  const evidence = inputs.equipment_group_valuation_evidence;
  if (inputs.equipment_group_enabled === 1) {
    if (!evidence || !evidence.comparableEquipmentDescription || !evidence.condition || !evidence.specifications || !evidence.valuationDate || !evidence.source) throw new Error('documented market valuation evidence is required for Equipment Group acquisition modeling');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(evidence.valuationDate)) throw new Error('equipment valuation date must be ISO YYYY-MM-DD');
    if (!Number.isFinite(evidence?.mileage) || Number(evidence?.mileage) < 0) throw new Error('equipment valuation mileage must be nonnegative');
  }
}

export function equipmentAcquisitionModel(inputs: EquipmentGroupInputShape) {
  validateEquipmentGroupAssumptions(inputs);
  const pricing = fixedProgramEquipmentPricing(inputs);
  const fairMarketValue = cents(inputs.equipment_fair_market_value);
  const derivedAuctionPrice = Math.round(fairMarketValue * (1 - inputs.equipment_auction_discount_percent / 100));
  const auctionPurchasePrice = pricing.documentedVehiclePurchaseCost;
  const acquisitionCostComponents = {
    auctionPurchasePrice,
    auctionBuyerFees: cents(inputs.equipment_auction_buyer_fees),
    transportation: cents(inputs.equipment_transportation_cost),
    inspectionCertification: cents(inputs.equipment_inspection_certification_cost),
    reconditioningRepairs: cents(inputs.equipment_reconditioning_repairs_cost),
    taxesTitle: cents(inputs.equipment_taxes_title_cost),
    inventoryHolding: cents(inputs.equipment_inventory_holding_cost),
    depreciationBeforePlacement: cents(inputs.equipment_depreciation_before_placement)
  };
  const landedCost = Object.values(acquisitionCostComponents).reduce((sum, amount) => sum + amount, 0);
  const sellingPrice = pricing.cashPrice;
  const grossProfit = sellingPrice - landedCost;
  const purchased = inputs.equipment_trucks_purchased_count;
  const sold = inputs.equipment_trucks_sold_count;
  return {
    enabled: inputs.equipment_group_enabled === 1,
    fairMarketValue: dollars(fairMarketValue),
    auctionDiscountPercent: inputs.equipment_auction_discount_percent,
    auctionPurchasePrice: dollars(auctionPurchasePrice),
    derivedAuctionPurchasePrice: dollars(derivedAuctionPrice),
    acquisitionCostComponents: Object.fromEntries(Object.entries(acquisitionCostComponents).map(([key, value]) => [key, dollars(value)])),
    totalLandedAcquisitionCostPerTruck: dollars(landedCost),
    documentedVehiclePurchaseCost: dollars(pricing.documentedVehiclePurchaseCost),
    documentedPreSaleReconditioningCost: dollars(pricing.documentedPreSaleReconditioningCost),
    documentedAcquisitionCostBasis: dollars(pricing.documentedAcquisitionCostBasis),
    fixedProgramMarkupRate: pricing.fixedProgramMarkupRate,
    fixedProgramMarkupPercent: pricing.fixedProgramMarkupPercent,
    fixedProgramMarkupAmount: dollars(pricing.fixedProgramMarkupAmount),
    contractorSellingPrice: dollars(sellingPrice),
    grossEquipmentSaleProfitPerTruck: dollars(grossProfit),
    grossMarginPercent: sellingPrice ? roundMoney(grossProfit / sellingPrice * 100) : 0,
    trucksPurchased: purchased,
    trucksSold: sold,
    totalSellingValue: dollars(sellingPrice * sold),
    capitalDeployedForPurchases: dollars(landedCost * purchased),
    capitalDeployedForSoldTrucks: dollars(landedCost * sold),
    grossEquipmentSaleContributionBeforeExpenses: dollars(grossProfit * sold),
    valuationEvidence: inputs.equipment_group_valuation_evidence,
    valuationControl: 'Synthetic documented market valuation required: comparable equipment, mileage, condition, specifications, valuation date and source; auction units are not presumed retail-equivalent.',
    profitRecognitionControl: 'Equipment sale margin is one-time sale/placement economics, not recurring annual revenue from the same truck. Financed principal collection is capital recovery, not profit.',
    fixedMarkupControl: 'Cash price equals documented vehicle purchase cost plus documented pre-sale reconditioning cost plus the fixed program markup of exactly 25 percent of that documented acquisition-cost basis; the percentage is constant and only the documented dollar inputs vary per transaction.'
  };
}

export type FinancingScheduleEntry = {
  week: number;
  paymentCents: number;
  principalCents: number;
  financingIncomeCents: number;
  incomePaymentCents: number;
  endingBalanceCents: number;
  endingPrincipalCents: number;
  accruedIncomeCents: number;
  deferred: boolean;
  finalRoundingAdjustmentCents: number;
};

function solveWeeklyRate(balanceCents: number, payments: { week: number; amountCents: number }[]) {
  const presentValue = (rate: number) => payments.reduce((sum, payment) => sum + payment.amountCents / Math.pow(1 + rate, payment.week), 0);
  let low = 0;
  let high = 0.02;
  for (let iteration = 0; iteration < 100; iteration += 1) {
    const mid = (low + high) / 2;
    if (presentValue(mid) > balanceCents) low = mid; else high = mid;
  }
  return (low + high) / 2;
}

export function equipmentFinancingModel(inputs: EquipmentGroupInputShape) {
  validateEquipmentGroupAssumptions(inputs);
  const pricing = fixedProgramEquipmentPricing(inputs);
  const sellingPrice = pricing.cashPrice;
  const downPayment = cents(inputs.equipment_financing_down_payment);
  const financedBalance = Math.max(0, pricing.cashPrice - downPayment);
  const termWeeks = TERM_WEEKS[inputs.equipment_financing_term_months]!;
  const deferralWeeks = inputs.equipment_financing_startup_deferral_weeks;
  const paymentWeeks = termWeeks - deferralWeeks;
  const installment = cents(inputs.equipment_financing_weekly_installment);
  const residual = cents(inputs.equipment_financing_residual_payment);
  const paymentDates = Array.from({ length: paymentWeeks }, (_, index) => ({ week: deferralWeeks + index + 1, amountCents: installment }));
  for (let deferredIndex = 0; deferredIndex < deferralWeeks; deferredIndex += 1) paymentDates.push({ week: termWeeks - deferredIndex, amountCents: installment });
  if (residual) paymentDates.push({ week: termWeeks, amountCents: residual });
  const contractualTotalPayments = paymentDates.reduce((sum, payment) => sum + payment.amountCents, 0);
  const explicitWeeklyRate = inputs.equipment_financing_interest_rate_percent / 100 / 52;
  const implicitWeeklyRate = contractualTotalPayments > financedBalance && financedBalance > 0 ? solveWeeklyRate(financedBalance, paymentDates) : 0;
  const weeklyRate = explicitWeeklyRate > 0 ? explicitWeeklyRate : implicitWeeklyRate;
  let principalBalance = financedBalance;
  let accruedIncome = 0;
  const schedule: FinancingScheduleEntry[] = [];
  for (let week = 1; week <= termWeeks; week += 1) {
    const deferred = week <= deferralWeeks;
    const contractualPayment = deferred ? 0 : paymentDates.filter((entry) => entry.week === week).reduce((sum, entry) => sum + entry.amountCents, 0);
    const incomeAccrued = Math.round(principalBalance * weeklyRate);
    accruedIncome += incomeAccrued;
    let payment = contractualPayment;
    let finalRoundingAdjustment = 0;
    if (week === termWeeks) {
      const payoffRequirement = principalBalance + accruedIncome;
      if (payment > payoffRequirement) {
        finalRoundingAdjustment = payment - payoffRequirement;
        payment = payoffRequirement;
      }
    }
    const incomePayment = Math.min(payment, accruedIncome);
    accruedIncome -= incomePayment;
    const principalPayment = Math.min(principalBalance, payment - incomePayment);
    principalBalance -= principalPayment;
    const endingBalance = principalBalance + accruedIncome;
    schedule.push({
      week,
      paymentCents: payment,
      principalCents: principalPayment,
      financingIncomeCents: incomeAccrued,
      incomePaymentCents: incomePayment,
      endingBalanceCents: endingBalance,
      endingPrincipalCents: principalBalance,
      accruedIncomeCents: accruedIncome,
      deferred,
      finalRoundingAdjustmentCents: finalRoundingAdjustment
    });
  }
  const adjustedTotalPayments = schedule.reduce((sum, row) => sum + row.paymentCents, 0);
  const scheduleFinancingIncome = schedule.reduce((sum, row) => sum + row.financingIncomeCents, 0);
  const finalRoundingAdjustment = schedule.reduce((sum, row) => sum + row.finalRoundingAdjustmentCents, 0);
  const totalFinancingCharges = Math.max(0, adjustedTotalPayments - financedBalance);
  const nominalAnnualRate = weeklyRate * 52 * 100;
  const effectiveAnnualRate = weeklyRate > 0 ? (Math.pow(1 + weeklyRate, 52) - 1) * 100 : 0;
  return {
    enabled: inputs.equipment_financing_enabled === 1,
    documentedAcquisitionCostBasis: dollars(pricing.documentedAcquisitionCostBasis),
    fixedProgramMarkupRate: pricing.fixedProgramMarkupRate,
    fixedProgramMarkupAmount: dollars(pricing.fixedProgramMarkupAmount),
    sellingPrice: dollars(sellingPrice),
    downPayment: dollars(downPayment),
    financedBalance: dollars(financedBalance),
    termMonths: inputs.equipment_financing_term_months,
    termWeeks,
    startupDeferralWeeks: deferralWeeks,
    weeklyInstallment: dollars(installment),
    residualOrBalloonPayment: dollars(residual),
    totalScheduledPaymentsExcludingDownPayment: dollars(adjustedTotalPayments),
    contractualScheduledPaymentsBeforeFinalRounding: dollars(contractualTotalPayments),
    finalRoundingAdjustment: dollars(finalRoundingAdjustment),
    totalContractualPaymentsIncludingDownPayment: dollars(adjustedTotalPayments + downPayment),
    totalFinancingCharges: dollars(Math.max(scheduleFinancingIncome, totalFinancingCharges)),
    explicitInterestRatePercent: inputs.equipment_financing_interest_rate_percent,
    implicitNominalAnnualRatePercent: roundMoney(nominalAnnualRate),
    effectiveAnnualRateEquivalentPercent: roundMoney(effectiveAnnualRate),
    finalOutstandingBalance: dollars(principalBalance + accruedIncome),
    finalOutstandingPrincipal: dollars(principalBalance),
    finalUncollectedAccruedIncome: dollars(accruedIncome),
    schedule,
    allocationMethod: 'Synthetic actuarial allocation: financing income accrues weekly on outstanding principal; each actual payment is allocated first to accrued financing income, then to principal. Startup-deferred installments are moved to the final deferral-length weeks of the contractual term rather than forgiven; deferred weeks have no payment but may accrue income in interest-bearing scenarios. The final payment is capped by the exact payoff requirement and any contractual overpayment is reported as a final rounding adjustment. Principal repayment is never profit.',
    legalControl: 'UNAPPROVED MODELING INPUT — no interest rate, financing charge, APR-equivalent disclosure, security-interest remedy, default treatment, or transaction characterization is approved for production without management and independent counsel authorization.',
    earlyPayoffControl: 'Zero-prepayment-penalty direction preserved subject to final legal approval.'
  };
}

export function financingRateEquivalentPercent(input: { financedBalanceCents: number; weeklyPaymentCents: number; termWeeks: number; startupDeferralWeeks?: number; finalPaymentCents?: number }) {
  const deferral = input.startupDeferralWeeks ?? 0;
  const payments = Array.from({ length: input.termWeeks - deferral }, (_, index) => ({ week: deferral + index + 1, amountCents: input.weeklyPaymentCents }));
  for (let deferredIndex = 0; deferredIndex < deferral; deferredIndex += 1) payments.push({ week: input.termWeeks - deferredIndex, amountCents: input.weeklyPaymentCents });
  if (input.finalPaymentCents) payments.push({ week: input.termWeeks, amountCents: input.finalPaymentCents });
  const total = payments.reduce((sum, payment) => sum + payment.amountCents, 0);
  if (total <= input.financedBalanceCents || input.financedBalanceCents <= 0) return { implicitNominalAnnualRatePercent: 0, effectiveAnnualRateEquivalentPercent: 0 };
  const weeklyRate = solveWeeklyRate(input.financedBalanceCents, payments);
  return {
    implicitNominalAnnualRatePercent: roundMoney(weeklyRate * 52 * 100),
    effectiveAnnualRateEquivalentPercent: roundMoney((Math.pow(1 + weeklyRate, 52) - 1) * 100)
  };
}

function irrFromMonthlyCashFlows(cashFlows: number[]) {
  const npv = (rate: number) => cashFlows.reduce((sum, flow, index) => sum + flow / Math.pow(1 + rate, index), 0);
  const hasPositive = cashFlows.some((flow) => flow > 0);
  const hasNegative = cashFlows.some((flow) => flow < 0);
  if (!hasPositive || !hasNegative) return null;
  let low = -0.99;
  let high = 1;
  const lowValue = npv(low);
  const highValue = npv(high);
  if (!Number.isFinite(lowValue) || !Number.isFinite(highValue) || lowValue * highValue > 0) return null;
  for (let iteration = 0; iteration < 120; iteration += 1) {
    const mid = (low + high) / 2;
    if (npv(mid) > 0) low = mid; else high = mid;
  }
  return (low + high) / 2;
}

type MonthlyScheduleDue = {
  paymentCents: number;
  principalPaymentCents: number;
  incomeAccruedCents: number;
  incomePaymentCents: number;
};

function scheduleMonthForWeek(week: number) {
  return Math.ceil(week * 12 / 52);
}

function monthlyScheduleFromFinancing(financing: ReturnType<typeof equipmentFinancingModel>) {
  const monthly = new Map<number, MonthlyScheduleDue>();
  for (const row of financing.schedule) {
    const month = scheduleMonthForWeek(row.week);
    const current = monthly.get(month) ?? { paymentCents: 0, principalPaymentCents: 0, incomeAccruedCents: 0, incomePaymentCents: 0 };
    current.paymentCents += row.paymentCents;
    current.principalPaymentCents += row.principalCents;
    current.incomeAccruedCents += row.financingIncomeCents;
    current.incomePaymentCents += row.incomePaymentCents;
    monthly.set(month, current);
  }
  return monthly;
}

type PortfolioCohort = {
  id: number;
  purchaseMonth: number;
  placementMonth: number;
  purchasedTrucks: number;
  soldTrucks: number;
  placed: boolean;
  financingEnabled: boolean;
  principalOutstandingCents: number;
  accruedIncomeReceivableCents: number;
  monthlySchedule: Map<number, MonthlyScheduleDue>;
  finalScheduleMonth: number;
  paidOff: boolean;
  monthNewOriginationsCents: number;
  monthCollectionsCents: number;
  monthFinancingIncomeAccruedCents: number;
  monthWriteOffsCents: number;
  monthRecoveriesCents: number;
};

type PendingRecovery = {
  cohort: PortfolioCohort;
  dueMonth: number;
  principalCents: number;
  incomeCents: number;
};

const cohortReceivables = (cohort: PortfolioCohort) => cohort.principalOutstandingCents + cohort.accruedIncomeReceivableCents;

export function projectEquipmentGroupPortfolio(inputs: EquipmentGroupInputShape, months = 60) {
  validateEquipmentGroupAssumptions(inputs);
  const acquisition = equipmentAcquisitionModel(inputs);
  const financing = equipmentFinancingModel(inputs);
  if (!acquisition.enabled) {
    return { enabled: false, acquisition, financing, monthly: [], control: 'Equipment Group modeling disabled' };
  }
  const landed = cents(acquisition.totalLandedAcquisitionCostPerTruck);
  const selling = cents(acquisition.contractorSellingPrice);
  const saleMargin = selling - landed;
  const downPaymentPerTruck = cents(financing.downPayment);
  const financedPrincipalPerTruck = cents(financing.financedBalance);
  const defaultRatio = inputs.equipment_financing_default_rate_percent / 100;
  const creditLossSeverityRatio = inputs.equipment_financing_credit_loss_percent / 100;
  const costCapitalMonthly = inputs.equipment_financing_cost_of_capital_percent / 100 / 12;
  const minimumLiquidityReserve = cents(inputs.equipment_minimum_liquidity_reserve);
  const earlyPayoffMonth = inputs.equipment_financing_early_payoff_month;
  const financingEnabled = inputs.equipment_financing_enabled === 1;
  const saleRatio = inputs.equipment_trucks_purchased_count > 0 ? Math.min(1, inputs.equipment_trucks_sold_count / inputs.equipment_trucks_purchased_count) : 0;
  let cash = cents(inputs.equipment_initial_acquisition_capital);
  let externalFundingRemaining = cents(inputs.equipment_external_funding_available);
  let externalFundingUsed = 0;
  let cumulativeCapitalDeployed = 0;
  let cumulativePrincipalRecovered = 0;
  let cumulativeFinancingIncomeCollected = 0;
  let cumulativeFinancingIncomeAccrued = 0;
  let cumulativeCreditLosses = 0;
  let cumulativeRecoveryCosts = 0;
  let cumulativeCostOfCapital = 0;
  let cumulativeHoldingCosts = 0;
  let cumulativeDelinquentAmounts = 0;
  let cumulativeSaleProfit = 0;
  let cumulativeNetOperatingProfit = 0;
  let cumulativeActualCashCollections = 0;
  let cumulativeRecoveryProceeds = 0;
  let cumulativeCashSaleCollections = 0;
  let cumulativeDownPaymentsCollected = 0;
  let cumulativeSoldTrucks = 0;
  let inventory = 0;
  let capitalRecoveryMonth: number | null = null;
  let cohortSequence = 0;
  const cohorts: PortfolioCohort[] = [];
  const pendingRecoveries: PendingRecovery[] = [];
  const monthly: Record<string, unknown>[] = [];
  const cohortReconciliations: Record<string, unknown>[] = [];
  const capitalShortfallAlerts: string[] = [];
  const cashFlows: number[] = [0];

  const buyCohort = (purchaseMonth: number, requestedTrucks: number, requestedSoldTrucks: number, source: 'initial' | 'reinvestment') => {
    if (requestedTrucks <= 0 || landed <= 0) return 0;
    const availableAcquisitionCapital = cash + externalFundingRemaining - minimumLiquidityReserve;
    const affordableTrucks = Math.max(0, Math.floor(availableAcquisitionCapital / landed));
    const trucks = Math.min(requestedTrucks, affordableTrucks);
    if (trucks < requestedTrucks) {
      capitalShortfallAlerts.push(`month ${purchaseMonth}: ${source} acquisition requested ${requestedTrucks} trucks but capital/external funding after the minimum liquidity reserve supports ${trucks}; unsatisfied units remain unmodeled rather than creating negative company capital`);
    }
    if (trucks <= 0) return 0;
    const soldTrucks = Math.min(requestedSoldTrucks, trucks);
    const cost = landed * trucks;
    const cashAvailableAboveReserve = Math.max(0, cash - minimumLiquidityReserve);
    const externalDraw = Math.min(externalFundingRemaining, Math.max(0, cost - cashAvailableAboveReserve));
    externalFundingRemaining -= externalDraw;
    externalFundingUsed += externalDraw;
    cash += externalDraw;
    cash -= cost;
    cumulativeCapitalDeployed += cost;
    inventory += trucks;
    cashFlows[purchaseMonth] = (cashFlows[purchaseMonth] ?? 0) - cost / 100;
    cohortSequence += 1;
    const monthlySchedule = financingEnabled ? monthlyScheduleFromFinancing(financing) : new Map<number, MonthlyScheduleDue>();
    cohorts.push({
      id: cohortSequence,
      purchaseMonth,
      placementMonth: purchaseMonth + 1 + inputs.equipment_placement_delay_months,
      purchasedTrucks: trucks,
      soldTrucks,
      placed: false,
      financingEnabled,
      principalOutstandingCents: 0,
      accruedIncomeReceivableCents: 0,
      monthlySchedule,
      finalScheduleMonth: Math.max(0, ...monthlySchedule.keys()),
      paidOff: false,
      monthNewOriginationsCents: 0,
      monthCollectionsCents: 0,
      monthFinancingIncomeAccruedCents: 0,
      monthWriteOffsCents: 0,
      monthRecoveriesCents: 0
    });
    return trucks;
  };

  buyCohort(0, inputs.equipment_trucks_purchased_count, inputs.equipment_trucks_sold_count, 'initial');

  for (let month = 1; month <= months; month += 1) {
    for (const cohort of cohorts) {
      cohort.monthNewOriginationsCents = 0;
      cohort.monthCollectionsCents = 0;
      cohort.monthFinancingIncomeAccruedCents = 0;
      cohort.monthWriteOffsCents = 0;
      cohort.monthRecoveriesCents = 0;
    }
    const beginningReceivablesByCohort = new Map(cohorts.map((cohort) => [cohort.id, cohortReceivables(cohort)]));
    const beginningAggregateReceivables = cohorts.reduce((sum, cohort) => sum + cohortReceivables(cohort), 0);
    let newlyPlacedTrucks = 0;
    let newlySoldTrucks = 0;
    let saleProfit = 0;
    let downPaymentsCollected = 0;
    let cashSaleCollections = 0;
    let cashSaleCapitalRecovery = 0;
    let newOriginations = 0;
    let scheduledPayments = 0;
    let scheduledPrincipalPayments = 0;
    let scheduledIncomePayments = 0;
    let financingIncomeAccrued = 0;
    let installmentCollections = 0;
    let principalCollected = 0;
    let financingIncomeCollected = 0;
    let writeOffs = 0;
    let recoveryProceeds = 0;
    let earlyPayoffCollections = 0;

    for (const cohort of cohorts) {
      if (cohort.placed || cohort.placementMonth !== month) continue;
      cohort.placed = true;
      newlyPlacedTrucks += cohort.purchasedTrucks;
      newlySoldTrucks += cohort.soldTrucks;
      cumulativeSoldTrucks += cohort.soldTrucks;
      inventory = Math.max(0, inventory - cohort.soldTrucks);
      saleProfit += saleMargin * cohort.soldTrucks;
      if (cohort.soldTrucks > 0 && cohort.financingEnabled) {
        const downPaymentTotal = downPaymentPerTruck * cohort.soldTrucks;
        const originatedPrincipal = financedPrincipalPerTruck * cohort.soldTrucks;
        downPaymentsCollected += downPaymentTotal;
        principalCollected += downPaymentTotal;
        newOriginations += originatedPrincipal;
        cohort.principalOutstandingCents += originatedPrincipal;
        cohort.monthNewOriginationsCents += originatedPrincipal;
      } else if (cohort.soldTrucks > 0) {
        const saleCash = selling * cohort.soldTrucks;
        cashSaleCollections += saleCash;
        cashSaleCapitalRecovery += Math.min(landed, selling) * cohort.soldTrucks;
      }
    }

    const dueRecoveries = pendingRecoveries.filter((recovery) => recovery.dueMonth === month);
    for (const recovery of dueRecoveries) {
      const amount = recovery.principalCents + recovery.incomeCents;
      installmentCollections += amount;
      principalCollected += recovery.principalCents;
      financingIncomeCollected += recovery.incomeCents;
      recoveryProceeds += amount;
      recovery.cohort.principalOutstandingCents = Math.max(0, recovery.cohort.principalOutstandingCents - recovery.principalCents);
      recovery.cohort.accruedIncomeReceivableCents = Math.max(0, recovery.cohort.accruedIncomeReceivableCents - recovery.incomeCents);
      recovery.cohort.monthCollectionsCents += amount;
      recovery.cohort.monthRecoveriesCents += amount;
    }
    for (const recovery of dueRecoveries) pendingRecoveries.splice(pendingRecoveries.indexOf(recovery), 1);

    for (const cohort of cohorts) {
      if (!cohort.placed || !cohort.financingEnabled || cohort.paidOff || cohort.soldTrucks <= 0) continue;
      const scheduleMonth = month - cohort.placementMonth + 1;
      if (scheduleMonth < 1) continue;
      const due = cohort.monthlySchedule.get(scheduleMonth);
      if (due) {
        const paymentDue = due.paymentCents * cohort.soldTrucks;
        const principalPaymentDue = due.principalPaymentCents * cohort.soldTrucks;
        const incomePaymentDue = due.incomePaymentCents * cohort.soldTrucks;
        const incomeAccruedDue = due.incomeAccruedCents * cohort.soldTrucks;
        scheduledPayments += paymentDue;
        scheduledPrincipalPayments += principalPaymentDue;
        scheduledIncomePayments += incomePaymentDue;
        financingIncomeAccrued += incomeAccruedDue;
        cohort.accruedIncomeReceivableCents += incomeAccruedDue;
        cohort.monthFinancingIncomeAccruedCents += incomeAccruedDue;

        const nondefaultPrincipal = Math.round(principalPaymentDue * (1 - defaultRatio));
        const nondefaultIncome = Math.round(incomePaymentDue * (1 - defaultRatio));
        const defaultedPrincipal = principalPaymentDue - nondefaultPrincipal;
        const defaultedIncome = incomePaymentDue - nondefaultIncome;
        const principalWriteOff = Math.round(defaultedPrincipal * creditLossSeverityRatio);
        const incomeWriteOff = Math.round(defaultedIncome * creditLossSeverityRatio);
        const principalRecoveryLater = Math.max(0, defaultedPrincipal - principalWriteOff);
        const incomeRecoveryLater = Math.max(0, defaultedIncome - incomeWriteOff);
        const nondefaultCollections = nondefaultPrincipal + nondefaultIncome;
        installmentCollections += nondefaultCollections;
        principalCollected += nondefaultPrincipal;
        financingIncomeCollected += nondefaultIncome;
        writeOffs += principalWriteOff + incomeWriteOff;
        cumulativeDelinquentAmounts += defaultedPrincipal + defaultedIncome;
        cohort.principalOutstandingCents = Math.max(0, cohort.principalOutstandingCents - nondefaultPrincipal - principalWriteOff);
        cohort.accruedIncomeReceivableCents = Math.max(0, cohort.accruedIncomeReceivableCents - nondefaultIncome - incomeWriteOff);
        cohort.monthCollectionsCents += nondefaultCollections;
        cohort.monthWriteOffsCents += principalWriteOff + incomeWriteOff;
        if (principalRecoveryLater + incomeRecoveryLater > 0) {
          pendingRecoveries.push({ cohort, dueMonth: month + 1, principalCents: principalRecoveryLater, incomeCents: incomeRecoveryLater });
        }
      }
      if (earlyPayoffMonth > 0 && scheduleMonth === earlyPayoffMonth) {
        for (let index = pendingRecoveries.length - 1; index >= 0; index -= 1) {
          if (pendingRecoveries[index]!.cohort === cohort) pendingRecoveries.splice(index, 1);
        }
        const payoffPrincipal = cohort.principalOutstandingCents;
        const payoffIncome = cohort.accruedIncomeReceivableCents;
        const payoff = payoffPrincipal + payoffIncome;
        if (payoff > 0) {
          installmentCollections += payoff;
          earlyPayoffCollections += payoff;
          principalCollected += payoffPrincipal;
          financingIncomeCollected += payoffIncome;
          cohort.monthCollectionsCents += payoff;
        }
        cohort.principalOutstandingCents = 0;
        cohort.accruedIncomeReceivableCents = 0;
        cohort.paidOff = true;
      } else if (scheduleMonth >= cohort.finalScheduleMonth && cohort.principalOutstandingCents === 0 && cohort.accruedIncomeReceivableCents === 0) {
        cohort.paidOff = true;
      }
    }

    const outstandingPrincipalBeforeCosts = cohorts.reduce((sum, cohort) => sum + cohort.principalOutstandingCents, 0);
    const accruedIncomeBeforeCosts = cohorts.reduce((sum, cohort) => sum + cohort.accruedIncomeReceivableCents, 0);
    const costOfCapital = Math.round((outstandingPrincipalBeforeCosts + accruedIncomeBeforeCosts) * costCapitalMonthly);
    const activeFinancedTrucks = cohorts.reduce((sum, cohort) => sum + (cohort.placed && cohort.financingEnabled && !cohort.paidOff ? cohort.soldTrucks : 0), 0);
    const expectedDefaultTrucks = activeFinancedTrucks * inputs.equipment_financing_default_rate_percent / 100 / Math.max(1, inputs.equipment_financing_term_months);
    const recoveryCosts = Math.round(expectedDefaultTrucks * cents(inputs.equipment_financing_repossession_recovery_cost_per_default));
    const holdingCosts = Math.round(inventory * cents(inputs.equipment_monthly_holding_cost_per_truck));
    const operatingCash = installmentCollections + downPaymentsCollected + cashSaleCollections - costOfCapital - recoveryCosts - holdingCosts;
    cash += operatingCash;
    cashFlows[month] = (cashFlows[month] ?? 0) + operatingCash / 100;
    cumulativePrincipalRecovered += principalCollected + cashSaleCapitalRecovery;
    cumulativeFinancingIncomeCollected += financingIncomeCollected;
    cumulativeFinancingIncomeAccrued += financingIncomeAccrued;
    cumulativeCreditLosses += writeOffs;
    cumulativeRecoveryCosts += recoveryCosts;
    cumulativeCostOfCapital += costOfCapital;
    cumulativeHoldingCosts += holdingCosts;
    cumulativeSaleProfit += saleProfit;
    cumulativeActualCashCollections += installmentCollections + downPaymentsCollected + cashSaleCollections;
    cumulativeRecoveryProceeds += recoveryProceeds;
    cumulativeCashSaleCollections += cashSaleCollections;
    cumulativeDownPaymentsCollected += downPaymentsCollected;
    const netOperatingProfit = saleProfit + financingIncomeAccrued - writeOffs - recoveryCosts - costOfCapital - holdingCosts;
    cumulativeNetOperatingProfit += netOperatingProfit;
    if (capitalRecoveryMonth === null && cumulativePrincipalRecovered >= cumulativeCapitalDeployed && cumulativeCapitalDeployed > 0) capitalRecoveryMonth = month;

    let additionalTrucksPurchased = 0;
    const investableCash = cash + externalFundingRemaining - minimumLiquidityReserve;
    if (inputs.equipment_reinvest_collections_enabled === 1 && landed > 0 && investableCash >= landed) {
      const requestedAdditional = Math.floor(investableCash / landed);
      additionalTrucksPurchased = buyCohort(month, requestedAdditional, Math.floor(requestedAdditional * saleRatio), 'reinvestment');
    }

    const endingPrincipal = cohorts.reduce((sum, cohort) => sum + cohort.principalOutstandingCents, 0);
    const endingAccruedIncome = cohorts.reduce((sum, cohort) => sum + cohort.accruedIncomeReceivableCents, 0);
    const endingReceivables = endingPrincipal + endingAccruedIncome;
    const delinquentReceivables = pendingRecoveries.reduce((sum, recovery) => sum + recovery.principalCents + recovery.incomeCents, 0);
    for (const cohort of cohorts) {
      const beginning = beginningReceivablesByCohort.get(cohort.id) ?? 0;
      const ending = cohortReceivables(cohort);
      if (beginning || ending || cohort.monthNewOriginationsCents || cohort.monthCollectionsCents || cohort.monthWriteOffsCents || cohort.monthRecoveriesCents || cohort.monthFinancingIncomeAccruedCents) {
        cohortReconciliations.push({
          cohortId: cohort.id,
          month,
          beginningReceivables: dollars(beginning),
          newOriginations: dollars(cohort.monthNewOriginationsCents),
          collections: dollars(cohort.monthCollectionsCents),
          writeOffs: dollars(cohort.monthWriteOffsCents),
          recoveries: dollars(cohort.monthRecoveriesCents),
          financingIncomeAccrued: dollars(cohort.monthFinancingIncomeAccruedCents),
          endingReceivables: dollars(ending),
          endingPrincipal: dollars(cohort.principalOutstandingCents),
          uncollectedAccruedIncome: dollars(cohort.accruedIncomeReceivableCents),
          reconciliationDifference: dollars(beginning + cohort.monthNewOriginationsCents + cohort.monthFinancingIncomeAccruedCents - cohort.monthCollectionsCents - cohort.monthWriteOffsCents - ending)
        });
      }
    }
    monthly.push({
      month,
      newlyPlacedTrucks,
      newlySoldTrucks,
      additionalTrucksPurchased,
      inventoryUnits: inventory,
      activeFinancedTrucks,
      beginningReceivables: dollars(beginningAggregateReceivables),
      newFinancingOriginations: dollars(newOriginations),
      scheduledPayments: dollars(scheduledPayments),
      scheduledPrincipalPayments: dollars(scheduledPrincipalPayments),
      scheduledFinancingIncomePayments: dollars(scheduledIncomePayments),
      installmentCollections: dollars(installmentCollections),
      cashSaleCollections: dollars(cashSaleCollections),
      downPaymentsCollected: dollars(downPaymentsCollected),
      earlyPayoffCollections: dollars(earlyPayoffCollections),
      principalRecovered: dollars(principalCollected + cashSaleCapitalRecovery),
      financingIncomeAccrued: dollars(financingIncomeAccrued),
      financingIncomeCollected: dollars(financingIncomeCollected),
      recoveryProceeds: dollars(recoveryProceeds),
      saleProfitRecognizedOnPlacement: dollars(saleProfit),
      expectedCreditLosses: dollars(writeOffs),
      repossessionRecoveryCosts: dollars(recoveryCosts),
      costOfCapital: dollars(costOfCapital),
      holdingCosts: dollars(holdingCosts),
      operatingCashFlow: dollars(operatingCash),
      netOperatingProfit: dollars(netOperatingProfit),
      outstandingPrincipal: dollars(endingPrincipal),
      uncollectedAccruedInterest: dollars(endingAccruedIncome),
      accountsReceivable: dollars(endingReceivables),
      endingReceivables: dollars(endingReceivables),
      delinquentReceivables: dollars(delinquentReceivables),
      availableCapital: dollars(cash)
    });
  }
  const final = monthly[monthly.length - 1] ?? {};
  const terminalOutstandingPrincipal = cents(Number(final.outstandingPrincipal ?? 0));
  const terminalUncollectedAccruedIncome = cents(Number(final.uncollectedAccruedInterest ?? 0));
  const terminalReceivables = cents(Number(final.endingReceivables ?? 0));
  const terminalInventoryValue = inventory * landed;
  const terminalPortfolioValue = terminalReceivables + terminalInventoryValue;
  cashFlows[months] = (cashFlows[months] ?? 0) + terminalPortfolioValue / 100;
  const yearOneNetOperatingProfit = monthly.slice(0, 12).reduce((sum, row) => sum + Number(row.netOperatingProfit), 0);
  const monthlyIrr = irrFromMonthlyCashFlows(cashFlows);
  const annualIrr = monthlyIrr === null ? null : Math.pow(1 + monthlyIrr, 12) - 1;
  const npv = cashFlows.reduce((sum, flow, index) => sum + flow / Math.pow(1 + costCapitalMonthly, index), 0);
  return {
    enabled: true,
    acquisition,
    financing,
    monthly,
    cohortReconciliations,
    capitalShortfallAlerts,
    monthlyCashFlows: cashFlows.map((flow) => roundMoney(flow)),
    initialAcquisitionCapital: inputs.equipment_initial_acquisition_capital,
    externalFundingConfigured: inputs.equipment_external_funding_available,
    externalFundingUsed: dollars(externalFundingUsed),
    capitalDeployed: dollars(cumulativeCapitalDeployed),
    equipmentInventoryUnits: inventory,
    remainingInventoryValue: dollars(terminalInventoryValue),
    outstandingPrincipal: final.outstandingPrincipal ?? 0,
    finalPrincipalBalance: final.outstandingPrincipal ?? 0,
    uncollectedAccruedInterest: dollars(terminalUncollectedAccruedIncome),
    endingReceivables: dollars(terminalReceivables),
    terminalPortfolioValue: dollars(terminalPortfolioValue),
    trucksActuallySoldOrPlaced: cumulativeSoldTrucks,
    totalContractualSellingValue: dollars(selling * cumulativeSoldTrucks),
    grossEquipmentSaleContribution: dollars(saleMargin * cumulativeSoldTrucks),
    totalInstallmentCollections: dollars(monthly.reduce((sum, row) => sum + cents(Number(row.installmentCollections)), 0)),
    cashSaleCollections: dollars(cumulativeCashSaleCollections),
    downPaymentsCollected: dollars(cumulativeDownPaymentsCollected),
    actualCashCollections: dollars(cumulativeActualCashCollections),
    principalRecovered: dollars(cumulativePrincipalRecovered),
    financingIncomeAccrued: dollars(cumulativeFinancingIncomeAccrued),
    financingIncomeCollected: dollars(cumulativeFinancingIncomeCollected),
    accountsReceivable: final.accountsReceivable ?? 0,
    delinquencyModeledAmount: dollars(cumulativeDelinquentAmounts),
    expectedCreditLosses: dollars(cumulativeCreditLosses),
    recoveryProceeds: dollars(cumulativeRecoveryProceeds),
    repossessionRecoveryCosts: dollars(cumulativeRecoveryCosts),
    costOfCapital: dollars(cumulativeCostOfCapital),
    financingCosts: dollars(cumulativeCostOfCapital + cumulativeRecoveryCosts),
    holdingCosts: dollars(cumulativeHoldingCosts),
    equipmentSaleProfitRecognized: dollars(cumulativeSaleProfit),
    netOperatingProfit: dollars(cumulativeNetOperatingProfit),
    yearOneNetOperatingProfit: roundMoney(yearOneNetOperatingProfit),
    cashFlow: dollars(cash),
    capitalRecoveryPeriodMonths: capitalRecoveryMonth,
    returnOnInvestedCapitalPercent: cumulativeCapitalDeployed ? roundMoney(cumulativeNetOperatingProfit / cumulativeCapitalDeployed * 100) : 0,
    grossReturnOnAcquisitionCostPercent: cumulativeCapitalDeployed ? roundMoney(cumulativeSaleProfit / cumulativeCapitalDeployed * 100) : 0,
    netPresentValue: roundMoney(npv),
    internalRateOfReturnPercent: annualIrr === null ? null : roundMoney(annualIrr * 100),
    availableCapitalForAdditionalPurchases: dollars(cash),
    fleetGrowthFundedThroughReinvestedCollectionsUnits: monthly.reduce((sum, row) => sum + Number(row.additionalTrucksPurchased), 0),
    projectionControl: 'Synthetic month-bucketed projection using the actual weekly contractual schedule aggregated into months, including deferrals, down payments, payment allocation, balloon/residual payments, final rounding, early payoff, expected defaults, delayed recoveries, write-offs, inventory and receivable reconciliation. Scheduled but unpaid principal is never recovered capital. Contractor escrow and refundable maintenance reserves are never available for acquisitions.',
    stressControl: 'Stress scenarios must independently lower auction discounts, increase repairs, delay placements, accelerate exits/defaults, reduce equipment values, disable financing, test partial placements and test financing liquidity shortages.',
    returnControl: 'NPV and IRR are calculated from acquisition outflows, operating cash flows and terminal portfolio value. IRR is null when no mathematically supported sign-changing solution exists. Sale margin, financing income, cash collections, principal recovery, losses, inventory, receivables and terminal value are separately reported to avoid double counting.'
  };
}
