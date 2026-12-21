import { describe, expect, it } from 'vitest';
import { calculateAncillaryPortfolio, calculateAncillaryServiceEconomics, permitRegressionInput, type AncillaryServiceModelInput } from '@/lib/finance/ancillary';
import { calculateProgram, entityCatalogAmounts, mergedInputs } from '@/lib/finance/engine';

const ANNUAL_NET_PER_SERVICE = 24000; // permitRegressionInput(1,1) => 12 events x (3000 billable - 1000 cost)
const ANNUAL_COMMERCIAL_PER_SERVICE = 36000;

function fixture(): AncillaryServiceModelInput[] {
  return [
    { ...permitRegressionInput(1, 1), key: 'svc_approved', legalApprovalStatus: 'approved' },
    { ...permitRegressionInput(1, 1), key: 'svc_pending', legalApprovalStatus: 'pending' },
    { ...permitRegressionInput(1, 1), key: 'svc_rejected', legalApprovalStatus: 'rejected', responsibleEntityKey: 'equipment_group' },
    { ...permitRegressionInput(1, 1), key: 'svc_legacy_approved', legalApprovalStatus: 'approved', alreadyIncludedInLegacyModel: true },
    { ...permitRegressionInput(1, 1), key: 'svc_legacy_pending', legalApprovalStatus: 'pending', alreadyIncludedInLegacyModel: true },
    { ...permitRegressionInput(1, 1), key: 'svc_disabled', legalApprovalStatus: 'approved', enabled: false }
  ];
}

describe('ancillary headline totals scope', () => {
  it('excludes pending and rejected service economics from every portfolio headline total', () => {
    const portfolio = calculateAncillaryPortfolio(fixture());
    expect(portfolio.totalAnnualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
    expect(portfolio.totalAnnualGrossContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
    expect(portfolio.totalAnnualCommercialRevenueCents).toBe(ANNUAL_COMMERCIAL_PER_SERVICE);
    expect(portfolio.totalAnnualBillableRevenueCents).toBe(ANNUAL_COMMERCIAL_PER_SERVICE);
    expect(portfolio.annualNetContributionByEntityCents.truck_provider).toBe(ANNUAL_NET_PER_SERVICE);
    expect(portfolio.annualNetContributionByEntityCents.equipment_group ?? 0).toBe(0);
  });

  it('keeps non-approved opportunity in the unapproved bucket instead of the headline', () => {
    const portfolio = calculateAncillaryPortfolio(fixture());
    expect(portfolio.approvedAnnualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
    expect(portfolio.unapprovedAnnualNetContributionCents).toBe(2 * ANNUAL_NET_PER_SERVICE);
  });

  it('classifies legacy-modeled services into explicit legacy buckets without double-counting them', () => {
    const portfolio = calculateAncillaryPortfolio(fixture());
    expect(portfolio.legacyAnnualNetContributionCents).toBe(2 * ANNUAL_NET_PER_SERVICE);
    expect(portfolio.legacyApprovedAnnualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
    expect(portfolio.legacyUnapprovedAnnualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
    const legacyApproved = portfolio.services.find((service) => service.key === 'svc_legacy_approved')!;
    const legacyPending = portfolio.services.find((service) => service.key === 'svc_legacy_pending')!;
    expect(legacyApproved.includedInModel).toBe(false);
    expect(legacyPending.includedInModel).toBe(false);
    expect(legacyApproved.legacyModeled).toBe(true);
    expect(legacyPending.legacyModeled).toBe(true);
  });

  it('marks includedInModel false for pending and rejected services', () => {
    const portfolio = calculateAncillaryPortfolio(fixture());
    expect(portfolio.services.find((service) => service.key === 'svc_approved')!.includedInModel).toBe(true);
    expect(portfolio.services.find((service) => service.key === 'svc_pending')!.includedInModel).toBe(false);
    expect(portfolio.services.find((service) => service.key === 'svc_rejected')!.includedInModel).toBe(false);
  });

  it('excludes non-approved services from entityCatalogAmounts headline earnings', () => {
    const amounts = entityCatalogAmounts(mergedInputs({ ancillary_service_catalog: fixture() }), 1);
    expect(amounts.totalNetAnnual).toBe(240);
    expect(amounts.carrierNetAnnual).toBe(240);
    expect(amounts.equipmentOwnerNetAnnual).toBe(0);
    expect(amounts.approvedNetAnnual).toBe(240);
    expect(amounts.unapprovedNetAnnual).toBe(480);
  });

  it('does not raise program profitability for pending-approval catalog services', () => {
    const pending = { ...permitRegressionInput(1, 1), legalApprovalStatus: 'pending' as const };
    const approved = { ...permitRegressionInput(1, 1), legalApprovalStatus: 'approved' as const };
    const inputs = { equipment_group_enabled: 0 };
    const baseline = calculateProgram('standard_rental', inputs);
    const withPending = calculateProgram('standard_rental', { ...inputs, ancillary_service_catalog: [pending] });
    const withApproved = calculateProgram('standard_rental', { ...inputs, ancillary_service_catalog: [approved] });
    expect(withPending.profitBeforeSeparatelyModeledCostsAnnual).toBe(baseline.profitBeforeSeparatelyModeledCostsAnnual);
    expect(withPending.ancillaryCatalog.totalNetAnnual).toBe(0);
    expect(withApproved.profitBeforeSeparatelyModeledCostsAnnual).toBeCloseTo(baseline.profitBeforeSeparatelyModeledCostsAnnual + 240, 2);
  });

  it('preserves per-service economics even when excluded from headline totals', () => {
    const pending = calculateAncillaryServiceEconomics({ ...permitRegressionInput(1, 1), legalApprovalStatus: 'pending' });
    expect(pending.annualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
    expect(pending.approvedAnnualNetContributionCents).toBe(0);
    expect(pending.unapprovedAnnualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
    expect(pending.includedInModel).toBe(false);
  });
});
