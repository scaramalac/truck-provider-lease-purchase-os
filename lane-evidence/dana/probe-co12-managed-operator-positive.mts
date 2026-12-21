import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { PROGRAMS, calculateProgram, type ProgramKey } from '../../lib/finance/engine';
import { calculateAncillaryServiceEconomics, calculateAncillaryPortfolio, type AncillaryServiceModelInput } from '../../lib/finance/ancillary';
import { calculateSettlement } from '../../lib/settlements';
import { ancillaryTermsDisclosureHash, ancillaryTermsPayload, ancillaryTermsCanonicalJson, type AncillaryTermsSource } from '../../lib/ancillary/terms';
import { sha256Canonical } from '../../lib/canonical-json';

const passObject = (object: Record<string, unknown>) => Object.values(object).every((value) => value === true);
const throwsMatching = (fn: () => unknown, pattern: RegExp) => {
  try {
    fn();
    return false;
  } catch (error) {
    return pattern.test(error instanceof Error ? error.message : String(error));
  }
};

const programEntries = Object.entries(PROGRAMS) as Array<[ProgramKey, (typeof PROGRAMS)[ProgramKey]]>;
const hybridContract = fs.readFileSync('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', 'utf8');
const implementationPlan = fs.readFileSync('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md', 'utf8');
const legacyProgramBoundaryAndManagedOOAbsence = {
  exactLegacyProgramKeys: programEntries.map(([key]) => key).join(',') === 'contractor_owned,standard_rental,newer_rental,all_inclusive',
  noManagedOwnerOperatorProgramKey: programEntries.every(([key]) => !/managed|owner_operator|owner-operator/i.test(key)),
  legacyProgramsAre77Or70Only: programEntries.every(([, program]) => [77, 70].includes(program.contractorPercent)),
  no85To90ConfiguredProgram: programEntries.every(([, program]) => program.contractorPercent < 85 || program.contractorPercent > 90),
  hybridTermsAreConfigurableProposalsOnly: hybridContract.includes('Managed owner-operator commercial terms remain configurable proposals') && hybridContract.includes('must not hard-code unapproved term rates as approved canon'),
  managedOORequiresDocumentedArrangementEvidence: hybridContract.includes('Managed owner-operator arrangements require documented equipment/carrier arrangement evidence before activation'),
  implementationPlanAuthorizesNoImplementation: implementationPlan.includes('this plan authorizes no implementation by itself'),
  implementationPlanIsQueuedDesignSequence: implementationPlan.includes('queued design implementation sequence'),
  noActivationEvenIfComplete: implementationPlan.includes('Even complete implementation produces analytical/design readiness only'),
  managedOOImplementationIsFutureWork: implementationPlan.includes('PR G1-DOM-06') && implementationPlan.includes('managed owner-operator modeled economics use explicitly approved versioned terms only')
};
legacyProgramBoundaryAndManagedOOAbsence.pass = passObject(legacyProgramBoundaryAndManagedOOAbsence);

const baseSettlementInput = {
  grossLinehaulCents: 100_000,
  accessorialPassThroughCents: 999,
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
  authorizedDeductionCents: 0,
  maintenanceReserveContributionCents: 0,
  tireReserveContributionCents: 0,
  adjustmentCreditCents: 0,
  adjustmentDebitCents: 0,
  fuelAdministrationBasis: 'documented fuel authorization',
  insuranceBasis: 'documented insurance authorization',
  iftaAdministrationBasis: 'documented IFTA authorization',
  supplementalInsuranceBasis: 'documented supplemental insurance authorization',
  authorizedDeductionBasis: 'documented deduction authorization',
  maintenanceReserveBasis: 'documented maintenance reserve authorization',
  tireReserveBasis: 'documented tire reserve authorization',
  adjustmentCreditBasis: 'documented credit authorization',
  adjustmentDebitBasis: 'documented debit authorization'
};
const positiveSettlement = calculateSettlement(baseSettlementInput, 'co12-accessorial-proof');
const noLoadSettlement = calculateSettlement({ ...baseSettlementInput, revenueProducingWorkAcceptedCompleted: false, priorFloorDeferrals: [{ deferralId: 'deferral-no-load', amountOutstandingCents: 5000 }] }, 'co12-no-load-proof');
const settlementCompensationAccessorialDisputeAndNoLoadPrimitives = {
  linehaulCompensationExactIntegerCents: positiveSettlement.contractorCompensationCents - positiveSettlement.accessorialPassThroughCents === 77_000,
  accessorialPassedThroughAt100Percent: positiveSettlement.contractorCompensationCents === 77_999,
  deductionBasisRequired: throwsMatching(() => calculateSettlement({ ...baseSettlementInput, authorizedDeductionCents: 100, authorizedDeductionBasis: '' }, 'co12-missing-basis'), /requires documented contractual or legal basis/),
  disputedChargebackFrozen: throwsMatching(() => calculateSettlement({ ...baseSettlementInput, authorizedDeductionCents: 100, authorizedDeductionProtectionClass: 'disputed_chargeback' }, 'co12-dispute'), /disputed charge-backs remain frozen/),
  manualDebitRequiresProtectionClassification: throwsMatching(() => calculateSettlement({ ...baseSettlementInput, adjustmentDebitCents: 100 }, 'co12-classification'), /protection classification/),
  noLoadFloorAndRecoupmentDoNotApply: noLoadSettlement.protectedFloorApplies === false && noLoadSettlement.protectedFloorCents === 0 && noLoadSettlement.recoupmentTotalCents === 0 && noLoadSettlement.recoupments.length === 0,
  duplicateDeferralIdentityRejected: throwsMatching(() => calculateSettlement({ ...baseSettlementInput, priorFloorDeferrals: [{ deferralId: 'dup', amountOutstandingCents: 100 }, { deferralId: 'dup', amountOutstandingCents: 200 }] }, 'co12-duplicate-deferral'), /duplicate identities/),
  settlementArithmeticSelfReconciles: positiveSettlement.netSettlementCents === positiveSettlement.contractorCompensationCents - positiveSettlement.totalDeductionsCents + positiveSettlement.adjustmentCreditsCents
};
settlementCompensationAccessorialDisputeAndNoLoadPrimitives.pass = passObject(settlementCompensationAccessorialDisputeAndNoLoadPrimitives);

const partialDeferral = calculateSettlement({ ...baseSettlementInput, accessorialPassThroughCents: 0, tractorPaymentCents: 37_000, fuelAdministrationChargeCents: 10_000, trailerRentalCents: 25_000 }, 'co12-partial-deferral');
const reserveSkip = calculateSettlement({ ...baseSettlementInput, accessorialPassThroughCents: 0, grossLinehaulCents: 2_000, maintenanceReserveContributionCents: 1_500, tireReserveContributionCents: 1_400 }, 'co12-reserve-skip');
const correctionAndDeductionControlPrimitives = {
  exactProtectedFloorTenPercent: partialDeferral.protectedFloorCents === 10_000,
  partialTrailerDeferralExact: partialDeferral.waterfallProof.find((row) => row.lineType === 'trailer_rental')?.collectedAmountCents === 20_000 && partialDeferral.waterfallProof.find((row) => row.lineType === 'trailer_rental')?.deferredAmountCents === 5_000,
  deferralUsesMachineReadableIdentitySourceLineage: partialDeferral.deferralsCreated.length === 1 && partialDeferral.deferralsCreated[0]!.originSourceReference.endsWith(':trailer-rent') && partialDeferral.deferralsCreated[0]!.sourceReference.includes(':protected-floor-deferral'),
  reserveSkippedNotDeferredInLowCashWeek: reserveSkip.deferralsCreated.length === 0 && reserveSkip.waterfallProof.find((row) => row.lineType === 'maintenance_reserve_contribution')?.skippedAmountCents === 1_500,
  tractorPassThroughFailsClosedWhenFloorImpossible: throwsMatching(() => calculateSettlement({ ...baseSettlementInput, accessorialPassThroughCents: 0, fuelAdministrationChargeCents: 76_000, tractorPaymentCents: 1_000 }, 'co12-tractor-failclosed'), /preserving the protected floor/),
  waterfallProofConservesAmounts: partialDeferral.waterfallProof.length > 0 && partialDeferral.waterfallProof.every((row) => row.originalAmountCents === row.collectedAmountCents + row.deferredAmountCents + row.skippedAmountCents)
};
correctionAndDeductionControlPrimitives.pass = passObject(correctionAndDeductionControlPrimitives);

const syntheticCatalogService: AncillaryServiceModelInput = {
  key: 'synthetic_owner_visible_service',
  name: 'Synthetic owner-visible service',
  category: 'compliance_permit',
  fleetSize: 1,
  participationRatePercent: 100,
  eventsPerTruckPerYear: 12,
  contractorPriceCents: 3_000,
  actualCostCents: 1_000,
  billingFrequency: 'per_transaction',
  pricingMode: 'per_transaction',
  legalApprovalStatus: 'approved',
  responsibleEntityKey: 'truck_provider'
};
const economics = calculateAncillaryServiceEconomics(syntheticCatalogService);
const pendingEconomics = calculateAncillaryServiceEconomics({ ...syntheticCatalogService, legalApprovalStatus: 'pending' });
const portfolioFromInputs = calculateAncillaryPortfolio([
  syntheticCatalogService,
  { ...syntheticCatalogService, key: 'synthetic_equipment_entity_service', responsibleEntityKey: 'equipment_group' },
  { ...syntheticCatalogService, key: 'ifta_administration', alreadyIncludedInLegacyModel: true }
]);
const programWithService = calculateProgram('contractor_owned', { ancillary_service_catalog: [syntheticCatalogService] });
const passThroughOnly = calculateAncillaryServiceEconomics({
  ...syntheticCatalogService,
  key: 'synthetic_pass_through_only',
  contractorPriceCents: 0,
  pricingMode: 'pass_through_only',
  governmentFeeCents: 1_200,
  premiumReimbursementCents: 300,
  actualCostCents: 0
});
const incompatiblePricingRejected = throwsMatching(() => calculateAncillaryServiceEconomics({ ...syntheticCatalogService, key: 'bad_mode', pricingMode: 'fixed_selling_price', percentageMarkupPercent: 5 }), /incompatible pricing inputs/);
const belowPassThroughRejected = throwsMatching(() => calculateAncillaryServiceEconomics({ ...syntheticCatalogService, key: 'below_pass', contractorPriceCents: 1_000, governmentFeeCents: 900, premiumReimbursementCents: 200 }), /cannot be below government and premium pass-through/);
const ancillaryServiceCostVisibilityAndEntityControls = {
  exactMonthlyAndAnnualBillable: economics.monthlyBillableRevenueCents === 3_000 && economics.annualBillableRevenueCents === 36_000,
  exactApprovedNetContribution: economics.annualNetContributionCents === 24_000 && economics.approvedAnnualNetContributionCents === 24_000 && economics.unapprovedAnnualNetContributionCents === 0,
  pendingLegalApprovalSeparatesOpportunityFromApprovedEarnings: pendingEconomics.approvedAnnualNetContributionCents === 0 && pendingEconomics.unapprovedAnnualNetContributionCents === 24_000 && pendingEconomics.includedInModel === false,
  ownerModeledServiceCostVisibleInProgramOutput: programWithService.contractorModeledAncillaryServiceCostAnnual === 360,
  ownerNetAfterModeledAncillaryIsReducedExactly: programWithService.contractorModeledNetAfterModeledAncillaryBeforeTaxAnnual === programWithService.contractorModeledNetBeforeOtherDeductionsAndTaxAnnual - 360,
  entityAttributionSeparatesTruckProviderAndEquipmentGroup: portfolioFromInputs.annualNetContributionByEntityCents.truck_provider === 24_000 && portfolioFromInputs.annualNetContributionByEntityCents.equipment_group === 24_000,
  legacyServiceNotDoubleCounted: portfolioFromInputs.services.find((service) => service.key === 'ifta_administration')?.includedInModel === false && portfolioFromInputs.totalAnnualNetContributionCents === 48_000,
  passThroughOnlyHasNoCommercialProfit: passThroughOnly.annualPassThroughCents === 18_000 && passThroughOnly.annualCommercialRevenueCents === 0 && passThroughOnly.annualNetContributionCents === 0,
  incompatiblePricingModeRejected: incompatiblePricingRejected,
  contractorChargeBelowPassThroughRejected: belowPassThroughRejected
};
ancillaryServiceCostVisibilityAndEntityControls.pass = passObject(ancillaryServiceCostVisibilityAndEntityControls);

const terms: AncillaryTermsSource = {
  serviceId: '00000000-0000-4000-8000-000000000101',
  serviceKey: 'synthetic_owner_visible_service',
  name: 'Synthetic owner-visible service',
  category: 'compliance_permit',
  revenueClassification: 'service_revenue',
  description: 'Synthetic service terms for CO12 verification',
  thirdPartyProvider: null,
  inclusionKey: null,
  contractorDisplayPriceCents: '3000',
  contractorDisplayBillingFrequency: 'per transaction',
  contractorCancellationSummary: 'cancel before service event',
  priceVersionId: '00000000-0000-4000-8000-000000000102',
  version: '1',
  contractorPriceCents: '3000',
  billingFrequency: 'per_transaction',
  cancellationProrationMethod: 'none',
  termsSummary: 'synthetic effective-dated terms',
  effectiveFrom: '2026-01-01',
  effectiveTo: null,
  versionHash: 'synthetic-version-hash'
};
const hash = ancillaryTermsDisclosureHash(terms);
const reorderedHash = sha256Canonical({ priceVersion: ancillaryTermsPayload(terms).priceVersion, service: ancillaryTermsPayload(terms).service });
const mutatedHash = ancillaryTermsDisclosureHash({ ...terms, contractorPriceCents: '3001' });
const effectiveDatedDisclosureHashControls = {
  canonicalHashStableAcrossKeyOrder: hash === reorderedHash,
  hashUsesExactPayloadDigest: hash === sha256Canonical(ancillaryTermsPayload(terms)),
  materialPriceMutationDetected: mutatedHash !== hash,
  hashFormatSha256: /^[a-f0-9]{64}$/.test(hash),
  effectiveDatingIncludedInCanonicalPayload: ancillaryTermsCanonicalJson(terms).includes('2026-01-01'),
  cancellationTermsIncludedInCanonicalPayload: ancillaryTermsCanonicalJson(terms).includes('cancel before service event'),
  versionIdentityIncludedInCanonicalPayload: ancillaryTermsCanonicalJson(terms).includes('00000000-0000-4000-8000-000000000102')
};
effectiveDatedDisclosureHashControls.pass = passObject(effectiveDatedDisclosureHashControls);

const migration0053 = fs.readFileSync('db/migrations/0053_ancillary_revenue_optional_services.sql', 'utf8');
const migration0054 = fs.readFileSync('db/migrations/0054_ancillary_activation_approval_controls.sql', 'utf8');
const migration0192 = fs.readFileSync('db/migrations/0192_closed_election_financial_corrections.sql', 'utf8');
const migration0196 = fs.readFileSync('db/migrations/0196_immutable_financial_correction_evidence.sql', 'utf8');
const migration0198 = fs.readFileSync('db/migrations/0198_exact_financial_reversal_journals.sql', 'utf8');
const migration0201 = fs.readFileSync('db/migrations/0201_service_invalidation_charge_holds.sql', 'utf8');
const shopServiceAndCorrectionSchemaBoundary = {
  maintenanceOrdersHaveGeneratedGrossMargin: migration0053.includes('create table maintenance_service_orders') && migration0053.includes('gross_margin_percent numeric(8,4) generated always'),
  includedAgreementCannotCharge: migration0053.includes('check (covered_by_agreement = false or selling_price_cents = 0)'),
  maintenanceSourceReferenceDeduplicated: migration0053.includes('maintenance_order_source_reference_unique'),
  ancillaryInvoiceDeduplicatedPerOrganization: migration0053.includes('unique (organization_id, invoice_number)'),
  oneActiveServiceElectionConstraintExists: migration0053.includes('contractor_service_elections_one_active_service'),
  oneActiveInclusionConstraintExists: migration0053.includes('contractor_service_elections_one_active_inclusion'),
  ancillaryChargeSourceReferenceDeduplicated: migration0053.includes('ancillary_charge_source_reference_unique'),
  activationRequiresLegalEvidenceAndManagementApproval: migration0054.includes('ancillary_service_activation_requires_approval') && migration0054.includes('legal_evidence_document_id is not null') && migration0054.includes('management_approved_by is not null'),
  closedElectionsStillAllowFinancialCorrectionLifecycle: ['cancelled','disputed','reversed','refunded'].every((needle) => migration0192.includes(needle)) && migration0192.includes('Already-invoiced financial facts must remain correctable'),
  refundStatusRequiresImmutableCorrectionEvidence: migration0198.includes('refund status requires immutable refund correction evidence covering the refunded amount'),
  reversalStatusRequiresExactImmutableEvidence: migration0198.includes('reversal status requires exact immutable reversal correction evidence'),
  reopeningReversalMustExactlyInverseJournal: migration0198.includes('settlement reopening reversal journal must exactly inverse the original journal lines'),
  immutableCorrectionEvidenceMigrationPresent: migration0196.length > 1000 && migration0196.includes('immutable'),
  serviceInvalidationCreatesFinancialHolds: migration0201.includes('Service invalidation financial hold') && migration0201.includes("set status='disputed'")
};
shopServiceAndCorrectionSchemaBoundary.pass = passObject(shopServiceAndCorrectionSchemaBoundary);

const ancillaryTermsHtml = fs.readFileSync('legal-package/documents/ancillary-tax-permit-maintenance-rental-terms.html', 'utf8');
const trailerRentalHtml = fs.readFileSync('legal-package/documents/trailer-interchange-lease-addendum.html', 'utf8');
const totalCostDisclosureHtml = fs.readFileSync('legal-package/documents/driver-facing-total-cost-disclosure.html', 'utf8');
const compensationAccessorialHtml = fs.readFileSync('legal-package/documents/compensation-accessorial-addendum.html', 'utf8');
const operatingAgreementHtml = fs.readFileSync('legal-package/documents/independent-contractor-operating-agreement.html', 'utf8');
const adjacentContractTemplateBoundary = {
  ancillaryScheduleIsControlledNonExecutableDraft: ancillaryTermsHtml.includes('FINAL-FORM DOCUMENT PENDING LEGAL AND BUSINESS APPROVAL — NOT FOR SIGNATURE') && ancillaryTermsHtml.includes('draft controlled template') && ancillaryTermsHtml.includes('creates no binding obligation'),
  ancillaryScheduleRequiresAffirmativeElectionBeforeCharge: ancillaryTermsHtml.includes('no charge is valid without that signed affirmative election row'),
  includedMaintenanceCannotBeChargedAgain: ancillaryTermsHtml.includes('must not be charged again'),
  contractorMayUseQualifiedRepairVendor: ancillaryTermsHtml.includes('Contractor may use any qualified repair or inspection vendor'),
  rentalTermsRequireItemizedInventoryChargeDepositAndFinalAccounting: ancillaryTermsHtml.includes('Each rental requires inventory identification') && ancillaryTermsHtml.includes('itemize lawful damage deductions') && ancillaryTermsHtml.includes('complete final accounting'),
  regulatedCompensationRequiresApprovals: ancillaryTermsHtml.includes('Regulated compensation may be recognized only after required insurer, licensing, counsel, accounting, and management approvals'),
  correctionRefundReversalDisputeLifecycleDocumented: ancillaryTermsHtml.includes('Settlement Dispute Form') && ancillaryTermsHtml.includes('correction, reversal, refund, cancellation'),
  activationRestrictedUntilProfessionalApprovals: ancillaryTermsHtml.includes('not approved for signature, enrollment, settlement deduction, filing authority, fee activation, or compensation activation'),
  separateTrailerRentalTemplateExistsButNonExecutable: trailerRentalHtml.includes('Trailer Interchange or Trailer Rental Addendum') && trailerRentalHtml.includes('operative legal agreement') && trailerRentalHtml.includes('NOT FOR SIGNATURE'),
  ownerCostDisclosureIsItemizedAndIllustrative: totalCostDisclosureHtml.includes('Weekly fixed-cost disclosure') && totalCostDisclosureHtml.includes('Total fixed weekly cost before fuel and variable expenses') && totalCostDisclosureHtml.includes('Illustrative scenarios') && totalCostDisclosureHtml.includes('not promises'),
  accessorialsPassedThroughAt100PercentInTemplate: compensationAccessorialHtml.includes('accessorials are passed through at 100%'),
  rateVisibilitySeparatelyItemizesAccessorialsBeforeAcceptance: compensationAccessorialHtml.includes('Rate visibility before acceptance') && compensationAccessorialHtml.includes('separately itemized accessorial revenue'),
  protectedFloorOnlyWhenRevenueProducingWorkPositive: compensationAccessorialHtml.includes('accepts and completes revenue-producing work') && compensationAccessorialHtml.includes('minimum cash settlement distribution equal to 10%'),
  mileageMeasurementDisputeCorrectionDocumented: compensationAccessorialHtml.includes('dispute a mileage measurement within 30 days') && compensationAccessorialHtml.includes('corrected in the next reconciliation'),
  noForcedDispatchAndDeclineNoDeduction: operatingAgreementHtml.includes('Contractor may accept or decline any load') && operatingAgreementHtml.includes('Declining a load is not a default') && operatingAgreementHtml.includes('or a deduction'),
  operatingAgreementRequiresSeparatelyElectedPricedServices: operatingAgreementHtml.includes('Any Carrier-offered product or service must be separately elected and priced in writing')
};
adjacentContractTemplateBoundary.pass = passObject(adjacentContractTemplateBoundary);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure/static adjacent controls for LP settlement, ancillary services, contractor-visible modeled service cost, effective-dated disclosure hashes, and schema constraints; no managed owner-operator compensation model, M3 acceptance fixture, live database, browser, or legal/CPA approval certified',
  positiveControls: {
    legacyProgramBoundaryAndManagedOOAbsence,
    settlementCompensationAccessorialDisputeAndNoLoadPrimitives,
    correctionAndDeductionControlPrimitives,
    ancillaryServiceCostVisibilityAndEntityControls,
    effectiveDatedDisclosureHashControls,
    shopServiceAndCorrectionSchemaBoundary,
    adjacentContractTemplateBoundary
  },
  observations: {
    interpretationBoundary: 'These controls verify strong adjacent settlement and ancillary-service primitives. They do not implement or certify the CO12 managed owner-operator configurable 85-90 percent pay / 10-15 percent configurable retention model, canonical rate bases, M3-01 through M3-05 acceptance fixtures, owner-operator settlement acceptance tests, separate managed-OO trailer-rental/shop contracts, or counsel/CPA approval evidence.',
    exactCo12ObjectsNotCertifiedHere: [
      'managed owner-operator configurable compensation model',
      '85-90 percent illustrative owner-operator pay / 10-15 percent configurable carrier retention',
      'CO12 canonical rate bases',
      'M3-01 through M3-05 acceptance fixtures',
      'optional-service refusal scenario under managed owner-operator terms',
      'duplicate-deduction acceptance scenario under managed owner-operator terms',
      'managed owner-operator accessorial/dispute/no-load/correction acceptance matrix',
      'separate managed-OO trailer rental and shop contracts',
      'counsel and CPA approval before activation'
    ]
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);
fs.writeFileSync('lane-evidence/dana/probe-output/co12-managed-operator-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co12-managed-operator-positive.json', pass: result.pass }));
