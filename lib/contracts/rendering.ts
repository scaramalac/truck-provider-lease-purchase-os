import { createHash } from 'node:crypto';
import { payloadPaymentTermWeeks, payloadStartupDeferralWeeks, payloadWeeklyPaymentCents, type ContractTransactionPayload } from './field-dictionary';
import { renderSectionsPdf } from '@/lib/pdf-renderer';
import { createSimpleDocx } from './docx-writer';
import { exactLevelPaymentTotals } from '@/lib/lifecycle';

export type ContractSection = { heading: string; body: string };
export type UnresolvedFieldClassification = 'future_event_or_signature_completion' | 'counsel_or_business_decision_blocker' | 'pre_signing_material' | 'reference_only_nonoperative';
export type UnresolvedFieldReportEntry = {
  documentSlug: string;
  heading: string;
  line: string;
  classification: UnresolvedFieldClassification;
  reason: string;
};

export function sha256(value: string | Buffer) {
  return createHash('sha256').update(value).digest('hex');
}

export function money(cents: number) {
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function signedMoney(cents: number) {
  const sign = cents < 0 ? '-' : '';
  return `${sign}$${(Math.abs(cents) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export type ContractRenderingContext = {
  templateEvidenceBySlug?: Record<string, { version: string; htmlSha256: string }>;
};

function transactionEconomics(payload: ContractTransactionPayload) {
  const accelerated = payload.transactionType === 'accelerated_lease_purchase' ? true as const : false as const;
  const weeklyPaymentCents = payloadWeeklyPaymentCents(payload);
  const paymentCountOrMaximumWeeks = payloadPaymentTermWeeks(payload);
  const startupDeferralWeeks = payloadStartupDeferralWeeks(payload);
  if (accelerated) {
    const terms = payload.acceleratedOwnershipEconomics;
    if (!terms) throw new Error('accelerated ownership canonical economics object is required for rendering');
    const exactSchedule = exactLevelPaymentTotals({
      agreedEquipmentValueCents: terms.cashPriceCents,
      initialPaymentCents: terms.downPaymentCents,
      weeklyPaymentCents: terms.weeklyPaymentCents,
      termWeeks: terms.paymentCount,
      deferredPaymentWeeks: terms.startupDeferralWeeks,
      financingChargeCents: terms.financingChargeCents,
      purchaseOptionCents: terms.purchaseOptionAmountCents,
      residualObligationCents: terms.residualAmountCents
    });
    const financedBalanceCents = Math.max(0, terms.cashPriceCents - terms.downPaymentCents);
    const totalScheduledPaymentsCents = exactSchedule?.totalScheduledPaymentsCents ?? terms.scheduledPaymentTotalCents;
    const finalPaymentCents = exactSchedule?.finalPaymentCents ?? terms.weeklyPaymentCents;
    const levelPaymentCount = terms.paymentCount;
    const disclosedFeesCents = payload.applicableFees.reduce((sum, fee) => sum + fee.amountCents, 0);
    const totalCostToOwnCents = terms.downPaymentCents + totalScheduledPaymentsCents + terms.purchaseOptionAmountCents + disclosedFeesCents;
    const arithmeticExcessOverCashPriceCents = terms.downPaymentCents + totalScheduledPaymentsCents + terms.residualAmountCents - terms.cashPriceCents;
    const weeksToTenThousandPrincipal = terms.downPaymentCents >= 1_000_000 ? 0 : Math.ceil((1_000_000 - terms.downPaymentCents) / terms.weeklyPaymentCents);
    return { accelerated, terms, weeklyPaymentCents, paymentCountOrMaximumWeeks, startupDeferralWeeks, financedBalanceCents, totalScheduledPaymentsCents, finalPaymentCents, levelPaymentCount, disclosedFeesCents, totalCostToOwnCents, arithmeticExcessOverCashPriceCents, weeksToTenThousandPrincipal };
  }
  const terms = payload.walkawayLeaseTerms;
  if (!terms) throw new Error('walk-away canonical lease terms object is required for rendering');
  const totalScheduledPaymentsCents = terms.weeklyWalkawayPaymentCents * terms.maximumLeaseTermWeeks;
  return { accelerated, terms, weeklyPaymentCents, paymentCountOrMaximumWeeks, startupDeferralWeeks, financedBalanceCents: 0, totalScheduledPaymentsCents, finalPaymentCents: terms.weeklyWalkawayPaymentCents, levelPaymentCount: terms.maximumLeaseTermWeeks, disclosedFeesCents: payload.applicableFees.reduce((sum, fee) => sum + fee.amountCents, 0), totalCostToOwnCents: 0, arithmeticExcessOverCashPriceCents: 0, weeksToTenThousandPrincipal: 0 };
}

function acceleratedEconomicsOrThrow(payload: ContractTransactionPayload) {
  const economics = payload.acceleratedOwnershipEconomics;
  if (!economics) throw new Error('accelerated ownership canonical economics are required for this accelerated-track rendering field');
  return economics;
}

function walkawayTermsOrThrow(payload: ContractTransactionPayload) {
  const terms = payload.walkawayLeaseTerms;
  if (!terms) throw new Error('walk-away canonical lease terms are required for this walk-away rendering field');
  return terms;
}

function canonicalInitialPaymentCents(payload: ContractTransactionPayload) {
  return payload.transactionType === 'walkaway_lease'
    ? walkawayTermsOrThrow(payload).downPaymentCents
    : acceleratedEconomicsOrThrow(payload).downPaymentCents;
}

function canonicalCashPriceCents(payload: ContractTransactionPayload) {
  return acceleratedEconomicsOrThrow(payload).cashPriceCents;
}

function canonicalPurchaseOptionAmountCents(payload: ContractTransactionPayload) {
  return acceleratedEconomicsOrThrow(payload).purchaseOptionAmountCents;
}

function equipmentAcquisitionOrThrow(payload: ContractTransactionPayload) {
  const acquisition = payload.equipmentAcquisition;
  if (!acquisition) throw new Error('evidence-bound equipment acquisition snapshot is required for accelerated-track rendering');
  return acquisition;
}

function escapeHtml(value: string) {
  return value.replace(/&/g, () => '&amp;').replace(/</g, () => '&lt;').replace(/>/g, () => '&gt;').replace(/"/g, () => '&quot;');
}

function formatBoolean(value: boolean) {
  return value ? 'elected' : 'not elected';
}

function addDaysIso(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function weekdayName(isoDate: string) {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${isoDate}T00:00:00.000Z`));
}

function affirmativeServiceKeys(payload: ContractTransactionPayload) {
  return new Set(payload.ancillaryServiceElections.map((service) => service.serviceKey));
}

function ancillaryElectionLine(service: ContractTransactionPayload['ancillaryServiceElections'][number]) {
  const version = service.priceVersion ? `version ${service.priceVersion}` : 'version unavailable';
  const hash = service.versionHash ? ` hash ${service.versionHash}` : '';
  const provider = service.serviceProvider ?? service.responsibleLegalEntity ?? 'provider unavailable';
  const recipient = service.responsibleLegalEntity ?? provider;
  const cancellation = service.cancellationProrationMethod ?? 'cancellation terms unavailable';
  const effective = service.effectiveStart ?? service.effectiveFrom ?? 'effective date unavailable';
  return `${service.name} (${service.serviceKey}), ${money(service.contractorPriceCents)} ${service.billingFrequency}; affirmative election ${service.electionId}; exact pricing ${version}, price-version id ${service.priceVersionId}${hash}; provider/recipient ${provider}/${recipient}; cancellation ${cancellation}; effective ${effective}`;
}


type InsuranceCoverageType = NonNullable<ContractTransactionPayload['ancillaryServiceElections'][number]['insuranceCoverage']>['coverageType'];

function insuranceServices(payload: ContractTransactionPayload, coverageTypes: InsuranceCoverageType[]) {
  return payload.ancillaryServiceElections.filter((service) => service.insuranceCoverage && coverageTypes.includes(service.insuranceCoverage.coverageType));
}

function insuranceCoverageDescription(service: ContractTransactionPayload['ancillaryServiceElections'][number], payload: ContractTransactionPayload) {
  const coverage = service.insuranceCoverage!;
  return `${coverage.coverageType.replaceAll('_', ' ')} elected by affirmative election ${service.electionId}; insurer/service provider ${service.serviceProvider}; named insured ${payload.contractorLegalName}; policy/certificate ${coverage.policyNumber}; coverage limit ${money(coverage.coverageLimitCents)}; exact contractor cost ${money(service.contractorPriceCents)} weekly; insurer premium ${money(coverage.premiumCents)}; deductible ${money(coverage.deductibleCents)}; coverage effective ${coverage.effectiveFrom} through renewal/expiration ${coverage.renewalDate}; loss payee ${payload.lessorLegalName}; cancellation/proration rights ${service.cancellationProrationMethod}; certificate/licensing evidence document ${coverage.licensingEvidenceDocumentId}; pricing version ${service.priceVersion} hash ${service.versionHash}`;
}

function insuranceElectionLine(payload: ContractTransactionPayload, coverageTypes: InsuranceCoverageType[], label: string, declineText: string) {
  const services = insuranceServices(payload, coverageTypes);
  if (!services.length) return `${label}: declined — no affirmative signed election exists. Weekly cost: $0.00. Deductible: not applicable. ${declineText}`;
  return `${label}: elected. ${services.map((service) => insuranceCoverageDescription(service, payload)).join(' ')}`;
}

function insuranceExactCostSummary(payload: ContractTransactionPayload) {
  const elected = payload.ancillaryServiceElections.filter((service) => service.insuranceCoverage);
  if (!elected.length) return 'No contractor-elected physical damage, bobtail/non-trucking liability, occupational accident, or other supplemental coverage; exact contractor insurance cost $0.00 weekly, deductible not applicable, and cargo/auto liability included in Carrier margin is not duplicated as a contractor deduction.';
  return elected.map((service) => insuranceCoverageDescription(service, payload)).join(' ');
}


function completionFactsOrThrow(payload: ContractTransactionPayload) {
  const facts = payload.transactionCompletionFacts;
  if (!facts) throw new Error('evidence-bound transaction completion facts are required for rendering');
  return facts;
}

function costBearerLabel(value: 'contractor' | 'carrier' | 'not_applicable') {
  if (value === 'contractor') return 'Contractor';
  if (value === 'carrier') return 'Carrier';
  return 'not applicable — no such tax is imposed in the documented transaction structure';
}

function documentedCostAllocationLabel(value: 'contractor_actual_documented_cost' | 'contractor_actual_documented_cost_with_advance_approval' | 'carrier_absorbed') {
  if (value === 'carrier_absorbed') return 'Carrier-absorbed';
  return value === 'contractor_actual_documented_cost_with_advance_approval' ? 'Contractor actual documented cost with advance approval' : 'Contractor actual documented cost';
}

function paymentRoutingLabel(value: 'direct_payment' | 'authorized_settlement_pass_through') {
  return value === 'direct_payment' ? 'direct payment' : 'authorized settlement pass-through';
}

function revenueDefinitionLabel(value: 'linehaul_gross_plus_100pct_documented_accessorials' | 'linehaul_gross_only') {
  return value === 'linehaul_gross_plus_100pct_documented_accessorials' ? 'linehaul gross plus 100% documented accessorials' : 'linehaul gross only';
}

function trailerTypeLabel(facts: ContractTransactionPayload['transactionCompletionFacts']) {
  const trailer = facts.trailerProgram;
  return trailer.trailerType === 'other' ? trailer.trailerTypeOtherDescription ?? 'other' : trailer.trailerType.replaceAll('_', '-');
}

function trailerRentalTermLabel(facts: ContractTransactionPayload['transactionCompletionFacts']) {
  const trailer = facts.trailerProgram;
  return trailer.rentalTerm === 'week_to_week' ? 'week-to-week' : `fixed term ending ${trailer.fixedTermEndDate}`;
}

function insuranceWeeklyCostCents(payload: ContractTransactionPayload) {
  return payload.ancillaryServiceElections
    .filter((service) => service.insuranceCoverage && service.billingFrequency === 'weekly')
    .reduce((sum, service) => sum + service.contractorPriceCents, 0);
}

function selectedTrailerOption(payload: ContractTransactionPayload) {
  if (payload.compensationProgramCode === 'D_INCLUSIVE') return 'D';
  if (payload.compensationProgramCode === 'C_NEWER') return 'C';
  if (payload.compensationProgramCode === 'B_STANDARD') return 'B';
  return 'A';
}

function matrixEvidence(rows: ContractTransactionPayload['relatedPartyMatrix']['matrixRows'], key: keyof ContractTransactionPayload['relatedPartyMatrix']['matrixRows'][number]) {
  return rows.map((row) => `${row.entityOrPersonLegalName}: ${row[key]} Evidence: ${row.evidenceSource}, ${row.evidenceDate}, reference ${row.evidenceDocumentReference}`).join(' | ');
}

export function transactionControlSection(payload: ContractTransactionPayload): ContractSection {
  const serviceKeys = affirmativeServiceKeys(payload);
  const insuranceElections = {
    tractorPhysicalDamage: serviceKeys.has('tractor_physical_damage_insurance'),
    trailerPhysicalDamage: serviceKeys.has('trailer_physical_damage_insurance'),
    occupationalAccident: serviceKeys.has('occupational_accident_insurance'),
    nonTruckingLiability: serviceKeys.has('non_trucking_liability_insurance')
  };
  const fuelElected = serviceKeys.has('fuel_administration');
  const ancillary = payload.ancillaryServiceElections.length
    ? payload.ancillaryServiceElections.map(ancillaryElectionLine).join('; ')
    : 'none elected';
  const fees = payload.applicableFees.length
    ? payload.applicableFees.map((fee) => `${fee.name}: ${money(fee.amountCents)} — ${fee.responsibleLegalEntity}${fee.description ? ` — ${fee.description}` : ''}`).join('; ')
    : 'No additional fees attested by management input';
  const deadlines = payload.contractualDeadlines.map((deadline) => `${deadline.key}: ${deadline.date} — ${deadline.description}`).join('; ');
  const economics = transactionEconomics(payload);
  const acceleratedEconomics = payload.acceleratedOwnershipEconomics;
  const walkawayTerms = payload.walkawayLeaseTerms;
  const acquisition = payload.equipmentAcquisition;
  const acquisitionLine = economics.accelerated && acceleratedEconomics && acquisition
    ? `Documented acquisition economics: acquisition record ${acquisition.equipmentAcquisitionRecordId}; market valuation ${acquisition.marketValuationId}; documented vehicle purchase cost ${money(acquisition.documentedVehiclePurchaseCostCents)}; documented pre-sale reconditioning cost ${money(acquisition.documentedPreSaleReconditioningCostCents)}; documented acquisition-cost basis ${money(acquisition.documentedAcquisitionCostBasisCents)}; independent fair-market value/appraisal ${money(acquisition.fairMarketValueCents)} from ${acquisition.valuationSource} dated ${acquisition.valuationDate}; fixed program markup exactly 25% = ${money(acquisition.fixedProgramMarkupCents)}; canonical cash price ${money(acquisition.cashPriceCents)}. Evidence source: ${acquisition.auctionSource}; acquisition date ${acquisition.acquisitionDate}; valuation evidence ${acquisition.valuationEvidenceSummary}.`
    : null;
  const paymentLine = economics.accelerated && acceleratedEconomics
    ? `Canonical cash price: ${money(acceleratedEconomics.cashPriceCents)}. Voluntary initial principal credit: ${money(acceleratedEconomics.downPaymentCents)}. Financed principal balance: ${money(economics.financedBalanceCents)}. Weekly truck payment: ${money(acceleratedEconomics.weeklyPaymentCents)}. Maximum accelerated ownership term: ${payload.paymentTermMonths} months; exact zero-charge amortization requires ${acceleratedEconomics.paymentCount} payment(s): ${economics.levelPaymentCount} equal level payment(s) of ${money(acceleratedEconomics.weeklyPaymentCents)}; the final payment is the same cent-exact level amount. Startup deferral: exactly the first two weekly payments are deferred without interest or penalty and added to the end. Purchase option type: full-amortization ownership completion with no additional amount. Canonical economics SHA-256 ${acceleratedEconomics.canonicalJsonSha256}.`
    : walkawayTerms
      ? `Weekly walk-away lease payment: ${money(walkawayTerms.weeklyWalkawayPaymentCents)}. Maximum lease term: ${walkawayTerms.maximumLeaseTermYears} years (${walkawayTerms.maximumLeaseTermWeeks} weeks), ending no later than ${walkawayTerms.maximumLeaseEndDate}. Required initial payment: ${money(walkawayTerms.downPaymentCents)}. Startup deferral: exactly the first two weekly lease payments are deferred without interest or penalty and added to the end. This is rental-only walk-away lease economics, not ownership amortization. Canonical walk-away terms SHA-256 ${walkawayTerms.canonicalJsonSha256}.`
      : 'Canonical transaction economics object is missing; generation must fail validation.';
  const financingLine = economics.accelerated && acceleratedEconomics
    ? `Financing-cost canon: total financing charge ${money(acceleratedEconomics.financingChargeCents)}; nominal annual financing-rate input ${acceleratedEconomics.nominalAnnualFinancingRatePercent}%; implicit/effective financing-rate equivalent not applicable because no interest, finance charge, rent, or time-price differential accrues under zero-charge pure amortization. The only program financing return is the separately disclosed fixed exactly-25% equipment markup. Equipment payments may continue independently after carrier exit where legally feasible: ${payload.paymentContinuationIndependentOfCarrier ? 'yes' : 'no'}.`
    : 'Walk-away structure canon: no purchase right, no ownership equity, no purchase credit, and no separate purchase-option schedule exists in this transaction. Lease payments are rental-only and create no ownership amortization or title right. total financing charge $0.00; nominal annual financing-rate input 0%; no interest, finance charge, rent escalation, time-price differential, hidden residual, balloon, or acquisition markup is imposed as a financing cost in this rental-only structure. Equipment lease payments may continue independently after carrier exit where legally feasible: ' + (payload.paymentContinuationIndependentOfCarrier ? 'yes' : 'no') + '.';
  return {
    heading: 'Transaction-specific controlled terms',
    body: [
      'SYNTHETIC TRANSACTION PREPARATION ONLY — NOT FOR SIGNATURE — NOT EXECUTABLE — INDEPENDENT ATTORNEY APPROVAL REQUIRED.',
      `Transaction type: ${payload.transactionType}. Effective date: ${payload.effectiveDate}. Lease commencement: ${payload.commencementDate}. Scheduled end date: ${payload.endDate}.`,
      `Contractor: ${payload.contractorLegalName}; email ${payload.contractorEmail}; telephone ${payload.contractorPhone}; source status ${payload.contractorStatus}.`,
      `Carrier: ${payload.carrierLegalName}, ${payload.carrierAddress}; email ${payload.carrierEmail}; USDOT ${payload.carrierUsdot}; MC ${payload.carrierMc}.`,
      `Equipment financing provider derived from the contractor TP-LP-040 artifact: ${payload.financingElection.selectedProvider.legalName}, ${payload.financingElection.selectedProvider.address}; email ${payload.financingElection.selectedProvider.email}. Canonical selected structure: ${payload.financingElection.selectedStructure}. Legacy management enum, free-text summary, and independence checkbox are non-evidence and intentionally omitted from contractor election proof; Equipment Group LLC independence is never inferred.`,
      `TP-LP-040 contractor financing election artifact: ${payload.financingElection.artifactId}; version ${payload.financingElection.artifactVersion} sequence ${payload.financingElection.artifactSequence}; SHA-256 ${payload.financingElection.canonicalJsonSha256}; exactly-one selected structure ${payload.financingElection.selectedStructure}; elected at ${payload.financingElection.electedAt} using request key ${payload.financingElection.electionRequestKey}.`,
      `TP-LP-048 related-party matrix artifact: ${payload.relatedPartyMatrix.artifactId}; version ${payload.relatedPartyMatrix.artifactVersion} sequence ${payload.relatedPartyMatrix.artifactSequence}; SHA-256 ${payload.relatedPartyMatrix.canonicalJsonSha256}; rows ${payload.relatedPartyMatrix.matrixRows.length}; counsel review status ${payload.relatedPartyMatrix.counselReviewStatus}; incomplete facts remain execution-blocking.`,
      `Tractor: ${payload.tractorYearMakeModel}, unit ${payload.tractorUnitNumber}, VIN ${payload.tractorVin}, odometer ${payload.tractorOdometerMiles.toLocaleString('en-US')} miles.`,
      `Trailer: ${payload.trailerYearMakeModel}, unit ${payload.trailerUnitNumber}, VIN ${payload.trailerVin}.`,
      ...(acquisitionLine ? [acquisitionLine] : []),
      paymentLine,
      financingLine,
      economics.accelerated
        ? `Controlled arithmetic disclosure: exact total scheduled amortization payments ${money(economics.totalScheduledPaymentsCents)}; itemized applicable fees ${money(economics.disclosedFeesCents)}; total cost to own before tax/registration or later-event charges ${money(economics.totalCostToOwnCents)}; arithmetic excess over stated cash price before itemized fees ${signedMoney(economics.arithmeticExcessOverCashPriceCents)}. The final payment is the same level amount of ${money(economics.finalPaymentCents)}; no final-payment adjustment, hidden residual, balloon, finance charge, or remainder is created.`
        : `Controlled arithmetic disclosure: total scheduled walk-away lease payments ${money(economics.totalScheduledPaymentsCents)}; itemized applicable fees ${money(economics.disclosedFeesCents)}; no ownership amortization, purchase credit, finance charge, residual, or balloon is created by this rental-only payment stream.`,
      `Canonical applicability facts: version ${payload.applicabilityFacts.canonicalFactVersion}; SHA-256 ${payload.applicabilityFacts.canonicalJsonSha256}; optional-service evidence rows ${payload.applicabilityFacts.optionalServiceElectionEvidence.length}; lifecycle trigger events ${payload.applicabilityFacts.lifecycleEventKeys.length ? payload.applicabilityFacts.lifecycleEventKeys.join(',') : 'none'}.`,
      `Evidence-bound transaction completion facts: version ${payload.transactionCompletionFacts.completionFactsVersion}; SHA-256 ${payload.transactionCompletionFacts.canonicalJsonSha256}; condition evidence ${payload.transactionCompletionFacts.equipmentCondition.evidenceDocumentReference}; allocation evidence ${payload.transactionCompletionFacts.operatingCostAllocations.evidenceArtifactReference}; preventive-maintenance evidence ${payload.transactionCompletionFacts.preventiveMaintenanceSchedule.sourceEvidenceReference}; termination/dispute decision evidence ${payload.transactionCompletionFacts.terminationAndDisputeDecisions.decisionEvidenceReference} dated ${payload.transactionCompletionFacts.terminationAndDisputeDecisions.decisionDate}.`,
      `Compensation program: ${payload.compensationProgramCode}; contractor share ${payload.contractorPercent}%; carrier share ${payload.carrierPercent}%. Weekly trailer rent: ${money(payload.weeklyTrailerRentCents)}; trailer rental election: ${formatBoolean(payload.trailerRentalElection)}. Exact business configuration snapshot: ${payload.businessConfigurationSnapshot.programLabel} (${payload.businessConfigurationSnapshot.programCode}), configuration version ${payload.businessConfigurationSnapshot.configVersion}, hash ${payload.businessConfigurationSnapshot.configHash}, ordinary trailer tires included: ${formatBoolean(payload.businessConfigurationSnapshot.ordinaryTrailerTiresIncluded)}, tractor tires included: ${formatBoolean(payload.businessConfigurationSnapshot.tractorTiresIncluded)}.`,
      `Insurance elections derived only from affirmative service-election rows: tractor physical damage ${formatBoolean(insuranceElections.tractorPhysicalDamage)}; trailer physical damage ${formatBoolean(insuranceElections.trailerPhysicalDamage)}; occupational accident ${formatBoolean(insuranceElections.occupationalAccident)}; non-trucking liability ${formatBoolean(insuranceElections.nonTruckingLiability)}.`,
      `Canonical reserve applicability: maintenance reserve always-on at $0.12 per total mile; tire reserve always-on at $0.018 per total mile; security escrow NOT USED. Fuel-card/toll advances derived only from affirmative service-election rows: ${formatBoolean(fuelElected)}.`,
      `Ancillary service elections: ${ancillary}.`,
      `Applicable fees: ${fees}.`,
      `Governing law input: ${payload.governingLaw}. Jurisdiction/forum input: ${payload.jurisdiction}. Completed dispute-resolution terms are rendered only from the evidence-bound termination/dispute decision object. Equipment transaction characterization: COUNSEL_UNRESOLVED. Worker-classification, tax, financing-characterization, and enforceability decisions remain counsel-reviewed.`,
      `Contractual deadlines: ${deadlines}.`,
      'All blanks used for original signatures, initials, actual notices, actual delivery condition observations, or facts unavailable at preparation remain intentionally blank and must be completed only through a legally approved execution process.'
    ].join('\n')
  };
}


const COMMON_TRANSACTION_FIELD_KEYS = ['effectiveDate','contractorLegalName','tractorUnitNumber','tractorVin','trailerUnitNumber','trailerVin'];
export const DOCUMENT_FIELD_MAPPINGS: Record<string, string[]> = {
  'independent-contractor-operating-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'carrierUsdot','carrierMc','carrierLegalName','carrierAddress','carrierEmail'],
  'equipment-lease-part-376-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','lessorAddress','lessorEmail'],
  'lease-purchase-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'financingProviderType','relatedPartyRelationshipSummary','paymentContinuationIndependentOfCarrier','lessorLegalName','lessorAddress','lessorEmail','tractorYearMakeModel','tractorOdometerMiles','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermWeeks','startupDeferralWeeks','residualAmountCents','financingChargeCents','nominalAnnualFinancingRatePercent','equipmentAcquisition','acceleratedOwnershipEconomics','paymentTermMonths','governingLaw','applicabilityFacts'],
  'walk-away-lease-option-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','walkawayLeaseTerms','weeklyTrailerRentCents','tractorYearMakeModel','tractorOdometerMiles','applicabilityFacts'],
  'equipment-schedule': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts','equipmentAcquisition','acceleratedOwnershipEconomics','walkawayLeaseTerms','paymentTermMonths','applicabilityFacts'],
  'equipment-purchase-financial-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts','financingProviderType','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermWeeks','startupDeferralWeeks','residualAmountCents','financingChargeCents','nominalAnnualFinancingRatePercent','equipmentAcquisition','acceleratedOwnershipEconomics','paymentTermMonths','contractualDeadlines','applicabilityFacts'],
  'equipment-purchase-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','relatedPartyRelationshipSummary','equipmentAcquisition','acceleratedOwnershipEconomics','paymentTermMonths','paymentContinuationIndependentOfCarrier','applicabilityFacts'],
  'equipment-financing-cost-payment-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','equipmentAcquisition','acceleratedOwnershipEconomics','paymentTermMonths','applicabilityFacts'],
  'contractor-equipment-financing-election-acknowledgment': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','relatedPartyRelationshipSummary','financingElection','relatedPartyMatrix','paymentContinuationIndependentOfCarrier'],
  'equipment-default-cure-repossession-disposition-procedure': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','acceleratedOwnershipEconomics','contractualDeadlines'],
  'driver-facing-total-cost-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts','acceleratedOwnershipEconomics','walkawayLeaseTerms','paymentTermMonths','applicabilityFacts'],
  'trailer-interchange-lease-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts','weeklyTrailerRentCents','trailerRentalElection'],
  'trailer-program-selection-cost-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'compensationProgramCode','contractorPercent','weeklyTrailerRentCents','trailerRentalElection'],
  'compensation-accessorial-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts','compensationProgramCode','contractorPercent','carrierPercent'],
  'settlement-deduction-chargeback-authorization': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts','acceleratedOwnershipEconomics','walkawayLeaseTerms','weeklyTrailerRentCents'],
  'security-interest-ucc-authorization': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts','lessorLegalName','lessorAddress','lessorEmail','acceleratedOwnershipEconomics'],
  'title-transfer-bill-sale-lien-release': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','acceleratedOwnershipEconomics','contractualDeadlines'],
  'illinois-compliance-structural-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts'],
  'preventive-maintenance-schedule': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts'],
  'part-376-schedule-a-operating-cost-allocation': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts','compensationProgramCode','contractorPercent'],
  'equipment-group-tri-party-lease-consent': [...COMMON_TRANSACTION_FIELD_KEYS,'transactionCompletionFacts','lessorLegalName','lessorAddress','lessorEmail','carrierLegalName','relatedPartyMatrix'],
  'related-party-disclosure-attachment': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','relatedPartyMatrix','financingElection'],
  'insurance-elections-certificates': [...COMMON_TRANSACTION_FIELD_KEYS,'ancillaryElectionEvidence','applicabilityFacts'],
  'supplemental-insurance-participation-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'ancillaryElectionEvidence','applicabilityFacts'],
  'maintenance-reserve-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'applicabilityFacts'],
  'tire-reserve-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'applicabilityFacts'],
  'security-escrow-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'applicabilityFacts','contractualDeadlines'],
  'fuel-card-toll-advance-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'ancillaryElectionEvidence','applicabilityFacts'],
  'optional-services-election-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'ancillaryServiceElections'],
  'ancillary-tax-permit-maintenance-rental-terms': [...COMMON_TRANSACTION_FIELD_KEYS,'ancillaryServiceElections','applicableFees'],
  'ifta-administration-service-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'ancillaryServiceElections']
};

type StructuredReplacement = {
  id: string;
  fieldKeys: string[];
  pattern: RegExp;
  appliesTo?: string[];
  render: (payload: ContractTransactionPayload) => string;
};

const equipmentIdentity = (payload: ContractTransactionPayload) => `tractor ${payload.tractorUnitNumber} / VIN ${payload.tractorVin}; trailer ${payload.trailerUnitNumber} / VIN ${payload.trailerVin}`;
const lessorIdentity = (payload: ContractTransactionPayload) => `${payload.lessorLegalName}, ${payload.lessorAddress}, ${payload.lessorEmail}`;

const STRUCTURED_LINE_REPLACEMENTS: StructuredReplacement[] = [
  { id: 'header.effective_date', fieldKeys: ['effectiveDate'], pattern: /^Effective date:\s*BUSINESS INPUT REQUIRED\s*$/i, render: (payload) => `Effective date: ${payload.effectiveDate}` },
  { id: 'header.equipment_identity', fieldKeys: ['tractorUnitNumber','tractorVin','trailerUnitNumber','trailerVin'], pattern: /^Equipment or unit number, if applicable:\s*BUSINESS INPUT REQUIRED\s*$/i, render: (payload) => `Equipment or unit number, if applicable: ${equipmentIdentity(payload)}` },
  { id: 'header.contractor_legal_name', fieldKeys: ['contractorLegalName'], pattern: /^Contractor legal name:\s*BUSINESS INPUT REQUIRED\s*$/i, render: (payload) => `Contractor legal name: ${payload.contractorLegalName}` },
  { id: 'signature.equipment_account_identity', fieldKeys: ['tractorUnitNumber','trailerUnitNumber'], pattern: /^Equipment\/account number:\s*\[____\]\s*$/i, render: (payload) => `Equipment/account number: tractor ${payload.tractorUnitNumber}; trailer ${payload.trailerUnitNumber}` },
  { id: 'lessor.legal_name', fieldKeys: ['lessorLegalName'], pattern: /^Equipment lessor legal name:\s*BUSINESS INPUT REQUIRED.*$/i, render: (payload) => `Equipment lessor legal name: ${payload.lessorLegalName}` },
  { id: 'lessor.address', fieldKeys: ['lessorAddress'], pattern: /^Equipment lessor address:\s*BUSINESS INPUT REQUIRED\s*$/i, render: (payload) => `Equipment lessor address: ${payload.lessorAddress}` },
  { id: 'lessor.email', fieldKeys: ['lessorEmail'], pattern: /^Equipment lessor email:\s*BUSINESS INPUT REQUIRED\s*$/i, render: (payload) => `Equipment lessor email: ${payload.lessorEmail}` },
  { id: 'financing_provider.legal_name', fieldKeys: ['lessorLegalName'], pattern: /^Equipment financing provider legal name:\s*BUSINESS INPUT REQUIRED\s*$/i, render: (payload) => `Equipment financing provider legal name: ${payload.lessorLegalName}` },
  { id: 'related_party.matrix_reference', fieldKeys: ['relatedPartyRelationshipSummary'], pattern: /^Related-party ownership\/control matrix reference:\s*BUSINESS INPUT REQUIRED\s*$/i, render: (payload) => `Related-party ownership/control matrix reference: ${payload.relatedPartyRelationshipSummary}` },
  { id: 'lessor.notice_address', fieldKeys: ['lessorAddress','lessorEmail'], pattern: /^Lessor notice address:\s*BUSINESS INPUT REQUIRED.*$/i, render: (payload) => `Lessor notice address: ${payload.lessorAddress}; email: ${payload.lessorEmail}` }
];

const STRUCTURED_BODY_REPLACEMENTS: StructuredReplacement[] = [
  { id: 'contractor.legal_name_token', fieldKeys: ['contractorLegalName'], pattern: /\[CONTRACTOR LEGAL NAME\]/g, render: (payload) => payload.contractorLegalName },
  { id: 'lessor.identity_full_input', fieldKeys: ['lessorLegalName','lessorAddress','lessorEmail'], pattern: /BUSINESS INPUT REQUIRED — contractor-selected equipment lessor legal name, address, and email/g, render: lessorIdentity },
  { id: 'lessor.identity_legal_input', fieldKeys: ['lessorLegalName','lessorAddress','lessorEmail'], pattern: /BUSINESS INPUT REQUIRED — legal name, address, and email/g, render: lessorIdentity },
  { id: 'lessor.independent_name', fieldKeys: ['lessorLegalName'], pattern: /BUSINESS INPUT REQUIRED — contractor-selected genuinely independent (?:equipment )?(?:lessor|trailer owner\/lessor)(?:;[^\n]*)?/g, render: (payload) => payload.lessorLegalName },
  { id: 'lessor.independent_address_email', fieldKeys: ['lessorAddress','lessorEmail'], pattern: /BUSINESS INPUT REQUIRED — contractor-selected independent lessor address; email: BUSINESS INPUT REQUIRED/g, render: (payload) => `${payload.lessorAddress}; email: ${payload.lessorEmail}` },
  { id: 'lessor.independent_name_notice', fieldKeys: ['lessorLegalName'], pattern: /BUSINESS INPUT REQUIRED — contractor-selected independent lessor;[^\n]*/g, render: (payload) => payload.lessorLegalName },
  { id: 'lessor.independence_unverified_name', fieldKeys: ['lessorLegalName'], pattern: /BUSINESS INPUT REQUIRED — do not assume Equipment Group LLC or any other lessor is independent;[^\n]*/g, render: (payload) => payload.lessorLegalName },
  { id: 'lessor.financing_provider_full_input', fieldKeys: ['lessorLegalName','lessorAddress','lessorEmail'], pattern: /Equipment lessor\/financing provider legal name, address, and email: BUSINESS INPUT REQUIRED[^\n]*/g, render: (payload) => `Equipment lessor/financing provider legal name, address, and email: ${payload.lessorLegalName}, ${payload.lessorAddress}, ${payload.lessorEmail}` },
  { id: 'carrier.usdot_mc', fieldKeys: ['carrierUsdot','carrierMc'], pattern: /operating under USDOT \[____\] and MC \[____\]/g, render: (payload) => `operating under USDOT ${payload.carrierUsdot} and MC ${payload.carrierMc}` },
  { id: 'equipment.tractor_identity', fieldKeys: ['tractorYearMakeModel','tractorVin','tractorOdometerMiles'], pattern: /\[year\/make\/model\], VIN \[____\], odometer \[____\]/g, render: (payload) => `${payload.tractorYearMakeModel}, VIN ${payload.tractorVin}, odometer ${payload.tractorOdometerMiles.toLocaleString('en-US')}` },
  { id: 'financing.purchase_price_range', fieldKeys: ['purchasePriceCents'], pattern: /\$\[30,000–70,000\]|\[30,000–70,000\]/g, render: (payload) => payload.transactionType === 'accelerated_lease_purchase' ? money(canonicalCashPriceCents(payload)) : 'not applicable — walk-away lease is rental-only and creates no purchase price or ownership amortization' },
  { id: 'financing.payment_term_long', fieldKeys: ['paymentTermMonths'], pattern: /\[12 months \/ 18 months \/ 24 months \/ 30 months \/ 36 months\]|\[12 months \/ 18 months \/ 24 months \/ 30 months\]|\[12 \/ 18 \/ 24 \/ 30 \/ 36\]|\[12 \/ 18 \/ 24 \/ 30\]|\[12\/18\/24\/30\/36\]|\[12\/18\/24\/30\]/g, render: (payload) => `${payload.paymentTermMonths}` },
  { id: 'financing.weekly_payment_dual_track', fieldKeys: ['weeklyPaymentCents','transactionType'], pattern: /accelerated ownership track \$\[500–750\] or walk-away lease track \$\[500–850\]/g, render: (payload) => `${money(payloadWeeklyPaymentCents(payload))} — ${payload.transactionType === 'walkaway_lease' ? 'walk-away lease track' : 'accelerated ownership track'} selected` },
  { id: 'financing.weekly_payment_dual_track_authorization', fieldKeys: ['weeklyPaymentCents','transactionType'], pattern: /Accelerated ownership truck payment: \$\[500–750\] weekly per Equipment Schedule, or walk-away lease payment: \$\[500–850\] weekly per Walk-Away Lease Option Addendum/g, render: (payload) => payload.transactionType === 'walkaway_lease' ? `Walk-away lease payment: ${money(payloadWeeklyPaymentCents(payload))} weekly per Walk-Away Lease Option Addendum` : `Accelerated ownership truck payment: ${money(payloadWeeklyPaymentCents(payload))} weekly per Equipment Schedule` },
  { id: 'financing.weekly_payment_range', fieldKeys: ['weeklyPaymentCents'], pattern: /\$\[500–750\]|\[500–750\]|\$\[500–850 modeled range\]|\[500–850 modeled range\]|\$\[500–850\]|\[500–850\]|\$\[750–850 modeled range\]|\[750–850 modeled range\]|\$\[750–850\]|\[750–850\]/g, render: (payload) => money(payloadWeeklyPaymentCents(payload)) },
  { id: 'trailer.weekly_rent', fieldKeys: ['weeklyTrailerRentCents'], pattern: /\$\[350 standard \/ 400 newer\]|\$\[350 standard used flatbed \/ 400 newer-model trailer\]/g, render: (payload) => payload.trailerRentalElection ? money(payload.weeklyTrailerRentCents) : '$0.00 (no trailer rental elected)' },
  { id: 'compensation.selected_program_percent', fieldKeys: ['contractorPercent','compensationProgramCode'], pattern: /\[77% under Option A\/B\/C \/ 70% under Option D \/ other approved written rate ____\]/g, render: (payload) => `${payload.contractorPercent}% under selected program ${payload.compensationProgramCode}` },
  { id: 'program.selected_option', fieldKeys: ['compensationProgramCode'], pattern: /\[A contractor-owned trailer \/ B standard trailer rental \/ C newer-model trailer rental \/ D all-inclusive trailer program\]/g, render: (payload) => `${payload.compensationProgramCode} — ${payload.businessConfigurationSnapshot.programLabel}` }
];

function applyStructuredReplacements(line: string, payload: ContractTransactionPayload, replacements: StructuredReplacement[], documentSlug: string) {
  let result = line;
  for (const replacement of replacements) {
    if (replacement.appliesTo && !replacement.appliesTo.includes(documentSlug)) continue;
    result = result.replace(replacement.pattern, () => replacement.render(payload));
  }
  return result;
}

function populateKnownFinancialDisclosureLine(line: string, payload: ContractTransactionPayload) {
  if (!/^Truck value:/i.test(line)) return line;
  return line
    .replace('Purchase option: $[____]', () => `Purchase option: ${money(canonicalPurchaseOptionAmountCents(payload))}`)
    .replace('Required down payment: $0', () => `Required down payment: ${money(canonicalInitialPaymentCents(payload))}`);
}

function populateOpeningBalanceLine(line: string, payload: ContractTransactionPayload) {
  if (!/^Opening remaining purchase balance:/i.test(line)) return line;
  return line.replace('Opening remaining purchase balance: $[____]', () => `Opening remaining purchase balance: ${money(canonicalCashPriceCents(payload) - canonicalInitialPaymentCents(payload))}`);
}

function populateDocumentSpecificFinancialLine(line: string, payload: ContractTransactionPayload, documentSlug: string) {
  const economics = transactionEconomics(payload);
  let result = line;
  if (documentSlug === 'equipment-purchase-financial-disclosure') {
    if (/^Equipment year\/make\/model:/i.test(result)) {
      result = result
        .replace('Equipment year/make/model: [____]', () => `Equipment year/make/model: ${payload.tractorYearMakeModel}`)
        .replace('VIN: [____]', () => `VIN: ${payload.tractorVin}`)
        .replace('Unit number: [____]', () => `Unit number: ${payload.tractorUnitNumber}`)
        .replace('Odometer: [____]', () => `Odometer: ${payload.tractorOdometerMiles.toLocaleString('en-US')}`)
        .replace('[CONTRACTOR-SELECTED INDEPENDENT EQUIPMENT LESSOR/SECURED PARTY]', () => `${payload.lessorLegalName}, ${payload.lessorAddress}`)
        .replace('Contractor legal name: [____]', () => `Contractor legal name: ${payload.contractorLegalName}`);
    }
    if (/^Stated cash price or agreed equipment value:/i.test(result)) {
      const acquisition = equipmentAcquisitionOrThrow(payload);
      result = `Stated cash price or agreed equipment value: ${money(canonicalCashPriceCents(payload))}. Independent valuation/appraisal source, date, and amount: ${acquisition.valuationSource}, ${acquisition.valuationDate}, ${money(acquisition.fairMarketValueCents)}. Lessor acquisition cost, if required for review: ${money(acquisition.documentedAcquisitionCostBasisCents)} — documented vehicle purchase cost ${money(acquisition.documentedVehiclePurchaseCostCents)} plus documented pre-sale reconditioning cost ${money(acquisition.documentedPreSaleReconditioningCostCents)}. Documented reconditioning cost included in price: ${money(acquisition.documentedPreSaleReconditioningCostCents)}. Fixed program markup: exactly 25 percent = ${money(acquisition.fixedProgramMarkupCents)}. The agreed cash price equals documented acquisition cost plus the itemized markup of exactly 25 percent over documented acquisition cost. Evidence: acquisition record ${acquisition.equipmentAcquisitionRecordId}; market valuation ${acquisition.marketValuationId}; source ${acquisition.auctionSource}; acquisition date ${acquisition.acquisitionDate}; valuation evidence ${acquisition.valuationEvidenceSummary}.`;
    }
    if (/^(Initial required payment:|Down payment:)/i.test(result)) {
      const firstPaymentDate = addDaysIso(payload.commencementDate, 21);
      const lastPaymentDate = addDaysIso(payload.commencementDate, (payloadPaymentTermWeeks(payload) + payloadStartupDeferralWeeks(payload)) * 7);
      result = result
        .replace('Down payment: $[____ configurable; zero is the program baseline]', () => `Down payment: ${money(canonicalInitialPaymentCents(payload))}`)
        .replace('Weekly payment: $[____]', () => `Weekly payment: ${money(payloadWeeklyPaymentCents(payload))}`)
        .replace('Number of scheduled weekly payments: [____]', () => `Number of scheduled weekly payments: ${payloadPaymentTermWeeks(payload)} — ${economics.levelPaymentCount} equal level payment(s) of ${money(payloadWeeklyPaymentCents(payload))}; the final payment is the same cent-exact level amount`)
        .replace('Payment due day: [____]', () => `Payment due day: ${weekdayName(firstPaymentDate)}`)
        .replace('First payment date: [____]', () => `First payment date: ${firstPaymentDate}`)
        .replace('Last scheduled payment date: [____]', () => `Last scheduled payment date: ${lastPaymentDate}`)
        .replace(/The first two weekly payments of \$\[____\] each/, () => `The first two weekly payments of ${money(payloadWeeklyPaymentCents(payload))} each`)
        .replace('Total of all scheduled payments, including deferred payments: $[____]', () => `Total of all scheduled payments, including deferred payments: ${money(economics.totalScheduledPaymentsCents)}`);
    }
    if (/^Stated interest or finance charge/i.test(result)) {
      result = result
        .replace('Total finance-charge equivalent: $[____]', () => 'Total finance-charge equivalent: $0.00 — fixed program term; the only program financing return is the separately disclosed fixed exactly-25% equipment markup')
        .replace('Residual or balloon payment, if any: $[____]', () => `Residual or balloon payment, if any: ${money(canonicalPurchaseOptionAmountCents(payload))}`)
        .replace('Purchase-option price: $[____]', () => `Purchase-option price: ${money(canonicalPurchaseOptionAmountCents(payload))}`)
        .replace('Total cost to acquire ownership, including all required payments, purchase option, and disclosed unavoidable fees: $[____]', () => `Total cost to acquire ownership, including all required payments, purchase option, and disclosed unavoidable fees: ${money(economics.totalCostToOwnCents)}`);
    }
    if (/^Opening remaining purchase balance:/i.test(result)) result = result.replace('Balance as of disclosure date: $[____]', () => `Balance as of disclosure date: ${money(canonicalCashPriceCents(payload) - canonicalInitialPaymentCents(payload))} at synthetic preparation before payment events`);
  }
  if (documentSlug === 'compensation-accessorial-addendum') {
    const facts = completionFactsOrThrow(payload);
    if (/^Linehaul gross revenue means/i.test(result)) {
      result = result.replace('The exact revenue definition must be initialed here: [linehaul gross plus 100% documented accessorials / linehaul gross only].', () => `The exact revenue definition is recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}: ${revenueDefinitionLabel(facts.operatingCostAllocations.revenueDefinition)}.`);
      const selected = selectedTrailerOption(payload);
      for (const option of ['A', 'B', 'C', 'D']) result = result.replace(`[__] Option ${option}`, () => `${option === selected ? '[X]' : '[ ]'} Option ${option}`);
    }
  }
  if (documentSlug === 'part-376-schedule-a-operating-cost-allocation') {
    const facts = completionFactsOrThrow(payload);
    if (/^- Linehaul\/all-in gross revenue:/i.test(result)) return `- Linehaul/all-in gross revenue: Contractor percentage ${payload.contractorPercent}% under selected program ${payload.compensationProgramCode} as stated in the Compensation and Accessorial Addendum. Exact revenue definition recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}: ${revenueDefinitionLabel(facts.operatingCostAllocations.revenueDefinition)}. No compensation percentage escalation applies.`;
    if (/^- Loading\/unloading\/lumper reimbursement:/i.test(result)) return result.replace('[Contractor actual documented cost with advance approval / Carrier-absorbed]', () => documentedCostAllocationLabel(facts.operatingCostAllocations.loadingUnloadingLumper)).replace('election recorded in the election artifact', () => `election recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}`);
    if (/^- Fuel:/i.test(result)) return result.replace('[Contractor / Carrier-absorbed]', () => facts.operatingCostAllocations.fuel === 'contractor' ? 'Contractor' : 'Carrier-absorbed');
    if (/^- Fuel taxes\/IFTA:/i.test(result)) return result.replace('[Contractor actual documented cost / Carrier-absorbed]', () => documentedCostAllocationLabel(facts.operatingCostAllocations.fuelTaxesIfta)).replace('election recorded in the election artifact', () => `election recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}`);
    if (/^- Permits\/licenses\/base plates:/i.test(result)) return result.replace('[Contractor actual documented cost / Carrier-absorbed]', () => documentedCostAllocationLabel(facts.operatingCostAllocations.permitsLicensesBasePlates)).replace('election recorded in the election artifact', () => `election recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}`);
    if (/^- Ferries\/scales:/i.test(result)) return result.replace('[Contractor actual documented cost / Carrier-absorbed]', () => documentedCostAllocationLabel(facts.operatingCostAllocations.ferriesScales)).replace('election recorded in the election artifact', () => `election recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}`);
  }
  if (documentSlug === 'preventive-maintenance-schedule') {
    const facts = completionFactsOrThrow(payload);
    const pm = facts.preventiveMaintenanceSchedule;
    if (/^PM-A safety inspection interval:/i.test(result)) return `PM-A safety inspection interval: ${pm.pmAInterval}. Source evidence: ${pm.sourceEvidenceReference}.`;
    if (/^PM-B oil\/filter and chassis service interval:/i.test(result)) return `PM-B oil/filter and chassis service interval: ${pm.pmBInterval}. Source evidence: ${pm.sourceEvidenceReference}.`;
    if (/^PM-C annual or deep inspection interval:/i.test(result)) return `PM-C annual or deep inspection interval: ${pm.pmCInterval}. Source evidence: ${pm.sourceEvidenceReference}.`;
    if (/^Federally required periodic inspection interval:/i.test(result)) return `Federally required periodic inspection interval: ${pm.federalPeriodicInspectionInterval}.`;
    if (/^Brakes:/i.test(result)) return `Brakes: ${pm.brakes}.`;
    if (/^Tires:/i.test(result)) return `Tires: ${pm.tires}.`;
    if (/^Alignment:/i.test(result)) return `Alignment: ${pm.alignment}.`;
    if (/^Aftertreatment\/DEF:/i.test(result)) return `Aftertreatment/DEF: ${pm.aftertreatmentDef}.`;
    if (/^Cooling system:/i.test(result)) return `Cooling system: ${pm.coolingSystem}.`;
    if (/^Fifth wheel:/i.test(result)) return `Fifth wheel: ${pm.fifthWheel}.`;
    if (/^Lights:/i.test(result)) return `Lights: ${pm.lights}.`;
    if (/^Mudflaps:/i.test(result)) return `Mudflaps: ${pm.mudflaps}.`;
    if (/^Whether maintenance-account funds may be used/i.test(result)) return `Whether maintenance-account funds may be used for services in this schedule: ${pm.maintenanceAccountUseTerms}`;
    if (/^Whether any portion of the services in this schedule is included/i.test(result)) return `Whether any portion of the services in this schedule is included in the lease payment: ${pm.inclusionTerms}`;
    if (/^This schedule is the written preventive-maintenance schedule/i.test(result)) return result.replace('Equipment VIN: [____].', () => `Equipment VIN: ${payload.tractorVin}.`).replace('Equipment unit number: [____].', () => `Equipment unit number: ${payload.tractorUnitNumber}.`);
  }
  if (documentSlug === 'equipment-purchase-financial-disclosure') {
    const facts = completionFactsOrThrow(payload);
    if (/^Contractor maintenance obligations:/i.test(result)) {
      result = result
        .replace('Contractor maintenance obligations: [____].', () => `Contractor maintenance obligations: ${facts.maintenanceObligations.contractorMaintenanceObligations}`)
        .replace('Lessor\/warranty obligations: [____].', () => `Lessor/warranty obligations: ${facts.maintenanceObligations.lessorWarrantyObligations}`)
        .replace('Required insurance coverages and exact disclosed cost: [____].', () => `Required insurance coverages and exact disclosed cost: ${insuranceExactCostSummary(payload)}`)
        .replace('Escrow\/reserve contributions, legal owner, permitted uses, interest, accounting, and refund rights: [____].', () => 'Escrow/reserve contributions, legal owner, permitted uses, interest, accounting, and refund rights: maintenance reserve $0.12 per total mile and tire reserve $0.018 per total mile are contractor-owned funds held in segregated subaccounts, used only for their controlled eligible expenses, never charged interest or program fees, ledgered in every settlement, and refundable at final accounting; security escrow is never operative in this transaction.');
    }
  }
  if (documentSlug === 'lease-purchase-agreement') {
    if (/^Contractor selected Lessor independently/i.test(result)) {
      const disclosure = `immutable TP-LP-048 related-party matrix artifact ${payload.relatedPartyMatrix.artifactId}, SHA-256 ${payload.relatedPartyMatrix.canonicalJsonSha256}; decision-independence facts — ${matrixEvidence(payload.relatedPartyMatrix.matrixRows, 'decisionIndependenceFacts')}; family/proxy/nominee facts — ${matrixEvidence(payload.relatedPartyMatrix.matrixRows, 'familyProxyNomineeFacts')}`;
      result = result.replace('before signing: [____].', () => `before signing: ${disclosure}.`);
    }
  }
  if (documentSlug === 'settlement-deduction-chargeback-authorization') {
    const facts = completionFactsOrThrow(payload);
    if (/^- (Accelerated ownership truck payment|Walk-away lease payment)/i.test(result)) {
      result = result.replace('[direct pay / settlement pass-through]', () => paymentRoutingLabel(facts.paymentRouting.equipmentPaymentMethod));
    }
  }
  if (documentSlug === 'trailer-interchange-lease-addendum') {
    const facts = completionFactsOrThrow(payload);
    const trailerFacts = facts.trailerProgram;
    if (/^Trailer number:/i.test(result)) return `Trailer number: ${payload.trailerUnitNumber}. Type: ${trailerTypeLabel(facts)}. VIN: ${payload.trailerVin}. Independent trailer owner/lessor legal name, address, and email: ${trailerFacts.ownerLessorLegalName}, ${trailerFacts.ownerLessorAddress}, ${trailerFacts.ownerLessorEmail}; owner evidence ${trailerFacts.ownerEvidenceReference}. Contractor takes possession under the attached TP-LP-046 Trailer Inspection Report and returns the trailer in the condition required by the return checklist, ordinary wear excepted.`;
    if (/^\[__\] Option B standard rental-only trailer:/i.test(result)) {
      const selected = selectedTrailerOption(payload);
      for (const option of ['A', 'B', 'C', 'D']) result = result.replace(`[__] Option ${option}`, () => `${option === selected ? '[X]' : '[ ]'} Option ${option}`);
      result = result
        .replace('[direct payment / settlement pass-through]', () => paymentRoutingLabel(facts.paymentRouting.trailerPaymentMethod))
        .replace('[week-to-week / fixed term ending ____]', () => trailerRentalTermLabel(facts));
    }
    if (/^Contractor may use any qualified repair\/inspection vendor/i.test(result)) {
      const allocation = trailerFacts.inspectionCostAllocation === 'included'
        ? 'included'
        : trailerFacts.inspectionCostAllocation === 'carrier_paid'
          ? 'carrier-paid'
          : trailerFacts.inspectionCostAllocation === 'exact_actual_disclosed_cost'
            ? 'exact actual disclosed cost'
            : 'maintenance-reserve eligible';
      result = result.replace('Inspection cost allocation, if any: [carrier-paid / included / exact actual disclosed cost / maintenance-reserve eligible — transaction-specific input].', () => `Inspection cost allocation, if any: ${allocation} — ${trailerFacts.inspectionCostAllocationDetails}.`);
    }
    if (/^If trailers are interchanged/i.test(result)) return result.replace('Substitute trailer availability and breakdown procedures are described here: [____].', () => `Substitute trailer availability and breakdown procedures are described here: ${trailerFacts.substitutionAndBreakdownProcedure}`);
    if (/^Trailer owner\/lessor address:/i.test(result)) return `Trailer owner/lessor address: ${trailerFacts.ownerLessorAddress}`;
    if (/^Trailer owner\/lessor email:/i.test(result)) return `Trailer owner/lessor email: ${trailerFacts.ownerLessorEmail}`;
  }
  if (documentSlug === 'driver-facing-total-cost-disclosure') {
    const facts = completionFactsOrThrow(payload);
    if (/^Truck payment:/i.test(result)) {
      const insuranceWeekly = insuranceWeeklyCostCents(payload);
      const trailerWeekly = payload.trailerRentalElection ? payload.weeklyTrailerRentCents : 0;
      const eldWeekly = 4_615;
      const irpWeekly = 6_500;
      const fixedTotal = payloadWeeklyPaymentCents(payload) + trailerWeekly + insuranceWeekly + eldWeekly + irpWeekly;
      result = result
        .replace('Contractor-elected insurance package: $[250 modeling baseline].', () => `Contractor-elected insurance package: ${money(insuranceWeekly)} weekly exact signed-election cost.`)
        .replace('Other fixed items: $[____].', () => 'Other fixed items: $0.00 — no other fixed weekly item is elected or disclosed in this transaction.')
        .replace('Total fixed weekly cost before fuel and variable expenses: $[____].', () => `Total fixed weekly cost before fuel and variable expenses: ${money(fixedTotal)}.`);
    }
    if (/^You may walk away after/i.test(result)) {
      const scenario = facts.driverCostDisclosureScenario;
      const completedWeeklyPayments = Math.max(0, Math.min(payloadPaymentTermWeeks(payload), scenario.assumedEarlyExitWeek - payloadStartupDeferralWeeks(payload)));
      const weeklyPaidCents = completedWeeklyPayments * payloadWeeklyPaymentCents(payload);
      const accruedCreditCents = payload.transactionType === 'accelerated_lease_purchase' ? canonicalInitialPaymentCents(payload) + weeklyPaidCents : 0;
      result = result
        .replace('You may walk away after [____] under', () => `You may walk away after week ${scenario.assumedEarlyExitWeek} in this illustrative scenario under`)
        .replace('if you exit early after paying $[____] in weekly payments, your accrued purchase credit of $[____] is forfeited in full; your escrow and reserve balances of $[____] remain your funds', () => `if you exit early after paying ${money(weeklyPaidCents)} in weekly payments, your accrued purchase credit of ${money(accruedCreditCents)} is forfeited in full; your assumed escrow and reserve balances of ${money(scenario.assumedReserveEscrowBalanceCents)} remain your funds`)
        + ` Scenario basis: ${scenario.scenarioExplanation}.`;
    }
  }
  if (documentSlug === 'security-interest-ucc-authorization') {
    const facts = completionFactsOrThrow(payload);
    if (/^Debtor\/Contractor:/i.test(result)) {
      result = result
        .replace('Debtor/Contractor: [____].', () => `Debtor/Contractor: ${payload.contractorLegalName}.`)
        .replace('Secured party/Lessor: BUSINESS INPUT REQUIRED — transaction-specific secured party, lessor or financing provider.', () => `Secured party/Lessor: ${payload.lessorLegalName}, ${payload.lessorAddress}, ${payload.lessorEmail}.`)
        .replace('Equipment: [year/make/model], VIN [____], odometer [____]', () => `Equipment: ${payload.tractorYearMakeModel}, VIN ${payload.tractorVin}, odometer ${payload.tractorOdometerMiles.toLocaleString('en-US')}`);
    }
    if (/UCC filing responsibility and estimated filing cost:/i.test(result)) result = result.replace('UCC filing responsibility and estimated filing cost: [____].', () => `UCC filing responsibility and estimated filing cost: ${facts.securityInterest.uccFilingResponsibilityAndEstimatedCost}.`);
    if (/Title shall be held or lien-noted as follows:/i.test(result)) result = result.replace('Title shall be held or lien-noted as follows: [____].', () => `Title shall be held or lien-noted as follows: ${facts.securityInterest.titleHoldingAndLienNotation}.`);
  }
  if (documentSlug === 'illinois-compliance-structural-addendum') {
    const facts = completionFactsOrThrow(payload);
    if (/^Effective January 1, 2025/i.test(result)) result = result.replace('[ILLINOIS TAX CLASSIFICATION — BUSINESS/TAX-ADVISER INPUT REQUIRED]', () => `${facts.taxCharacterization.illinoisTrailerTaxClassification}; evidence ${facts.taxCharacterization.taxAdviserEvidenceReference}, reviewed ${facts.taxCharacterization.taxAdviserReviewDate}`);
  }
  if (documentSlug === 'equipment-group-tri-party-lease-consent') {
    const facts = completionFactsOrThrow(payload);
    const rows = payload.relatedPartyMatrix.matrixRows;
    const equipmentGroup = rows.find((row) => row.entityOrPersonLegalName === 'Equipment Group LLC');
    const ownershipEvidence = equipmentGroup ? `${equipmentGroup.ownershipInterestFacts} Evidence: ${equipmentGroup.evidenceSource}, ${equipmentGroup.evidenceDate}, reference ${equipmentGroup.evidenceDocumentReference}.` : 'No Equipment Group LLC matrix row exists; selected provider independence must be re-reviewed before signing.';
    if (/^\(b\) Shared members or owners/i.test(result)) return `(b) Shared members or owners between Equipment Lessor and Truck Provider LLC: matrix facts — ${matrixEvidence(rows, 'ownershipInterestFacts')}`;
    if (/^\(c\) Shared officers or managers/i.test(result)) return `(c) Shared officers or managers: matrix facts — ${matrixEvidence(rows, 'managementControlFacts')}`;
    if (/^\(d\) Shared directors or equivalent control persons/i.test(result)) return `(d) Shared directors or equivalent control persons: matrix facts — ${matrixEvidence(rows, 'managementControlFacts')}`;
    if (/^\(e\) Family, proxy, nominee, trust, or power-of-attorney relationships/i.test(result)) return `(e) Family, proxy, nominee, trust, or power-of-attorney relationships affecting control: matrix facts — ${matrixEvidence(rows, 'familyProxyNomineeFacts')}`;
    if (/^\(f\) Financing support, guarantees, or cross-collateralization/i.test(result)) return `(f) Financing support, guarantees, or cross-collateralization between the entities: financing facts — ${matrixEvidence(rows, 'financingSupportFacts')} guarantee facts — ${matrixEvidence(rows, 'guaranteeFacts')}`;
    if (/^\(g\) Common-control statement/i.test(result)) return `(g) Common-control statement: the entities are evaluated in the immutable related-party matrix as a matter of fact: ${matrixEvidence(rows, 'decisionIndependenceFacts')}`;
    if (/^\(h\) Arms-length pricing representation/i.test(result)) {
      const acquisitionSupport = payload.equipmentAcquisition ? `documented acquisition cost ${money(payload.equipmentAcquisition.documentedAcquisitionCostBasisCents)}, independent valuation ${money(payload.equipmentAcquisition.fairMarketValueCents)} from ${payload.equipmentAcquisition.valuationSource} dated ${payload.equipmentAcquisition.valuationDate}, fixed markup exactly 25%, and zero-charge amortization` : 'walk-away rental-only economics with no ownership amortization, plus the related-party matrix evidence';
      return `(h) Arms-length pricing representation: equipment pricing, financing charges, and lease economics charged to Contractor are consistent with arms-length market terms, supported by: ${acquisitionSupport}; related-party matrix artifact ${payload.relatedPartyMatrix.artifactId}, SHA-256 ${payload.relatedPartyMatrix.canonicalJsonSha256}.`;
    }
    if (/^\(a\) Equipment Group LLC ownership chain/i.test(result)) {
      const selectedIsEquipmentGroup = payload.lessorLegalName === 'Equipment Group LLC';
      const acquisitionSupport = payload.equipmentAcquisition ? `arms-length pricing support: documented acquisition cost ${money(payload.equipmentAcquisition.documentedAcquisitionCostBasisCents)}, independent valuation ${money(payload.equipmentAcquisition.fairMarketValueCents)} from ${payload.equipmentAcquisition.valuationSource} dated ${payload.equipmentAcquisition.valuationDate}, fixed markup exactly 25%, and zero-charge amortization` : 'arms-length pricing support: walk-away rental-only economics with no ownership amortization, plus the related-party matrix evidence';
      result = result
        .replace('[____], or state not applicable because the equipment lessor is not Equipment Group LLC.', () => `${selectedIsEquipmentGroup ? ownershipEvidence : `not applicable because the equipment lessor is not Equipment Group LLC; matrix evidence remains: ${ownershipEvidence}`}`)
        .replace('Shared members or owners between Equipment Lessor and Truck Provider LLC: [yes / no] — if yes, identify each: [____].', () => `Shared members or owners between Equipment Lessor and Truck Provider LLC: matrix facts — ${matrixEvidence(rows, 'ownershipInterestFacts')}`)
        .replace('Shared officers or managers: [yes / no] — if yes, identify each: [____].', () => `Shared officers or managers: matrix facts — ${matrixEvidence(rows, 'managementControlFacts')}`)
        .replace('Shared directors or equivalent control persons: [yes / no] — if yes, identify each: [____].', () => `Shared directors or equivalent control persons: matrix facts — ${matrixEvidence(rows, 'managementControlFacts')}`)
        .replace('Family, proxy, nominee, trust, or power-of-attorney relationships affecting control: [yes / no] — if yes, identify each: [____].', () => `Family, proxy, nominee, trust, or power-of-attorney relationships affecting control: matrix facts — ${matrixEvidence(rows, 'familyProxyNomineeFacts')}`)
        .replace('Financing support, guarantees, or cross-collateralization between the entities: [yes / no] — if yes, describe: [____].', () => `Financing support, guarantees, or cross-collateralization between the entities: matrix facts — financing: ${matrixEvidence(rows, 'financingSupportFacts')} guarantees: ${matrixEvidence(rows, 'guaranteeFacts')}`)
        .replace('the entities are [commonly controlled / not commonly controlled] as a matter of fact: [____].', () => `the entities are evaluated in the immutable related-party matrix as a matter of fact: ${matrixEvidence(rows, 'decisionIndependenceFacts')}`)
        .replace('supported by: [____], or state not consistent and explain: [____].', () => `supported by: ${acquisitionSupport}; related-party matrix artifact ${payload.relatedPartyMatrix.artifactId}, SHA-256 ${payload.relatedPartyMatrix.canonicalJsonSha256}`);
    }
    if (/^Preferred payment method:/i.test(result)) result = result.replace('Payment method selected: [direct payment / authorized settlement pass-through].', () => `Payment method selected: ${paymentRoutingLabel(facts.paymentRouting.equipmentPaymentMethod)}${facts.paymentRouting.equipmentPassThroughEvidenceReference ? `; pass-through evidence ${facts.paymentRouting.equipmentPassThroughEvidenceReference}` : ''}.`);
  }
  if (documentSlug === 'equipment-schedule') {
    const facts = completionFactsOrThrow(payload);
    if (/^Engine hours, if applicable:/i.test(result)) return `Engine hours, if applicable: ${facts.equipmentCondition.engineHours}.`;
    if (/^Color and plate:/i.test(result)) return `Color and plate: ${facts.equipmentCondition.color}; plate ${facts.equipmentCondition.plateNumber}.`;
    if (/^Mileage limitation:/i.test(result)) return facts.mileageLimitation.type === 'none'
      ? 'Mileage limitation: none.'
      : `Mileage limitation: terms — ${facts.mileageLimitation.terms}.`;
    if (/^Factory warranty status:/i.test(result)) return `Factory warranty status: ${facts.equipmentCondition.factoryWarrantyStatus} — ${facts.equipmentCondition.factoryWarrantyDetails}.`;
    if (/^Extended warranty or maintenance plan:/i.test(result)) return `Extended warranty or maintenance plan: ${facts.equipmentCondition.extendedWarrantyCoverage}.`;
    if (/^Last PM date and mileage:/i.test(result)) return `Last PM date and mileage: ${facts.equipmentCondition.lastPreventiveMaintenanceDate} at ${facts.equipmentCondition.lastPreventiveMaintenanceOdometerMiles.toLocaleString('en-US')} miles.`;
    if (/^Known defects or deferred maintenance:/i.test(result)) return `Known defects or deferred maintenance: ${facts.equipmentCondition.knownDefectsOrDeferredMaintenance}`;
    if (/^Sales\/use tax, if applicable:/i.test(result)) {
      const allocation = facts.operatingCostAllocations.salesUseTax === 'not_applicable'
        ? costBearerLabel('not_applicable')
        : `${costBearerLabel(facts.operatingCostAllocations.salesUseTax)} at actual documented tax cost with no markup`;
      return `Sales/use tax, if applicable: ${allocation}, election recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}.`;
    }
    if (/^Title and registration fees:/i.test(result)) return `Title and registration fees: ${costBearerLabel(facts.operatingCostAllocations.titleRegistrationFees)} at actual documented government-fee cost with no markup, election recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}.`;
    if (/^Periodic inspection responsibility:/i.test(result)) return `Periodic inspection responsibility: ${costBearerLabel(facts.operatingCostAllocations.periodicInspection)}, election recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}; the responsible party maintains proof of current periodic inspection at all times as required by 49 CFR 396.17, and inspection costs are allocated per the TP-LP-045 vendor documentation.`;
    if (/^IRP\/plate treatment:/i.test(result)) {
      const treatment = facts.operatingCostAllocations.irpPlateTreatment === 'carrier_apportioned_fixed_65_weekly'
        ? 'Carrier-apportioned plates under the Carrier IRP account at the fixed $65/week program charge'
        : 'Contractor-owned plates maintained by Contractor at Contractor documented cost';
      return `IRP/plate treatment: ${treatment}, election recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}; plate surrender or transfer on termination follows the recorded election, and no plate-related charge exceeds documented cost with no markup.`;
    }
    if (/^2290 responsibility/i.test(result)) return `2290 responsibility (heavy vehicle use tax): ${costBearerLabel(facts.operatingCostAllocations.heavyVehicleUseTax)} at actual documented tax cost with no markup, election recorded in allocation evidence ${facts.operatingCostAllocations.evidenceArtifactReference}.`;
    if (/^Security-interest scope cross-reference/i.test(result)) return `Security-interest scope cross-reference (TP-LP-003 sec.16): ${facts.securityInterest.scopeCrossReference}.`;
    if (/^Tractor year\/make\/model:/i.test(result)) return `Tractor year/make/model: ${payload.tractorYearMakeModel}`;
    if (/^VIN:/i.test(result)) return `VIN: ${payload.tractorVin}`;
    if (/^Unit number:/i.test(result)) return `Unit number: ${payload.tractorUnitNumber}`;
    if (/^Odometer at delivery:/i.test(result)) return `Odometer at delivery: ${payload.tractorOdometerMiles.toLocaleString('en-US')}`;
    if (!economics.accelerated) return result;
    const acquisition = equipmentAcquisitionOrThrow(payload);
    if (/^Agreed cash value:/i.test(result)) return `Agreed cash value: ${money(canonicalCashPriceCents(payload))} within the program range of $30,000–$70,000.`;
    if (/^Lessor acquisition cost:/i.test(result)) return `Lessor acquisition cost: ${money(acquisition.documentedAcquisitionCostBasisCents)} — mandatory pre-signing disclosure to Contractor, never omitted or left blank. Independent fair-market value or appraisal source and date: ${acquisition.valuationSource}, ${acquisition.valuationDate}, fair-market value ${money(acquisition.fairMarketValueCents)}. Markup or margin over acquisition cost: ${money(acquisition.fixedProgramMarkupCents)}, stated as a distinct visible line item and calculated as exactly 25 percent of the documented acquisition-cost basis. The cash price equals the documented acquisition cost plus the fixed program markup of exactly 25 percent, never more. Documented acquisition cost means documented vehicle purchase cost ${money(acquisition.documentedVehiclePurchaseCostCents)} plus documented pre-sale reconditioning cost ${money(acquisition.documentedPreSaleReconditioningCostCents)}, evidenced by acquisition record ${acquisition.equipmentAcquisitionRecordId}, market valuation ${acquisition.marketValuationId}, source ${acquisition.auctionSource}, acquisition date ${acquisition.acquisitionDate}, and valuation evidence: ${acquisition.valuationEvidenceSummary}.`;
    if (/^Program option selected:/i.test(result)) return payload.transactionType === 'accelerated_lease_purchase'
      ? 'Program option selected: accelerated ownership track.'
      : 'Program option selected: walk-away lease option. The Walk-Away Lease Option Addendum is attached, and this schedule is not used as an ownership amortization because no separate exact purchase-option schedule is attached in this package.';
    if (/^Maximum accelerated ownership term selected/i.test(result)) return payload.transactionType === 'accelerated_lease_purchase'
      ? `Maximum accelerated ownership term selected (accelerated-ownership track term selection): ${payload.paymentTermMonths} months.`
      : `Maximum program term selected for the walk-away lease track: ${payload.paymentTermMonths} months.`;
    if (/^Voluntary initial or additional principal credit/i.test(result)) return `Voluntary initial or additional principal credit, if any: ${money(canonicalInitialPaymentCents(payload))}.`;
    if (/^Amount remaining after voluntary principal credit/i.test(result)) return `Amount remaining after voluntary principal credit: ${money(economics.financedBalanceCents)}.`;
    if (/^Weekly truck payment:/i.test(result)) return `Weekly truck payment: ${money(payloadWeeklyPaymentCents(payload))}.`;
    if (/^Startup deferral:/i.test(result)) return `Startup deferral: the first two weekly truck payments of ${money(payloadWeeklyPaymentCents(payload))} each, totaling ${money(payloadWeeklyPaymentCents(payload) * 2)}, are deferred without interest or penalty and added to the end of the payment schedule before purchase-option/final payoff. These are deferred, not waived. Lessor approval initials: [____].`;
    if (/^Purchase-option amount at completion:/i.test(result)) return result;
    if (/^Projected date or week when at least \$10,000/i.test(result)) result = result.replace('[____]', () => `week ${economics.weeksToTenThousandPrincipal} under the scheduled-payment arithmetic`);
    if (/^- \$70,000 truck:/i.test(result)) {
      const deferredWeekOne = economics.levelPaymentCount + 1;
      const deferredWeekTwo = economics.levelPaymentCount + 2;
      result = result
        .replace('Startup-deferred payment 1 amount: $[____], rescheduled to week: [____].', () => `Startup-deferred payment 1 amount: ${money(payloadWeeklyPaymentCents(payload))}, rescheduled to week: ${deferredWeekOne}.`)
        .replace('Startup-deferred payment 2 amount: $[____], rescheduled to week: [____].', () => `Startup-deferred payment 2 amount: ${money(payloadWeeklyPaymentCents(payload))}, rescheduled to week: ${deferredWeekTwo}.`)
        .replace('Running total of deferred amounts: $[____].', () => `Running total of deferred amounts: ${money(payloadWeeklyPaymentCents(payload) * 2)}.`);
    }
    if (/^Calculation: weekly payments/i.test(result)) {
      const scenario = facts.driverCostDisclosureScenario;
      const completedWeeklyPayments = Math.max(0, Math.min(economics.levelPaymentCount, scenario.assumedEarlyExitWeek - payloadStartupDeferralWeeks(payload)));
      const paymentsMadeCents = canonicalInitialPaymentCents(payload) + completedWeeklyPayments * payloadWeeklyPaymentCents(payload);
      result = result
        .replace('weekly payments of $[____]', () => `weekly payments of ${money(payloadWeeklyPaymentCents(payload))}`)
        .replace('for [____] weeks', () => `for ${economics.weeksToTenThousandPrincipal} weeks`)
        .replace('voluntary additional principal of $[____]', () => `voluntary additional principal of ${money(canonicalInitialPaymentCents(payload))}`)
        .replace('equals $[____] paid', () => `equals ${money(canonicalInitialPaymentCents(payload) + economics.weeksToTenThousandPrincipal * payloadWeeklyPaymentCents(payload))} paid`)
        .replace('payments made of $[____] accrue purchase credit of $[____]', () => `payments made of ${money(paymentsMadeCents)} accrue purchase credit of ${money(paymentsMadeCents)}`);
    }
    if (/^Mileage limitation:/i.test(result)) result = result.replace('Excess mileage charge: [$0 or exact formula and refund treatment — transaction-specific input].', () => facts.mileageLimitation.type === 'none' ? 'Excess mileage charge: $0.' : `Excess mileage charge: exact terms — ${facts.mileageLimitation.terms}.`);
    if (/^Total of scheduled payments:/i.test(result)) return `Total of scheduled payments: ${money(economics.totalScheduledPaymentsCents)} — ${economics.levelPaymentCount} equal level payment(s) of ${money(payloadWeeklyPaymentCents(payload))}; the final payment is the same cent-exact level amount.`;
    if (/^Total cost to own/i.test(result)) return `Total cost to own, including purchase option and $0 prepayment penalty: ${money(economics.totalCostToOwnCents)}.`;
    if (/^Finance-charge equivalent/i.test(result)) return 'Finance-charge equivalent: $0 — fixed program term. The program uses zero-charge pure amortization for the accelerated ownership track: no interest, finance charge, rent, or time-price differential accrues at any time.';
  }
  if (documentSlug === 'walk-away-lease-option-addendum') {
    const terms = walkawayTermsOrThrow(payload);
    result = result.replace('this Addendum is marked not applicable: [applicable / not applicable].', () => 'this Addendum is marked applicable — Contractor selected the walk-away lease track, and the accelerated ownership track is not applicable.');
    if (/^Equipment:/i.test(result)) {
      result = result
        .replace('Maximum lease term: [3 / 4 / 5] years', () => `Maximum lease term: ${terms.maximumLeaseTermYears} years (${terms.maximumLeaseTermWeeks} weeks), ending no later than ${terms.maximumLeaseEndDate}`)
        .replace('Required down payment: $[____ configurable; zero is the program baseline]', () => `Required down payment: ${money(terms.downPaymentCents)}`);
    }
    result = result.replace('[____ months selected]', () => `${payload.paymentTermMonths} months selected`);
  }
  if (documentSlug === 'driver-facing-total-cost-disclosure') {
    if (/^Truck value:/i.test(result)) {
      if (economics.accelerated) {
        const terms = acceleratedEconomicsOrThrow(payload);
        result = `Truck value: ${money(terms.cashPriceCents)}. Required initial principal credit: ${money(terms.downPaymentCents)}. Weekly accelerated ownership payment: ${money(terms.weeklyPaymentCents)}. Exact payment count: ${terms.paymentCount}. Purchase option: ${money(terms.purchaseOptionAmountCents)} under the accelerated ownership track. Total cost to own: ${money(economics.totalCostToOwnCents)}. Finance-charge equivalent: ${money(terms.financingChargeCents)}. Early-payoff charge: $0.00 prepayment penalty as a fixed term of the accelerated ownership track.`;
      } else {
        const terms = walkawayTermsOrThrow(payload);
        result = `Truck lease cost disclosure: weekly walk-away lease payment ${money(terms.weeklyWalkawayPaymentCents)}; maximum lease term ${terms.maximumLeaseTermYears} years (${terms.maximumLeaseTermWeeks} weeks), ending no later than ${terms.maximumLeaseEndDate}; required initial payment ${money(terms.downPaymentCents)}; startup deferral exactly two weekly lease payments deferred and added to the end. The walk-away lease is rental-only and creates no purchase right, ownership equity, purchase credit, ownership-completion amount, or title right.`;
      }
    }
    if (/^Truck payment:/i.test(result)) {
      result = result
        .replace('Truck payment: $[____]', () => economics.accelerated ? `Truck payment: ${money(payloadWeeklyPaymentCents(payload))}` : `Truck lease payment: ${money(payloadWeeklyPaymentCents(payload))}`)
        .replace('Trailer program selection: [A contractor-owned, no rent / B standard rental $350/week / C newer-model rental $400/week / D all-inclusive trailer program at 70% contractor share]', () => `Trailer program selection: ${payload.compensationProgramCode} — ${payload.businessConfigurationSnapshot.programLabel}, weekly trailer rent ${money(payload.weeklyTrailerRentCents)}, rental ${formatBoolean(payload.trailerRentalElection)}`);
    }
  }
  if (documentSlug === 'insurance-elections-certificates') {
    if (/^- Physical damage:/i.test(result)) return `- ${insuranceElectionLine(payload, ['tractor_physical_damage','trailer_physical_damage'], 'Physical damage', 'Declining optional physical-damage coverage does not create a Carrier deduction.')}`;
    if (/^- Bobtail \/ non-trucking liability:/i.test(result)) return `- ${insuranceElectionLine(payload, ['non_trucking_liability'], 'Bobtail / non-trucking liability', 'Declining optional non-trucking liability coverage does not create a Carrier deduction.')}`;
    if (/^- Occupational accident:/i.test(result)) return `- ${insuranceElectionLine(payload, ['occupational_accident'], 'Occupational accident', 'Declining optional occupational-accident coverage does not create a Carrier deduction.')}`;
    if (/^- Other coverage:/i.test(result)) {
      const other = insuranceServices(payload, ['roadside_assistance','other_supplemental']);
      return other.length ? `- Other coverage: elected. ${other.map((service) => insuranceCoverageDescription(service, payload)).join(' ')}` : '- Other coverage: none elected; no other coverage charge is authorized.';
    }
    if (/^Contractor or Carrier shall attach certificates/i.test(result)) {
      const elected = payload.ancillaryServiceElections.filter((service) => service.insuranceCoverage);
      return elected.length
        ? `Contractor or Carrier shall attach certificates showing insurer, policy number, coverage type, limits, deductibles, effective dates, loss payee, and cancellation notice requirements. Transaction-specific certificate evidence: ${elected.map((service) => insuranceCoverageDescription(service, payload)).join(' ')}`
        : 'Contractor or Carrier shall attach certificates showing insurer, policy number, coverage type, limits, deductibles, effective dates, loss payee, and cancellation notice requirements. No contractor-elected supplemental coverage exists in this transaction, so no contractor-paid certificate is applicable; Carrier cargo/auto liability remains included in Carrier margin and is not duplicated as a contractor deduction.';
    }
  }
  if (documentSlug === 'equipment-purchase-financial-disclosure' && /^Contractor maintenance obligations:/i.test(result)) {
    result = result.replace('Required insurance coverages and exact disclosed cost: [____].', () => `Required insurance coverages and exact disclosed cost: ${insuranceExactCostSummary(payload)}`);
  }
  if (documentSlug === 'settlement-deduction-chargeback-authorization' && /^- Contractor-elected physical damage/i.test(result)) {
    return `- Contractor-elected physical damage / bobtail / occupational accident package: ${insuranceExactCostSummary(payload)} Documentation: signed affirmative election, exact pricing version, policy, invoice, and certificate/licensing evidence. Cargo and auto liability are included in Carrier margin and must not be duplicated as a weekly deduction.`;
  }
  if (documentSlug === 'optional-services-election-disclosure' && /Per-service election artifact/i.test(result)) {
    const rows = payload.ancillaryServiceElections.length
      ? payload.ancillaryServiceElections.map((service) => `service name: ${service.name}; elected: yes — affirmative election row ${service.electionId}; service provider and recipient of every charge: ${service.serviceProvider ?? service.responsibleLegalEntity ?? 'unresolved'} / ${service.responsibleLegalEntity ?? service.serviceProvider ?? 'unresolved'}; pricing-version reference — exact version identifier and content hash of the effective pricing version: ${service.priceVersionId} version ${service.priceVersion ?? 'unresolved'} hash ${service.versionHash ?? 'unresolved'}; cancellation or withdrawal method, notice mechanics, and effective date: ${service.cancellationProrationMethod ?? 'unresolved'}, effective ${service.effectiveStart ?? service.effectiveFrom ?? 'unresolved'}.`).join('\n')
      : 'No optional ancillary service is elected; every service row is not elected and no ancillary service charge may be imposed.';
    return `Per-service election artifact — one row per service, and no row is preselected or pre-marked:\n${rows}`;
  }
  if (documentSlug === 'maintenance-reserve-agreement' && /If the parties make it optional/i.test(result)) {
    result = result.replace('[standard / optional]', () => 'standard — always-on program reserve; no optional election relied upon');
  }
  return result;
}

function matrixRowText(row: ContractTransactionPayload['relatedPartyMatrix']['matrixRows'][number]) {
  return `Row: entity or person legal name: ${row.entityOrPersonLegalName}; role in the transaction: ${row.roleInTransaction}; percentage and type of ownership interest in each related entity: ${row.ownershipInterestFacts}; officer, director, or manager positions held in each related entity, with overlap identified by name: ${row.managementControlFacts}; financing support provided to or received from any related entity: ${row.financingSupportFacts}; guarantees given or received: ${row.guaranteeFacts}; family, proxy, or nominee relationships: ${row.familyProxyNomineeFacts}; decision-independence facts — who actually directs leasing, pricing, credit, and disposition decisions: ${row.decisionIndependenceFacts}; source of each stated fact and date verified: ${row.evidenceSource}, verified ${row.evidenceDate}, evidence reference ${row.evidenceDocumentReference}.`;
}

function financingOptionLine(payload: ContractTransactionPayload, option: 'A' | 'B' | 'C') {
  const structure = option === 'A' ? 'contractor_owned_equipment' : option === 'B' ? 'independent_third_party_equipment_financing' : 'equipment_group_llc_in_house_financing';
  const selected = payload.financingElection.selectedStructure === structure;
  const box = selected ? '[X]' : '[ ]';
  const legalName = selected ? payload.financingElection.selectedProvider.legalName : 'not applicable — this option was not selected';
  const address = selected ? payload.financingElection.selectedProvider.address : 'not applicable — this option was not selected';
  if (option === 'A') return `${box} OPTION A — Contractor-owned equipment. Contractor owns or independently controls the equipment. Equipment owner legal name: ${legalName}. Equipment owner address: ${address}.`;
  if (option === 'B') return `${box} OPTION B — Independent third-party equipment financing. Equipment lessor or financing provider legal name: ${legalName}. Equipment lessor or financing provider address: ${address}.`;
  return `${box} OPTION C — Equipment Group LLC in-house financing. Equipment Group LLC legal name: ${legalName}. Equipment Group LLC address: ${address}.`;
}

function populateIdentityDateAndStartupLines(line: string, payload: ContractTransactionPayload, documentSlug: string, context: ContractRenderingContext = {}) {
  let result = line;
  if (/^Contractor(?:\s*\([^)]*\))?\s+legal name:\s*(?:\[________________________________\]|\[____\])\s*$/i.test(result)) {
    return result.replace(/\[________________________________\]|\[____\]/, () => payload.contractorLegalName);
  }
  if (/^(?:Equipment financing provider|Equipment seller\/financing provider|Equipment lessor or financing provider) legal name:\s*(?:\[________________________________\]|\[____\])\s*$/i.test(result)) {
    return result.replace(/\[________________________________\]|\[____\]/, () => payload.lessorLegalName);
  }
  if (/^Debtor\/Contractor:\s*\[____\]/i.test(result)) return result.replace('Debtor/Contractor: [____]', () => `Debtor/Contractor: ${payload.contractorLegalName}`);
  if (/^The initial term is \[____\]\./i.test(result)) return result.replace('The initial term is [____].', () => `The initial term is ${payload.commencementDate} through ${payload.endDate}.`);
  if (/The lease begins on \[date\/time\] and ends on \[date\/time\/circumstance\]/i.test(result)) {
    result = result
      .replace('The lease begins on [date/time]', () => `The lease begins on ${payload.commencementDate}T00:00:00Z`)
      .replace('ends on [date/time/circumstance]', () => `ends on ${payload.endDate}T23:59:59Z or earlier lawful termination`);
  }
  if (/^Carrier-lease start date and time:/i.test(result)) {
    return `Carrier-lease start date and time: ${payload.commencementDate}T00:00:00Z. Carrier-lease end date and time or circumstance: ${payload.endDate}T23:59:59Z or earlier lawful termination. These entries are the scheduled transaction dates; actual possession receipt times remain future-event evidence entries completed only when possession transfer occurs.`;
  }
  if (documentSlug === 'startup-deferral-confirmation') {
    const weekly = payloadWeeklyPaymentCents(payload);
    const paymentCount = payloadPaymentTermWeeks(payload);
    const firstOriginalDueDate = addDaysIso(payload.commencementDate, 7);
    const secondOriginalDueDate = addDaysIso(payload.commencementDate, 14);
    const firstRescheduledDate = addDaysIso(payload.commencementDate, (paymentCount + 1) * 7);
    const secondRescheduledDate = addDaysIso(payload.commencementDate, (paymentCount + 2) * 7);
    if (/^Controlling agreement:/i.test(result)) {
      const controllingSlug = payload.transactionType === 'walkaway_lease' ? 'walk-away-lease-option-addendum' : 'lease-purchase-agreement';
      const controllingDocumentId = payload.transactionType === 'walkaway_lease' ? 'TP-LP-004 Walk-Away Lease Option Addendum' : 'TP-LP-003 Accelerated Lease-Purchase Agreement';
      const evidence = context.templateEvidenceBySlug?.[controllingSlug];
      return evidence
        ? `Controlling agreement: ${controllingDocumentId}, version ${evidence.version}, source-template SHA-256 ${evidence.htmlSha256}.`
        : result;
    }
    if (/^Equipment VIN:/i.test(result)) return `Equipment VIN: ${payload.tractorVin}. Equipment unit number: ${payload.tractorUnitNumber}.`;
    if (/^Contractor legal name:/i.test(result)) return `Contractor legal name: ${payload.contractorLegalName}.`;
    if (/^Equipment lessor or financing provider legal name:/i.test(result)) return `Equipment lessor or financing provider legal name: ${payload.lessorLegalName}.`;
    if (/^Weekly payment amount:/i.test(result)) return `Weekly payment amount: ${money(weekly)}.`;
    if (/^First deferred payment amount and original due date:/i.test(result)) return `First deferred payment amount and original due date: ${money(weekly)} / ${firstOriginalDueDate}.`;
    if (/^Second deferred payment amount and original due date:/i.test(result)) return `Second deferred payment amount and original due date: ${money(weekly)} / ${secondOriginalDueDate}.`;
    if (/^Schedule-end addition dates for the two deferred payments:/i.test(result)) return `Schedule-end addition dates for the two deferred payments: ${firstRescheduledDate} and ${secondRescheduledDate}.`;
  }
  return result;
}

function populateCanonicalArtifactLines(line: string, payload: ContractTransactionPayload, documentSlug: string) {
  let result = line;
  if (documentSlug === 'contractor-equipment-financing-election-acknowledgment') {
    if (/^Related-party ownership\/control matrix reference:/i.test(result)) {
      return `Related-party ownership/control matrix reference: TP-LP-048 Related-Party Disclosure Attachment artifact ${payload.relatedPartyMatrix.artifactId}, version ${payload.relatedPartyMatrix.artifactVersion} sequence ${payload.relatedPartyMatrix.artifactSequence}, SHA-256 ${payload.relatedPartyMatrix.canonicalJsonSha256}`;
    }
    if (/^\[ \] OPTION A — Contractor-owned equipment/i.test(result)) return financingOptionLine(payload, 'A');
    if (/^\[ \] OPTION B — Independent third-party equipment financing/i.test(result)) return financingOptionLine(payload, 'B');
    if (/^\[ \] OPTION C — Equipment Group LLC in-house financing/i.test(result)) return financingOptionLine(payload, 'C');
  }
  if (documentSlug === 'related-party-disclosure-attachment') {
    if (/^Row: entity or person legal name:/i.test(result)) {
      return `Canonical rows are rendered from immutable matrix artifact ${payload.relatedPartyMatrix.artifactId}, version ${payload.relatedPartyMatrix.artifactVersion} sequence ${payload.relatedPartyMatrix.artifactSequence}, SHA-256 ${payload.relatedPartyMatrix.canonicalJsonSha256}.`;
    }
    if (/^Row: Truck Provider LLC/i.test(result)) {
      const row = payload.relatedPartyMatrix.matrixRows.find((entry) => entry.entityOrPersonLegalName === 'Truck Provider LLC');
      return row ? matrixRowText(row) : result;
    }
    if (/^Row: Equipment Group LLC/i.test(result)) {
      const row = payload.relatedPartyMatrix.matrixRows.find((entry) => entry.entityOrPersonLegalName === 'Equipment Group LLC');
      return row ? matrixRowText(row) : result;
    }
    if (/^Additional rows:/i.test(result)) {
      const rows = payload.relatedPartyMatrix.matrixRows.filter((entry) => !['Truck Provider LLC','Equipment Group LLC'].includes(entry.entityOrPersonLegalName));
      return rows.length ? `Additional rows:\n${rows.map(matrixRowText).join('\n')}` : 'Additional rows: none beyond the mandatory rows.';
    }
    result = result.replace(/artifact hash: \[____\]/g, () => `artifact hash: ${payload.relatedPartyMatrix.canonicalJsonSha256}`);
  }
  return result;
}

function populateStartupDeferral(body: string, payload: ContractTransactionPayload) {
  if (payloadStartupDeferralWeeks(payload) === 2) return body;
  return body
    .replaceAll('the first two weekly truck payments after lease commencement are deferred, not waived', () => payloadStartupDeferralWeeks(payload) === 0 ? 'no startup weekly truck payments are deferred under this transaction input' : `the first ${payloadStartupDeferralWeeks(payload)} weekly truck payment(s) after lease commencement are deferred, not waived`)
    .replaceAll('the first two weekly payments deferred', () => `the first ${payloadStartupDeferralWeeks(payload)} weekly payment(s) deferred`);
}

function populateGoverningLaw(body: string, payload: ContractTransactionPayload) {
  return body.replace(/Governing law: Illinois law\./g, () => `Governing law input: ${payload.governingLaw}. Mandatory federal leasing rules, safety law, worker-classification law, tax law, equipment-finance law, and non-waivable state protections control over conflicting language; final choice-of-law validity remains counsel-reviewed.`);
}

function populateTerminationAndDisputeDecisions(body: string, payload: ContractTransactionPayload) {
  const facts = completionFactsOrThrow(payload).terminationAndDisputeDecisions;
  let result = body.replace(/\[DISPUTE FORUM\/ARBITRATION\/FEE TERMS[^\]]*BUSINESS AND LEGAL DECISION REQUIRED\]/gi, () => facts.disputeForumArbitrationFeeTerms);
  if (/After \[____\] months, Contractor may terminate this lease/i.test(result)) {
    const months = facts.acceleratedEarlyTerminationNoticeMonths;
    if (!Number.isSafeInteger(months) || (months ?? 0) <= 0) throw new Error('evidence-bound accelerated early-termination notice months are required before rendering TP-LP-003');
    result = result.replace(/After \[____\] months, Contractor may terminate this lease/gi, () => `After ${months} months, Contractor may terminate this lease`);
  }
  return result.replace(/on \[30\] days written notice/g, () => 'on 30 days written notice');
}

export function scanUnresolvedContractFields(documentSlug: string, sections: ContractSection[]): UnresolvedFieldReportEntry[] {
  const entries: UnresolvedFieldReportEntry[] = [];
  if (documentSlug === 'security-escrow-agreement') {
    const rendered = sections.map((section) => section.body).join('\n');
    if (!rendered.includes('NOT USED — the program does not use a security escrow') || !rendered.includes('retained in the package as regulatory framework documentation only')) {
      entries.push({ documentSlug, heading: 'Reference-only control', line: 'TP-LP-010 NOT USED/reference-only control text is missing or altered', classification: 'counsel_or_business_decision_blocker', reason: 'The controlled reference-only security-escrow retention text must remain intact.' });
    }
    for (const section of sections) {
      for (const rawLine of section.body.split(/\n+/)) {
        const line = rawLine.trim();
        if (!line || !/BUSINESS INPUT REQUIRED|\[____\]|\[____________\]|\[________________________________\]/i.test(line)) continue;
        entries.push({ documentSlug, heading: section.heading, line: line.slice(0, 500), classification: 'reference_only_nonoperative', reason: 'TP-LP-010 is retained only as nonoperative regulatory framework documentation; its unused form blanks are not transaction inputs or signature fields.' });
      }
    }
    return entries;
  }
  for (const section of sections) {
    for (const rawLine of section.body.split(/\n+/)) {
      const line = rawLine.trim();
      if (!line) continue;
      const hasUnresolvedToken = /BUSINESS INPUT REQUIRED|\[____\]|\[____________\]|\[________________________________\]|\[[^\]\n]*(?:____|\/)[^\]\n]*\]|\$\[[^\]\n]*\]/i.test(line);
      const checkboxOnlyElectionMarker = /^\[[ xX]?\]/.test(line) && !/\[____\]|BUSINESS INPUT REQUIRED/i.test(line);
      if (!hasUnresolvedToken || checkboxOnlyElectionMarker) continue;
      const counselDecision = /DISPUTE FORUM\/ARBITRATION\/FEE TERMS — BUSINESS AND LEGAL DECISION REQUIRED|^After \[____\] months, Contractor may terminate this lease/i.test(line);
      const futureEvent = /signature|printed name|\bdate:\s*\[|initials|inspection|observation|approval:\s*\[name\/date\]|GO \/ NO GO|payoff quote good through|training on \[date\]|possession-transfer|receipt exchange|delivery and condition report date|first evidence submission due date|artifact hash:\s*\[____\]/i.test(line);
      const missingTransactionInput = [
        /\$\[(?:30,000–70,000|500–750|500–850[^\]]*|750–850[^\]]*)\]/i,
        /\[(?:12 months \/ 18 months \/ 24 months \/ 30 months|12 \/ 18 \/ 24 \/ 30|12\/18\/24\/30)\]/i,
        /\[CONTRACTOR LEGAL NAME\]/i,
        /\[year\/make\/model\]/i,
        /^The initial term is \[____\]\./i,
        /Physical damage: \[elected \/ declined \/ independently provided\]/i,
        /Bobtail \/ non-trucking liability: \[elected \/ declined \/ independently provided\]/i,
        /Occupational accident: \[elected \/ declined\]/i,
        /^- Other coverage: \[____\]/i,
        /pricing-version reference — exact version identifier and content hash of the effective pricing version: \[____\]/i,
        /completed version and artifact hash: \[____\]/i,
        /^Controlling agreement: \[TP-LP-003 Accelerated Lease-Purchase Agreement \/ TP-LP-004 Walk-Away Lease Option Addendum\], version and hash: \[____\]/i,
        /^\[[ xX]?\] OPTION [ABC] —/i,
        /^Row: entity or person legal name: \[____\]/i,
        /^Equipment owner legal name: \[____\]/i,
        /^Equipment lessor or financing provider legal name: \[____\]/i,
        /^Equipment Group LLC legal name: \[____\]/i
      ].some((pattern) => pattern.test(line));
      entries.push({
        documentSlug,
        heading: section.heading,
        line: line.slice(0, 500),
        classification: missingTransactionInput ? 'pre_signing_material' : counselDecision ? 'counsel_or_business_decision_blocker' : futureEvent ? 'future_event_or_signature_completion' : 'counsel_or_business_decision_blocker',
        reason: missingTransactionInput
          ? 'A material structured transaction field remained unpopulated and requires correction or an explicit inapplicability decision.'
          : counselDecision
            ? 'Unresolved legal or business decision requires counsel/business completion before signing.'
            : futureEvent
            ? 'Future event, signature, approval, observation, or event date remains blank until the event actually occurs.'
            : 'Unresolved legal, business, or transaction-specific decision was not inferred from unrelated fields.'
      });
    }
  }
  return entries;
}

function populateSourceSection(section: ContractSection, payload: ContractTransactionPayload, documentSlug: string, context: ContractRenderingContext = {}): ContractSection {
  let body = section.body.split(/\n/).map((line) => {
    let result = applyStructuredReplacements(line, payload, STRUCTURED_LINE_REPLACEMENTS, documentSlug);
    result = applyStructuredReplacements(result, payload, STRUCTURED_BODY_REPLACEMENTS, documentSlug);
    result = populateKnownFinancialDisclosureLine(result, payload);
    result = populateOpeningBalanceLine(result, payload);
    result = populateDocumentSpecificFinancialLine(result, payload, documentSlug);
    result = populateIdentityDateAndStartupLines(result, payload, documentSlug, context);
    result = populateCanonicalArtifactLines(result, payload, documentSlug);
    return result;
  }).join('\n');
  body = populateStartupDeferral(body, payload);
  body = populateGoverningLaw(body, payload);
  body = populateTerminationAndDisputeDecisions(body, payload);
  return { heading: section.heading, body };
}

function walkawayEquipmentScheduleSections(sourceSections: ContractSection[], payload: ContractTransactionPayload, documentSlug: string): ContractSection[] {
  const terms = walkawayTermsOrThrow(payload);
  const retainedHeadings = new Set([
    'Document control',
    'Affiliated Equipment Group in-house financing control',
    '1. Equipment identification',
    '6. Warranty and maintenance baseline',
    '9. Carrier-Lease Facts and Allocations',
    'Acknowledgment and signatures'
  ]);
  const retained = sourceSections.filter((section) => retainedHeadings.has(section.heading)).map((section) => populateSourceSection(section, payload, documentSlug));
  const walkawayTermsSection: ContractSection = {
    heading: '2. Walk-away lease terms',
    body: [
      'Program option selected: walk-away lease option. The Walk-Away Lease Option Addendum is attached, and this schedule is rental-only rather than an ownership amortization.',
      `Weekly walk-away lease payment: ${money(terms.weeklyWalkawayPaymentCents)}.`,
      `Maximum lease term: ${terms.maximumLeaseTermYears} years (${terms.maximumLeaseTermWeeks} weeks), ending no later than ${terms.maximumLeaseEndDate}.`,
      `Required initial payment: ${money(terms.downPaymentCents)}.`,
      `Startup deferral: exactly the first two weekly lease payments of ${money(terms.weeklyWalkawayPaymentCents)} each, totaling ${money(terms.weeklyWalkawayPaymentCents * 2)}, are deferred without interest or penalty and added to the end of the lease payment schedule. These are deferred, not waived. Lessor approval initials: [____].`,
      'Structure disclosure: this walk-away lease creates no purchase right, ownership equity, purchase credit, ownership-completion amount, or title right. Lease payments are rent only.',
      `Canonical walk-away terms object: version ${terms.walkawayTermsVersion}; SHA-256 ${terms.canonicalJsonSha256}.`
    ].join('\n')
  };
  const output: ContractSection[] = [];
  for (const section of retained) {
    output.push(section);
    if (section.heading === '1. Equipment identification') output.push(walkawayTermsSection);
  }
  if (!output.some((section) => section.heading === walkawayTermsSection.heading)) output.splice(Math.min(2, output.length), 0, walkawayTermsSection);
  return output;
}

export function populateTemplateSections(sourceSections: ContractSection[], payload: ContractTransactionPayload, documentSlug: string, context: ContractRenderingContext = {}): ContractSection[] {
  const populated = documentSlug === 'equipment-schedule' && payload.transactionType === 'walkaway_lease'
    ? walkawayEquipmentScheduleSections(sourceSections, payload, documentSlug)
    : sourceSections.map((section) => populateSourceSection(section, payload, documentSlug, context));
  if (populated.length > 0) return [populated[0]!, transactionControlSection(payload), ...populated.slice(1)];
  return [transactionControlSection(payload)];
}


export function validateCrossDocumentConsistency(documentSections: Array<{ slug: string; sections: ContractSection[] }>, payload: ContractTransactionPayload) {
  const expected = JSON.stringify(transactionControlSection(payload));
  const issues: string[] = [];
  for (const document of documentSections) {
    const control = document.sections.find((section) => section.heading === 'Transaction-specific controlled terms');
    if (!control) issues.push(`${document.slug}: missing transaction-specific controlled terms section`);
    else if (JSON.stringify(control) !== expected) issues.push(`${document.slug}: controlled transaction terms differ from the authoritative payload`);
  }
  return issues;
}

export function renderContractHtml(title: string, sections: ContractSection[], metadata: { documentIdentifier: string; version: string; contractInstanceId: string }) {
  const body = sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.body.split(/\n+/).filter((line) => line.trim()).map((line) => `<p>${escapeHtml(line)}</p>`).join('')}</section>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:Arial,sans-serif;margin:32px;line-height:1.55;color:#17202a}.banner{background:#b42318;color:#fff;font-weight:700;padding:12px;border-radius:6px}.meta{color:#667085;font-size:13px}h1{font-size:28px}h2{margin-top:28px;border-bottom:1px solid #ddd;padding-bottom:6px;font-size:19px}p{font-size:14px}@media print{.banner{break-inside:avoid}}</style></head><body><div class="banner">SYNTHETIC TRANSACTION-SPECIFIC AGREEMENT — FINAL-FORM PENDING LEGAL AND BUSINESS APPROVAL — NOT FOR SIGNATURE — NON-EXECUTABLE</div><h1>${escapeHtml(title)}</h1><p class="meta">${escapeHtml(metadata.documentIdentifier)} · template version ${escapeHtml(metadata.version)} · contract ${escapeHtml(metadata.contractInstanceId)}</p>${body}</body></html>`;
}

export async function renderGeneratedArtifacts(title: string, sections: ContractSection[], metadata: { documentIdentifier: string; version: string; contractInstanceId: string }) {
  const html = renderContractHtml(title, sections, metadata);
  const [docx, pdf] = await Promise.all([createSimpleDocx(title, sections), renderSectionsPdf(title, sections)]);
  return {
    html,
    htmlSha256: sha256(html),
    docx,
    docxSha256: sha256(docx),
    pdf,
    pdfSha256: sha256(pdf)
  };
}
