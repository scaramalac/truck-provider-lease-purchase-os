import { describe, expect, it } from 'vitest';
import { calculateAncillaryPortfolio, calculateAncillaryServiceEconomics, permitRegressionInput, type AncillaryServiceModelInput } from '@/lib/finance/ancillary';
import { entityCatalogAmounts, mergedInputs } from '@/lib/finance/engine';

const ANNUAL_NET_PER_SERVICE = 24000; // permitRegressionInput(1,1) => 12 events x (3000 billable - 1000 cost)

// Avatar LOW-1: a plain catalog row with no explicit legalApprovalStatus and no
// compensation/referral economics must NOT auto-derive 'not_required' (which
// would silently include unapproved revenue in the headline). Conservative
// default is 'pending' — excluded until legal status is recorded.
describe('ancillary absent-status conservative default', () => {
  it('derives pending for absent legalApprovalStatus even with zero compensation/referral economics', () => {
    const input: AncillaryServiceModelInput = { ...permitRegressionInput(1, 1), key: 'svc_absent_status' };
    delete input.legalApprovalStatus;
    const service = calculateAncillaryServiceEconomics(input);
    expect(service.legalApprovalStatus).toBe('pending');
    expect(service.legallyApprovedForRevenue).toBe(false);
    expect(service.includedInModel).toBe(false);
    expect(service.approvedAnnualNetContributionCents).toBe(0);
    expect(service.unapprovedAnnualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
  });

  it('keeps absent-status services out of every portfolio headline total', () => {
    const absent = { ...permitRegressionInput(1, 1), key: 'svc_absent_status' } as AncillaryServiceModelInput;
    delete absent.legalApprovalStatus;
    const approved = { ...permitRegressionInput(1, 1), key: 'svc_approved', legalApprovalStatus: 'approved' as const };
    const portfolio = calculateAncillaryPortfolio([absent, approved]);
    expect(portfolio.totalAnnualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
    expect(portfolio.approvedAnnualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
    expect(portfolio.unapprovedAnnualNetContributionCents).toBe(ANNUAL_NET_PER_SERVICE);
  });

  it('excludes absent-status rows from entityCatalogAmounts headline earnings', () => {
    const absent = { ...permitRegressionInput(1, 1) } as AncillaryServiceModelInput;
    delete absent.legalApprovalStatus;
    const amounts = entityCatalogAmounts(mergedInputs({ ancillary_service_catalog: [absent] }), 1);
    expect(amounts.totalNetAnnual).toBe(0);
    expect(amounts.approvedNetAnnual).toBe(0);
    expect(amounts.unapprovedNetAnnual).toBe(240);
  });

  it('still honors an explicit not_required status', () => {
    const service = calculateAncillaryServiceEconomics({ ...permitRegressionInput(1, 1), legalApprovalStatus: 'not_required' });
    expect(service.legalApprovalStatus).toBe('not_required');
    expect(service.legallyApprovedForRevenue).toBe(true);
    expect(service.includedInModel).toBe(true);
  });
});
