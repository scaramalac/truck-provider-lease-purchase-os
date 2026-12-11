import { describe, expect, it } from 'vitest';
import { calculateAncillaryPortfolio, calculateAncillaryServiceEconomics, permitRegressionInput } from '@/lib/finance/ancillary';

describe('ancillary service economics', () => {
  it.each([
    [5, 10000, 120000, 1800000],
    [10, 20000, 240000, 3600000],
    [15, 30000, 360000, 5400000],
    [20, 40000, 480000, 7200000]
  ])('matches permit regression for %i permits per truck per month', (permits, monthlyPerTruck, annualPerTruck, annualFleet) => {
    const oneTruck = calculateAncillaryServiceEconomics(permitRegressionInput(permits, 1));
    expect(oneTruck.monthlyGrossContributionCents).toBe(monthlyPerTruck);
    expect(oneTruck.annualGrossContributionCents).toBe(annualPerTruck);
    const fleet = calculateAncillaryServiceEconomics(permitRegressionInput(permits, 15));
    expect(fleet.annualGrossContributionCents).toBe(annualFleet);
    expect(oneTruck.grossMarginPercent).toBeCloseTo(66.6667, 3);
    expect(oneTruck.markupOnCostPercent).toBeCloseTo(200, 4);
    expect(oneTruck.monthlyCommercialRevenueCents - oneTruck.monthlyDirectCostCents).toBe(monthlyPerTruck);
  });


  it('uses exact annual economics for fractional monthly permit volume', () => {
    const service = calculateAncillaryServiceEconomics(permitRegressionInput(1 / 12, 1));
    expect(service.annualGrossContributionCents).toBe(2000);
    expect(service.annualNetContributionCents).toBe(2000);
    expect(service.grossMarginPercent).toBeCloseTo(66.6667, 3);
    const portfolio = calculateAncillaryPortfolio([permitRegressionInput(1 / 12, 1)]);
    expect(portfolio.blendedGrossMarginPercent).toBeCloseTo(66.6667, 3);
  });

  it('separates pass-through government fees and premiums from commercial profit', () => {
    const service = calculateAncillaryServiceEconomics({
      key: 'ny_hut', name: 'NY HUT reporting', category: 'tax_registration', fleetSize: 10, participationRatePercent: 50,
      eventsPerTruckPerYear: 4, contractorPriceCents: 4000, actualCostCents: 1500, governmentFeeCents: 1200, premiumReimbursementCents: 300,
      authorizedCompensationPercent: 15, fixedAdministrationFeeCents: 500, incrementalAdministrationCostCents: 200, billingFrequency: 'quarterly'
    });
    expect(service.monthlyPassThroughCents).toBeGreaterThan(0);
    expect(service.monthlyCommercialRevenueCents).not.toBe(service.monthlyBillableRevenueCents);
    expect(service.monthlyNetContributionCents).toBe(service.monthlyGrossContributionCents - Math.round(200 * service.monthlyEvents));
  });

  it('prevents double-counting services already in the legacy ancillary model', () => {
    const portfolio = calculateAncillaryPortfolio([
      { ...permitRegressionInput(5, 1) },
      { ...permitRegressionInput(5, 1), key: 'ifta_duplicate', alreadyIncludedInLegacyModel: true }
    ]);
    expect(portfolio.services).toHaveLength(2);
    expect(portfolio.totalAnnualGrossContributionCents).toBe(120000);
  });
});
