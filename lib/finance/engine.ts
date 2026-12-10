export const WEEKS_PER_YEAR = 52;
export const MONTHS_PER_YEAR = 12;

export type FinancialInputs = {
  annual_freight_revenue_per_truck: number;
  active_working_week_freight_revenue: number;
  dispatch_accounting_eld_monitoring_percent: number;
  factoring_percent: number;
  claims_risk_reserve_percent: number;
  liability_insurance_weekly: number;
  other_operating_overhead_weekly: number;
  irp_registration_charge_weekly: number;
  estimated_irp_registration_cost_weekly: number;
  annual_irp_registration_processing_fee: number;
  eld_charge_monthly: number;
  estimated_eld_cost_monthly: number;
  fuel_administration_fee_per_gallon: number;
  illustrative_annual_fuel_consumption_gallons: number;
  standard_trailer_ownership_nontire_cost_weekly: number;
  newer_model_trailer_ownership_nontire_cost_weekly: number;
  all_inclusive_trailer_ownership_nontire_cost_weekly: number;
  annual_trailer_tire_expense_all_inclusive: number;
  billable_trailer_rental_weeks: number;
  target_operating_profit_margin_percent: number;
  incremental_irp_admin_expense: number;
  incremental_eld_admin_expense: number;
  incremental_fuel_admin_expense: number;
  escrow_interest_expense_annual: number;
  onboarding_recruiting_cost_annual: number;
  legal_compliance_cost_annual: number;
  equipment_recovery_remarketing_cost_annual: number;
  defaults_uncollectible_cost_annual: number;
  additional_management_cost_annual: number;
  ifta_participation_rate_percent: number;
  ifta_administration_charge_monthly: number;
  ifta_service_cost_monthly: number;
  ifta_registration_events_per_year: number;
  ifta_annual_registration_administration_fee: number;
  ifta_replacement_decals_per_year: number;
  ifta_replacement_decal_processing_fee: number;
  ifta_additional_permits_administration_revenue_annual: number;
  ifta_additional_permits_service_cost_annual: number;
  ifta_government_fee_passthrough_annual: number;
  tractor_physical_damage_participation_rate_percent: number;
  trailer_physical_damage_participation_rate_percent: number;
  tractor_physical_damage_actual_premium_monthly: number;
  trailer_physical_damage_actual_premium_monthly: number;
  physical_damage_markup_percent: number;
  physical_damage_service_cost_monthly: number;
  indiana_liability_insurance_savings_percent: number;
  indiana_physical_damage_savings_percent: number;
  indiana_other_operating_savings_monthly: number;
  indiana_relocation_one_time_cost: number;
  dso_weeks: number;
  settlement_float_weeks: number;
  claims_reserve_weeks: number;
};

export const DEFAULT_FINANCIAL_INPUTS: FinancialInputs = {
  annual_freight_revenue_per_truck: 500000,
  active_working_week_freight_revenue: 12000,
  dispatch_accounting_eld_monitoring_percent: 3.5,
  factoring_percent: 1.25,
  claims_risk_reserve_percent: 0.5,
  liability_insurance_weekly: 375,
  other_operating_overhead_weekly: 150,
  irp_registration_charge_weekly: 65,
  estimated_irp_registration_cost_weekly: 45,
  annual_irp_registration_processing_fee: 150,
  eld_charge_monthly: 200,
  estimated_eld_cost_monthly: 80,
  fuel_administration_fee_per_gallon: 0.15,
  illustrative_annual_fuel_consumption_gallons: 16025.64,
  standard_trailer_ownership_nontire_cost_weekly: 200,
  newer_model_trailer_ownership_nontire_cost_weekly: 200,
  all_inclusive_trailer_ownership_nontire_cost_weekly: 200,
  annual_trailer_tire_expense_all_inclusive: 2000,
  billable_trailer_rental_weeks: 52,
  target_operating_profit_margin_percent: 15,
  incremental_irp_admin_expense: 0,
  incremental_eld_admin_expense: 0,
  incremental_fuel_admin_expense: 0,
  escrow_interest_expense_annual: 0,
  onboarding_recruiting_cost_annual: 0,
  legal_compliance_cost_annual: 0,
  equipment_recovery_remarketing_cost_annual: 0,
  defaults_uncollectible_cost_annual: 0,
  additional_management_cost_annual: 0,
  ifta_participation_rate_percent: 100,
  ifta_administration_charge_monthly: 40,
  ifta_service_cost_monthly: 15,
  ifta_registration_events_per_year: 1,
  ifta_annual_registration_administration_fee: 50,
  ifta_replacement_decals_per_year: 0,
  ifta_replacement_decal_processing_fee: 15,
  ifta_additional_permits_administration_revenue_annual: 0,
  ifta_additional_permits_service_cost_annual: 0,
  ifta_government_fee_passthrough_annual: 0,
  tractor_physical_damage_participation_rate_percent: 100,
  trailer_physical_damage_participation_rate_percent: 100,
  tractor_physical_damage_actual_premium_monthly: 300,
  trailer_physical_damage_actual_premium_monthly: 50,
  physical_damage_markup_percent: 15,
  physical_damage_service_cost_monthly: 0,
  indiana_liability_insurance_savings_percent: 0,
  indiana_physical_damage_savings_percent: 0,
  indiana_other_operating_savings_monthly: 0,
  indiana_relocation_one_time_cost: 0,
  dso_weeks: 6,
  settlement_float_weeks: 2,
  claims_reserve_weeks: 8
};

export type ProgramKey = 'contractor_owned' | 'standard_rental' | 'newer_rental' | 'all_inclusive';
export type FleetCounts = Record<ProgramKey, number>;

export const PROGRAMS: Record<ProgramKey, { label: string; contractorPercent: number; economicSharePercent: number; rentalWeekly: number; trailerCostKey: keyof FinancialInputs | null }> = {
  contractor_owned: { label: '77% contractor-owned trailer', contractorPercent: 77, economicSharePercent: 23, rentalWeekly: 0, trailerCostKey: null },
  standard_rental: { label: '77% standard trailer at $350', contractorPercent: 77, economicSharePercent: 23, rentalWeekly: 350, trailerCostKey: 'standard_trailer_ownership_nontire_cost_weekly' },
  newer_rental: { label: '77% newer trailer at $400', contractorPercent: 77, economicSharePercent: 23, rentalWeekly: 400, trailerCostKey: 'newer_model_trailer_ownership_nontire_cost_weekly' },
  all_inclusive: { label: '70% trailer and tires included', contractorPercent: 70, economicSharePercent: 30, rentalWeekly: 0, trailerCostKey: 'all_inclusive_trailer_ownership_nontire_cost_weekly' }
};

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function roundPercent(value: number) {
  return roundMoney(value);
}

export function mergedInputs(overrides?: Partial<FinancialInputs>): FinancialInputs {
  return { ...DEFAULT_FINANCIAL_INPUTS, ...(overrides ?? {}) };
}

export function operatingExpenses(inputs: FinancialInputs) {
  const percentageCosts = inputs.annual_freight_revenue_per_truck * (inputs.dispatch_accounting_eld_monitoring_percent + inputs.factoring_percent + inputs.claims_risk_reserve_percent) / 100;
  const fixedCosts = (inputs.liability_insurance_weekly + inputs.other_operating_overhead_weekly) * WEEKS_PER_YEAR;
  return percentageCosts + fixedCosts;
}

export function ancillaryContribution(inputs: FinancialInputs) {
  const irpGross = inputs.irp_registration_charge_weekly * WEEKS_PER_YEAR + inputs.annual_irp_registration_processing_fee;
  const irpCost = inputs.estimated_irp_registration_cost_weekly * WEEKS_PER_YEAR + inputs.incremental_irp_admin_expense;
  const eldGross = inputs.eld_charge_monthly * MONTHS_PER_YEAR;
  const eldCost = inputs.estimated_eld_cost_monthly * MONTHS_PER_YEAR + inputs.incremental_eld_admin_expense;
  const fuelGross = inputs.fuel_administration_fee_per_gallon * inputs.illustrative_annual_fuel_consumption_gallons;
  const fuelCost = inputs.incremental_fuel_admin_expense;
  const iftaParticipation = inputs.ifta_participation_rate_percent / 100;
  const iftaCommercialGross = (inputs.ifta_administration_charge_monthly * MONTHS_PER_YEAR + inputs.ifta_annual_registration_administration_fee * inputs.ifta_registration_events_per_year + inputs.ifta_replacement_decal_processing_fee * inputs.ifta_replacement_decals_per_year + inputs.ifta_additional_permits_administration_revenue_annual) * iftaParticipation;
  const iftaCost = (inputs.ifta_service_cost_monthly * MONTHS_PER_YEAR + inputs.ifta_additional_permits_service_cost_annual) * iftaParticipation;
  const tractorParticipation = inputs.tractor_physical_damage_participation_rate_percent / 100;
  const trailerParticipation = inputs.trailer_physical_damage_participation_rate_percent / 100;
  const tractorPremiumAnnual = inputs.tractor_physical_damage_actual_premium_monthly * MONTHS_PER_YEAR * tractorParticipation;
  const trailerPremiumAnnual = inputs.trailer_physical_damage_actual_premium_monthly * MONTHS_PER_YEAR * trailerParticipation;
  const insuranceServiceCostAnnual = inputs.physical_damage_service_cost_monthly * MONTHS_PER_YEAR * Math.max(tractorParticipation, trailerParticipation);
  const insuranceCost = tractorPremiumAnnual + trailerPremiumAnnual + insuranceServiceCostAnnual;
  const insuranceGross = (tractorPremiumAnnual + trailerPremiumAnnual) * (1 + inputs.physical_damage_markup_percent / 100);
  const totalParticipatingPremiumAnnual = tractorPremiumAnnual + trailerPremiumAnnual;
  const tractorInsuranceGross = tractorPremiumAnnual * (1 + inputs.physical_damage_markup_percent / 100);
  const trailerInsuranceGross = trailerPremiumAnnual * (1 + inputs.physical_damage_markup_percent / 100);
  const tractorServiceCostAllocation = totalParticipatingPremiumAnnual > 0 ? insuranceServiceCostAnnual * tractorPremiumAnnual / totalParticipatingPremiumAnnual : 0;
  const trailerServiceCostAllocation = totalParticipatingPremiumAnnual > 0 ? insuranceServiceCostAnnual * trailerPremiumAnnual / totalParticipatingPremiumAnnual : 0;
  const grossRevenue = irpGross + eldGross + fuelGross + iftaCommercialGross + insuranceGross;
  const expenses = irpCost + eldCost + fuelCost + iftaCost + insuranceCost;
  return {
    irpGross, irpCost, irpNet: irpGross - irpCost,
    eldGross, eldCost, eldNet: eldGross - eldCost,
    fuelGross, fuelCost, fuelNet: fuelGross - fuelCost,
    iftaGross: iftaCommercialGross,
    iftaCost,
    iftaNet: iftaCommercialGross - iftaCost,
    iftaRecurringAdministrationNet: (inputs.ifta_administration_charge_monthly - inputs.ifta_service_cost_monthly) * MONTHS_PER_YEAR * iftaParticipation,
    iftaRegistrationAdministrationProfit: inputs.ifta_annual_registration_administration_fee * inputs.ifta_registration_events_per_year * iftaParticipation,
    iftaReplacementDecalProcessingProfit: inputs.ifta_replacement_decal_processing_fee * inputs.ifta_replacement_decals_per_year * iftaParticipation,
    iftaAdditionalPermitsNet: (inputs.ifta_additional_permits_administration_revenue_annual - inputs.ifta_additional_permits_service_cost_annual) * iftaParticipation,
    iftaParticipationRatePercent: inputs.ifta_participation_rate_percent,
    iftaGovernmentPassThroughExcludedFromCarrierRevenue: inputs.ifta_government_fee_passthrough_annual * iftaParticipation,
    physicalDamageInsuranceGross: insuranceGross,
    physicalDamageInsuranceCost: insuranceCost,
    physicalDamageInsuranceNet: insuranceGross - insuranceCost,
    tractorPhysicalDamageInsuranceNet: tractorInsuranceGross - tractorPremiumAnnual - tractorServiceCostAllocation,
    trailerPhysicalDamageInsuranceNet: trailerInsuranceGross - trailerPremiumAnnual - trailerServiceCostAllocation,
    tractorPhysicalDamageParticipationRatePercent: inputs.tractor_physical_damage_participation_rate_percent,
    trailerPhysicalDamageParticipationRatePercent: inputs.trailer_physical_damage_participation_rate_percent,
    grossRevenue,
    expenses,
    net: grossRevenue - expenses
  };
}

export function indianaRelocationComparison(inputs: FinancialInputs) {
  const ancillary = ancillaryContribution(inputs);
  const illinoisLiabilityAnnual = inputs.liability_insurance_weekly * WEEKS_PER_YEAR;
  const illinoisPhysicalDamageAnnual = inputs.tractor_physical_damage_actual_premium_monthly * MONTHS_PER_YEAR * inputs.tractor_physical_damage_participation_rate_percent / 100 + inputs.trailer_physical_damage_actual_premium_monthly * MONTHS_PER_YEAR * inputs.trailer_physical_damage_participation_rate_percent / 100;
  const liabilitySavings = illinoisLiabilityAnnual * inputs.indiana_liability_insurance_savings_percent / 100;
  const physicalDamageSavings = illinoisPhysicalDamageAnnual * inputs.indiana_physical_damage_savings_percent / 100;
  const otherSavings = inputs.indiana_other_operating_savings_monthly * MONTHS_PER_YEAR;
  const annualSavings = liabilitySavings + physicalDamageSavings + otherSavings;
  const monthlySavings = annualSavings / MONTHS_PER_YEAR;
  return {
    illinoisLiabilityInsuranceAnnual: roundMoney(illinoisLiabilityAnnual),
    illinoisPhysicalDamageActualPremiumAnnual: roundMoney(illinoisPhysicalDamageAnnual),
    indianaModeledLiabilitySavingsAnnual: roundMoney(liabilitySavings),
    indianaModeledPhysicalDamageSavingsAnnual: roundMoney(physicalDamageSavings),
    indianaOtherOperatingSavingsAnnual: roundMoney(otherSavings),
    indianaTotalModeledAnnualSavings: roundMoney(annualSavings),
    indianaTotalModeledMonthlySavings: roundMoney(monthlySavings),
    relocationOneTimeCost: roundMoney(inputs.indiana_relocation_one_time_cost),
    relocationBreakEvenMonths: monthlySavings > 0 ? roundMoney(inputs.indiana_relocation_one_time_cost / monthlySavings) : null,
    supplementalNetContributionBeforeRelocationSavings: roundMoney(ancillary.iftaNet + ancillary.physicalDamageInsuranceNet),
    status: 'MODELING ONLY — genuine Indiana operations, filings, insurance eligibility, licensing, tax, employment/contractor-classification, and counsel review required before activation'
  };
}

export function separatelyModeledCosts(inputs: FinancialInputs) {
  return {
    escrow_interest_expense_annual: inputs.escrow_interest_expense_annual,
    onboarding_recruiting_cost_annual: inputs.onboarding_recruiting_cost_annual,
    legal_compliance_cost_annual: inputs.legal_compliance_cost_annual,
    equipment_recovery_remarketing_cost_annual: inputs.equipment_recovery_remarketing_cost_annual,
    defaults_uncollectible_cost_annual: inputs.defaults_uncollectible_cost_annual,
    additional_management_cost_annual: inputs.additional_management_cost_annual
  };
}

export function calculateProgram(programKey: ProgramKey, overrides?: Partial<FinancialInputs>) {
  const inputs = mergedInputs(overrides);
  const program = PROGRAMS[programKey];
  const freightRevenue = inputs.annual_freight_revenue_per_truck;
  const economicShare = freightRevenue * program.economicSharePercent / 100;
  const opExp = operatingExpenses(inputs);
  const ancillary = ancillaryContribution(inputs);
  const rentalRevenue = program.rentalWeekly * inputs.billable_trailer_rental_weeks;
  const ownershipCost = program.trailerCostKey ? Number(inputs[program.trailerCostKey]) * WEEKS_PER_YEAR : 0;
  const tireCost = programKey === 'all_inclusive' ? inputs.annual_trailer_tire_expense_all_inclusive : 0;
  const profitBeforeSeparate = economicShare + rentalRevenue + ancillary.net - opExp - ownershipCost - tireCost;
  const separate = separatelyModeledCosts(inputs);
  const separateTotal = Object.values(separate).reduce((sum, value) => sum + value, 0);
  const profitAfterSeparate = profitBeforeSeparate - separateTotal;
  const consolidatedRevenue = freightRevenue + rentalRevenue + ancillary.grossRevenue;
  const carrierScenarioProfit = freightRevenue * 23 / 100 + ancillary.net - opExp;
  const impliedAllInclusiveValue = programKey === 'all_inclusive' ? freightRevenue * 7 / 100 : 0;
  const equipmentNetContribution = programKey === 'all_inclusive'
    ? impliedAllInclusiveValue - ownershipCost - tireCost
    : ['standard_rental', 'newer_rental'].includes(programKey) ? rentalRevenue - ownershipCost - tireCost : 0;
  const contractorCompensation = freightRevenue * program.contractorPercent / 100;
  const contractorTrailerCost = programKey === 'contractor_owned' || programKey === 'all_inclusive' ? 0 : rentalRevenue + inputs.annual_trailer_tire_expense_all_inclusive;
  const targetProfit = freightRevenue * inputs.target_operating_profit_margin_percent / 100;
  return {
    programKey,
    label: program.label,
    contractorPercent: program.contractorPercent,
    economicSharePercent: program.economicSharePercent,
    annualFreightRevenue: roundMoney(freightRevenue),
    economicShareRevenue: roundMoney(economicShare),
    carrierOperatingExpensesBeforeTrailerAndAncillary: roundMoney(opExp),
    ancillary: Object.fromEntries(Object.entries(ancillary).map(([key, value]) => [key, roundMoney(value)])) as Record<keyof typeof ancillary, number>,
    trailerRentalRevenue: roundMoney(rentalRevenue),
    trailerOwnershipNontireCost: roundMoney(ownershipCost),
    trailerTireCost: roundMoney(tireCost),
    trailerNetContribution: roundMoney(rentalRevenue - ownershipCost - tireCost),
    profitBeforeSeparatelyModeledCostsAnnual: roundMoney(profitBeforeSeparate),
    profitBeforeSeparatelyModeledCostsMonthly: roundMoney(profitBeforeSeparate / MONTHS_PER_YEAR),
    profitBeforeSeparatelyModeledCostsWeeklyCalendar: roundMoney(profitBeforeSeparate / WEEKS_PER_YEAR),
    separatelyModeledCosts: Object.fromEntries(Object.entries(separate).map(([key, value]) => [key, roundMoney(value)])) as Record<keyof typeof separate, number>,
    profitAfterSeparatelyModeledCostsAnnual: roundMoney(profitAfterSeparate),
    profitAfterSeparatelyModeledCostsMonthly: roundMoney(profitAfterSeparate / MONTHS_PER_YEAR),
    freightMarginPercentBeforeSeparate: roundPercent(profitBeforeSeparate / freightRevenue * 100),
    freightMarginPercentAfterSeparate: roundPercent(profitAfterSeparate / freightRevenue * 100),
    consolidatedRevenue: roundMoney(consolidatedRevenue),
    consolidatedMarginPercentBeforeSeparate: roundPercent(profitBeforeSeparate / consolidatedRevenue * 100),
    targetMarginPercent: inputs.target_operating_profit_margin_percent,
    targetProfitAtFreightMargin: roundMoney(targetProfit),
    profitGapToTargetBeforeSeparate: roundMoney(profitBeforeSeparate - targetProfit),
    marginGapPercentToTargetBeforeSeparate: roundPercent(profitBeforeSeparate / freightRevenue * 100 - inputs.target_operating_profit_margin_percent),
    carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual: roundMoney(carrierScenarioProfit),
    carrierOnlyFreightMarginPercent: roundPercent(carrierScenarioProfit / freightRevenue * 100),
    carrierOnlyProfitVarianceTo15PercentTarget: roundMoney(carrierScenarioProfit - targetProfit),
    carrierOnlyProfitGapTo15PercentTarget: roundMoney(Math.max(0, targetProfit - carrierScenarioProfit)),
    carrierOnlyRequiredExpenseReductionToTarget: roundMoney(Math.max(0, targetProfit - carrierScenarioProfit)),
    carrierOnlyRequiredRetentionPercentToTarget: roundPercent(23 + (targetProfit - carrierScenarioProfit) / freightRevenue * 100),
    equipmentLessorNetIndependentScenarioAnnual: roundMoney(equipmentNetContribution),
    combinedEconomicProfitBeforeEntityAllocationAnnual: roundMoney(profitBeforeSeparate),
    impliedContractorCostOfAllInclusivePercentageReductionAnnual: roundMoney(impliedAllInclusiveValue),
    impliedAllInclusiveEquipmentValueNetScenarioAnnual: programKey === 'all_inclusive' ? roundMoney(impliedAllInclusiveValue - ownershipCost - tireCost) : 0,
    contractorModeledCompensationBeforeDeductionsAnnual: roundMoney(contractorCompensation),
    contractorModeledTrailerCostAnnual: roundMoney(contractorTrailerCost),
    contractorModeledNetBeforeOtherDeductionsAndTaxAnnual: roundMoney(contractorCompensation - contractorTrailerCost),
    contractorModeledNetWeeklyBeforeOtherDeductionsAndTax: roundMoney((contractorCompensation - contractorTrailerCost) / WEEKS_PER_YEAR),
    supplementalIftaCommercialNetAnnual: roundMoney(ancillary.iftaNet),
    supplementalPhysicalDamageInsuranceNetAnnual: roundMoney(ancillary.physicalDamageInsuranceNet),
    supplementalCombinedNetAnnual: roundMoney(ancillary.iftaNet + ancillary.physicalDamageInsuranceNet),
    iftaGovernmentPassThroughExcludedFromCarrierRevenueAnnual: roundMoney(ancillary.iftaGovernmentPassThroughExcludedFromCarrierRevenue),
    indianaRelocationComparison: indianaRelocationComparison(inputs),
    entityAllocationStatus: 'COUNSEL/ACCOUNTING ALLOCATION UNRESOLVED — combined economics are not automatically Truck Provider profit or consolidated revenue'
  };
}

export type ProgramCalculation = ReturnType<typeof calculateProgram>;

export function calculateAllPrograms(overrides?: Partial<FinancialInputs>) {
  return Object.fromEntries(Object.keys(PROGRAMS).map((key) => [key, calculateProgram(key as ProgramKey, overrides)])) as Record<ProgramKey, ProgramCalculation>;
}

export function fleetMix(counts: FleetCounts, overrides?: Partial<FinancialInputs>) {
  const perProgram = calculateAllPrograms(overrides);
  const keys = Object.keys(PROGRAMS) as ProgramKey[];
  const inputs = mergedInputs(overrides);
  const totalTrucks = keys.reduce((sum, key) => sum + (counts[key] || 0), 0);
  const annualFreight = keys.reduce((sum, key) => sum + perProgram[key].annualFreightRevenue * (counts[key] || 0), 0);
  const profitBefore = keys.reduce((sum, key) => sum + perProgram[key].profitBeforeSeparatelyModeledCostsAnnual * (counts[key] || 0), 0);
  const profitAfter = keys.reduce((sum, key) => sum + perProgram[key].profitAfterSeparatelyModeledCostsAnnual * (counts[key] || 0), 0);
  const rentalRevenue = keys.reduce((sum, key) => sum + perProgram[key].trailerRentalRevenue * (counts[key] || 0), 0);
  const ancillaryPerTruck = ancillaryContribution(inputs);
  const ancillaryGrossPerTruck = ancillaryPerTruck.grossRevenue;
  const consolidatedRevenue = annualFreight + rentalRevenue + ancillaryGrossPerTruck * totalTrucks;
  const carrierOnlyProfit = keys.reduce((sum, key) => sum + perProgram[key].carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual * (counts[key] || 0), 0);
  const equipmentNet = keys.reduce((sum, key) => sum + perProgram[key].equipmentLessorNetIndependentScenarioAnnual * (counts[key] || 0), 0);
  const targetProfit = annualFreight * inputs.target_operating_profit_margin_percent / 100;
  const weeklyFreight = inputs.active_working_week_freight_revenue * totalTrucks;
  const contractorWeightedComp = keys.reduce((sum, key) => sum + inputs.active_working_week_freight_revenue * PROGRAMS[key].contractorPercent / 100 * (counts[key] || 0), 0);
  const workingCapital = weeklyFreight * inputs.dso_weeks + contractorWeightedComp * inputs.settlement_float_weeks + inputs.claims_risk_reserve_percent / 100 * weeklyFreight * inputs.claims_reserve_weeks;
  return {
    totalTrucks,
    annualFreightRevenue: roundMoney(annualFreight),
    annualCombinedEconomicContributionBeforeEntityAllocation: roundMoney(profitBefore),
    annualCarrierOnlyModeledProfitIndependentEquipmentScenario: roundMoney(carrierOnlyProfit),
    annualEquipmentLessorNetIndependentScenario: roundMoney(equipmentNet),
    consolidatedModeledRevenue: roundMoney(consolidatedRevenue),
    consolidatedModeledMarginPercent: consolidatedRevenue ? roundPercent(profitBefore / consolidatedRevenue * 100) : 0,
    annualProfitBeforeSeparatelyModeledCosts: roundMoney(profitBefore),
    annualProfitAfterSeparatelyModeledCosts: roundMoney(profitAfter),
    monthlyProfitBeforeSeparatelyModeledCosts: roundMoney(profitBefore / MONTHS_PER_YEAR),
    calendarWeekProfitBeforeSeparatelyModeledCosts: roundMoney(profitBefore / WEEKS_PER_YEAR),
    carrierOnlyFreightMarginPercent: annualFreight ? roundPercent(carrierOnlyProfit / annualFreight * 100) : 0,
    carrierOnlyTargetProfitAt15Percent: roundMoney(targetProfit),
    carrierOnlyProfitVarianceTo15PercentTarget: roundMoney(carrierOnlyProfit - targetProfit),
    carrierOnlyProfitGapTo15PercentTarget: roundMoney(Math.max(0, targetProfit - carrierOnlyProfit)),
    carrierOnlyRequiredExpenseReductionToTarget: roundMoney(Math.max(0, targetProfit - carrierOnlyProfit)),
    carrierOnlyRequiredRetentionPercentToTarget: annualFreight ? roundPercent(23 + (targetProfit - carrierOnlyProfit) / annualFreight * 100) : 0,
    trailerRentalRevenue: roundMoney(rentalRevenue),
    supplementalIftaCommercialNetAnnual: roundMoney(ancillaryPerTruck.iftaNet * totalTrucks),
    supplementalPhysicalDamageInsuranceNetAnnual: roundMoney(ancillaryPerTruck.physicalDamageInsuranceNet * totalTrucks),
    supplementalCombinedNetAnnual: roundMoney((ancillaryPerTruck.iftaNet + ancillaryPerTruck.physicalDamageInsuranceNet) * totalTrucks),
    indianaRelocationComparison: indianaRelocationComparison(inputs),
    indianaModeledFleetSavingsAnnual: roundMoney(indianaRelocationComparison(inputs).indianaTotalModeledAnnualSavings * totalTrucks),
    workingCapitalRequirement: roundMoney(workingCapital),
    monthlyOperatingCashFlowBeforeWorkingCapital: roundMoney(profitBefore / MONTHS_PER_YEAR),
    perProgram
  };
}

export function inclusiveOptionContractorComparison(inputs = mergedInputs()) {
  const freight = inputs.annual_freight_revenue_per_truck;
  const implied = freight * 7 / 100;
  const standardRent = 350 * inputs.billable_trailer_rental_weeks;
  const newerRent = 400 * inputs.billable_trailer_rental_weeks;
  const tires = inputs.annual_trailer_tire_expense_all_inclusive;
  const services = 0;
  const netInclusiveCost = implied - services;
  return {
    annualFreightRevenue: roundMoney(freight),
    sevenPointImpliedCompensationDifference: roundMoney(implied),
    standardRentAnnual: roundMoney(standardRent),
    newerRentAnnual: roundMoney(newerRent),
    assumedAnnualTrailerTireExpense: roundMoney(tires),
    standardFixedRentalEconomicCost: roundMoney(standardRent + tires),
    newerFixedRentalEconomicCost: roundMoney(newerRent + tires),
    inclusiveIncrementalCostBeforeExtraServices: roundMoney(implied),
    additionalIncludedServicesValue: roundMoney(services),
    inclusiveNetCostAfterExtraServices: roundMoney(netInclusiveCost),
    incrementalCostVsStandard: roundMoney(netInclusiveCost - (standardRent + tires)),
    incrementalCostVsNewer: roundMoney(netInclusiveCost - (newerRent + tires))
  };
}

export function breakEvenTrailerCost(programKey: ProgramKey, overrides?: Partial<FinancialInputs>) {
  const program = PROGRAMS[programKey];
  if (!program.trailerCostKey) return null;
  const inputs = mergedInputs(overrides);
  const zeroCostInputs = { ...inputs, [program.trailerCostKey]: 0 } as FinancialInputs;
  const profitAtZero = calculateProgram(programKey, zeroCostInputs).profitBeforeSeparatelyModeledCostsAnnual;
  return roundMoney(profitAtZero / WEEKS_PER_YEAR);
}

export function sensitivitySeries(programKey: ProgramKey, inputKey: keyof FinancialInputs, values: number[], overrides?: Partial<FinancialInputs>) {
  return values.map((value) => {
    const result = calculateProgram(programKey, { ...(overrides ?? {}), [inputKey]: value });
    return {
      inputValue: value,
      profit: result.profitBeforeSeparatelyModeledCostsAnnual,
      carrierOnlyProfit: result.carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual,
      margin: result.freightMarginPercentBeforeSeparate,
      contractorWeekly: result.contractorModeledNetWeeklyBeforeOtherDeductionsAndTax
    };
  });
}

export function actualVsProjected(projected?: number | null, actual?: number | null) {
  if (projected == null || actual == null) return { status: 'insufficient_data', control: 'missing actual or projected data is never treated as zero' };
  const variance = actual - projected;
  return {
    status: 'complete',
    projected: roundMoney(projected),
    actual: roundMoney(actual),
    variance: roundMoney(variance),
    variancePercent: projected ? roundPercent(variance / projected * 100) : null,
    result: variance > 0 ? 'favorable_above_forecast' : variance < 0 ? 'unfavorable_below_forecast' : 'on_forecast'
  };
}
