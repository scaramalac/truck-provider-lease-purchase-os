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
  equipment_contractor_selling_price: number;
  equipment_placement_delay_months: number;
  equipment_monthly_holding_cost_per_truck: number;
  equipment_financing_enabled: number;
  equipment_financing_down_payment: number;
  equipment_financing_term_months: number;
  equipment_financing_weekly_installment: number;
  equipment_financing_startup_deferral_weeks: number;
  equipment_financing_interest_rate_percent: number;
  equipment_financing_residual_payment: number;
  equipment_financing_default_rate_percent: number;
  equipment_financing_credit_loss_percent: number;
  equipment_financing_cost_of_capital_percent: number;
  equipment_financing_repossession_recovery_cost_per_default: number;
  equipment_reinvest_collections_enabled: number;
  equipment_minimum_liquidity_reserve: number;
  equipment_group_valuation_evidence?: EquipmentGroupValuationEvidence;
};

const TERM_WEEKS: Record<number, number> = { 12: 52, 18: 78, 24: 104, 30: 130, 36: 156 };
const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const cents = (value: number) => Math.round(value * 100);
const dollars = (value: number) => roundMoney(value / 100);

export function validateEquipmentGroupAssumptions(inputs: EquipmentGroupInputShape) {
  for (const key of ['equipment_trucks_purchased_count','equipment_trucks_sold_count','equipment_placement_delay_months'] as const) {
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
  const fairMarketValue = cents(inputs.equipment_fair_market_value);
  const derivedAuctionPrice = Math.round(fairMarketValue * (1 - inputs.equipment_auction_discount_percent / 100));
  const auctionPurchasePrice = inputs.equipment_auction_purchase_price > 0 ? cents(inputs.equipment_auction_purchase_price) : derivedAuctionPrice;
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
  const sellingPrice = cents(inputs.equipment_contractor_selling_price);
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
    profitRecognitionControl: 'Equipment sale margin is one-time sale/placement economics, not recurring annual revenue from the same truck. Financed principal collection is capital recovery, not profit.'
  };
}

export type FinancingScheduleEntry = {
  week: number;
  paymentCents: number;
  principalCents: number;
  financingIncomeCents: number;
  endingBalanceCents: number;
  deferred: boolean;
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
  const sellingPrice = cents(inputs.equipment_contractor_selling_price);
  const downPayment = cents(inputs.equipment_financing_down_payment);
  const financedBalance = Math.max(0, sellingPrice - downPayment);
  const termWeeks = TERM_WEEKS[inputs.equipment_financing_term_months]!;
  const deferralWeeks = inputs.equipment_financing_startup_deferral_weeks;
  const paymentWeeks = termWeeks - deferralWeeks;
  const installment = cents(inputs.equipment_financing_weekly_installment);
  const residual = cents(inputs.equipment_financing_residual_payment);
  const paymentDates = Array.from({ length: paymentWeeks }, (_, index) => ({ week: deferralWeeks + index + 1, amountCents: installment }));
  if (residual) paymentDates.push({ week: termWeeks, amountCents: residual });
  const totalPayments = paymentDates.reduce((sum, payment) => sum + payment.amountCents, 0);
  const explicitWeeklyRate = inputs.equipment_financing_interest_rate_percent / 100 / 52;
  const implicitWeeklyRate = totalPayments > financedBalance && financedBalance > 0 ? solveWeeklyRate(financedBalance, paymentDates) : 0;
  const weeklyRate = explicitWeeklyRate > 0 ? explicitWeeklyRate : implicitWeeklyRate;
  let balance = financedBalance;
  const schedule: FinancingScheduleEntry[] = [];
  for (let week = 1; week <= termWeeks; week += 1) {
    const deferred = week <= deferralWeeks;
    const payment = deferred ? 0 : paymentDates.filter((entry) => entry.week === week).reduce((sum, entry) => sum + entry.amountCents, 0);
    const income = Math.round(balance * weeklyRate);
    let principal = Math.max(0, payment - income);
    if (week === termWeeks) principal = Math.min(balance, principal + Math.max(0, payment - income - principal));
    if (principal > balance) principal = balance;
    balance = Math.max(0, balance + income - payment);
    schedule.push({ week, paymentCents: payment, principalCents: principal, financingIncomeCents: income, endingBalanceCents: balance, deferred });
  }
  const scheduleFinancingIncome = schedule.reduce((sum, row) => sum + row.financingIncomeCents, 0);
  const totalFinancingCharges = Math.max(0, totalPayments - financedBalance);
  const nominalAnnualRate = weeklyRate * 52 * 100;
  const effectiveAnnualRate = weeklyRate > 0 ? (Math.pow(1 + weeklyRate, 52) - 1) * 100 : 0;
  return {
    enabled: inputs.equipment_financing_enabled === 1,
    sellingPrice: dollars(sellingPrice),
    downPayment: dollars(downPayment),
    financedBalance: dollars(financedBalance),
    termMonths: inputs.equipment_financing_term_months,
    termWeeks,
    startupDeferralWeeks: deferralWeeks,
    weeklyInstallment: dollars(installment),
    residualOrBalloonPayment: dollars(residual),
    totalScheduledPaymentsExcludingDownPayment: dollars(totalPayments),
    totalContractualPaymentsIncludingDownPayment: dollars(totalPayments + downPayment),
    totalFinancingCharges: dollars(Math.max(scheduleFinancingIncome, totalFinancingCharges)),
    explicitInterestRatePercent: inputs.equipment_financing_interest_rate_percent,
    implicitNominalAnnualRatePercent: roundMoney(nominalAnnualRate),
    effectiveAnnualRateEquivalentPercent: roundMoney(effectiveAnnualRate),
    finalOutstandingBalance: dollars(balance),
    schedule,
    allocationMethod: 'Synthetic actuarial allocation: payments are allocated first to modeled financing income using the implicit or explicitly configured weekly rate, then to principal. Principal repayment is never profit. Startup deferral weeks have no payment but may accrue financing income in interest-bearing scenarios.',
    legalControl: 'UNAPPROVED MODELING INPUT — no interest rate, financing charge, APR-equivalent disclosure, security-interest remedy, default treatment, or transaction characterization is approved for production without management and independent counsel authorization.',
    earlyPayoffControl: 'Zero-prepayment-penalty direction preserved subject to final legal approval.'
  };
}

export function financingRateEquivalentPercent(input: { financedBalanceCents: number; weeklyPaymentCents: number; termWeeks: number; startupDeferralWeeks?: number; finalPaymentCents?: number }) {
  const deferral = input.startupDeferralWeeks ?? 0;
  const payments = Array.from({ length: input.termWeeks }, (_, index) => ({ week: deferral + index + 1, amountCents: input.weeklyPaymentCents }));
  if (input.finalPaymentCents) payments.push({ week: deferral + input.termWeeks, amountCents: input.finalPaymentCents });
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
  let low = -0.99;
  let high = 1;
  for (let iteration = 0; iteration < 120; iteration += 1) {
    const mid = (low + high) / 2;
    if (npv(mid) > 0) low = mid; else high = mid;
  }
  return (low + high) / 2;
}

type Cohort = {
  startMonth: number;
  endMonth: number;
  trucks: number;
  principalBalanceCents: number;
  monthlyPrincipalCents: number;
  monthlyFinancingIncomeCents: number;
  monthlyPaymentCents: number;
};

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
  const monthlyPayment = cents(financing.weeklyInstallment) * 52 / 12;
  const totalPrincipal = cents(financing.financedBalance);
  const totalIncome = Math.max(0, cents(financing.totalScheduledPaymentsExcludingDownPayment) - totalPrincipal);
  const paymentRatio = monthlyPayment ? { principal: totalPrincipal / (totalPrincipal + totalIncome), income: totalIncome / (totalPrincipal + totalIncome) } : { principal: 0, income: 0 };
  const termMonths = inputs.equipment_financing_term_months;
  const defaultFactor = 1 - inputs.equipment_financing_default_rate_percent / 100;
  const creditLossFactor = inputs.equipment_financing_credit_loss_percent / 100;
  const costCapitalMonthly = inputs.equipment_financing_cost_of_capital_percent / 100 / 12;
  let cash = cents(inputs.equipment_initial_acquisition_capital);
  let cumulativeCapitalDeployed = 0;
  let cumulativePrincipalRecovered = 0;
  let cumulativeFinancingIncome = 0;
  let cumulativeCreditLosses = 0;
  let cumulativeRecoveryCosts = 0;
  let cumulativeCostOfCapital = 0;
  let cumulativeHoldingCosts = 0;
  let cumulativeDelinquentCollections = 0;
  let cumulativeSaleProfit = 0;
  let cumulativeNetOperatingProfit = 0;
  let inventory = 0;
  let capitalRecoveryMonth: number | null = null;
  const cohorts: Cohort[] = [];
  const monthly: Record<string, unknown>[] = [];
  const cashFlows: number[] = [0];
  const buyCohort = (month: number, trucks: number) => {
    const cost = landed * trucks;
    cash -= cost;
    cumulativeCapitalDeployed += cost;
    inventory += trucks;
    cashFlows[month] = (cashFlows[month] ?? 0) - cost / 100;
    const startMonth = month + inputs.equipment_placement_delay_months;
    cohorts.push({
      startMonth,
      endMonth: startMonth + termMonths - 1,
      trucks,
      principalBalanceCents: totalPrincipal * trucks,
      monthlyPrincipalCents: Math.round(monthlyPayment * paymentRatio.principal),
      monthlyFinancingIncomeCents: Math.round(monthlyPayment * paymentRatio.income),
      monthlyPaymentCents: Math.round(monthlyPayment)
    });
  };
  buyCohort(0, inputs.equipment_trucks_purchased_count);
  for (let month = 1; month <= months; month += 1) {
    const starting = cohorts.filter((cohort) => cohort.startMonth === month);
    const newlyPlacedTrucks = starting.reduce((sum, cohort) => sum + cohort.trucks, 0);
    const saleRatio = inputs.equipment_trucks_purchased_count > 0 ? Math.min(1, inputs.equipment_trucks_sold_count / inputs.equipment_trucks_purchased_count) : 0;
    const newlySoldTrucks = newlyPlacedTrucks * saleRatio;
    const saleProfit = Math.round(saleMargin * newlySoldTrucks);
    cumulativeSaleProfit += saleProfit;
    inventory = Math.max(0, inventory - newlyPlacedTrucks);
    const active = cohorts.filter((cohort) => cohort.startMonth <= month && cohort.endMonth >= month);
    const scheduled = active.reduce((sum, cohort) => sum + cohort.monthlyPaymentCents * cohort.trucks, 0);
    const scheduledPrincipal = active.reduce((sum, cohort) => sum + cohort.monthlyPrincipalCents * cohort.trucks, 0);
    const scheduledFinancingIncome = active.reduce((sum, cohort) => sum + cohort.monthlyFinancingIncomeCents * cohort.trucks, 0);
    const collections = Math.round(scheduled * defaultFactor);
    const principalCollected = Math.round(scheduledPrincipal * defaultFactor);
    const financingIncomeCollected = Math.round(scheduledFinancingIncome * defaultFactor);
    const expectedCreditLoss = Math.round(scheduled * creditLossFactor);
    const outstandingBefore = active.reduce((sum, cohort) => sum + cohort.principalBalanceCents, 0);
    for (const cohort of active) cohort.principalBalanceCents = Math.max(0, cohort.principalBalanceCents - cohort.monthlyPrincipalCents * cohort.trucks);
    const outstandingPrincipal = cohorts.reduce((sum, cohort) => sum + cohort.principalBalanceCents, 0);
    const accountsReceivable = outstandingPrincipal + active.reduce((sum, cohort) => sum + cohort.monthlyFinancingIncomeCents * cohort.trucks * Math.max(0, cohort.endMonth - month), 0);
    const costOfCapital = Math.round(outstandingBefore * costCapitalMonthly);
    const expectedDefaultTrucks = active.reduce((sum, cohort) => sum + cohort.trucks, 0) * inputs.equipment_financing_default_rate_percent / 100 / termMonths;
    const recoveryCosts = Math.round(expectedDefaultTrucks * cents(inputs.equipment_financing_repossession_recovery_cost_per_default));
    const holdingCosts = Math.round((inventory + active.reduce((sum, cohort) => sum + cohort.trucks, 0)) * cents(inputs.equipment_monthly_holding_cost_per_truck));
    const downPaymentsCollected = Math.round(cents(inputs.equipment_financing_down_payment) * newlySoldTrucks);
    const operatingCash = collections + downPaymentsCollected - costOfCapital - recoveryCosts - holdingCosts;
    cash += operatingCash;
    cashFlows[month] = (cashFlows[month] ?? 0) + operatingCash / 100;
    cumulativePrincipalRecovered += principalCollected;
    cumulativeFinancingIncome += financingIncomeCollected;
    cumulativeCreditLosses += expectedCreditLoss;
    cumulativeRecoveryCosts += recoveryCosts;
    cumulativeCostOfCapital += costOfCapital;
    cumulativeHoldingCosts += holdingCosts;
    cumulativeDelinquentCollections += Math.max(0, scheduled - collections);
    const financingIncomeEarned = scheduledFinancingIncome;
    const netOperatingProfit = saleProfit + financingIncomeEarned - expectedCreditLoss - recoveryCosts - costOfCapital - holdingCosts;
    cumulativeNetOperatingProfit += netOperatingProfit;
    if (capitalRecoveryMonth === null && cumulativePrincipalRecovered >= cumulativeCapitalDeployed && cumulativeCapitalDeployed > 0) capitalRecoveryMonth = month;
    let additionalTrucksPurchased = 0;
    const investableCash = cash - cents(inputs.equipment_minimum_liquidity_reserve);
    if (inputs.equipment_reinvest_collections_enabled === 1 && cash >= landed && landed > 0 && investableCash >= landed) {
      additionalTrucksPurchased = Math.floor(investableCash / landed);
      if (additionalTrucksPurchased > 0) buyCohort(month, additionalTrucksPurchased);
    }
    monthly.push({
      month,
      newlyPlacedTrucks,
      additionalTrucksPurchased,
      inventoryUnits: inventory,
      activeFinancedTrucks: active.reduce((sum, cohort) => sum + cohort.trucks, 0),
      installmentCollections: dollars(collections),
      downPaymentsCollected: dollars(downPaymentsCollected),
      principalRecovered: dollars(principalCollected),
      financingIncomeCollected: dollars(financingIncomeCollected),
      saleProfitRecognizedOnPlacement: dollars(saleProfit),
      expectedCreditLosses: dollars(expectedCreditLoss),
      repossessionRecoveryCosts: dollars(recoveryCosts),
      costOfCapital: dollars(costOfCapital),
      holdingCosts: dollars(holdingCosts),
      operatingCashFlow: dollars(operatingCash),
      netOperatingProfit: dollars(netOperatingProfit),
      outstandingPrincipal: dollars(outstandingPrincipal),
      accountsReceivable: dollars(accountsReceivable),
      availableCapital: dollars(cash)
    });
  }
  const final = monthly[monthly.length - 1] ?? {};
  const terminalOutstandingPrincipal = cents(Number(final.outstandingPrincipal ?? 0));
  const terminalInventoryValue = inventory * landed;
  cashFlows[months] = (cashFlows[months] ?? 0) + (terminalOutstandingPrincipal + terminalInventoryValue) / 100;
  const yearOneNetOperatingProfit = monthly.slice(0, 12).reduce((sum, row) => sum + Number(row.netOperatingProfit), 0);
  const monthlyIrr = irrFromMonthlyCashFlows(cashFlows);
  const annualIrr = Math.pow(1 + monthlyIrr, 12) - 1;
  const npv = cashFlows.reduce((sum, flow, index) => sum + flow / Math.pow(1 + costCapitalMonthly, index), 0);
  return {
    enabled: true,
    acquisition,
    financing,
    monthly,
    monthlyCashFlows: cashFlows.map((flow) => roundMoney(flow)),
    initialAcquisitionCapital: inputs.equipment_initial_acquisition_capital,
    capitalDeployed: dollars(cumulativeCapitalDeployed),
    equipmentInventoryUnits: inventory,
    outstandingPrincipal: final.outstandingPrincipal ?? 0,
    totalInstallmentCollections: dollars(monthly.reduce((sum, row) => sum + cents(Number(row.installmentCollections)), 0)),
    principalRecovered: dollars(cumulativePrincipalRecovered),
    financingIncomeCollected: dollars(cumulativeFinancingIncome),
    accountsReceivable: final.accountsReceivable ?? 0,
    delinquencyModeledAmount: dollars(cumulativeDelinquentCollections),
    expectedCreditLosses: dollars(cumulativeCreditLosses),
    repossessionRecoveryCosts: dollars(cumulativeRecoveryCosts),
    costOfCapital: dollars(cumulativeCostOfCapital),
    holdingCosts: dollars(cumulativeHoldingCosts),
    equipmentSaleProfitRecognized: dollars(cumulativeSaleProfit),
    netOperatingProfit: dollars(cumulativeNetOperatingProfit),
    yearOneNetOperatingProfit: roundMoney(yearOneNetOperatingProfit),
    cashFlow: dollars(cash),
    capitalRecoveryPeriodMonths: capitalRecoveryMonth,
    returnOnInvestedCapitalPercent: cumulativeCapitalDeployed ? roundMoney(cumulativeNetOperatingProfit / cumulativeCapitalDeployed * 100) : 0,
    netPresentValue: roundMoney(npv),
    internalRateOfReturnPercent: roundMoney(annualIrr * 100),
    availableCapitalForAdditionalPurchases: dollars(cash),
    fleetGrowthFundedThroughReinvestedCollectionsUnits: monthly.reduce((sum, row) => sum + Number(row.additionalTrucksPurchased), 0),
    projectionControl: 'Synthetic monthly projection. Contractor escrow and refundable maintenance reserves are never available for acquisitions. Principal collections recover capital; only financing income, sale margin and separately modeled ancillary/entity profits may be profit after accounting characterization.',
    stressControl: 'Stress scenarios must independently lower auction discounts, increase repairs, delay placements, accelerate exits/defaults, reduce equipment values and test financing liquidity shortages.'
  };
}
