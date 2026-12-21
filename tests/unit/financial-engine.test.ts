import { describe, expect, it } from 'vitest';
import { actualVsProjected, ancillaryContribution, calculateAllPrograms, mergedInputs, calculateProgram, fleetMix, inclusiveOptionContractorComparison, sensitivitySeries, breakEvenTrailerCost, type FinancialInputs } from '@/lib/finance/engine';

const legacySupplementalOff: Partial<FinancialInputs> = {
  ifta_participation_rate_percent: 0,
  tractor_physical_damage_participation_rate_percent: 0,
  trailer_physical_damage_participation_rate_percent: 0,
  equipment_group_enabled: 0
};

describe('shared financial calculation engine regression cases', () => {
  it('preserves canonical per-program profitability baselines', () => {
    const result = calculateAllPrograms(legacySupplementalOff);
    expect(result.contractor_owned.profitBeforeSeparatelyModeledCostsAnnual).toBe(66483.85);
    expect(result.standard_rental.profitBeforeSeparatelyModeledCostsAnnual).toBe(74283.85);
    expect(result.newer_rental.profitBeforeSeparatelyModeledCostsAnnual).toBe(76883.85);
    expect(result.all_inclusive.profitBeforeSeparatelyModeledCostsAnnual).toBe(89083.85);
    expect(result.contractor_owned.ancillary.net).toBe(5033.85);
    expect(result.contractor_owned.carrierOperatingExpensesBeforeTrailerAndAncillary).toBe(53550);
  });

  it('preserves 5/5/5 fleet separation baselines', () => {
    const result = fleetMix({ contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }, legacySupplementalOff);
    expect(result.annualFreightRevenue).toBe(7500000);
    expect(result.annualCombinedEconomicContributionBeforeEntityAllocation).toBe(1201257.75);
    expect(result.annualCarrierOnlyModeledProfitIndependentEquipmentScenario).toBe(997257.75);
    expect(result.annualEquipmentLessorNetIndependentScenario).toBe(204000);
    expect(result.carrierOnlyProfitGapTo15PercentTarget).toBe(127742.25);
    expect(result.carrierOnlyFreightMarginPercent).toBe(13.3);
    expect(result.carrierOnlyRequiredRetentionPercentToTarget).toBe(24.7);
    expect(result.workingCapitalRequirement).toBe(1356000);
  });

  it('preserves trailer-inclusive contractor comparison baselines', () => {
    const result = inclusiveOptionContractorComparison();
    expect(result.sevenPointImpliedCompensationDifference).toBe(35000);
    expect(result.standardRentAnnual).toBe(18200);
    expect(result.newerRentAnnual).toBe(20800);
    expect(result.standardFixedRentalEconomicCost).toBe(20200);
    expect(result.newerFixedRentalEconomicCost).toBe(22800);
    expect(result.incrementalCostVsStandard).toBe(14800);
    expect(result.incrementalCostVsNewer).toBe(12200);
  });


  it('models supplemental IFTA and physical damage assumptions separately from government pass-throughs', () => {
    const result = calculateAllPrograms();
    const ancillary = ancillaryContribution(mergedInputs());
    expect(ancillary.iftaNet).toBe(350);
    expect(ancillary.iftaRecurringAdministrationNet).toBe(300);
    expect(ancillary.iftaRegistrationAdministrationProfit).toBe(50);
    expect(ancillary.iftaReplacementDecalProcessingProfit).toBe(0);
    expect(ancillary.physicalDamageInsuranceNet).toBe(630);
    expect(ancillary.tractorPhysicalDamageInsuranceNet).toBe(540);
    expect(ancillary.trailerPhysicalDamageInsuranceNet).toBe(90);
    expect(result.standard_rental.supplementalIftaCommercialNetAnnual).toBe(350);
    expect(result.standard_rental.supplementalPhysicalDamageInsuranceNetAnnual).toBe(630);
    expect(result.standard_rental.supplementalCombinedNetAnnual).toBe(980);
    expect(result.standard_rental.iftaGovernmentPassThroughExcludedFromCarrierRevenueAnnual).toBe(0);
    expect(result.standard_rental.profitBeforeSeparatelyModeledCostsAnnual).toBe(75263.85);
    const fleet = fleetMix({ contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 });
    expect(fleet.supplementalIftaCommercialNetAnnual).toBe(5250);
    expect(fleet.supplementalPhysicalDamageInsuranceNetAnnual).toBe(9450);
    expect(fleet.supplementalCombinedNetAnnual).toBe(14700);
    const relocation = result.standard_rental.indianaRelocationComparison;
    expect(relocation.illinoisLiabilityInsuranceAnnual).toBe(19500);
    expect(relocation.status).toContain('NOT USED');
  });


  it('integrates enabled catalog services without double-counting legacy services and separates entity economics', () => {
    const catalogService = {
      key: 'oversize_overweight_permits', name: 'Oversize permits', category: 'compliance_permit', fleetSize: 1,
      participationRatePercent: 100, eventsPerTruckPerYear: 12, contractorPriceCents: 3000, actualCostCents: 1000,
      billingFrequency: 'per_transaction' as const, pricingMode: 'fixed_selling_price' as const, legalApprovalStatus: 'approved' as const, responsibleEntityKey: 'truck_provider'
    };
    const integrated = calculateProgram('standard_rental', { ...legacySupplementalOff, ancillary_service_catalog: [catalogService] });
    expect(integrated.profitBeforeSeparatelyModeledCostsAnnual).toBe(74523.85);
    expect(integrated.carrierOperatingProfitAfterIncrementalExpensesAnnual).toBe(66723.85);
    expect(integrated.ancillaryCatalog.totalNetAnnual).toBe(240);
    expect(integrated.contractorModeledAncillaryServiceCostAnnual).toBe(360);
    expect(integrated.contractorModeledNetAfterModeledAncillaryBeforeTaxAnnual).toBe(integrated.contractorModeledNetBeforeOtherDeductionsAndTaxAnnual - 360);

    const legacyDuplicate = calculateProgram('standard_rental', { ...legacySupplementalOff, ancillary_service_catalog: [{ ...catalogService, key: 'ifta_administration' }] });
    expect(legacyDuplicate.profitBeforeSeparatelyModeledCostsAnnual).toBe(74283.85);

    const equipmentOwnerService = calculateProgram('standard_rental', { ...legacySupplementalOff, ancillary_service_catalog: [{ ...catalogService, responsibleEntityKey: 'equipment_group' }] });
    expect(equipmentOwnerService.carrierOperatingProfitAfterIncrementalExpensesAnnual).toBe(66483.85);
    expect(equipmentOwnerService.equipmentLessorNetIndependentScenarioAnnual).toBe(8040);
    expect(equipmentOwnerService.ancillaryCatalog.equipmentOwnerNetAnnual).toBe(240);
  });

  it('uses carrier operating profit after applicable incremental expenses for the target assessment and exposes a profit bridge', () => {
    const result = calculateProgram('standard_rental', {
      ...legacySupplementalOff,
      escrow_interest_expense_annual: 1000,
      onboarding_recruiting_cost_annual: 500,
      legal_compliance_cost_annual: 700,
      equipment_recovery_remarketing_cost_annual: 300,
      defaults_uncollectible_cost_annual: 200,
      additional_management_cost_annual: 400
    });
    expect(result.carrierContributionBeforeIncrementalExpensesAnnual).toBe(66483.85);
    expect(result.carrierIncrementalExpenseTotalAnnual).toBe(2800);
    expect(result.carrierOperatingProfitAfterIncrementalExpensesAnnual).toBe(63683.85);
    expect(result.carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual).toBe(63683.85);
    expect(result.equipmentOwnerIncrementalExpenseTotalAnnual).toBe(300);
    expect(result.equipmentLessorNetIndependentScenarioAnnual).toBe(7500);
    expect(result.profitAfterSeparatelyModeledCostsAnnual).toBe(71183.85);
    expect(result.profitBridge.some((entry) => entry.label === 'carrier incremental expenses' && entry.amount === -2800)).toBe(true);
    expect(result.profitBridge.some((entry) => entry.label === 'equipment-owner incremental expenses' && entry.amount === -300)).toBe(true);
  });

  it('gates Indiana relocation economics as not used while retaining inactive machinery', () => {
    const inputs: Partial<FinancialInputs> = {
      ...legacySupplementalOff,
      indiana_relocation_scenario_enabled: 1,
      indiana_liability_insurance_savings_percent: 20,
      indiana_other_operating_savings_monthly: 100,
      indiana_contractor_premium_savings_annual: 1000,
      indiana_registration_licensing_expense_annual: 500,
      indiana_recurring_operating_cost_increase_annual: 300,
      indiana_authorized_insurance_compensation_change_annual: 100,
      indiana_relocation_one_time_cost: 10000
    };
    const result = calculateProgram('standard_rental', inputs);
    expect(result.indianaRelocationComparison.carrierRetainedInsuranceSavingsAnnual).toBe(0);
    expect(result.indianaRelocationComparison.carrierRecurringProfitImpactAnnual).toBe(0);
    expect(result.carrierOperatingProfitAfterIncrementalExpensesAnnual).toBe(66483.85);
    expect(result.profitBridge.find((entry) => entry.label === 'Indiana recurring carrier impact')?.amount).toBe(0);
    const fleet = fleetMix({ contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }, inputs);
    expect(fleet.indianaSubsequentYearFleetProfitImpact).toBe(0);
    expect(fleet.indianaFirstYearFleetProfitImpact).toBe(0);
    expect(fleet.indianaRelocationComparison.relocationBreakEvenMonths).toBeNull();
    expect(fleet.indianaRelocationComparison.contractorPremiumSavingsAnnual).toBe(0);
    expect(fleet.indianaRelocationComparison.historicalAgreementTreatment).toContain('Illinois historical agreements');
    expect(fleet.indianaRelocationComparison.scenarioEnabled).toBe(false);
    expect(fleet.indianaRelocationComparison.status).toContain('NOT USED');
  });

  it('rejects invalid fleet sizes rather than fabricating financial projections', () => {
    expect(() => fleetMix({ contractor_owned: -1, standard_rental: 0, newer_rental: 0, all_inclusive: 0 }, legacySupplementalOff)).toThrow(/nonnegative integer/);
    expect(() => fleetMix({ contractor_owned: 1.5, standard_rental: 0, newer_rental: 0, all_inclusive: 0 }, legacySupplementalOff)).toThrow(/nonnegative integer/);
  });

  it('charts sensitivity from the shared engine rather than hard-coded outputs', () => {
    const rows = sensitivitySeries('standard_rental', 'annual_freight_revenue_per_truck', [400000, 500000], legacySupplementalOff);
    expect(rows[0]!.profit).not.toBe(rows[1]!.profit);
    expect(rows[1]!.profit).toBe(74283.85);
    expect(breakEvenTrailerCost('standard_rental', legacySupplementalOff)).toBeGreaterThan(350);
    const inclusiveBreakEven = breakEvenTrailerCost('all_inclusive', legacySupplementalOff)!;
    expect(inclusiveBreakEven).toBe(1913.15);
    expect(Math.abs(calculateProgram('all_inclusive', { ...legacySupplementalOff, all_inclusive_trailer_ownership_nontire_cost_weekly: inclusiveBreakEven }).profitBeforeSeparatelyModeledCostsAnnual)).toBeLessThan(0.1);
    expect(actualVsProjected(1200000, 1250000).result).toBe('favorable_above_forecast');
    expect(actualVsProjected(1200000, 1150000).result).toBe('unfavorable_below_forecast');
    expect(actualVsProjected(1200000, 1200000).result).toBe('on_forecast');
  });
});
