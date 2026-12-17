import { describe, expect, it } from 'vitest';
import type { ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { populateTemplateSections, scanUnresolvedContractFields, validateCrossDocumentConsistency } from '@/lib/contracts/rendering';
import { createSimpleDocx } from '@/lib/contracts/docx-writer';

function payload(overrides: Partial<ContractTransactionPayload> = {}): ContractTransactionPayload {
  return {
    transactionType: 'accelerated_lease_purchase', effectiveDate: '2026-04-01', commencementDate: '2026-04-01', endDate: '2028-03-31',
    contractorLegalName: 'Synthetic Contractor', contractorEmail: 'c@example.invalid', contractorPhone: '555', contractorStatus: 'active',
    carrierLegalName: 'Truck Provider LLC', carrierAddress: 'Address', carrierEmail: 'info@truckprovider.com', carrierUsdot: 'USDOT', carrierMc: 'MC',
    lessorLegalName: 'Independent Lessor LLC', lessorAddress: 'Lessor Address', lessorEmail: 'lessor@example.invalid', lessorIndependenceConfirmed: true,
    financingProviderType: 'independent_financing_provider', relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.', financingChargeCents: 2260100, nominalAnnualFinancingRatePercent: 43.5789, paymentContinuationIndependentOfCarrier: true,
    tractorUnitId: 'tractor-id', tractorUnitNumber: 'T-1', tractorVin: 'TRACTORVIN1', tractorYearMakeModel: '2021 Tractor', tractorOdometerMiles: 100000,
    trailerUnitId: 'trailer-id', trailerUnitNumber: 'TR-1', trailerVin: 'TRAILERVIN1', trailerYearMakeModel: '2020 Trailer',
    purchasePriceCents: 4500000, downPaymentCents: 0, weeklyPaymentCents: 65000, paymentTermMonths: 24, paymentTermWeeks: 104, startupDeferralWeeks: 2,
    purchaseOptionType: 'purchase option', residualAmountCents: 100,
    businessConfigurationSnapshot: { configVersionId: 'config-id', configVersion: 'v1', configHash: '0'.repeat(64), programCode: 'B_STANDARD', programLabel: 'Standard', contractorPercent: 77, grossPoolPercent: 23, weeklyTrailerRentCents: 35000, ordinaryTrailerTiresIncluded: true, tractorTiresIncluded: false },
    compensationProgramCode: 'B_STANDARD', contractorPercent: 77, carrierPercent: 23, weeklyTrailerRentCents: 35000, trailerRentalElection: true,
    insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: true, occupationalAccident: true, nonTruckingLiability: true },
    escrowReserveElections: { maintenanceReserve: true, tireReserve: false, securityEscrow: true },
    operationalElections: { fuelCardTollAdvances: false }, ancillaryServiceElections: [], applicableFees: [], noAdditionalFeesAttested: true,
    governingLaw: 'Illinois', jurisdiction: 'Illinois', contractualDeadlines: [{ key: 'payment_due', date: '2026-04-15', description: 'payment' },{ key: 'title_submission_deadline', date: '2028-04-15', description: 'title' },{ key: 'escrow_refund_deadline', date: '2028-05-15', description: 'refund' }],
    equipmentPurchaseCharacterization: 'counsel_unresolved', ...overrides
  };
}

describe('structured transaction-specific contract rendering', () => {

  it('creates deterministic DOCX bytes for identical authoritative content', async () => {
    const sections = [{ heading: 'Test', body: 'Amount $30.00 and 1.5% remain unchanged.' }];
    const first = await createSimpleDocx('Deterministic test', sections);
    const second = await createSimpleDocx('Deterministic test', sections);
    expect(first.equals(second)).toBe(true);
  });
  it('uses explicit field mappings without substituting effective dates for unrelated future or legal dates', () => {
    const sections = populateTemplateSections([{ heading: 'Test', body: [
      'Effective date: BUSINESS INPUT REQUIRED',
      'Payoff quote good through: [date]',
      'Contractor acknowledges completing or receiving access to business training on [date].',
      'Rental term: [week-to-week / fixed term ending ____].',
      'Maximum walk-away term selection: [3 / 4 / 5] years.',
      'Equipment/account number: [____]',
      'Signature: [________________________________]  Date: [____________]'
    ].join('\n') }], payload(), 'test-document');
    const body = sections.map((section) => section.body).join('\n');
    expect(body).toContain('Effective date: 2026-04-01');
    expect(body).toContain('Payoff quote good through: [date]');
    expect(body).toContain('business training on [date]');
    expect(body).toContain('Rental term: [week-to-week / fixed term ending ____].');
    expect(body).toContain('[3 / 4 / 5] years');
    expect(body).toContain('Equipment/account number: tractor T-1; trailer TR-1');
    expect(body).toContain('Signature: [________________________________]  Date: [____________]');
  });



  it('treats replacement values literally when transaction text contains dollar substitution metacharacters', () => {
    const hostileName = ['2026', '$&', '$1', '$`', "$'", 'Freightliner'].join(' ');
    const hostileContractor = 'Contractor $` ' + "$'" + ' LLC';
    const input = payload({ tractorYearMakeModel: hostileName, lessorLegalName: 'Lessor $& $1 LLC', contractorLegalName: hostileContractor });
    const sections = populateTemplateSections([{ heading: 'Test', body: 'Equipment year/make/model: [____] VIN: [____] Unit number: [____] Odometer: [____] [CONTRACTOR-SELECTED INDEPENDENT EQUIPMENT LESSOR/SECURED PARTY] Contractor legal name: [____]' }], input, 'equipment-purchase-financial-disclosure');
    const body = sections.map((section) => section.body).join('\n');
    expect(body).toContain(`Equipment year/make/model: ${hostileName}`);
    expect(body).toContain('Lessor $& $1 LLC');
    expect(body).toContain(hostileContractor);
    expect(body).not.toContain('Equipment year/make/model: [____] VIN');
  });

  it('reports unresolved decisions separately from intentional future-event blanks', () => {
    const sections = populateTemplateSections([{ heading: 'Test', body: [
      'Forum, arbitration, and cost-allocation terms: [DISPUTE FORUM/ARBITRATION ____].',
      'Signature: [________________________________]  Date: [____________]'
    ].join('\n') }], payload(), 'test-document');
    const report = scanUnresolvedContractFields('test-document', sections);
    expect(report.find((entry) => entry.line.includes('DISPUTE FORUM'))?.classification).toBe('unresolved_legal_or_business_decision');
    expect(report.find((entry) => entry.line.includes('Signature'))?.classification).toBe('intentional_future_event');
  });

  it('detects cross-document controlled-term inconsistency', () => {
    const input = payload();
    const first = populateTemplateSections([{ heading: 'A', body: 'A' }], input, 'first');
    const second = populateTemplateSections([{ heading: 'B', body: 'B' }], input, 'second');
    expect(validateCrossDocumentConsistency([{ slug: 'first', sections: first },{ slug: 'second', sections: second }], input)).toEqual([]);
    const mutated = second.map((section) => section.heading === 'Transaction-specific controlled terms' ? { ...section, body: section.body.replace('$650.00', '$6,500.00') } : section);
    expect(validateCrossDocumentConsistency([{ slug: 'first', sections: first },{ slug: 'second', sections: mutated }], input).join('\n')).toContain('controlled transaction terms differ');
  });
});
