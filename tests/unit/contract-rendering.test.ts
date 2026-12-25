import { describe, expect, it } from 'vitest';
import type { ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { populateTemplateSections, scanUnresolvedContractFields, validateCrossDocumentConsistency } from '@/lib/contracts/rendering';
import { createSimpleDocx } from '@/lib/contracts/docx-writer';
import { buildAcceleratedOwnershipEconomics, buildWalkawayLeaseTerms } from '@/lib/contracts/canonical-artifacts';

function payload(overrides: Partial<ContractTransactionPayload> = {}): ContractTransactionPayload {
  const base: ContractTransactionPayload = {
    transactionType: 'accelerated_lease_purchase', effectiveDate: '2026-04-01', commencementDate: '2026-04-01', endDate: '2028-03-31',
    contractorLegalName: 'Synthetic Contractor', contractorEmail: 'c@example.invalid', contractorPhone: '555', contractorStatus: 'active',
    carrierLegalName: 'Truck Provider LLC', carrierAddress: 'Address', carrierEmail: 'synthetic.owner@example.invalid', carrierUsdot: 'USDOT', carrierMc: 'MC',
    lessorLegalName: 'Independent Lessor LLC', lessorAddress: 'Lessor Address', lessorEmail: 'lessor@example.invalid', lessorIndependenceConfirmed: true,
    financingProviderType: 'independent_financing_provider', relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.', paymentContinuationIndependentOfCarrier: true,
    tractorUnitId: 'tractor-id', tractorUnitNumber: 'T-1', tractorVin: 'TRACTORVIN1', tractorYearMakeModel: '2021 Tractor', tractorOdometerMiles: 100000,
    trailerUnitId: 'trailer-id', trailerUnitNumber: 'TR-1', trailerVin: 'TRAILERVIN1', trailerYearMakeModel: '2020 Trailer',
    downPaymentCents: 0, weeklyPaymentCents: 65000, paymentTermMonths: 24, paymentTermWeeks: 104, startupDeferralWeeks: 2,
    businessConfigurationSnapshot: { configVersionId: 'config-id', configVersion: 'v1', configHash: '0'.repeat(64), programCode: 'B_STANDARD', programLabel: 'Standard', contractorPercent: 77, grossPoolPercent: 23, weeklyTrailerRentCents: 35000, ordinaryTrailerTiresIncluded: true, tractorTiresIncluded: false },
    compensationProgramCode: 'B_STANDARD', contractorPercent: 77, carrierPercent: 23, weeklyTrailerRentCents: 35000, trailerRentalElection: true, trailerOwnerLessorLegalName: 'Synthetic Independent Trailer Leasing LLC', trailerOwnerLessorAddress: '200 Synthetic Trailer Way, Indianapolis IN', trailerOwnerLessorEmail: 'trailerlessor@example.invalid',
    insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: true, occupationalAccident: true, nonTruckingLiability: true },
    escrowReserveElections: { maintenanceReserve: true, tireReserve: false, securityEscrow: true },
    operationalElections: { fuelCardTollAdvances: false }, ancillaryServiceElections: [], applicableFees: [], noAdditionalFeesAttested: true,
    governingLaw: 'Illinois', jurisdiction: 'Illinois', contractualDeadlines: [{ key: 'payment_due', date: '2026-04-15', description: 'payment' },{ key: 'title_submission_deadline', date: '2028-04-15', description: 'title' },{ key: 'escrow_refund_deadline', date: '2028-05-15', description: 'refund' }],
    tractorColor: 'White',
    tractorPlateNumber: 'SYNTHETIC-PLATE-IL-000',
    tractorKnownDefectsSummary: 'none documented at delivery — see TP-LP-014 condition report',
    factoryWarrantyStatus: 'expired — no factory warranty remaining',
    extendedWarrantyCoverage: 'none',
    mileageLimitationTerms: 'none',
    firstSafetyComplianceEvidenceDueDate: '2026-06-30',
    possessionTransferDate: '2026-04-01',
    possessionTransferTimeOfDay: '09:00',
    possessionTransferLocation: 'Synthetic Lessor yard, Joliet IL',
    salesUseTaxAllocation: 'contractor',
    titleRegistrationFeeAllocation: 'contractor',
    heavyVehicleUseTaxAllocation: 'contractor',
    lumperCostAllocation: 'contractor_actual_documented_cost',
    fuelCostAllocation: 'contractor',
    iftaCostAllocation: 'contractor_actual_documented_cost',
    permitsPlatesCostAllocation: 'contractor_actual_documented_cost',
    ferriesScalesCostAllocation: 'contractor_actual_documented_cost',
    uccFilingResponsibility: 'Lessor files at Lessor expense; no filing-cost pass-through to Contractor',
    titleHoldingArrangement: 'title held by Contractor with lien noted in favor of Lessor',
    pmAInterval: 'every 10,000 miles',
    pmBInterval: 'every 25,000 miles',
    pmCInterval: 'every 12 months',
    brakesServiceInterval: 'inspected every PM-B service',
    tiresServiceInterval: 'inspected every PM-A service',
    alignmentServiceInterval: 'every 12 months or on documented tire-wear evidence',
    aftertreatmentDefServiceInterval: 'inspected every PM-B service',
    coolingSystemServiceInterval: 'inspected every PM-C service',
    fifthWheelServiceInterval: 'lubricated and inspected every PM-B service',
    lightsServiceInterval: 'inspected every PM-A service',
    mudflapsServiceInterval: 'inspected every PM-A service',
    maintenanceAccountUsableForSchedule: true,
    leasePaymentIncludesScheduleServices: false,
    illinoisTaxClassification: 'motor vehicles required to be registered in Illinois — lease tax generally inapplicable per the structural addendum analysis; semitrailer status documented for the trailer unit',
    equipmentPaymentMethodElection: 'direct_pay',
    equipmentPurchaseCharacterization: 'counsel_unresolved', ...overrides

  };
  if (base.transactionType === 'accelerated_lease_purchase' && !base.acceleratedOwnershipEconomics) {
    const cashPriceCents = base.downPaymentCents + base.weeklyPaymentCents * base.paymentTermWeeks;
    if (cashPriceCents % 5 !== 0) throw new Error('test fixture requires cash price divisible by 5 for exact canonical derivation');
    const basisCents = (cashPriceCents * 4) / 5;
    const economics = buildAcceleratedOwnershipEconomics({
      documentedVehiclePurchaseCostCents: basisCents,
      vehiclePurchaseEvidence: { evidenceType: 'purchase_invoice', evidenceDate: '2026-03-01', evidenceReference: 'SYNTHETIC-PURCHASE-INVOICE-0001', documentObjectId: 'synthetic-evidence-object-0001' },
      documentedReconditioningCostCents: 0,
      reconditioningEvidence: { evidenceType: 'reconditioning_invoice', evidenceDate: '2026-03-05', evidenceReference: 'SYNTHETIC-RECON-INVOICE-0001', documentObjectId: 'synthetic-evidence-object-0002' },
      valuationEvidence: { providerOrSource: 'Synthetic Valuation Service', valuationDate: '2026-03-02', valuationAmountCents: 6_700_000, documentObjectId: 'synthetic-evidence-object-0003' },
      downPaymentCents: base.downPaymentCents,
      weeklyPaymentCents: base.weeklyPaymentCents,
      paymentCount: base.paymentTermWeeks
    });
    base.acceleratedOwnershipEconomics = economics;
    base.purchasePriceCents = economics.cashPriceCents;
    base.residualAmountCents = 0;
    base.financingChargeCents = 0;
    base.nominalAnnualFinancingRatePercent = 0;
    base.purchaseOptionType = 'zero_full_amortization';
  } else if (base.transactionType === 'walkaway_lease' && !base.walkawayLeaseTerms) {
    base.walkawayLeaseTerms = buildWalkawayLeaseTerms({ weeklyWalkawayPaymentCents: base.weeklyPaymentCents, maximumLeaseTermYears: 3, maximumLeaseEndDate: base.endDate, downPaymentCents: base.downPaymentCents });
  }
  return base;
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
    expect(report.find((entry) => entry.line.includes('500–850'))?.classification).toBe('missing_transaction_input');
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
    for (const [transactionType, cents, wrongLabel] of [['accelerated_lease_purchase', 70000, 'walk-away lease payment: $700.00'], ['walkaway_lease', 84000, 'Accelerated ownership truck payment: $840.00']] as const) {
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
    expect(entries[0]?.classification).toBe('missing_transaction_input');
  });

  it('leaves no unresolved transaction-input brackets after rendering the genuine TP-LP-007 source section for both transaction types', () => {
    const sourceLine = '- Accelerated ownership truck payment: $[500–750] weekly per Equipment Schedule, or walk-away lease payment: $[500–850] weekly per Walk-Away Lease Option Addendum. The first two weekly truck payments are deferred, not waived, with no interest or penalty and are added to the end of the schedule only if the applicable independent equipment lessor approves in writing.';
    for (const transactionType of ['accelerated_lease_purchase', 'walkaway_lease'] as const) {
      const sections = populateTemplateSections([{ heading: 'Test', body: sourceLine }], payload({ transactionType, weeklyPaymentCents: transactionType === 'walkaway_lease' ? 82000 : 64000 }), 'settlement-deduction-chargeback-authorization');
      const unresolved = scanUnresolvedContractFields('settlement-deduction-chargeback-authorization', sections);
      expect(unresolved.filter((entry) => entry.classification === 'missing_transaction_input')).toEqual([]);
    }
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
