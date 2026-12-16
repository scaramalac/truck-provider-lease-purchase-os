import fs from 'node:fs';
import { validateContractTransactionPayload, type ContractTransactionPayload, CONTRACT_FIELD_DICTIONARY } from '../../lib/contracts/field-dictionary';
import { legalFactsFromContractPayload, selectApplicableContractDocuments } from '../../lib/contracts/document-selection';
import { populateTemplateSections, scanUnresolvedContractFields } from '../../lib/contracts/rendering';
import { resolveLegalChecklist, type LegalManifest } from '../../lib/legal-workflow/rules-engine';
import { calculateSettlement, SETTLEMENT_DEDUCTION_TYPES } from '../../lib/settlements';
import { equipmentFinancingModel } from '../../lib/finance/equipment-group';
import { allocateLevelPayment, purchaseScheduleSummary } from '../../lib/lifecycle';
import { DEFAULT_FINANCIAL_INPUTS } from '../../lib/finance/engine';

function basePayload(overrides: Partial<ContractTransactionPayload> = {}): ContractTransactionPayload {
  return {
    transactionType: 'accelerated_lease_purchase',
    effectiveDate: '2026-04-01',
    commencementDate: '2026-04-01',
    endDate: '2028-03-31',
    contractorLegalName: 'Synthetic Contractor One LLC',
    contractorEmail: 'contractor@example.invalid',
    contractorPhone: '(555) 010-0100',
    contractorStatus: 'active',
    carrierLegalName: 'Truck Provider LLC',
    carrierAddress: '601 N East St, Gardner, IL 60424',
    carrierEmail: 'info@truckprovider.com',
    carrierUsdot: 'SYNTHETIC-USDOT-000',
    carrierMc: 'SYNTHETIC-MC-000',
    lessorLegalName: 'Synthetic Independent Equipment Lessor LLC',
    lessorAddress: '100 Synthetic Lease Way, Joliet, IL 60435',
    lessorEmail: 'lessor@example.invalid',
    lessorIndependenceConfirmed: true,
    financingProviderType: 'independent_financing_provider',
    relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.',
    financingChargeCents: 2260100,
    nominalAnnualFinancingRatePercent: 43.5789,
    paymentContinuationIndependentOfCarrier: true,
    tractorUnitId: '00000000-0000-0000-0000-000000000101',
    tractorUnitNumber: 'T-101',
    tractorVin: 'SYNTHETICTRACTOR1',
    tractorYearMakeModel: '2021 Freightliner Cascadia',
    tractorOdometerMiles: 325000,
    trailerUnitId: '00000000-0000-0000-0000-000000000102',
    trailerUnitNumber: 'TR-101',
    trailerVin: 'SYNTHETICTRAILER1',
    trailerYearMakeModel: '2020 Utility Flatbed',
    purchasePriceCents: 4500000,
    downPaymentCents: 0,
    weeklyPaymentCents: 65000,
    paymentTermMonths: 24,
    paymentTermWeeks: 104,
    startupDeferralWeeks: 2,
    purchaseOptionType: 'ownership completion purchase option',
    residualAmountCents: 100,
    businessConfigurationSnapshot: {
      configVersionId: '00000000-0000-0000-0000-000000000201',
      configVersion: 'synthetic-test-config',
      configHash: '0'.repeat(64),
      programCode: 'B_STANDARD',
      programLabel: 'Standard rental',
      contractorPercent: 77,
      grossPoolPercent: 23,
      weeklyTrailerRentCents: 35000,
      ordinaryTrailerTiresIncluded: false,
      tractorTiresIncluded: false
    },
    compensationProgramCode: 'B_STANDARD',
    contractorPercent: 77,
    carrierPercent: 23,
    weeklyTrailerRentCents: 35000,
    trailerRentalElection: true,
    insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: true, occupationalAccident: true, nonTruckingLiability: true },
    escrowReserveElections: { maintenanceReserve: true, tireReserve: false, securityEscrow: true },
    operationalElections: { fuelCardTollAdvances: false },
    ancillaryServiceElections: [],
    applicableFees: [],
    noAdditionalFeesAttested: true,
    governingLaw: 'Illinois law, subject to mandatory federal law and non-waivable protections',
    jurisdiction: 'Illinois jurisdiction input pending counsel review',
    contractualDeadlines: [
      { key: 'payment_due', date: '2026-04-15', description: 'First regular weekly payment due after startup deferral' },
      { key: 'title_submission_deadline', date: '2028-04-15', description: 'Lessor-controlled title submission after cleared final payment' },
      { key: 'escrow_refund_deadline', date: '2028-05-15', description: 'Final escrow/refund accounting completion deadline' }
    ],
    equipmentPurchaseCharacterization: 'counsel_unresolved',
    ...overrides
  };
}

type SourceDocument = { slug: string; title: string; sections: { heading: string; body: string }[] };
const documents = (JSON.parse(fs.readFileSync('legal-package/documents-data.json', 'utf8')) as { documents: SourceDocument[] }).documents;
const manifest = JSON.parse(fs.readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8')) as LegalManifest;
const bySlug = new Map(documents.map((document) => [document.slug, document]));
const flatten = (sections: { heading: string; body: string }[]) => sections.map((section) => `${section.heading}\n${section.body}`).join('\n');
const lineContaining = (text: string, needle: string) => text.split(/\n/).find((line) => line.includes(needle)) ?? 'MISSING';
const render = (slug: string, payload: ContractTransactionPayload) => {
  const document = bySlug.get(slug);
  if (!document) throw new Error(`missing source document ${slug}`);
  return flatten(populateTemplateSections(document.sections, payload, slug));
};

const payload = basePayload();
console.log('FIN-1 validation errors for UI-default-style economics:', JSON.stringify(validateContractTransactionPayload(payload)));
const equipmentSchedule = render('equipment-schedule', payload);
console.log('FIN-1 TP-LP-005 fixed template line:', lineContaining(equipmentSchedule, 'Finance-charge equivalent:'));
console.log('FIN-1 TP-LP-005 purchase-option line:', lineContaining(equipmentSchedule, 'Purchase-option amount at completion:'));
console.log('FIN-1 TP-LP-005 generated control line:', lineContaining(equipmentSchedule, 'Financing disclosure input:'));
console.log('FIN-1 TP-LP-005 acquisition-cost line:', lineContaining(equipmentSchedule, 'Lessor acquisition cost:'));
console.log('MARKUP-1 contract field keys containing acquisition/markup/reconditioning:', JSON.stringify(CONTRACT_FIELD_DICTIONARY.map((field) => field.key).filter((key) => /acquisition|markup|recondition/i.test(key))));
const equipmentSource = bySlug.get('equipment-schedule')!;
const equipmentPopulatedSections = populateTemplateSections(equipmentSource.sections, payload, 'equipment-schedule');
const acquisitionUnresolved = scanUnresolvedContractFields('equipment-schedule', equipmentPopulatedSections).filter((entry) => entry.line.includes('Lessor acquisition cost:'));
console.log('MARKUP-2 acquisition unresolved classifications:', JSON.stringify(acquisitionUnresolved.map((entry) => entry.classification)));
console.log('MARKUP-2 acquisition blank classified as missing_transaction_input:', acquisitionUnresolved.some((entry) => entry.classification === 'missing_transaction_input'));
const purchaseFinancialDisclosure = render('equipment-purchase-financial-disclosure', payload);
console.log('FIN-1 TP-LP-032 fixed template line:', lineContaining(purchaseFinancialDisclosure, 'Stated interest or finance charge:'));
console.log('FIN-1 TP-LP-032 generated control line:', lineContaining(purchaseFinancialDisclosure, 'Financing disclosure input:'));

const walkawayPayload = basePayload({ transactionType: 'walkaway_lease' });
const walkawayAddendum = render('walk-away-lease-option-addendum', walkawayPayload);
const walkawayEquipmentSchedule = render('equipment-schedule', walkawayPayload);
const walkawayDriverDisclosure = render('driver-facing-total-cost-disclosure', walkawayPayload);
console.log('WALK-1 validation errors for UI-default economics with walkaway type:', JSON.stringify(validateContractTransactionPayload(walkawayPayload)));
console.log('WALK-1 walkaway control economics line:', lineContaining(walkawayAddendum, 'Purchase price:'));
console.log('WALK-1 fixed no-purchase-right template line:', lineContaining(walkawayAddendum, 'does not create ownership'));
console.log('WALK-1 rendered walkaway equipment/term line:', lineContaining(walkawayAddendum, 'Maximum lease term:'));
console.log('WALK-1 rendered equipment-schedule program-option line:', lineContaining(walkawayEquipmentSchedule, 'Program option selected:'));
console.log('WALK-1 rendered equipment-schedule purchase-option line:', lineContaining(walkawayEquipmentSchedule, 'Purchase-option amount at completion:'));
console.log('WALK-1 rendered driver disclosure purchase line:', lineContaining(walkawayDriverDisclosure, 'Purchase option:'));

const financingElectionArtifact = render('contractor-equipment-financing-election-acknowledgment', payload);
const relatedPartyAttachment = render('related-party-disclosure-attachment', payload);
console.log('REL-1 generated control financing-provider line:', lineContaining(financingElectionArtifact, 'Equipment financing provider input:'));
console.log('REL-1 TP-LP-040 option-A/B/C lines:', JSON.stringify(financingElectionArtifact.split(/\n/).filter((line) => line.includes('[ ] OPTION')).slice(0, 3)));
console.log('REL-1 TP-LP-040 related-party matrix reference line:', lineContaining(financingElectionArtifact, 'Related-party ownership/control matrix reference:'));
console.log('REL-1 TP-LP-048 mandatory row line:', lineContaining(relatedPartyAttachment, 'Row: entity or person legal name:'));
console.log('REL-1 transaction payload keys containing ownership/control/matrix/guarantee/independence:', JSON.stringify(Object.keys(payload).filter((key) => /ownership|control|matrix|guarantee|independence/i.test(key))));

const facts = legalFactsFromContractPayload(payload);
console.log('APPLY-1 derived generation facts:', JSON.stringify({ transactionType: payload.transactionType, walkawaySelected: facts.walkawaySelected, securityEscrowRequired: facts.securityEscrowRequired, optionalServiceSlugs: facts.optionalServiceSlugs, triggerEvents: facts.triggerEvents }));
const resolution = resolveLegalChecklist(manifest, facts);
for (const documentId of ['TP-LP-004','TP-LP-010','TP-LP-014','TP-LP-019','TP-LP-020','TP-LP-034','TP-LP-037']) {
  const item = resolution.documents.find((document) => document.documentId === documentId);
  console.log(`APPLY-1 ${documentId} resolution:`, JSON.stringify({ status: item?.applicabilityStatus, required: item?.requiredStatus, reason: item?.applicabilityReason }));
}
const selectedSlugs = selectApplicableContractDocuments(payload).map((document) => document.slug);
console.log('APPLY-1 generated-package inclusion:', JSON.stringify({
  walkawayAddendum: selectedSlugs.includes('walk-away-lease-option-addendum'),
  maintenanceReserveAgreement: selectedSlugs.includes('maintenance-reserve-agreement'),
  tireReserveAgreement: selectedSlugs.includes('tire-reserve-agreement'),
  securityEscrowAgreement: selectedSlugs.includes('security-escrow-agreement'),
  optionalServicesElectionDisclosure: selectedSlugs.includes('optional-services-election-disclosure'),
  equipmentDeliveryConditionReport: selectedSlugs.includes('equipment-delivery-condition-report'),
  finalSettlementStatement: selectedSlugs.includes('final-settlement-statement'),
  titleTransfer: selectedSlugs.includes('title-transfer-bill-sale-lien-release'),
  supplementalInsuranceDisclosure: selectedSlugs.includes('supplemental-insurance-participation-disclosure'),
  ancillaryTerms: selectedSlugs.includes('ancillary-tax-permit-maintenance-rental-terms')
}));
console.log('APPLY-1 selected contractor-package slug count:', selectedSlugs.length);
console.log('APPLY-1 selected contractor-package slugs:', JSON.stringify(selectedSlugs));
const unresolvedScan = selectedSlugs.map((slug) => {
  const document = bySlug.get(slug);
  if (!document) throw new Error(`selected document ${slug} missing from source data`);
  const sections = populateTemplateSections(document.sections, payload, slug);
  const entries = scanUnresolvedContractFields(slug, sections);
  return {
    slug,
    total: entries.length,
    missingTransactionInput: entries.filter((entry) => entry.classification === 'missing_transaction_input').length,
    intentionalFutureEvent: entries.filter((entry) => entry.classification === 'intentional_future_event').length,
    unresolvedLegalOrBusiness: entries.filter((entry) => entry.classification === 'unresolved_legal_or_business_decision').length,
    blockers: entries.filter((entry) => entry.classification === 'unresolved_legal_or_business_decision').map((entry) => entry.line)
  };
});
console.log('UNRESOLVED-1 selected-package scan totals:', JSON.stringify({
  documents: unresolvedScan.length,
  total: unresolvedScan.reduce((sum, row) => sum + row.total, 0),
  missingTransactionInput: unresolvedScan.reduce((sum, row) => sum + row.missingTransactionInput, 0),
  intentionalFutureEvent: unresolvedScan.reduce((sum, row) => sum + row.intentionalFutureEvent, 0),
  unresolvedLegalOrBusiness: unresolvedScan.reduce((sum, row) => sum + row.unresolvedLegalOrBusiness, 0)
}));
console.log('UNRESOLVED-1 blocker counts by document:', JSON.stringify(Object.fromEntries(unresolvedScan.filter((row) => row.unresolvedLegalOrBusiness > 0).map((row) => [row.slug, row.unresolvedLegalOrBusiness]))));
console.log('UNRESOLVED-1 first blocker lines:', JSON.stringify(unresolvedScan.flatMap((row) => row.blockers.slice(0, 2).map((line) => ({ slug: row.slug, line })) ).slice(0, 10)));

const trailerMismatchPayload = basePayload({ trailerRentalElection: false });
console.log('TRAILER-1 validation errors with B_STANDARD/$350 config but rental election false:', JSON.stringify(validateContractTransactionPayload(trailerMismatchPayload)));
const trailerMismatchDisclosure = render('trailer-program-selection-cost-disclosure', trailerMismatchPayload);
console.log('TRAILER-1 rendered program-control line:', lineContaining(trailerMismatchDisclosure, 'Compensation program:'));
console.log('TRAILER-1 rendered selected-program line:', lineContaining(trailerMismatchDisclosure, 'Selected program:'));
console.log('TRAILER-1 rendered zero-rent replacement present:', trailerMismatchDisclosure.includes('$0.00 (no trailer rental elected)'));

const indianaPayload = basePayload({ governingLaw: 'Indiana law input', jurisdiction: 'Indiana jurisdiction input' });
console.log('JUR-1 validation errors for Indiana jurisdiction input:', JSON.stringify(validateContractTransactionPayload(indianaPayload)));
const indianaResolution = resolveLegalChecklist(manifest, legalFactsFromContractPayload(indianaPayload));
const illinoisAddendum = indianaResolution.documents.find((document) => document.documentId === 'TP-LP-026');
console.log('JUR-1 TP-LP-026 resolution for Indiana input:', JSON.stringify({ status: illinoisAddendum?.applicabilityStatus, required: illinoisAddendum?.requiredStatus, reason: illinoisAddendum?.applicabilityReason }));

const ancillaryPayload = basePayload({
  ancillaryServiceElections: [{
    electionId: '00000000-0000-0000-0000-000000000301',
    priceVersionId: '00000000-0000-0000-0000-000000000302',
    serviceKey: 'eld_service',
    name: 'ELD service',
    category: 'compliance_permit',
    contractorPriceCents: 20000,
    billingFrequency: 'monthly'
  }]
});
const optionalServices = render('optional-services-election-disclosure', ancillaryPayload);
console.log('ANC-1 rendered control ancillary line:', lineContaining(optionalServices, 'Ancillary service elections:'));
console.log('ANC-1 exact pricing-version/hash artifact placeholder:', lineContaining(optionalServices, 'pricing-version reference'));
console.log('ANC-1 rendered artifact contains election id:', optionalServices.includes('00000000-0000-0000-0000-000000000301'));
console.log('ANC-1 rendered artifact contains price-version id:', optionalServices.includes('00000000-0000-0000-0000-000000000302'));


const supplementalInsurance = render('supplemental-insurance-participation-disclosure', payload);
console.log('INS-1 generated control insurance line:', lineContaining(supplementalInsurance, 'Insurance elections:'));
console.log('INS-1 policy-detail placeholder line:', lineContaining(supplementalInsurance, 'insurer legal name'));
console.log('INS-1 transaction payload keys containing insurer/policy/premium/deductible:', JSON.stringify(Object.keys(payload).filter((key) => /insurer|policy|premium|deductible/i.test(key))));
const insuranceCertificates = render('insurance-elections-certificates', payload);
console.log('INS-2 certificate physical-damage election line:', lineContaining(insuranceCertificates, '- Physical damage:'));
console.log('INS-2 certificate no-chargeable-without-facts line:', lineContaining(insuranceCertificates, 'No insurance amount is chargeable'));
const insuranceCertificateSource = bySlug.get('insurance-elections-certificates')!;
const insuranceCertificateEntries = scanUnresolvedContractFields('insurance-elections-certificates', populateTemplateSections(insuranceCertificateSource.sections, payload, 'insurance-elections-certificates'));
console.log('INS-2 physical-damage unresolved classifications:', JSON.stringify(insuranceCertificateEntries.filter((entry) => entry.line.includes('- Physical damage:')).map((entry) => entry.classification)));
console.log('INS-2 certificate artifact contains a policy number value:', /policy number/i.test(insuranceCertificates) && !/policy number, coverage type/i.test(insuranceCertificates));
const fuelAgreement = render('fuel-card-toll-advance-agreement', payload);
console.log('FUEL-1 transaction-detail template line:', lineContaining(fuelAgreement, 'settlement must show each transaction'));
console.log('FUEL-1 transaction payload keys containing pump/gallons/discount:', JSON.stringify(Object.keys(payload).filter((key) => /pump|gallon|discount|fuelTransaction/i.test(key))));
const maintenanceReserveAgreement = render('maintenance-reserve-agreement', payload);
console.log('RESERVE-ELECT-1 maintenance standard/optional election line:', lineContaining(maintenanceReserveAgreement, 'If the parties make it optional'));
console.log('TAX-1 settlement deduction type enum:', JSON.stringify(SETTLEMENT_DEDUCTION_TYPES));

const settlementInput = {
  grossLinehaulCents: 100000,
  accessorialPassThroughCents: 0,
  contractorPercent: 77,
  revenueProducingWorkAcceptedCompleted: true,
  tractorPaymentCents: 0,
  trailerRentalCents: 0,
  irpChargeCents: 0,
  eldChargeCents: 0,
  fuelAdministrationChargeCents: 0,
  insuranceChargeCents: 0,
  iftaAdministrationChargeCents: 0,
  supplementalInsuranceChargeCents: 0,
  authorizedDeductionCents: 90000,
  authorizedDeductionBasis: 'probe documented deduction basis',
  authorizedDeductionProtectionClass: 'carrier_controlled_market_driven' as const,
  maintenanceReserveContributionCents: 0,
  tireReserveContributionCents: 0,
  adjustmentCreditCents: 0,
  adjustmentDebitCents: 0,
  ancillaryServiceCharges: []
};
const settlement = calculateSettlement(settlementInput, 'compliance-probe');
console.log('FLOOR-1 protected-floor settlement calculation:', JSON.stringify({
  grossLinehaulCents: settlement.grossLinehaulCents,
  contractorCompensationCents: settlement.contractorCompensationCents,
  totalDeductionsCents: settlement.totalDeductionsCents,
  netSettlementCents: settlement.netSettlementCents,
  negativeSettlement: settlement.negativeSettlement,
  negativeHandling: settlement.negativeHandling,
  protectedFloorApplies: settlement.protectedFloorApplies,
  protectedFloorCents: settlement.protectedFloorCents,
  cashBeforeRecoupmentCents: settlement.cashBeforeRecoupmentCents,
  recoupmentCapCents: settlement.recoupmentCapCents,
  deferralsCreated: settlement.deferralsCreated,
  waterfallProof: settlement.waterfallProof.filter((row) => row.originalAmountCents > 0)
}));

const recoupmentSettlement = calculateSettlement({
  ...settlementInput,
  authorizedDeductionCents: 0,
  authorizedDeductionProtectionClass: undefined,
  priorFloorDeferrals: [{ deferralId: 'probe-prior-deferral', amountOutstandingCents: 30000 }]
}, 'compliance-probe-recoupment');
console.log('FLOOR-2 prior-deferral recoupment calculation:', JSON.stringify({
  cashBeforeRecoupmentCents: recoupmentSettlement.cashBeforeRecoupmentCents,
  protectedFloorCents: recoupmentSettlement.protectedFloorCents,
  recoupmentCapCents: recoupmentSettlement.recoupmentCapCents,
  recoupments: recoupmentSettlement.recoupments,
  netSettlementCents: recoupmentSettlement.netSettlementCents,
  recoupmentLines: recoupmentSettlement.lines.filter((line) => line.lineType === 'protected_floor_recoupment')
}));

for (const probe of [
  ['FLOOR-3 disputed-chargeback rejection', { ...settlementInput, authorizedDeductionCents: 500, authorizedDeductionProtectionClass: 'disputed_chargeback' as const }],
  ['SECURITY-1 prohibited-security-escrow rejection', { ...settlementInput, escrowContributionCents: 1000, escrowBasis: 'probe escrow basis' }]
] as const) {
  try {
    calculateSettlement(probe[1] as Parameters<typeof calculateSettlement>[0], 'compliance-probe-negative');
    console.log(`${probe[0]}: NO ERROR`);
  } catch (error) {
    console.log(`${probe[0]}:`, error instanceof Error ? error.message : String(error));
  }
}

const reserveSettlement = calculateSettlement({
  ...settlementInput,
  authorizedDeductionCents: 0,
  authorizedDeductionProtectionClass: undefined,
  maintenanceReserveContributionCents: 12345,
  maintenanceReserveBasis: 'probe reserve basis',
  tireReserveContributionCents: 6789,
  tireReserveBasis: 'probe reserve basis'
}, 'compliance-probe-reserve');
console.log('RESERVE-1 arbitrary reserve contribution result:', JSON.stringify({
  inputKeys: Object.keys(settlementInput).filter((key) => /mile|cap|rate/i.test(key)),
  lines: reserveSettlement.lines.filter((line) => ['maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution'].includes(line.lineType)),
  waterfallProof: reserveSettlement.waterfallProof.filter((row) => row.floorTreatment === 'reserve_skip_not_defer'),
  totalDeductionsCents: reserveSettlement.totalDeductionsCents,
  netSettlementCents: reserveSettlement.netSettlementCents
}));

const reserveSkipSettlement = calculateSettlement({
  ...settlementInput,
  authorizedDeductionCents: 0,
  authorizedDeductionProtectionClass: undefined,
  fuelAdministrationChargeCents: 70000,
  fuelAdministrationBasis: 'probe fuel authorization',
  maintenanceReserveContributionCents: 12345,
  maintenanceReserveBasis: 'probe reserve basis',
  tireReserveContributionCents: 6789,
  tireReserveBasis: 'probe reserve basis'
}, 'compliance-probe-reserve-skip');
console.log('RESERVE-2 reserve skip under protected floor:', JSON.stringify({
  waterfallProof: reserveSkipSettlement.waterfallProof.filter((row) => row.originalAmountCents > 0),
  deferralsCreated: reserveSkipSettlement.deferralsCreated,
  reserveLinesPresent: reserveSkipSettlement.lines.some((line) => line.lineType.includes('reserve_contribution')),
  netSettlementCents: reserveSkipSettlement.netSettlementCents
}));
const ancillaryFacts = legalFactsFromContractPayload(ancillaryPayload);
const ancillaryResolution = resolveLegalChecklist(manifest, ancillaryFacts);
const ancillaryTermsItem = ancillaryResolution.documents.find((document) => document.documentId === 'TP-LP-037');
console.log('ANC-1 TP-LP-037 resolution with ELD election:', JSON.stringify({ optionalServiceSlugs: ancillaryFacts.optionalServiceSlugs, status: ancillaryTermsItem?.applicabilityStatus, required: ancillaryTermsItem?.requiredStatus, reason: ancillaryTermsItem?.applicabilityReason }));
const ancillaryApplicabilityFor = (serviceKey: string) => {
  const probePayload = basePayload({
    insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false },
    ancillaryServiceElections: [{
      electionId: '00000000-0000-0000-0000-000000000301',
      priceVersionId: '00000000-0000-0000-0000-000000000302',
      serviceKey,
      name: serviceKey,
      category: 'compliance_permit',
      contractorPriceCents: 1,
      billingFrequency: 'weekly'
    }]
  });
  const probeResolution = resolveLegalChecklist(manifest, legalFactsFromContractPayload(probePayload));
  const terms = probeResolution.documents.find((document) => document.documentId === 'TP-LP-037');
  const supplemental = probeResolution.documents.find((document) => document.documentId === 'TP-LP-034');
  return { tpLp037: terms?.applicabilityStatus, tpLp034: supplemental?.applicabilityStatus };
};
console.log('ANC-2 applicability for representative ancillary services:', JSON.stringify(Object.fromEntries(['form_2290_filing','ny_hut_reporting','truck_maintenance_services','trailer_maintenance_services','oversize_overweight_permits','additional_equipment_rental','roadside_assistance'].map((serviceKey) => [serviceKey, ancillaryApplicabilityFor(serviceKey)]))));

const purchaseScheduleWithOption = {
  agreedEquipmentValueCents: 100000,
  initialPaymentCents: 0,
  weeklyPaymentCents: 1000,
  termWeeks: 100,
  deferredPaymentWeeks: 0,
  financingChargeCents: 0,
  purchaseOptionCents: 5000,
  residualObligationCents: 0
};
const purchaseAllocation = allocateLevelPayment(purchaseScheduleWithOption);
const purchasePayments = purchaseAllocation.map((row) => ({ amountCents: row.scheduledAmountCents, principalCents: row.principalCents, interestCents: row.financingChargeCents, feeCents: 0 }));
console.log('PURCH-1 nonzero purchase-option allocation/summary:', JSON.stringify({
  allocationRows: purchaseAllocation.length,
  allocatedTotalCents: purchaseAllocation.reduce((sum, row) => sum + row.scheduledAmountCents, 0),
  summaryAfterAllScheduledInstallments: purchaseScheduleSummary(purchaseScheduleWithOption, purchasePayments)
}));

const eightWeekDeferralPayload = basePayload({ startupDeferralWeeks: 8 });
console.log('STARTUP-1 validation errors for eight-week deferral:', JSON.stringify(validateContractTransactionPayload(eightWeekDeferralPayload)));
const eightWeekEquipmentSchedule = render('equipment-schedule', eightWeekDeferralPayload);
console.log('STARTUP-1 rendered equipment-schedule deferral control line:', lineContaining(eightWeekEquipmentSchedule, 'Startup deferral:'));
console.log('STARTUP-1 rendered equipment-schedule fixed-template deferral lines:', JSON.stringify(eightWeekEquipmentSchedule.split(/\n/).filter((line) => /first 8 weekly|first two weekly/.test(line))));

const financing = equipmentFinancingModel({
  ...DEFAULT_FINANCIAL_INPUTS,
  equipment_auction_purchase_price: 40600,
  equipment_reconditioning_repairs_cost: 1000,
  equipment_financing_down_payment: 0,
  equipment_financing_term_months: 12,
  equipment_financing_weekly_installment: 1000,
  equipment_financing_startup_deferral_weeks: 8,
  equipment_financing_residual_payment: 0,
  equipment_financing_interest_rate_percent: 0
});
for (const week of [1, 9, 45, 52]) {
  const row = financing.schedule.find((entry) => entry.week === week);
  console.log(`STARTUP-1 financing schedule week ${week}:`, JSON.stringify(row));
}
