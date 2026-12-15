import { calculateAncillaryPortfolio, type AncillaryServiceModelInput } from '@/lib/finance/ancillary';
import { projectEquipmentGroupPortfolio, type EquipmentGroupValuationEvidence } from '@/lib/finance/equipment-group';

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
  indiana_relocation_scenario_enabled: number;
  indiana_contractor_premium_savings_annual: number;
  indiana_registration_licensing_expense_annual: number;
  indiana_recurring_operating_cost_increase_annual: number;
  indiana_authorized_insurance_compensation_change_annual: number;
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
  equipment_financing_early_payoff_month: number;
  equipment_financing_default_rate_percent: number;
  equipment_financing_credit_loss_percent: number;
  equipment_financing_cost_of_capital_percent: number;
  equipment_financing_repossession_recovery_cost_per_default: number;
  equipment_reinvest_collections_enabled: number;
  equipment_minimum_liquidity_reserve: number;
  equipment_external_funding_available: number;
  equipment_group_valuation_evidence?: EquipmentGroupValuationEvidence;
  ancillary_service_catalog?: AncillaryServiceModelInput[];
  separately_modeled_cost_entity_allocations?: Partial<Record<'escrow_interest_expense_annual' | 'onboarding_recruiting_cost_annual' | 'legal_compliance_cost_annual' | 'equipment_recovery_remarketing_cost_annual' | 'defaults_uncollectible_cost_annual' | 'additional_management_cost_annual', 'carrier' | 'equipment_owner' | 'other'>>;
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
  claims_reserve_weeks: 8,
  indiana_relocation_scenario_enabled: 0,
  indiana_contractor_premium_savings_annual: 0,
  indiana_registration_licensing_expense_annual: 0,
  indiana_recurring_operating_cost_increase_annual: 0,
  indiana_authorized_insurance_compensation_change_annual: 0,
  equipment_group_enabled: 1,
  equipment_trucks_purchased_count: 15,
  equipment_trucks_sold_count: 15,
  equipment_initial_acquisition_capital: 675000,
  equipment_fair_market_value: 60000,
  equipment_auction_discount_percent: 30,
  equipment_auction_purchase_price: 0,
  equipment_auction_buyer_fees: 1000,
  equipment_transportation_cost: 500,
  equipment_inspection_certification_cost: 500,
  equipment_reconditioning_repairs_cost: 1000,
  equipment_taxes_title_cost: 0,
  equipment_inventory_holding_cost: 0,
  equipment_depreciation_before_placement: 0,
  equipment_contractor_selling_price: 60000,
  equipment_placement_delay_months: 1,
  equipment_monthly_holding_cost_per_truck: 0,
  equipment_financing_enabled: 1,
  equipment_financing_down_payment: 0,
  equipment_financing_term_months: 24,
  equipment_financing_weekly_installment: 576.92,
  equipment_financing_startup_deferral_weeks: 0,
  equipment_financing_interest_rate_percent: 0,
  equipment_financing_residual_payment: 0.32,
  equipment_financing_early_payoff_month: 0,
  equipment_financing_default_rate_percent: 5,
  equipment_financing_credit_loss_percent: 2,
  equipment_financing_cost_of_capital_percent: 6,
  equipment_financing_repossession_recovery_cost_per_default: 5000,
  equipment_reinvest_collections_enabled: 1,
  equipment_minimum_liquidity_reserve: 0,
  equipment_external_funding_available: 0,
  equipment_group_valuation_evidence: {
    comparableEquipmentDescription: 'Synthetic comparable flatbed tractor baseline',
    mileage: 450000,
    condition: 'used - requires documented inspection/reconditioning',
    specifications: 'synthetic tractor specifications; verify actual VIN-level specifications before any acquisition',
    valuationDate: '2026-01-01',
    source: 'Synthetic comparable-market valuation input; not an actual appraisal'
  },
  ancillary_service_catalog: [],
  separately_modeled_cost_entity_allocations: {}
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

const LEGACY_CATALOG_KEYS = new Set(['irp_registration_service','eld_service','fuel_administration','ifta_administration','tractor_physical_damage_insurance','trailer_physical_damage_insurance']);

export function ancillaryCatalogContribution(inputs: FinancialInputs, fleetSize = 1) {
  const services = (inputs.ancillary_service_catalog ?? []).map((service) => ({
    ...service,
    fleetSize,
    alreadyIncludedInLegacyModel: service.alreadyIncludedInLegacyModel === true || LEGACY_CATALOG_KEYS.has(service.key)
  }));
  return calculateAncillaryPortfolio(services);
}

export function entityCatalogAmounts(inputs: FinancialInputs, fleetSize = 1) {
  const portfolio = ancillaryCatalogContribution(inputs, fleetSize);
  const net = portfolio.annualNetContributionByEntityCents;
  const equipmentOwner = ((net.equipment_group ?? 0) + (net.equipment_owner ?? 0)) / 100;
  const carrier = (net.truck_provider ?? 0) / 100;
  const other = Object.entries(net).reduce((sum, [entity, cents]) => ['truck_provider','equipment_group','equipment_owner'].includes(entity) ? sum : sum + cents / 100, 0);
  return {
    portfolio,
    carrierNetAnnual: carrier,
    equipmentOwnerNetAnnual: equipmentOwner,
    otherEntityNetAnnual: other,
    totalNetAnnual: portfolio.totalAnnualNetContributionCents / 100,
    commercialRevenueAnnual: portfolio.totalAnnualCommercialRevenueCents / 100,
    contractorBillableAnnual: portfolio.totalAnnualBillableRevenueCents / 100,
    approvedNetAnnual: portfolio.approvedAnnualNetContributionCents / 100,
    unapprovedNetAnnual: portfolio.unapprovedAnnualNetContributionCents / 100
  };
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

export const INDIANA_RELOCATION_NOT_USED = true;

export function indianaRelocationComparison(inputs: FinancialInputs) {
  const ancillary = ancillaryContribution(inputs);
  const illinoisLiabilityAnnual = inputs.liability_insurance_weekly * WEEKS_PER_YEAR;
  const illinoisPhysicalDamageAnnual = inputs.tractor_physical_damage_actual_premium_monthly * MONTHS_PER_YEAR * inputs.tractor_physical_damage_participation_rate_percent / 100 + inputs.trailer_physical_damage_actual_premium_monthly * MONTHS_PER_YEAR * inputs.trailer_physical_damage_participation_rate_percent / 100;
  const liabilitySavings = illinoisLiabilityAnnual * inputs.indiana_liability_insurance_savings_percent / 100;
  const physicalDamageSavings = illinoisPhysicalDamageAnnual * inputs.indiana_physical_damage_savings_percent / 100;
  const otherSavings = inputs.indiana_other_operating_savings_monthly * MONTHS_PER_YEAR;
  const grossInsuranceAndOperatingSavings = liabilitySavings + physicalDamageSavings + otherSavings;
  const contractorPremiumSavings = Math.min(inputs.indiana_contractor_premium_savings_annual, grossInsuranceAndOperatingSavings);
  const carrierRetainedSavings = Math.max(0, grossInsuranceAndOperatingSavings - contractorPremiumSavings);
  const recurringOperatingCostIncrease = inputs.indiana_recurring_operating_cost_increase_annual;
  const registrationLicensingExpense = inputs.indiana_registration_licensing_expense_annual;
  const compensationChange = inputs.indiana_authorized_insurance_compensation_change_annual;
  const carrierRecurringProfitImpact = carrierRetainedSavings + compensationChange - recurringOperatingCostIncrease - registrationLicensingExpense;
  const enabled = inputs.indiana_relocation_scenario_enabled === 1 && !INDIANA_RELOCATION_NOT_USED;
  const firstYearProfitImpact = enabled ? carrierRecurringProfitImpact - inputs.indiana_relocation_one_time_cost : 0;
  const subsequentYearProfitImpact = enabled ? carrierRecurringProfitImpact : 0;
  const monthlySavings = grossInsuranceAndOperatingSavings / MONTHS_PER_YEAR;
  return {
    scenarioEnabled: enabled,
    illinoisLiabilityInsuranceAnnual: roundMoney(illinoisLiabilityAnnual),
    illinoisPhysicalDamageActualPremiumAnnual: roundMoney(illinoisPhysicalDamageAnnual),
    indianaModeledLiabilitySavingsAnnual: roundMoney(enabled ? liabilitySavings : 0),
    indianaModeledPhysicalDamageSavingsAnnual: roundMoney(enabled ? physicalDamageSavings : 0),
    indianaOtherOperatingSavingsAnnual: roundMoney(enabled ? otherSavings : 0),
    indianaTotalModeledAnnualSavings: roundMoney(enabled ? grossInsuranceAndOperatingSavings : 0),
    indianaTotalModeledMonthlySavings: roundMoney(enabled ? monthlySavings : 0),
    contractorPremiumSavingsAnnual: roundMoney(enabled ? contractorPremiumSavings : 0),
    carrierRetainedInsuranceSavingsAnnual: roundMoney(enabled ? carrierRetainedSavings : 0),
    authorizedInsuranceCompensationChangeAnnual: roundMoney(enabled ? compensationChange : 0),
    registrationLicensingExpenseAnnual: roundMoney(enabled ? registrationLicensingExpense : 0),
    recurringOperatingCostIncreaseAnnual: roundMoney(enabled ? recurringOperatingCostIncrease : 0),
    carrierRecurringProfitImpactAnnual: roundMoney(enabled ? carrierRecurringProfitImpact : 0),
    firstYearProfitImpact: roundMoney(firstYearProfitImpact),
    subsequentYearProfitImpact: roundMoney(subsequentYearProfitImpact),
    relocationOneTimeCost: roundMoney(enabled ? inputs.indiana_relocation_one_time_cost : 0),
    relocationBreakEvenMonths: enabled && carrierRecurringProfitImpact > 0 ? roundMoney(inputs.indiana_relocation_one_time_cost / (carrierRecurringProfitImpact / MONTHS_PER_YEAR)) : null,
    supplementalNetContributionBeforeRelocationSavings: roundMoney(ancillary.iftaNet + ancillary.physicalDamageInsuranceNet),
    historicalAgreementTreatment: 'Illinois historical agreements and addresses remain unchanged; Indiana relocation is not used',
    factualActivationRequirement: 'not applicable — Indiana relocation is not used because Illinois is permanent under the owner decision',
    status: 'NOT USED — Illinois is permanent under the owner decision; Indiana relocation machinery is retained but inactive, no relocation scenario is populated, and no Indiana assumption affects carrier economics'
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

export type SeparatelyModeledCostKey = keyof ReturnType<typeof separatelyModeledCosts>;

export function separatelyModeledCostAllocation(inputs: FinancialInputs) {
  const costs = separatelyModeledCosts(inputs);
  const entries = Object.entries(costs).map(([key, amount]) => {
    const defaultEntity = key === 'equipment_recovery_remarketing_cost_annual' ? 'equipment_owner' : 'carrier';
    const entity = inputs.separately_modeled_cost_entity_allocations?.[key as SeparatelyModeledCostKey] ?? defaultEntity;
    return { key: key as SeparatelyModeledCostKey, label: key.replaceAll('_', ' '), amount, entity };
  });
  const sumFor = (entity: 'carrier' | 'equipment_owner' | 'other') => entries.filter((entry) => entry.entity === entity).reduce((sum, entry) => sum + entry.amount, 0);
  return {
    entries,
    carrierTotalAnnual: sumFor('carrier'),
    equipmentOwnerTotalAnnual: sumFor('equipment_owner'),
    otherTotalAnnual: sumFor('other'),
    totalAnnual: entries.reduce((sum, entry) => sum + entry.amount, 0)
  };
}

export function calculateProgram(programKey: ProgramKey, overrides?: Partial<FinancialInputs>) {
  const inputs = mergedInputs(overrides);
  const program = PROGRAMS[programKey];
  const freightRevenue = inputs.annual_freight_revenue_per_truck;
  const economicShare = freightRevenue * program.economicSharePercent / 100;
  const opExp = operatingExpenses(inputs);
  const ancillary = ancillaryContribution(inputs);
  const catalog = entityCatalogAmounts(inputs, 1);
  const relocation = indianaRelocationComparison(inputs);
  const rentalRevenue = program.rentalWeekly * inputs.billable_trailer_rental_weeks;
  const ownershipCost = program.trailerCostKey ? Number(inputs[program.trailerCostKey]) * WEEKS_PER_YEAR : 0;
  const tireCost = programKey === 'all_inclusive' ? inputs.annual_trailer_tire_expense_all_inclusive : 0;
  const relocationCarrierRecurringImpact = relocation.carrierRecurringProfitImpactAnnual;
  const profitBeforeSeparate = economicShare + rentalRevenue + ancillary.net + catalog.totalNetAnnual + relocationCarrierRecurringImpact - opExp - ownershipCost - tireCost;
  const separate = separatelyModeledCosts(inputs);
  const separateAllocation = separatelyModeledCostAllocation(inputs);
  const separateTotal = separateAllocation.totalAnnual;
  const profitAfterSeparate = profitBeforeSeparate - separateTotal;
  const consolidatedRevenue = freightRevenue + rentalRevenue + ancillary.grossRevenue + catalog.commercialRevenueAnnual;
  const carrierScenarioProfitBeforeIncremental = freightRevenue * 23 / 100 + ancillary.net + catalog.carrierNetAnnual + relocationCarrierRecurringImpact - opExp;
  const carrierScenarioProfit = carrierScenarioProfitBeforeIncremental - separateAllocation.carrierTotalAnnual;
  const impliedAllInclusiveValue = programKey === 'all_inclusive' ? freightRevenue * 7 / 100 : 0;
  const equipmentNetContributionBeforeIncremental = programKey === 'all_inclusive'
    ? impliedAllInclusiveValue - ownershipCost - tireCost
    : ['standard_rental', 'newer_rental'].includes(programKey) ? rentalRevenue - ownershipCost - tireCost : 0;
  const equipmentNetContribution = equipmentNetContributionBeforeIncremental + catalog.equipmentOwnerNetAnnual - separateAllocation.equipmentOwnerTotalAnnual;
  const contractorCompensation = freightRevenue * program.contractorPercent / 100;
  const contractorTrailerCost = programKey === 'contractor_owned' || programKey === 'all_inclusive' ? 0 : rentalRevenue + inputs.annual_trailer_tire_expense_all_inclusive;
  const targetProfit = freightRevenue * inputs.target_operating_profit_margin_percent / 100;
  const contractorAncillaryServiceCost = catalog.contractorBillableAnnual;
  const profitBridge = [
    { label: 'carrier economic share before ancillary/relocation', amount: economicShare },
    { label: 'legacy ancillary contribution', amount: ancillary.net },
    { label: 'integrated ancillary catalog contribution', amount: catalog.totalNetAnnual },
    { label: 'Indiana recurring carrier impact', amount: relocationCarrierRecurringImpact },
    { label: 'trailer rental/equipment contribution', amount: rentalRevenue },
    { label: 'carrier operating expenses', amount: -opExp },
    { label: 'trailer ownership cost', amount: -ownershipCost },
    { label: 'trailer tire cost', amount: -tireCost },
    { label: 'carrier incremental expenses', amount: -separateAllocation.carrierTotalAnnual },
    { label: 'equipment-owner incremental expenses', amount: -separateAllocation.equipmentOwnerTotalAnnual },
    { label: 'other legal entity incremental expenses', amount: -separateAllocation.otherTotalAnnual }
  ].map((entry) => ({ ...entry, amount: roundMoney(entry.amount) }));
  return {
    programKey,
    label: program.label,
    contractorPercent: program.contractorPercent,
    economicSharePercent: program.economicSharePercent,
    annualFreightRevenue: roundMoney(freightRevenue),
    economicShareRevenue: roundMoney(economicShare),
    carrierOperatingExpensesBeforeTrailerAndAncillary: roundMoney(opExp),
    ancillary: Object.fromEntries(Object.entries(ancillary).map(([key, value]) => [key, roundMoney(value)])) as Record<keyof typeof ancillary, number>,
    ancillaryCatalog: {
      serviceCount: catalog.portfolio.services.length,
      includedServiceCount: catalog.portfolio.services.filter((service) => service.includedInModel).length,
      commercialRevenueAnnual: roundMoney(catalog.commercialRevenueAnnual),
      contractorBillableAnnual: roundMoney(catalog.contractorBillableAnnual),
      carrierNetAnnual: roundMoney(catalog.carrierNetAnnual),
      equipmentOwnerNetAnnual: roundMoney(catalog.equipmentOwnerNetAnnual),
      otherEntityNetAnnual: roundMoney(catalog.otherEntityNetAnnual),
      totalNetAnnual: roundMoney(catalog.totalNetAnnual),
      approvedNetAnnual: roundMoney(catalog.approvedNetAnnual),
      unapprovedNetAnnual: roundMoney(catalog.unapprovedNetAnnual),
      entityNetCents: catalog.portfolio.annualNetContributionByEntityCents,
      roundingPolicy: catalog.portfolio.roundingPolicy,
      legalApprovalControl: 'pending or rejected regulated compensation remains a modeling opportunity and is not approved or actual earnings'
    },
    profitBridge,
    separatelyModeledCostAllocation: separateAllocation.entries.map((entry) => ({ ...entry, amount: roundMoney(entry.amount) })),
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
    carrierContributionBeforeIncrementalExpensesAnnual: roundMoney(carrierScenarioProfitBeforeIncremental),
    carrierOperatingProfitAfterIncrementalExpensesAnnual: roundMoney(carrierScenarioProfit),
    carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual: roundMoney(carrierScenarioProfit),
    carrierOnlyFreightMarginPercent: roundPercent(carrierScenarioProfit / freightRevenue * 100),
    carrierOnlyProfitVarianceTo15PercentTarget: roundMoney(carrierScenarioProfit - targetProfit),
    carrierOnlyProfitGapTo15PercentTarget: roundMoney(Math.max(0, targetProfit - carrierScenarioProfit)),
    carrierOnlyRequiredExpenseReductionToTarget: roundMoney(Math.max(0, targetProfit - carrierScenarioProfit)),
    carrierOnlyRequiredRetentionPercentToTarget: roundPercent(23 + (targetProfit - carrierScenarioProfit) / freightRevenue * 100),
    carrierIncrementalExpenseTotalAnnual: roundMoney(separateAllocation.carrierTotalAnnual),
    equipmentOwnerContributionBeforeIncrementalExpensesAnnual: roundMoney(equipmentNetContributionBeforeIncremental + catalog.equipmentOwnerNetAnnual),
    equipmentLessorNetIndependentScenarioAnnual: roundMoney(equipmentNetContribution),
    equipmentOwnerIncrementalExpenseTotalAnnual: roundMoney(separateAllocation.equipmentOwnerTotalAnnual),
    otherLegalEntityIncrementalExpenseTotalAnnual: roundMoney(separateAllocation.otherTotalAnnual),
    combinedEconomicProfitBeforeEntityAllocationAnnual: roundMoney(profitBeforeSeparate),
    combinedEconomicProfitAfterIncrementalExpensesAnnual: roundMoney(profitAfterSeparate),
    impliedContractorCostOfAllInclusivePercentageReductionAnnual: roundMoney(impliedAllInclusiveValue),
    impliedAllInclusiveEquipmentValueNetScenarioAnnual: programKey === 'all_inclusive' ? roundMoney(impliedAllInclusiveValue - ownershipCost - tireCost) : 0,
    contractorModeledCompensationBeforeDeductionsAnnual: roundMoney(contractorCompensation),
    contractorModeledTrailerCostAnnual: roundMoney(contractorTrailerCost),
    contractorModeledAncillaryServiceCostAnnual: roundMoney(contractorAncillaryServiceCost),
    contractorModeledNetBeforeOtherDeductionsAndTaxAnnual: roundMoney(contractorCompensation - contractorTrailerCost),
    contractorModeledNetAfterModeledAncillaryBeforeTaxAnnual: roundMoney(contractorCompensation - contractorTrailerCost - contractorAncillaryServiceCost),
    contractorModeledNetWeeklyBeforeOtherDeductionsAndTax: roundMoney((contractorCompensation - contractorTrailerCost) / WEEKS_PER_YEAR),
    supplementalIftaCommercialNetAnnual: roundMoney(ancillary.iftaNet),
    supplementalPhysicalDamageInsuranceNetAnnual: roundMoney(ancillary.physicalDamageInsuranceNet),
    supplementalCombinedNetAnnual: roundMoney(ancillary.iftaNet + ancillary.physicalDamageInsuranceNet),
    iftaGovernmentPassThroughExcludedFromCarrierRevenueAnnual: roundMoney(ancillary.iftaGovernmentPassThroughExcludedFromCarrierRevenue),
    indianaRelocationComparison: relocation,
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
  for (const key of keys) {
    const count = counts[key] || 0;
    if (!Number.isFinite(count) || count < 0 || !Number.isInteger(count) || count > 10000) throw new Error(`${key} fleet count must be a nonnegative integer within supported range`);
  }
  const totalTrucks = keys.reduce((sum, key) => sum + (counts[key] || 0), 0);
  const annualFreight = keys.reduce((sum, key) => sum + perProgram[key].annualFreightRevenue * (counts[key] || 0), 0);
  const profitBefore = keys.reduce((sum, key) => sum + perProgram[key].profitBeforeSeparatelyModeledCostsAnnual * (counts[key] || 0), 0);
  const profitAfter = keys.reduce((sum, key) => sum + perProgram[key].profitAfterSeparatelyModeledCostsAnnual * (counts[key] || 0), 0);
  const rentalRevenue = keys.reduce((sum, key) => sum + perProgram[key].trailerRentalRevenue * (counts[key] || 0), 0);
  const ancillaryPerTruck = ancillaryContribution(inputs);
  const catalogPerTruck = entityCatalogAmounts(inputs, 1);
  const relocation = indianaRelocationComparison(inputs);
  const ancillaryGrossPerTruck = ancillaryPerTruck.grossRevenue + catalogPerTruck.commercialRevenueAnnual;
  const consolidatedRevenue = annualFreight + rentalRevenue + ancillaryGrossPerTruck * totalTrucks;
  const carrierOnlyProfit = keys.reduce((sum, key) => sum + perProgram[key].carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual * (counts[key] || 0), 0);
  const carrierContributionBeforeIncremental = keys.reduce((sum, key) => sum + perProgram[key].carrierContributionBeforeIncrementalExpensesAnnual * (counts[key] || 0), 0);
  const equipmentNet = keys.reduce((sum, key) => sum + perProgram[key].equipmentLessorNetIndependentScenarioAnnual * (counts[key] || 0), 0);
  const targetProfit = annualFreight * inputs.target_operating_profit_margin_percent / 100;
  const weeklyFreight = inputs.active_working_week_freight_revenue * totalTrucks;
  const contractorWeightedComp = keys.reduce((sum, key) => sum + inputs.active_working_week_freight_revenue * PROGRAMS[key].contractorPercent / 100 * (counts[key] || 0), 0);
  const workingCapital = weeklyFreight * inputs.dso_weeks + contractorWeightedComp * inputs.settlement_float_weeks + inputs.claims_risk_reserve_percent / 100 * weeklyFreight * inputs.claims_reserve_weeks;
  const equipmentGroupPortfolio = projectEquipmentGroupPortfolio(inputs);
  const equipmentGroupYearOneProfit = equipmentGroupPortfolio.enabled && 'yearOneNetOperatingProfit' in equipmentGroupPortfolio ? Number(equipmentGroupPortfolio.yearOneNetOperatingProfit) : 0;
  const recurringCombinedExcludingEquipmentGroup = profitAfter;
  const firstYearCombinedIncludingEquipmentGroup = profitAfter + equipmentGroupYearOneProfit;
  return {
    totalTrucks,
    annualFreightRevenue: roundMoney(annualFreight),
    annualCombinedEconomicContributionBeforeEntityAllocation: roundMoney(firstYearCombinedIncludingEquipmentGroup),
    annualCombinedEconomicContributionExcludingEquipmentGroup: roundMoney(recurringCombinedExcludingEquipmentGroup),
    annualRecurringCarrierEquipmentContributionAfterIncrementalExpenses: roundMoney(recurringCombinedExcludingEquipmentGroup),
    firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale: roundMoney(firstYearCombinedIncludingEquipmentGroup),
    equipmentGroupYearOneNetOperatingProfit: roundMoney(equipmentGroupYearOneProfit),
    equipmentGroupPortfolio,
    annualCarrierContributionBeforeIncrementalExpenses: roundMoney(carrierContributionBeforeIncremental),
    annualCarrierOperatingProfitAfterIncrementalExpenses: roundMoney(carrierOnlyProfit),
    annualCarrierOnlyModeledProfitIndependentEquipmentScenario: roundMoney(carrierOnlyProfit),
    annualEquipmentLessorNetIndependentScenario: roundMoney(equipmentNet),
    consolidatedModeledRevenue: roundMoney(consolidatedRevenue),
    consolidatedModeledMarginPercent: consolidatedRevenue ? roundPercent(profitAfter / consolidatedRevenue * 100) : 0,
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
    ancillaryCatalogCommercialRevenueAnnual: roundMoney(catalogPerTruck.commercialRevenueAnnual * totalTrucks),
    ancillaryCatalogNetAnnual: roundMoney(catalogPerTruck.totalNetAnnual * totalTrucks),
    ancillaryCatalogCarrierNetAnnual: roundMoney(catalogPerTruck.carrierNetAnnual * totalTrucks),
    ancillaryCatalogEquipmentOwnerNetAnnual: roundMoney(catalogPerTruck.equipmentOwnerNetAnnual * totalTrucks),
    ancillaryCatalogOtherEntityNetAnnual: roundMoney(catalogPerTruck.otherEntityNetAnnual * totalTrucks),
    ancillaryCatalogApprovedNetAnnual: roundMoney(catalogPerTruck.approvedNetAnnual * totalTrucks),
    ancillaryCatalogUnapprovedNetAnnual: roundMoney(catalogPerTruck.unapprovedNetAnnual * totalTrucks),
    ancillaryCatalogContractorCostAnnual: roundMoney(catalogPerTruck.contractorBillableAnnual * totalTrucks),
    indianaRelocationComparison: relocation,
    indianaModeledFleetSavingsAnnual: roundMoney(relocation.indianaTotalModeledAnnualSavings * totalTrucks),
    indianaFirstYearFleetProfitImpact: roundMoney(relocation.carrierRecurringProfitImpactAnnual * totalTrucks - (relocation.scenarioEnabled ? inputs.indiana_relocation_one_time_cost : 0)),
    indianaSubsequentYearFleetProfitImpact: roundMoney(relocation.carrierRecurringProfitImpactAnnual * totalTrucks),
    workingCapitalRequirement: roundMoney(workingCapital),
    monthlyOperatingCashFlowBeforeWorkingCapital: roundMoney(profitAfter / MONTHS_PER_YEAR),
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
