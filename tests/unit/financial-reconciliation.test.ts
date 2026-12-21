import { describe, expect, it } from 'vitest';
import { calculateAncillaryPortfolio, calculateAncillaryServiceEconomics, permitRegressionInput } from '@/lib/finance/ancillary';
import { PROGRAMS, ancillaryContribution, calculateProgram, fleetMix, mergedInputs, type FleetCounts, type ProgramKey } from '@/lib/finance/engine';

const fleetCounts: FleetCounts = { contractor_owned: 1, standard_rental: 1, newer_rental: 1, all_inclusive: 1 };
const programKeys = Object.keys(PROGRAMS) as ProgramKey[];

describe('final synthetic financial reconciliation', () => {
  it('preserves the exact permit charge, cost, gross contribution, markup and margin regression', () => {
    const service = calculateAncillaryServiceEconomics(permitRegressionInput(1, 1));
    expect(service.derivedUnitPriceCents).toBe(3000);
    expect(service.annualDirectCostCents / service.annualEvents).toBe(1000);
    expect(service.annualGrossContributionCents).toBe(24000);
    expect(service.markupOnCostPercent).toBeCloseTo(200, 5);
    expect(service.grossMarginPercent).toBeCloseTo(66.6667, 3);
    expect(service.roundingPolicy).toContain('exact integer-cent unit amounts');
  });

  it('gives disabled services zero portfolio contribution while preserving legacy duplicate prevention', () => {
    const portfolio = calculateAncillaryPortfolio([
      { ...permitRegressionInput(1, 1), key: 'disabled_zero', enabled: false },
      { ...permitRegressionInput(1, 1), key: 'legacy_duplicate', alreadyIncludedInLegacyModel: true }
    ]);
    const disabled = portfolio.services.find((service) => service.key === 'disabled_zero')!;
    const duplicate = portfolio.services.find((service) => service.key === 'legacy_duplicate')!;
    expect(disabled.includedInModel).toBe(false);
    expect(duplicate.includedInModel).toBe(false);
    expect(portfolio.totalAnnualNetContributionCents).toBe(0);
    expect(portfolio.totalAnnualCommercialRevenueCents).toBe(0);
  });

  it('excludes government and premium pass-through amounts from commercial profit and separates unapproved compensation opportunity', () => {
    const passThroughService = calculateAncillaryServiceEconomics({
      key: 'tax_pass_through', name: 'Tax registration pass-through', category: 'tax_registration', fleetSize: 1,
      participationRatePercent: 100, eventsPerTruckPerYear: 1, contractorPriceCents: 4000, actualCostCents: 1000,
      governmentFeeCents: 1200, premiumReimbursementCents: 300, billingFrequency: 'annual', pricingMode: 'fixed_selling_price', legalApprovalStatus: 'approved'
    });
    expect(passThroughService.annualPassThroughCents).toBe(1500);
    expect(passThroughService.annualCommercialRevenueCents).toBe(2500);
    expect(passThroughService.annualGrossContributionCents).toBe(1500);
    expect(passThroughService.annualCommercialRevenueCents).toBeLessThan(passThroughService.annualBillableRevenueCents);

    const portfolio = calculateAncillaryPortfolio([
      { ...permitRegressionInput(1, 1), key: 'pending_insurance', category: 'insurance', legalApprovalStatus: 'pending' },
      { ...permitRegressionInput(1, 1), key: 'approved_service', legalApprovalStatus: 'approved' }
    ]);
    expect(portfolio.totalAnnualNetContributionCents).toBe(24000);
    expect(portfolio.approvedAnnualNetContributionCents).toBe(24000);
    expect(portfolio.unapprovedAnnualNetContributionCents).toBe(24000);
  });

  it('reconciles every program profit bridge exactly after ancillary, dormant Indiana, escrow-interest and incremental entity expenses', () => {
    const inputs = {
      equipment_group_enabled: 0,
      indiana_relocation_scenario_enabled: 1,
      indiana_liability_insurance_savings_percent: 20,
      indiana_other_operating_savings_monthly: 100,
      indiana_relocation_one_time_cost: 10000,
      escrow_interest_expense_annual: 100,
      onboarding_recruiting_cost_annual: 200,
      legal_compliance_cost_annual: 300,
      equipment_recovery_remarketing_cost_annual: 400,
      defaults_uncollectible_cost_annual: 500,
      additional_management_cost_annual: 600,
      ancillary_service_catalog: [{ ...permitRegressionInput(1, 1), legalApprovalStatus: 'approved' as const }]
    };
    for (const key of programKeys) {
      const result = calculateProgram(key, inputs);
      const bridgeTotal = result.profitBridge.reduce((sum, entry) => sum + entry.amount, 0);
      expect(bridgeTotal).toBeCloseTo(result.profitAfterSeparatelyModeledCostsAnnual, 2);
      expect(result.profitAfterSeparatelyModeledCostsAnnual).toBeCloseTo(result.profitBeforeSeparatelyModeledCostsAnnual - 2100, 2);
      expect(result.profitAfterSeparatelyModeledCostsMonthly).toBeCloseTo(result.profitAfterSeparatelyModeledCostsAnnual / 12, 2);
      expect(result.ancillaryCatalog.totalNetAnnual).toBe(240);
      expect(result.indianaRelocationComparison.scenarioEnabled).toBe(false);
    }
  });

  it('reconciles fleet totals to the same per-program engine without attributing equipment-owner earnings to Truck Provider', () => {
    const service = { ...permitRegressionInput(1, 1), legalApprovalStatus: 'approved' as const, responsibleEntityKey: 'equipment_group' };
    const inputs = { equipment_group_enabled: 0, ancillary_service_catalog: [service] };
    const fleet = fleetMix(fleetCounts, inputs);
    const perProgramTotal = programKeys.reduce((sum, key) => sum + calculateProgram(key, inputs).profitBeforeSeparatelyModeledCostsAnnual, 0);
    expect(fleet.annualProfitBeforeSeparatelyModeledCosts).toBeCloseTo(perProgramTotal, 2);
    expect(fleet.ancillaryCatalogEquipmentOwnerNetAnnual).toBeCloseTo(240 * fleet.totalTrucks, 2);
    expect(fleet.ancillaryCatalogCarrierNetAnnual).toBe(0);
    const carrierServiceFleet = fleetMix(fleetCounts, { ...inputs, ancillary_service_catalog: [{ ...service, responsibleEntityKey: 'truck_provider' }] });
    expect(carrierServiceFleet.annualCarrierOnlyModeledProfitIndependentEquipmentScenario).toBeGreaterThan(fleet.annualCarrierOnlyModeledProfitIndependentEquipmentScenario);
  });

  it('keeps legacy IFTA/IRP/ELD/fuel/insurance ancillary arithmetic separate and does not include Equipment Group profit in carrier margin', () => {
    const ancillary = ancillaryContribution(mergedInputs());
    expect(ancillary.irpNet).toBeCloseTo(1190, 2);
    expect(ancillary.eldNet).toBeCloseTo(1440, 2);
    expect(ancillary.fuelNet).toBeCloseTo(2403.85, 2);
    expect(ancillary.iftaNet).toBe(350);
    expect(ancillary.physicalDamageInsuranceNet).toBe(630);
    const enabled = fleetMix(fleetCounts, mergedInputs());
    const disabled = fleetMix(fleetCounts, { ...mergedInputs(), equipment_group_enabled: 0 });
    expect(enabled.firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale).toBeGreaterThan(enabled.annualRecurringCarrierEquipmentContributionAfterIncrementalExpenses);
    expect(disabled.firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale).toBe(disabled.annualRecurringCarrierEquipmentContributionAfterIncrementalExpenses);
    expect(enabled.annualCarrierOnlyModeledProfitIndependentEquipmentScenario).toBe(disabled.annualCarrierOnlyModeledProfitIndependentEquipmentScenario);
    expect(enabled.carrierOnlyFreightMarginPercent).toBe(disabled.carrierOnlyFreightMarginPercent);
  });
});
