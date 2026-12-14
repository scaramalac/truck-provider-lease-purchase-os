import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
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
    const portfolio = calculateAncillaryPortfolio([{ ...permitRegressionInput(1 / 12, 1), legalApprovalStatus: 'approved' }]);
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


  it.each([
    ['fixed_selling_price', { contractorPriceCents: 3000 }, 3000],
    ['cost_plus_fixed_administration_fee', { contractorPriceCents: 0, fixedAdministrationFeeCents: 700 }, 1700],
    ['cost_plus_percentage_markup', { contractorPriceCents: 0, percentageMarkupPercent: 200 }, 3000],
    ['target_gross_margin', { contractorPriceCents: 0, targetGrossMarginPercent: 66.6667 }, 3000],
    ['pass_through_only', { contractorPriceCents: 0, governmentFeeCents: 250, premiumReimbursementCents: 150 }, 400]
  ])('pricing mode %s derives the actual selling price', (pricingMode, overrides, expected) => {
    const input = {
      ...permitRegressionInput(1, 1), pricingMode: pricingMode as never, contractorPriceCents: 0, actualCostCents: 1000,
      governmentFeeCents: 0, premiumReimbursementCents: 0, fixedAdministrationFeeCents: 0, percentageMarkupPercent: 0,
      targetGrossMarginPercent: 0, authorizedCompensationPercent: 0, authorizedReferralCompensationCents: 0
    };
    Object.assign(input, overrides);
    const service = calculateAncillaryServiceEconomics(input);
    expect(service.derivedUnitPriceCents).toBe(expected);
  });

  it('uses the mathematically correct target-margin denominator rather than markup', () => {
    const service = calculateAncillaryServiceEconomics({ ...permitRegressionInput(1, 1), pricingMode: 'target_gross_margin', contractorPriceCents: 0, actualCostCents: 1000, targetGrossMarginPercent: 50 });
    expect(service.derivedUnitPriceCents).toBe(2000);
    expect(service.grossMarginPercent).toBeCloseTo(50, 4);
  });

  it('rejects incompatible simultaneous pricing modes, invalid percentages, negative inputs, and excessive discounts', () => {
    const base = permitRegressionInput(1, 1);
    expect(() => calculateAncillaryServiceEconomics({ ...base, pricingMode: 'fixed_selling_price', percentageMarkupPercent: 10 })).toThrow(/incompatible pricing/);
    expect(() => calculateAncillaryServiceEconomics({ ...base, pricingMode: 'fixed_selling_price', fixedAdministrationFeeCents: 10 })).toThrow(/incompatible pricing/);
    expect(() => calculateAncillaryServiceEconomics({ ...base, pricingMode: 'cost_plus_percentage_markup', percentageMarkupPercent: 10 })).toThrow(/fixed contractor selling price/);
    expect(() => calculateAncillaryServiceEconomics({ ...base, pricingMode: 'target_gross_margin', contractorPriceCents: 0, targetGrossMarginPercent: 100 })).toThrow(/below 100%/);
    expect(() => calculateAncillaryServiceEconomics({ ...base, fleetSize: -1 })).toThrow(/nonnegative/);
    expect(() => calculateAncillaryServiceEconomics({ ...base, discountCreditCents: 3001 })).toThrow(/discount\/credit/);
    expect(() => calculateAncillaryServiceEconomics({ ...base, contractorPriceCents: 1.5 })).toThrow(/integer cents/);
  });

  it('separates legally unapproved ancillary opportunities from approved earnings and allocates entity economics', () => {
    const portfolio = calculateAncillaryPortfolio([
      { ...permitRegressionInput(1, 1), key: 'unapproved_permits', legalApprovalStatus: 'pending' },
      { ...permitRegressionInput(1, 1), key: 'approved_rental', legalApprovalStatus: 'approved', responsibleEntityKey: 'equipment_group' },
      { ...permitRegressionInput(1, 1), key: 'disabled_service', enabled: false }
    ]);
    expect(portfolio.totalAnnualNetContributionCents).toBe(24000);
    expect(portfolio.approvedAnnualNetContributionCents).toBe(24000);
    expect(portfolio.unapprovedAnnualNetContributionCents).toBe(24000);
    expect(portfolio.annualNetContributionByEntityCents.equipment_group).toBe(24000);
    expect(portfolio.annualNetContributionByEntityCents.truck_provider ?? 0).toBe(0);
  });


  it('seeds the complete required ancillary catalog with explicit pricing modes', async () => {
    await systemDb(async (db) => {
      const rows = await db.query<{ service_key: string; pricing_mode: string | null }>(
        `select c.service_key,(select p.pricing_mode from ancillary_service_price_versions p where p.service_catalog_id=c.id and p.organization_id=c.organization_id order by p.version desc limit 1) pricing_mode from ancillary_service_catalog c`
      );
      const keys = new Set(rows.rows.map((row) => row.service_key));
      for (const required of ['irp_registration_service','eld_service','fuel_administration','ifta_administration','tractor_physical_damage_insurance','trailer_physical_damage_insurance','form_2290_filing','ny_hut_registration','kentucky_kyu_reporting','new_mexico_weight_distance','oregon_weight_mile','occupational_accident_insurance','non_trucking_liability_insurance','roadside_assistance','truck_maintenance_services','trailer_maintenance_services','oversize_overweight_permits','additional_equipment_rental']) {
        expect(keys.has(required), `${required} missing`).toBe(true);
      }
      for (const row of rows.rows) expect(row.pricing_mode, `${row.service_key} missing pricing mode`).toBeTruthy();
    });
  });

  it('prevents double-counting services already in the legacy ancillary model', () => {
    const portfolio = calculateAncillaryPortfolio([
      { ...permitRegressionInput(5, 1), legalApprovalStatus: 'approved' },
      { ...permitRegressionInput(5, 1), key: 'ifta_duplicate', legalApprovalStatus: 'approved', alreadyIncludedInLegacyModel: true }
    ]);
    expect(portfolio.services).toHaveLength(2);
    expect(portfolio.totalAnnualGrossContributionCents).toBe(120000);
  });
});
