import { describe, expect, it } from 'vitest';
import { actualVsProjected, ancillaryContribution, calculateAllPrograms, mergedInputs, calculateProgram, fleetMix, inclusiveOptionContractorComparison, sensitivitySeries, breakEvenTrailerCost, type FinancialInputs } from '@/lib/finance/engine';

const legacySupplementalOff: Partial<FinancialInputs> = {
  ifta_participation_rate_percent: 0,
  tractor_physical_damage_participation_rate_percent: 0,
  trailer_physical_damage_participation_rate_percent: 0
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
    expect(relocation.status).toContain('MODELING ONLY');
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
