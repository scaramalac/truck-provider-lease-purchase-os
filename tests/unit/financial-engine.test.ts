import { describe, expect, it } from 'vitest';
import { actualVsProjected, calculateAllPrograms, calculateProgram, fleetMix, inclusiveOptionContractorComparison, sensitivitySeries, breakEvenTrailerCost } from '@/lib/finance/engine';

describe('shared financial calculation engine regression cases', () => {
  it('preserves canonical per-program profitability baselines', () => {
    const result = calculateAllPrograms();
    expect(result.contractor_owned.profitBeforeSeparatelyModeledCostsAnnual).toBe(66483.85);
    expect(result.standard_rental.profitBeforeSeparatelyModeledCostsAnnual).toBe(74283.85);
    expect(result.newer_rental.profitBeforeSeparatelyModeledCostsAnnual).toBe(76883.85);
    expect(result.all_inclusive.profitBeforeSeparatelyModeledCostsAnnual).toBe(89083.85);
    expect(result.contractor_owned.ancillary.net).toBe(5033.85);
    expect(result.contractor_owned.carrierOperatingExpensesBeforeTrailerAndAncillary).toBe(53550);
  });

  it('preserves 5/5/5 fleet separation baselines', () => {
    const result = fleetMix({ contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 });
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

  it('charts sensitivity from the shared engine rather than hard-coded outputs', () => {
    const rows = sensitivitySeries('standard_rental', 'annual_freight_revenue_per_truck', [400000, 500000]);
    expect(rows[0]!.profit).not.toBe(rows[1]!.profit);
    expect(rows[1]!.profit).toBe(74283.85);
    expect(breakEvenTrailerCost('standard_rental')).toBeGreaterThan(350);
    const inclusiveBreakEven = breakEvenTrailerCost('all_inclusive')!;
    expect(inclusiveBreakEven).toBe(1913.15);
    expect(Math.abs(calculateProgram('all_inclusive', { all_inclusive_trailer_ownership_nontire_cost_weekly: inclusiveBreakEven }).profitBeforeSeparatelyModeledCostsAnnual)).toBeLessThan(0.1);
    expect(actualVsProjected(1200000, 1250000).result).toBe('favorable_above_forecast');
    expect(actualVsProjected(1200000, 1150000).result).toBe('unfavorable_below_forecast');
    expect(actualVsProjected(1200000, 1200000).result).toBe('on_forecast');
  });
});
