import { describe, expect, it } from 'vitest';
import { buildAcceleratedOwnershipEconomics, buildWalkawayLeaseTerms, type ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { populateTemplateSections, scanUnresolvedContractFields, sha256, validateCrossDocumentConsistency } from '@/lib/contracts/rendering';
import { selectApplicableContractDocuments } from '@/lib/contracts/document-selection';
import documentsData from '../../legal-package/documents-data.json';
import { createSimpleDocx } from '@/lib/contracts/docx-writer';
import { ancillaryEvidenceFromSnapshots, canonicalApplicabilityFactsForTest, canonicalArtifactReferences, insuranceElectionSnapshot, transactionCompletionFactsForTest } from './canonical-artifact-fixture';

function payload(overrides: Partial<ContractTransactionPayload> = {}): ContractTransactionPayload {
  const result: ContractTransactionPayload = {
    transactionType: 'accelerated_lease_purchase', effectiveDate: '2026-04-01', commencementDate: '2026-04-01', endDate: '2028-03-31',
    contractorLegalName: 'Synthetic Contractor', contractorEmail: 'c@example.invalid', contractorPhone: '555', contractorStatus: 'active',
    carrierLegalName: 'Truck Provider LLC', carrierAddress: 'Address', carrierEmail: 'info@truckprovider.com', carrierUsdot: 'USDOT', carrierMc: 'MC',
    lessorLegalName: 'Independent Lessor LLC', lessorAddress: 'Lessor Address', lessorEmail: 'lessor@example.invalid', lessorIndependenceConfirmed: true,
    financingProviderType: 'independent_financing_provider', relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.', financingChargeCents: 0, nominalAnnualFinancingRatePercent: 0, paymentContinuationIndependentOfCarrier: true,
    tractorUnitId: 'tractor-id', tractorUnitNumber: 'T-1', tractorVin: 'TRACTORVIN1', tractorYearMakeModel: '2021 Tractor', tractorOdometerMiles: 100000,
    trailerUnitId: 'trailer-id', trailerUnitNumber: 'TR-1', trailerVin: 'TRAILERVIN1', trailerYearMakeModel: '2020 Trailer',
    equipmentAcquisition: {
      equipmentAcquisitionRecordId: 'acquisition-id', equipmentUnitId: 'tractor-id', marketValuationId: 'valuation-id', acquisitionDate: '2026-03-01', acquisitionStatus: 'documented', auctionSource: 'synthetic invoice',
      documentedVehiclePurchaseCostCents: 5108000, documentedPreSaleReconditioningCostCents: 300000, documentedAcquisitionCostBasisCents: 5408000,
      fixedProgramMarkupPercent: 25, fixedProgramMarkupCents: 1352000, cashPriceCents: 6760000,
      fairMarketValueCents: 5500000, valuationSource: 'synthetic independent appraisal', valuationDate: '2026-03-02', valuationEvidenceSummary: 'synthetic valuation evidence'
    },
    purchasePriceCents: 6760000, downPaymentCents: 0, weeklyPaymentCents: 65000, paymentTermMonths: 24, paymentTermWeeks: 104, startupDeferralWeeks: 2,
    purchaseOptionType: 'fixed $0 full-amortization ownership completion', residualAmountCents: 0,
    businessConfigurationSnapshot: { configVersionId: 'config-id', configVersion: 'v1', configHash: '0'.repeat(64), programCode: 'B_STANDARD', programLabel: 'Standard', contractorPercent: 77, grossPoolPercent: 23, weeklyTrailerRentCents: 35000, ordinaryTrailerTiresIncluded: true, tractorTiresIncluded: false },
    compensationProgramCode: 'B_STANDARD', contractorPercent: 77, carrierPercent: 23, weeklyTrailerRentCents: 35000, trailerRentalElection: true,
    insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false },
    escrowReserveElections: { maintenanceReserve: true, tireReserve: true, securityEscrow: false },
    operationalElections: { fuelCardTollAdvances: false }, ancillaryServiceElections: [], applicableFees: [], noAdditionalFeesAttested: true,
    governingLaw: 'Illinois', jurisdiction: 'Illinois', contractualDeadlines: [{ key: 'payment_due', date: '2026-04-15', description: 'payment' },{ key: 'title_submission_deadline', date: '2028-04-15', description: 'title' },{ key: 'escrow_refund_deadline', date: '2028-05-15', description: 'refund' }],
    ...canonicalArtifactReferences(),
    transactionCompletionFacts: transactionCompletionFactsForTest(),
    applicabilityFacts: canonicalApplicabilityFactsForTest({ transactionType: 'accelerated_lease_purchase', ancillaryServiceElections: [] }),
    ancillaryElectionEvidence: [],
    equipmentPurchaseCharacterization: 'counsel_unresolved', ...overrides
  };
  const refs = canonicalArtifactReferences({ tractorEquipmentUnitId: result.tractorUnitId, providerLegalName: result.lessorLegalName, providerAddress: result.lessorAddress, contractorLegalName: result.contractorLegalName });
  result.financingElection = refs.financingElection;
  result.relatedPartyMatrix = refs.relatedPartyMatrix;
  result.ancillaryElectionEvidence = ancillaryEvidenceFromSnapshots(result.ancillaryServiceElections);
  result.applicabilityFacts = canonicalApplicabilityFactsForTest({ transactionType: result.transactionType, ancillaryServiceElections: result.ancillaryServiceElections, lifecycleTriggerEvents: result.lifecycleTriggerEvents ?? [] });
  if (result.transactionType === 'accelerated_lease_purchase') {
    result.acceleratedOwnershipEconomics = buildAcceleratedOwnershipEconomics({ acquisition: result.equipmentAcquisition!, downPaymentCents: result.downPaymentCents!, weeklyPaymentCents: result.weeklyPaymentCents!, paymentCount: result.paymentTermWeeks! });
    delete result.walkawayLeaseTerms;
  } else {
    const weeklyWalkawayPaymentCents = result.weeklyPaymentCents ?? 65_000;
    const walkawayDownPaymentCents = result.downPaymentCents ?? 0;
    result.walkawayLeaseTerms = buildWalkawayLeaseTerms({ weeklyWalkawayPaymentCents, maximumLeaseTermYears: result.paymentTermMonths / 12, maximumLeaseEndDate: result.endDate, downPaymentCents: walkawayDownPaymentCents });
    delete result.acceleratedOwnershipEconomics;
    delete result.equipmentAcquisition;
    delete result.purchasePriceCents;
    delete result.downPaymentCents;
    delete result.weeklyPaymentCents;
    delete result.paymentTermWeeks;
    delete result.startupDeferralWeeks;
    delete result.purchaseOptionType;
    delete result.residualAmountCents;
    delete result.financingChargeCents;
    delete result.nominalAnnualFinancingRatePercent;
  }
  return result;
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



  it('classifies targeted canonical blanks as pre-signing material rather than future events or generic blockers', () => {
    const report = scanUnresolvedContractFields('test-document', [{ heading: 'Targets', body: [
      'The initial term is [____].',
      '- Physical damage: [elected / declined / independently provided]. Weekly cost: $[____]. Deductible: $[____].',
      'pricing-version reference — exact version identifier and content hash of the effective pricing version: [____]',
      'Related-party ownership/control matrix reference: TP-LP-048 Related-Party Disclosure Attachment, completed version and artifact hash: [____]',
      'Controlling agreement: [TP-LP-003 Accelerated Lease-Purchase Agreement / TP-LP-004 Walk-Away Lease Option Addendum], version and hash: [____].'
    ].join('\n') }]);
    for (const fragment of ['initial term', 'Physical damage', 'pricing-version reference', 'completed version and artifact hash', 'Controlling agreement']) {
      expect(report.find((entry) => entry.line.includes(fragment))?.classification, fragment).toBe('pre_signing_material');
    }
  });

  it('populates the startup-deferral controlling agreement version and source-template hash', () => {
    const source = 'Controlling agreement: [TP-LP-003 Accelerated Lease-Purchase Agreement / TP-LP-004 Walk-Away Lease Option Addendum], version and hash: [____].';
    const sections = populateTemplateSections([{ heading: 'Transaction identification block', body: source }], payload(), 'startup-deferral-confirmation', {
      templateEvidenceBySlug: { 'lease-purchase-agreement': { version: 'test-lease-version', htmlSha256: 'a'.repeat(64) } }
    });
    const body = sections.map((section) => section.body).join('\n');
    expect(body).toContain('Controlling agreement: TP-LP-003 Accelerated Lease-Purchase Agreement, version test-lease-version, source-template SHA-256');
    expect(scanUnresolvedContractFields('startup-deferral-confirmation', sections).filter((entry) => entry.classification === 'pre_signing_material')).toEqual([]);
  });

  it('renders TP-LP-011 elections, costs, deductibles, and certificate evidence without material blanks', () => {
    const source = [
      '- Physical damage: [elected / declined / independently provided]. Weekly cost: $[____]. Deductible: $[____].',
      '- Bobtail / non-trucking liability: [elected / declined / independently provided]. Weekly cost: $[____].',
      '- Occupational accident: [elected / declined]. Weekly cost: $[____].',
      '- Other coverage: [____].',
      'Contractor or Carrier shall attach certificates showing insurer, policy number, coverage type, limits, deductibles, effective dates, loss payee, and cancellation notice requirements.'
    ].join('\n');
    const declinedSections = populateTemplateSections([{ heading: 'Elections', body: source }], payload(), 'insurance-elections-certificates');
    const declinedBody = declinedSections.map((section) => section.body).join('\n');
    expect(declinedBody).toContain('Physical damage: declined — no affirmative signed election exists. Weekly cost: $0.00. Deductible: not applicable.');
    expect(declinedBody).toContain('Occupational accident: declined — no affirmative signed election exists. Weekly cost: $0.00.');
    expect(scanUnresolvedContractFields('insurance-elections-certificates', declinedSections).filter((entry) => entry.classification === 'pre_signing_material')).toEqual([]);

    const electedPayload = payload({ ancillaryServiceElections: [insuranceElectionSnapshot()] });
    const electedSections = populateTemplateSections([{ heading: 'Elections', body: source }], electedPayload, 'insurance-elections-certificates');
    const electedBody = electedSections.map((section) => section.body).join('\n');
    expect(electedBody).toContain('Occupational accident: elected.');
    expect(electedBody).toContain('policy/certificate SYN-OCC-001');
    expect(electedBody).toContain('exact contractor cost $100.00 weekly');
    expect(electedBody).toContain('deductible $250.00');
    expect(electedBody).toContain('certificate/licensing evidence document');
    expect(scanUnresolvedContractFields('insurance-elections-certificates', electedSections).filter((entry) => entry.classification === 'pre_signing_material')).toEqual([]);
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
    expect(report.find((entry) => entry.line.includes('DISPUTE FORUM'))?.classification).toBe('counsel_or_business_decision_blocker');
    expect(report.find((entry) => entry.line.includes('Signature'))?.classification).toBe('future_event_or_signature_completion');
  });

  it('populates evidence-bound dispute terms and accelerated early-termination timing', () => {
    const source = [
      'Forum, arbitration, jury-waiver, class-action, attorney-fee, and cost-allocation terms are transaction-specific legal terms and must be completed here before signature: [DISPUTE FORUM/ARBITRATION/FEE TERMS — BUSINESS AND LEGAL DECISION REQUIRED].',
      'After [____] months, Contractor may terminate this lease on [30] days written notice by paying amounts already due.'
    ].join('\n');
    const sections = populateTemplateSections([{ heading: 'Legal decisions', body: source }], payload(), 'lease-purchase-agreement');
    const body = sections.map((section) => section.body).join('\n');
    expect(body).toContain('Illinois state or federal courts serving Grundy County, Illinois');
    expect(body).toContain('After 12 months, Contractor may terminate this lease');
    expect(body).toContain('termination/dispute decision evidence SYN-LEGAL-BUSINESS-DECISION-001');
    const report = scanUnresolvedContractFields('lease-purchase-agreement', sections);
    expect(report.filter((entry) => entry.classification === 'counsel_or_business_decision_blocker')).toEqual([]);
  });

  it('populates the dual-track weekly payment line transaction-type-aware without injecting into the wrong track label', () => {
    const line = 'Weekly truck payment: accelerated ownership track $[500–750] or walk-away lease track $[500–850].';
    const accelerated = populateTemplateSections([{ heading: 'Test', body: line }], payload({ weeklyPaymentCents: 65000 }), 'driver-facing-total-cost-disclosure');
    const acceleratedBody = accelerated.map((section) => section.body).join('\n');
    expect(acceleratedBody).toContain('Weekly truck payment: $650.00 — accelerated ownership track selected.');
    expect(acceleratedBody).not.toContain('[500–750]');
    expect(acceleratedBody).not.toContain('[500–850]');
    const walkaway = populateTemplateSections([{ heading: 'Test', body: line }], payload({ transactionType: 'walkaway_lease', weeklyPaymentCents: 85000 }), 'driver-facing-total-cost-disclosure');
    const walkawayBody = walkaway.map((section) => section.body).join('\n');
    expect(walkawayBody).toContain('Weekly truck payment: $850.00 — walk-away lease track selected.');
    expect(walkawayBody).not.toContain('accelerated ownership track $850.00');
    expect(walkawayBody).not.toContain('[500–850]');
  });

  it('populates walk-away bracket forms including the modeled-range variant', () => {
    const input = payload({ transactionType: 'walkaway_lease', weeklyPaymentCents: 80000 });
    const sections = populateTemplateSections([{ heading: 'Test', body: [
      'Weekly walk-away lease payment: $[500–850 modeled range].',
      'Walk-away lease payment: $[500–850] weekly per Walk-Away Lease Option Addendum.'
    ].join('\n') }], input, 'walk-away-lease-option-addendum');
    const body = sections.map((section) => section.body).join('\n');
    expect(body).toContain('Weekly walk-away lease payment: $800.00.');
    expect(body).toContain('Walk-away lease payment: $800.00 weekly per Walk-Away Lease Option Addendum.');
    expect(body).not.toContain('[500–850');
  });

  it('classifies surviving 500–850 bracket forms as missing transaction input', () => {
    const report = scanUnresolvedContractFields('test-document', [
      { heading: 'Test', body: 'Weekly walk-away lease payment: $[500–850 modeled range].' }
    ]);
    expect(report.find((entry) => entry.line.includes('500–850'))?.classification).toBe('pre_signing_material');
  });

  it('populates the TP-LP-007 deduction-authorization dual-track line transaction-type-aware', () => {
    const line = '- Accelerated ownership truck payment: $[500–750] weekly per Equipment Schedule, or walk-away lease payment: $[500–850] weekly per Walk-Away Lease Option Addendum. The first two weekly truck payments are deferred, not waived.';
    const accelerated = populateTemplateSections([{ heading: 'Test', body: line }], payload({ weeklyPaymentCents: 65000 }), 'settlement-deduction-chargeback-authorization');
    const acceleratedBody = accelerated.map((section) => section.body).join('\n');
    expect(acceleratedBody).toContain('- Accelerated ownership truck payment: $650.00 weekly per Equipment Schedule. The first two weekly truck payments are deferred, not waived.');
    expect(acceleratedBody).not.toContain('walk-away lease payment: $650.00');
    expect(acceleratedBody).not.toContain('[500–750]');
    expect(acceleratedBody).not.toContain('[500–850]');
    const walkaway = populateTemplateSections([{ heading: 'Test', body: line }], payload({ transactionType: 'walkaway_lease', weeklyPaymentCents: 80000 }), 'settlement-deduction-chargeback-authorization');
    const walkawayBody = walkaway.map((section) => section.body).join('\n');
    expect(walkawayBody).toContain('- Walk-away lease payment: $800.00 weekly per Walk-Away Lease Option Addendum. The first two weekly truck payments are deferred, not waived.');
    expect(walkawayBody).not.toContain('Accelerated ownership truck payment: $800.00');
    expect(walkawayBody).not.toContain('[500–750]');
    expect(walkawayBody).not.toContain('[500–850]');
  });

  it('never renders a single transaction payment into both TP-LP-007 track slots', () => {
    const line = '- Accelerated ownership truck payment: $[500–750] weekly per Equipment Schedule, or walk-away lease payment: $[500–850] weekly per Walk-Away Lease Option Addendum.';
    for (const [transactionType, cents, wrongLabel] of [['accelerated_lease_purchase', 65000, 'walk-away lease payment: $650.00'], ['walkaway_lease', 84000, 'Accelerated ownership truck payment: $840.00']] as const) {
      const sections = populateTemplateSections([{ heading: 'Test', body: line }], payload({ transactionType, weeklyPaymentCents: cents }), 'settlement-deduction-chargeback-authorization');
      const body = sections.map((section) => section.body).join('\n');
      expect(body).not.toContain(wrongLabel);
      expect((body.match(/weekly per /g) ?? []).length).toBe(1);
    }
  });

  it('classifies a surviving unfilled TP-LP-007 dual-track line as missing transaction input', () => {
    const report = scanUnresolvedContractFields('settlement-deduction-chargeback-authorization', [
      { heading: 'Test', body: '- Accelerated ownership truck payment: $[500–750] weekly per Equipment Schedule, or walk-away lease payment: $[500–850] weekly per Walk-Away Lease Option Addendum.' }
    ]);
    const entries = report.filter((entry) => entry.line.includes('500–750') || entry.line.includes('500–850'));
    expect(entries.length).toBeGreaterThan(0);
    expect(entries[0]?.classification).toBe('pre_signing_material');
  });

  it('leaves no unresolved transaction-input brackets after rendering the genuine TP-LP-007 source section for both transaction types', () => {
    const sourceLine = '- Accelerated ownership truck payment: $[500–750] weekly per Equipment Schedule, or walk-away lease payment: $[500–850] weekly per Walk-Away Lease Option Addendum. The first two weekly truck payments are deferred, not waived, with no interest or penalty and are added to the end of the schedule only if the applicable independent equipment lessor approves in writing.';
    for (const transactionType of ['accelerated_lease_purchase', 'walkaway_lease'] as const) {
      const sections = populateTemplateSections([{ heading: 'Test', body: sourceLine }], payload({ transactionType, weeklyPaymentCents: transactionType === 'walkaway_lease' ? 82000 : 65000 }), 'settlement-deduction-chargeback-authorization');
      const unresolved = scanUnresolvedContractFields('settlement-deduction-chargeback-authorization', sections);
      expect(unresolved.filter((entry) => entry.classification === 'pre_signing_material')).toEqual([]);
    }
  });

  it('uses evidence-bound completion facts across the applicable package without inventing counsel decisions', () => {
    const input = payload();
    const applicableSlugs = new Set(selectApplicableContractDocuments(input).map((document) => document.slug));
    const sourceDocuments = (documentsData.documents as Array<{ document_id: string; slug: string; sections: { heading: string; body: string }[] }>).filter((document) => applicableSlugs.has(document.slug));
    const templateEvidenceBySlug = Object.fromEntries(sourceDocuments.map((document) => [document.slug, { version: 'source-scan-version', htmlSha256: sha256(JSON.stringify(document.sections)) }]));
    const renderedSectionsBySlug = new Map(sourceDocuments.map((document) => [document.slug, populateTemplateSections(document.sections, input, document.slug, { templateEvidenceBySlug })] as const));
    const unresolved = sourceDocuments.flatMap((document) => scanUnresolvedContractFields(document.slug, renderedSectionsBySlug.get(document.slug)!));
    expect(unresolved.filter((entry) => entry.classification === 'pre_signing_material')).toEqual([]);
    const blockers = unresolved.filter((entry) => entry.classification === 'counsel_or_business_decision_blocker');
    expect(blockers).toEqual([]);

    const renderedBySlug = Object.fromEntries(sourceDocuments.map((document) => [document.slug, renderedSectionsBySlug.get(document.slug)!.map((section) => section.body).join('\n')]));
    expect(renderedBySlug['independent-contractor-operating-agreement']).toContain('Illinois state or federal courts serving Grundy County, Illinois');
    expect(renderedBySlug['lease-purchase-agreement']).toContain('After 12 months, Contractor may terminate this lease');
    expect(renderedBySlug['equipment-schedule']).toContain('SYN-CONDITION-001');
    expect(renderedBySlug['equipment-schedule']).toContain('Mileage limitation: none.');
    expect(renderedBySlug['part-376-schedule-a-operating-cost-allocation']).toContain('SYN-ALLOCATION-ELECTION-001');
    expect(renderedBySlug['preventive-maintenance-schedule']).toContain('SYN-PM-SCHEDULE-001');
    expect(renderedBySlug['trailer-interchange-lease-addendum']).toContain('SYN-TRAILER-OWNER-001');
    expect(renderedBySlug['security-interest-ucc-authorization']).toContain('Lessor files and pays the UCC-1 filing fee');
    expect(renderedBySlug['driver-facing-total-cost-disclosure']).toContain('illustrative signing-date model only');
    expect(renderedBySlug['equipment-group-tri-party-lease-consent']).toContain('Payment method selected: direct payment');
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
