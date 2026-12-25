import { createHash } from 'node:crypto';
import type { ContractTransactionPayload } from './field-dictionary';
import { renderSectionsPdf } from '@/lib/pdf-renderer';
import { createSimpleDocx } from './docx-writer';
import { financingRateEquivalentPercent } from '@/lib/finance/equipment-group';

export type ContractSection = { heading: string; body: string };
export type UnresolvedFieldClassification = 'intentional_future_event' | 'unresolved_legal_or_business_decision' | 'missing_transaction_input' | 'reference_only_nonoperative';
// C2A-R1 — deterministic blocking scope for every unresolved entry.
//   pre_signing_material: transaction-specific facts required before contractor presentation/
//     signature; generation must fail if any exists in a populated document.
//   future_event_or_signature_completion: intentionally blank because the event/signature
//     occurs later; never a material omission.
//   counsel_or_business_decision_blocker: unresolved legal/business choice; a synthetic draft
//     may carry it only with explicit nonexecution labeling, and signing readiness must always
//     fail while any is present.
//   reference_only_nonoperative: reference-material artifacts carry no operative blanks.
export type UnresolvedBlockingScope = 'pre_signing_material' | 'future_event_or_signature_completion' | 'counsel_or_business_decision_blocker' | 'reference_only_nonoperative';
export type UnresolvedFieldReportEntry = {
  documentSlug: string;
  heading: string;
  line: string;
  classification: UnresolvedFieldClassification;
  blockingScope: UnresolvedBlockingScope;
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

/**
 * Canonical economics accessors: purchase-economics fields exist only on accelerated
 * payloads. Any rendering path that needs them on a walk-away payload is a defect;
 * hard failure is mandatory rather than rendering substitute or zero values.
 */
function requirePurchaseEcon(value: number | string | undefined, key: string): number {
  if (value === undefined) throw new Error(`canonical violation: ${key} accessed on a payload without accelerated purchase economics (walk-away payloads carry no purchase economics fields)`);
  return typeof value === 'number' ? value : Number.NaN;
}
function requireAcceleratedEconomicsObject(payload: ContractTransactionPayload) {
  const econ = payload.acceleratedOwnershipEconomics;
  if (!econ) throw new Error('canonical violation: acceleratedOwnershipEconomics object required for accelerated purchase-economics rendering');
  return econ;
}

function transactionEconomics(payload: ContractTransactionPayload) {
  const totalScheduledPaymentsCents = payload.weeklyPaymentCents * payload.paymentTermWeeks;
  const disclosedFeesCents = payload.applicableFees.reduce((sum, fee) => sum + fee.amountCents, 0);
  const residual = requirePurchaseEcon(payload.residualAmountCents, 'residualAmountCents');
  const cashPrice = requirePurchaseEcon(payload.purchasePriceCents, 'purchasePriceCents');
  const totalCostToOwnCents = payload.downPaymentCents + totalScheduledPaymentsCents + residual + disclosedFeesCents;
  const arithmeticExcessOverCashPriceCents = totalCostToOwnCents - cashPrice;
  const weeksToTenThousandPrincipal = payload.downPaymentCents >= 1_000_000 ? 0 : Math.ceil((1_000_000 - payload.downPaymentCents) / payload.weeklyPaymentCents);
  return { totalScheduledPaymentsCents, disclosedFeesCents, totalCostToOwnCents, arithmeticExcessOverCashPriceCents, weeksToTenThousandPrincipal };
}

function escapeHtml(value: string) {
  return value.replace(/&/g, () => '&amp;').replace(/</g, () => '&lt;').replace(/>/g, () => '&gt;').replace(/"/g, () => '&quot;');
}

function formatBoolean(value: boolean) {
  return value ? 'elected' : 'not elected';
}

export function transactionControlSection(payload: ContractTransactionPayload): ContractSection {
  const ancillary = payload.ancillaryServiceElections.length
    ? payload.ancillaryServiceElections.map((service) => `${service.name} (${service.serviceKey}), ${money(service.contractorPriceCents)} ${service.billingFrequency}`).join('; ')
    : 'none elected';
  const fees = payload.applicableFees.length
    ? payload.applicableFees.map((fee) => `${fee.name}: ${money(fee.amountCents)} — ${fee.responsibleLegalEntity}${fee.description ? ` — ${fee.description}` : ''}`).join('; ')
    : 'No additional fees attested by management input';
  const deadlines = payload.contractualDeadlines.map((deadline) => `${deadline.key}: ${deadline.date} — ${deadline.description}`).join('; ');
  const economicsLines: string[] = [];
  if (payload.transactionType === 'accelerated_lease_purchase') {
    const econ = requireAcceleratedEconomicsObject(payload);
    economicsLines.push(
      `Accelerated ownership economics (canonical derivation, exact integer equality; no rounding): documented vehicle purchase cost ${money(econ.documentedVehiclePurchaseCostCents)} (evidence ${econ.vehiclePurchaseEvidence.evidenceReference}, dated ${econ.vehiclePurchaseEvidence.evidenceDate}) plus documented pre-sale reconditioning cost ${money(econ.documentedReconditioningCostCents)} (evidence ${econ.reconditioningEvidence.evidenceReference}, dated ${econ.reconditioningEvidence.evidenceDate}) equals acquisition cost basis ${money(econ.acquisitionCostBasisCents)}; markup exactly 25 percent ${money(econ.markupAmountCents)} as a visible separate line; cash price ${money(econ.cashPriceCents)}. Independent valuation evidence: ${econ.valuationEvidence.providerOrSource}, dated ${econ.valuationEvidence.valuationDate}, amount ${money(econ.valuationEvidence.valuationAmountCents)}.`,
      `Payment stream: weekly truck payment ${money(econ.weeklyPaymentCents)} for ${econ.paymentCount} weekly payments equals scheduled payment total ${money(econ.scheduledPaymentTotalCents)}; down payment ${money(econ.downPaymentCents)}; down payment plus scheduled payments plus residual ${money(0)} exactly equals cash price ${money(econ.cashPriceCents)}. Financing charge exactly $0.00; nominal annual financing rate exactly 0%; residual exactly $0.00; purchase-option amount exactly $0.00 (zero full amortization). The first two weekly payments are deferred, not waived, and added to the end of the schedule. No nonzero rate, financing charge, residual, or purchase-option amount may appear in this transaction.`
    );
  } else {
    const terms = payload.walkawayLeaseTerms;
    if (!terms) throw new Error('canonical violation: walkawayLeaseTerms object required for walk-away rendering');
    economicsLines.push(
      `Walk-away lease structure: weekly walk-away lease payment ${money(terms.weeklyWalkawayPaymentCents)}; maximum lease term ${terms.maximumLeaseTermYears} year(s) ending no later than ${terms.maximumLeaseEndDate}; the first two weekly payments are deferred, not waived, and added to the end of the schedule. This lease conveys no purchase right, no ownership equity, and no purchase credit. No purchase price, total cost to own, residual, balloon, purchase-option amount, financing charge, or financing rate exists in this transaction.`
    );
  }
  return {
    heading: 'Transaction-specific controlled terms',
    body: [
      'SYNTHETIC TRANSACTION PREPARATION ONLY — NOT FOR SIGNATURE — NOT EXECUTABLE — INDEPENDENT ATTORNEY APPROVAL REQUIRED.',
      `Transaction type: ${payload.transactionType}. Effective date: ${payload.effectiveDate}. Lease commencement: ${payload.commencementDate}. Scheduled end date: ${payload.endDate}.`,
      `Contractor: ${payload.contractorLegalName}; email ${payload.contractorEmail}; telephone ${payload.contractorPhone}; source status ${payload.contractorStatus}.`,
      `Carrier: ${payload.carrierLegalName}, ${payload.carrierAddress}; email ${payload.carrierEmail}; USDOT ${payload.carrierUsdot}; MC ${payload.carrierMc}.`,
      `Equipment financing provider input: ${payload.lessorLegalName}, ${payload.lessorAddress}; email ${payload.lessorEmail}. Provider type: ${payload.financingProviderType}. Related-party summary: ${payload.relatedPartyRelationshipSummary}. Independent-provider acknowledgment: ${payload.lessorIndependenceConfirmed ? 'yes' : 'no'}; Equipment Group LLC independence is never inferred.`,
      `Tractor: ${payload.tractorYearMakeModel}, unit ${payload.tractorUnitNumber}, VIN ${payload.tractorVin}, odometer ${payload.tractorOdometerMiles.toLocaleString('en-US')} miles.`,
      `Trailer: ${payload.trailerYearMakeModel}, unit ${payload.trailerUnitNumber}, VIN ${payload.trailerVin}.`,
      ...economicsLines,
      `Compensation program: ${payload.compensationProgramCode}; contractor share ${payload.contractorPercent}%; carrier share ${payload.carrierPercent}%. Weekly trailer rent: ${money(payload.weeklyTrailerRentCents)}; trailer rental election: ${formatBoolean(payload.trailerRentalElection)}. Exact business configuration snapshot: ${payload.businessConfigurationSnapshot.programLabel} (${payload.businessConfigurationSnapshot.programCode}), configuration version ${payload.businessConfigurationSnapshot.configVersion}, hash ${payload.businessConfigurationSnapshot.configHash}, ordinary trailer tires included: ${formatBoolean(payload.businessConfigurationSnapshot.ordinaryTrailerTiresIncluded)}, tractor tires included: ${formatBoolean(payload.businessConfigurationSnapshot.tractorTiresIncluded)}.`,
      `Insurance elections: tractor physical damage ${formatBoolean(payload.insuranceElections.tractorPhysicalDamage)}; trailer physical damage ${formatBoolean(payload.insuranceElections.trailerPhysicalDamage)}; occupational accident ${formatBoolean(payload.insuranceElections.occupationalAccident)}; non-trucking liability ${formatBoolean(payload.insuranceElections.nonTruckingLiability)}.`,
      `Escrow/reserve canonical program facts (never management elections): maintenance reserve is part of the approved standard program per TP-LP-008; tire reserve is unconditional for covered equipment transactions per TP-LP-009; security escrow is NOT USED as an operative program component per TP-LP-010 and is retained only as nonoperative reference material. Fuel-card/toll advances: ${formatBoolean(payload.operationalElections.fuelCardTollAdvances)}.`,
      `Ancillary service elections: ${ancillary}.`,
      `Applicable fees: ${fees}.`,
      `Governing law input: ${payload.governingLaw}. Jurisdiction/forum input: ${payload.jurisdiction}. Equipment transaction characterization: COUNSEL_UNRESOLVED. Choice-of-law, forum, worker-classification, tax, financing, and enforceability decisions remain unresolved for counsel.`,
      `Contractual deadlines: ${deadlines}.`,
      'All blanks used for original signatures, initials, actual notices, actual delivery condition observations, or facts unavailable at preparation remain intentionally blank and must be completed only through a legally approved execution process.'
    ].join('\n')
  };
}


const COMMON_TRANSACTION_FIELD_KEYS = ['effectiveDate','contractorLegalName','tractorUnitNumber','tractorVin','trailerUnitNumber','trailerVin'];
export const DOCUMENT_FIELD_MAPPINGS: Record<string, string[]> = {
  'independent-contractor-operating-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'carrierUsdot','carrierMc','carrierLegalName','carrierAddress','carrierEmail'],
  'equipment-lease-part-376-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','lessorAddress','lessorEmail'],
  'lease-purchase-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'documentedVehiclePurchaseCostCents','documentedReconditioningCostCents','vehiclePurchaseEvidence','reconditioningEvidence','valuationEvidence','acceleratedOwnershipEconomics','financingProviderType','relatedPartyRelationshipSummary','financingChargeCents','nominalAnnualFinancingRatePercent','paymentContinuationIndependentOfCarrier','lessorLegalName','lessorAddress','lessorEmail','tractorYearMakeModel','tractorOdometerMiles','purchasePriceCents','weeklyPaymentCents','paymentTermMonths','startupDeferralWeeks','residualAmountCents','governingLaw'],
  'walk-away-lease-option-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'walkawayLeaseTerms','walkawayStructure','lessorLegalName','weeklyPaymentCents','weeklyTrailerRentCents','tractorYearMakeModel','tractorOdometerMiles'],
  'equipment-schedule': [...COMMON_TRANSACTION_FIELD_KEYS,'walkawayLeaseTerms','walkawayStructure','documentedVehiclePurchaseCostCents','documentedReconditioningCostCents','vehiclePurchaseEvidence','reconditioningEvidence','valuationEvidence','acceleratedOwnershipEconomics','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','paymentTermWeeks','startupDeferralWeeks','residualAmountCents'],
  'equipment-purchase-financial-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'documentedVehiclePurchaseCostCents','documentedReconditioningCostCents','vehiclePurchaseEvidence','reconditioningEvidence','valuationEvidence','acceleratedOwnershipEconomics','financingProviderType','financingChargeCents','nominalAnnualFinancingRatePercent','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','residualAmountCents','contractualDeadlines'],
  'equipment-purchase-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'documentedVehiclePurchaseCostCents','documentedReconditioningCostCents','vehiclePurchaseEvidence','reconditioningEvidence','valuationEvidence','acceleratedOwnershipEconomics','lessorLegalName','financingProviderType','relatedPartyRelationshipSummary','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','paymentTermWeeks','startupDeferralWeeks','residualAmountCents','financingChargeCents','paymentContinuationIndependentOfCarrier'],
  'equipment-financing-cost-payment-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'documentedVehiclePurchaseCostCents','documentedReconditioningCostCents','vehiclePurchaseEvidence','reconditioningEvidence','valuationEvidence','acceleratedOwnershipEconomics','lessorLegalName','financingProviderType','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','paymentTermWeeks','startupDeferralWeeks','residualAmountCents','financingChargeCents','nominalAnnualFinancingRatePercent'],
  'contractor-equipment-financing-election-acknowledgment': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','relatedPartyRelationshipSummary','paymentContinuationIndependentOfCarrier'],
  'equipment-default-cure-repossession-disposition-procedure': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','purchasePriceCents','financingChargeCents','contractualDeadlines'],
  'driver-facing-total-cost-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'walkawayLeaseTerms','walkawayStructure','documentedVehiclePurchaseCostCents','documentedReconditioningCostCents','vehiclePurchaseEvidence','reconditioningEvidence','valuationEvidence','acceleratedOwnershipEconomics','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','residualAmountCents'],
  'trailer-interchange-lease-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'weeklyTrailerRentCents','trailerRentalElection'],
  'trailer-program-selection-cost-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'compensationProgramCode','contractorPercent','weeklyTrailerRentCents','trailerRentalElection'],
  'compensation-accessorial-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'compensationProgramCode','contractorPercent','carrierPercent'],
  'settlement-deduction-chargeback-authorization': [...COMMON_TRANSACTION_FIELD_KEYS,'weeklyPaymentCents','weeklyTrailerRentCents','startupDeferralWeeks'],
  'security-interest-ucc-authorization': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','lessorAddress','lessorEmail','purchasePriceCents'],
  'title-transfer-bill-sale-lien-release': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','residualAmountCents','contractualDeadlines'],
  'equipment-group-tri-party-lease-consent': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','lessorAddress','lessorEmail','carrierLegalName'],
  'insurance-elections-certificates': [...COMMON_TRANSACTION_FIELD_KEYS,'insuranceElections'],
  'supplemental-insurance-participation-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'insuranceElections'],
  'maintenance-reserve-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'escrowReserveElections'],
  'tire-reserve-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'escrowReserveElections'],
  'security-escrow-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'escrowReserveElections','contractualDeadlines'],
  'fuel-card-toll-advance-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'operationalElections'],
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
  { id: 'financing.purchase_price_range', fieldKeys: ['purchasePriceCents'], pattern: /\$\[30,000–70,000\]|\[30,000–70,000\]/g, render: (payload) => payload.transactionType === 'walkaway_lease' ? 'not applicable — no purchase right or ownership economics exist in this walk-away lease' : money(requirePurchaseEcon(payload.purchasePriceCents, 'purchasePriceCents')) },
  { id: 'financing.payment_term_long_unit_in_bracket', fieldKeys: ['paymentTermMonths'], pattern: /\[12 months \/ 18 months \/ 24 months \/ 30 months \/ 36 months\]|\[12 months \/ 18 months \/ 24 months \/ 30 months\]/g, render: (payload) => `${payload.paymentTermMonths} months` },
  { id: 'financing.payment_term_long_bare', fieldKeys: ['paymentTermMonths'], pattern: /\[12 \/ 18 \/ 24 \/ 30 \/ 36\]|\[12 \/ 18 \/ 24 \/ 30\]|\[12\/18\/24\/30\/36\]|\[12\/18\/24\/30\]/g, render: (payload) => `${payload.paymentTermMonths}` },
  { id: 'financing.weekly_payment_dual_track', fieldKeys: ['weeklyPaymentCents','transactionType'], pattern: /accelerated ownership track \$\[500–750\] or walk-away lease track \$\[500–850\]/g, render: (payload) => `${money(payload.weeklyPaymentCents)} — ${payload.transactionType === 'walkaway_lease' ? 'walk-away lease track' : 'accelerated ownership track'} selected` },
  { id: 'financing.weekly_payment_dual_track_authorization', fieldKeys: ['weeklyPaymentCents','transactionType'], pattern: /Accelerated ownership truck payment: \$\[500–750\] weekly per Equipment Schedule, or walk-away lease payment: \$\[500–850\] weekly per Walk-Away Lease Option Addendum/g, render: (payload) => payload.transactionType === 'walkaway_lease' ? `Walk-away lease payment: ${money(payload.weeklyPaymentCents)} weekly per Walk-Away Lease Option Addendum` : `Accelerated ownership truck payment: ${money(payload.weeklyPaymentCents)} weekly per Equipment Schedule` },
  { id: 'financing.weekly_payment_range', fieldKeys: ['weeklyPaymentCents'], pattern: /\$\[500–750\]|\[500–750\]|\$\[500–850 modeled range\]|\[500–850 modeled range\]|\$\[500–850\]|\[500–850\]|\$\[750–850 modeled range\]|\[750–850 modeled range\]|\$\[750–850\]|\[750–850\]/g, render: (payload) => money(payload.weeklyPaymentCents) },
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

const WALKAWAY_NO_OWNERSHIP_NEGATION = 'not applicable — this walk-away lease conveys no purchase right, no ownership equity, and no purchase credit';

function populateKnownFinancialDisclosureLine(line: string, payload: ContractTransactionPayload) {
  if (!/^Truck value:/i.test(line)) return line;
  const walkaway = payload.transactionType === 'walkaway_lease';
  return line
    .replace('Purchase option: $[____]', () => `Purchase option: ${walkaway ? WALKAWAY_NO_OWNERSHIP_NEGATION : money(requirePurchaseEcon(payload.residualAmountCents, 'residualAmountCents'))}`)
    .replace('Required down payment: $0', () => `Required down payment: ${money(payload.downPaymentCents)}`);
}

function populateOpeningBalanceLine(line: string, payload: ContractTransactionPayload) {
  if (!/^Opening remaining purchase balance:/i.test(line)) return line;
  if (payload.transactionType === 'walkaway_lease') return line.replace('Opening remaining purchase balance: $[____]', () => `Opening remaining purchase balance: ${WALKAWAY_NO_OWNERSHIP_NEGATION}`);
  return line.replace('Opening remaining purchase balance: $[____]', () => `Opening remaining purchase balance: ${money(requirePurchaseEcon(payload.purchasePriceCents, 'purchasePriceCents') - payload.downPaymentCents)}`);
}

function populateDocumentSpecificFinancialLine(line: string, payload: ContractTransactionPayload, documentSlug: string) {
  let economicsCache: ReturnType<typeof transactionEconomics> | null = null;
  const lazyEconomics = () => (economicsCache ??= transactionEconomics(payload));
  let result = line;
  if (documentSlug === 'equipment-purchase-financial-disclosure') {
    // C2-R7 walk-away coherent rendering: this disclosure is generated for walk-away leases
    // because equipment financing cost disclosure applies to the lease financing itself, but
    // every purchase-economic line renders as an explicit canonical negation — never a value,
    // never a silent blank. Lease-payment facts (weekly payment, count, totals) remain meaningful.
    const walkawayDisclosure = payload.transactionType === 'walkaway_lease';
    if (/^Equipment year\/make\/model:/i.test(result)) {
      result = result
        .replace('Equipment year/make/model: [____]', () => `Equipment year/make/model: ${payload.tractorYearMakeModel}`)
        .replace('VIN: [____]', () => `VIN: ${payload.tractorVin}`)
        .replace('Unit number: [____]', () => `Unit number: ${payload.tractorUnitNumber}`)
        .replace('Odometer: [____]', () => `Odometer: ${payload.tractorOdometerMiles.toLocaleString('en-US')}`)
        .replace('[CONTRACTOR-SELECTED INDEPENDENT EQUIPMENT LESSOR/SECURED PARTY]', () => `${payload.lessorLegalName}, ${payload.lessorAddress}`)
        .replace('Contractor legal name: [____]', () => `Contractor legal name: ${payload.contractorLegalName}`);
    }
    if (/^Stated cash price or agreed equipment value:/i.test(result)) result = walkawayDisclosure
      ? result.replace('Stated cash price or agreed equipment value: $[____]', () => `Stated cash price or agreed equipment value: ${WALKAWAY_NO_OWNERSHIP_NEGATION}`)
      : result.replace('Stated cash price or agreed equipment value: $[____]', () => `Stated cash price or agreed equipment value: ${money(requirePurchaseEcon(payload.purchasePriceCents, 'purchasePriceCents'))}`);
    if (/^(Initial required payment:|Down payment:)/i.test(result)) {
      result = result
        .replace('Down payment: $[____ configurable; zero is the program baseline]', () => `Down payment: ${money(payload.downPaymentCents)}`)
        .replace('Weekly payment: $[____]', () => `Weekly payment: ${money(payload.weeklyPaymentCents)}`)
        .replace('Number of scheduled weekly payments: [____]', () => `Number of scheduled weekly payments: ${payload.paymentTermWeeks}`)
        .replace(/The first two weekly payments of \$\[____\] each/, () => `The first two weekly payments of ${money(payload.weeklyPaymentCents)} each`)
        .replace('Total of all scheduled payments, including deferred payments: $[____]', () => `Total of all scheduled payments, including deferred payments: ${money(walkawayDisclosure ? payload.weeklyPaymentCents * payload.paymentTermWeeks : lazyEconomics().totalScheduledPaymentsCents)}`);
    }
    if (/^Stated interest or finance charge/i.test(result)) {
      result = walkawayDisclosure
        ? result
          .replace('Total finance-charge equivalent: $[____]', () => 'Total finance-charge equivalent: $0 — no financing charge exists in this transaction')
          .replace('Residual or balloon payment, if any: $[____]', () => `Residual or balloon payment, if any: ${WALKAWAY_NO_OWNERSHIP_NEGATION}`)
          .replace('Purchase-option price: $[____]', () => `Purchase-option price: ${WALKAWAY_NO_OWNERSHIP_NEGATION}`)
          .replace('Total cost to acquire ownership, including all required payments, purchase option, and disclosed unavoidable fees: $[____]', () => `Total cost to acquire ownership, including all required payments, purchase option, and disclosed unavoidable fees: ${WALKAWAY_NO_OWNERSHIP_NEGATION}`)
        : result
          .replace('Total finance-charge equivalent: $[____]', () => `Total finance-charge equivalent: ${signedMoney(lazyEconomics().arithmeticExcessOverCashPriceCents)} arithmetic excess over stated cash price before legal/accounting characterization`)
          .replace('Residual or balloon payment, if any: $[____]', () => `Residual or balloon payment, if any: ${money(requirePurchaseEcon(payload.residualAmountCents, 'residualAmountCents'))}`)
          .replace('Purchase-option price: $[____]', () => `Purchase-option price: ${money(requirePurchaseEcon(payload.residualAmountCents, 'residualAmountCents'))}`)
          .replace('Total cost to acquire ownership, including all required payments, purchase option, and disclosed unavoidable fees: $[____]', () => `Total cost to acquire ownership, including all required payments, purchase option, and disclosed unavoidable fees: ${money(lazyEconomics().totalCostToOwnCents)}`);
    }
    if (/^Opening remaining purchase balance:/i.test(result)) result = walkawayDisclosure
      ? result.replace('Balance as of disclosure date: $[____]', () => `Balance as of disclosure date: ${WALKAWAY_NO_OWNERSHIP_NEGATION}`)
      : result.replace('Balance as of disclosure date: $[____]', () => `Balance as of disclosure date: ${money(requirePurchaseEcon(payload.purchasePriceCents, 'purchasePriceCents') - payload.downPaymentCents)} at synthetic preparation before payment events`);
  }
  if (documentSlug === 'equipment-schedule') {
    // C2-R7 walk-away coherent rendering: ownership-amortization lines have no meaning in a
    // no-purchase-right lease. They render as explicit canonical negations, never as values,
    // never as silent blanks, and never as accelerated-track economics.
    const walkawaySchedule = payload.transactionType === 'walkaway_lease';
    const noOwnershipEconomics = 'not applicable — this walk-away lease conveys no purchase right, no ownership equity, and no purchase credit';
    if (/^Tractor year\/make\/model:/i.test(result)) return `Tractor year/make/model: ${payload.tractorYearMakeModel}`;
    if (/^VIN:/i.test(result)) return `VIN: ${payload.tractorVin}`;
    if (/^Unit number:/i.test(result)) return `Unit number: ${payload.tractorUnitNumber}`;
    if (/^Odometer at delivery:/i.test(result)) return `Odometer at delivery: ${payload.tractorOdometerMiles.toLocaleString('en-US')}`;
    if (/^Program option selected:/i.test(result)) result = result.replace('[accelerated ownership track / walk-away lease option]', () => payload.transactionType === 'accelerated_lease_purchase' ? 'accelerated ownership track' : 'walk-away lease option');
    if (/^Voluntary initial or additional principal credit/i.test(result)) result = walkawaySchedule ? `Voluntary initial or additional principal credit, if any: ${noOwnershipEconomics}.` : result.replace('$[____]', () => money(payload.downPaymentCents));
    if (/^Amount remaining after voluntary principal credit/i.test(result)) result = walkawaySchedule ? `Amount remaining after voluntary principal credit: ${noOwnershipEconomics}.` : result.replace('$[____]', () => money(requirePurchaseEcon(payload.purchasePriceCents, 'purchasePriceCents') - payload.downPaymentCents));
    if (/^Startup deferral:/i.test(result)) {
      result = result
        .replace(/the first two weekly truck payments of \$\[____\] each, totaling \$\[____\]/, () => `the first two weekly truck payments of ${money(payload.weeklyPaymentCents)} each, totaling ${money(payload.weeklyPaymentCents * 2)}`);
    }
    if (/^Purchase-option amount at completion:/i.test(result)) result = walkawaySchedule ? `Purchase-option amount at completion: ${noOwnershipEconomics}.` : result.replace('$[____]', () => money(requirePurchaseEcon(payload.residualAmountCents, 'residualAmountCents')));
    if (/^Projected date or week when at least \$10,000/i.test(result)) result = walkawaySchedule ? `Projected date or week when at least $10,000 has been paid toward the truck: ${noOwnershipEconomics}.` : result.replace('[____]', () => `week ${lazyEconomics().weeksToTenThousandPrincipal} under the scheduled-payment arithmetic`);
    if (/^Calculation: weekly payments/i.test(result) && !walkawaySchedule) {
      result = result
        .replace('weekly payments of $[____]', () => `weekly payments of ${money(payload.weeklyPaymentCents)}`)
        .replace('for [____] weeks', () => `for ${lazyEconomics().weeksToTenThousandPrincipal} weeks`)
        .replace('voluntary additional principal of $[____]', () => `voluntary additional principal of ${money(payload.downPaymentCents)}`)
        .replace('equals $[____] paid', () => `equals ${money(payload.downPaymentCents + lazyEconomics().weeksToTenThousandPrincipal * payload.weeklyPaymentCents)} paid`);
    }
    if (/^Calculation: weekly payments/i.test(result) && walkawaySchedule) result = `Calculation: weekly payments — ${noOwnershipEconomics}.`;
    if (/^Total of scheduled payments:/i.test(result)) result = walkawaySchedule ? result.replace('$[____]', () => money(payload.weeklyPaymentCents * payload.paymentTermWeeks)) : result.replace('$[____]', () => money(lazyEconomics().totalScheduledPaymentsCents));
    if (/^Total cost to own/i.test(result)) result = walkawaySchedule ? `Total cost to own: ${noOwnershipEconomics}.` : result.replace('$[____]', () => money(lazyEconomics().totalCostToOwnCents));
    if (/^Finance-charge equivalent/i.test(result) && !walkawaySchedule) result = result.replace('$[____]', () => `${signedMoney(lazyEconomics().arithmeticExcessOverCashPriceCents)} arithmetic excess over stated cash price before legal/accounting characterization`);
  }
  if (documentSlug === 'maintenance-reserve-agreement') {
    // RESERVE-ELECT-1 canonical resolution: the maintenance reserve is part of the standard
    // program, not an election. The template's own marking is resolved to standard; an
    // optional variant is impossible under the current canonically approved program
    // configuration, so the marker never remains unresolved in a generated artifact.
    result = result.replace('that election must be written here: [standard / optional]', () => 'that election must be written here: standard — the maintenance reserve is part of the approved program and is not optional in this transaction');
  }
  if (documentSlug === 'walk-away-lease-option-addendum') {
    // C-1 rendering repair: the addendum is generated only when the authoritative facts
    // make it applicable (walkawaySelected=true), so its own applicability election marker
    // is resolved, never left as an unresolved internally inconsistent artifact.
    result = result.replace('[applicable / not applicable]', () => 'applicable');
    if (/^Equipment:/i.test(result)) {
      result = result.replace('Required down payment: $[____ configurable; zero is the program baseline]', () => `Required down payment: ${money(payload.downPaymentCents)}`);
    }
  }
  if (documentSlug === 'driver-facing-total-cost-disclosure') {
    const walkawayDisclosure = payload.transactionType === 'walkaway_lease';
    const noOwnershipDisclosure = 'not applicable — this walk-away lease conveys no purchase right, no ownership equity, and no purchase credit';
    if (/^Truck value:/i.test(result)) {
      result = walkawayDisclosure
        ? result
          .replace('Purchase option: $[____]', () => `Purchase option: ${noOwnershipDisclosure}`)
          .replace('Total cost to own: $[____]', () => `Total cost to own: ${noOwnershipDisclosure}`)
          .replace('Finance-charge equivalent: $[____]', () => 'Finance-charge equivalent: $0 — no financing charge exists in this transaction')
        : result
          .replace('Purchase option: $[____]', () => `Purchase option: ${money(requirePurchaseEcon(payload.residualAmountCents, 'residualAmountCents'))}`)
          .replace('Total cost to own: $[____]', () => `Total cost to own: ${money(lazyEconomics().totalCostToOwnCents)}`)
          .replace('Finance-charge equivalent: $[____]', () => `Finance-charge equivalent: ${signedMoney(lazyEconomics().arithmeticExcessOverCashPriceCents)} arithmetic excess before characterization`);
    }
    if (/^Truck payment:/i.test(result)) {
      result = result
        .replace('Truck payment: $[____]', () => `Truck payment: ${money(payload.weeklyPaymentCents)}`)
        .replace('Trailer program selection: [A contractor-owned, no rent / B standard rental $350/week / C newer-model rental $400/week / D all-inclusive trailer program at 70% contractor share]', () => `Trailer program selection: ${payload.compensationProgramCode} — ${payload.businessConfigurationSnapshot.programLabel}, weekly trailer rent ${money(payload.weeklyTrailerRentCents)}, rental ${formatBoolean(payload.trailerRentalElection)}`);
    }
  }
  return result;
}

function populateStartupDeferral(body: string, payload: ContractTransactionPayload) {
  if (payload.startupDeferralWeeks === 2) return body;
  return body
    .replaceAll('the first two weekly truck payments after lease commencement are deferred, not waived', () => 'the first two weekly truck payments after lease commencement are deferred, not waived')
    .replaceAll('the first two weekly payments deferred', () => 'the first two weekly payments deferred');
}

function populateGoverningLaw(body: string, payload: ContractTransactionPayload) {
  return body.replace(/Governing law: Illinois law\./g, () => `Governing law input: ${payload.governingLaw}. Mandatory federal leasing rules, safety law, worker-classification law, tax law, equipment-finance law, and non-waivable state protections control over conflicting language; final choice-of-law validity remains counsel-reviewed.`);
}

// C2A-R3 — material canonical lines are mapped explicitly rather than inferred only from
// placeholder shape. Any line matching these patterns is pre-signing material when blank,
// even when a regex would otherwise classify it as a future event or a business decision:
// TP-LP-001 initial term and transaction dates; TP-LP-004 applicability/election markers;
// TP-LP-032 acquisition cost/valuation/reconditioning/markup/cash-price terms; TP-LP-011
// insurer/policy/cost/deductible/coverage facts and election status; TP-LP-036 service
// pricing-version identifier/content hash lines; TP-LP-040 financing-election content;
// TP-LP-048 matrix rows and artifact references; party legal-name identification blanks;
// payment schedule dates/term facts.
const PRE_SIGNING_MATERIAL_LINE = /initial term is|valuation\/appraisal|acquisition (?:cost|price)|agreed equipment value|reconditioning|exact markup|cash price|payment due day|first payment date|last scheduled payment|insurer|policy(?:\/| or )certificate|deductible|loss payee|coverage dates|pricing.?version|terms disclosure hash|(?:contractor|lessor|financing provider|equipment owner) (?:\((?:equipment|trailer|equipment financing)[^)]*\) )?legal name:\s*\[|trailer owner\/lessor (?:address|email)|\bpolicy number|cancellation rights|affirmative election status|\[applicable \/ not applicable\]|months selected/i;
// Matrix/artifact-reference material lines are pre-signing only in the artifact-bearing
// documents themselves (TP-LP-040/048). In event-completion instruments — inspection forms,
// signed-copy confirmations — hash/row blanks are future-event completion by construction.
const ARTIFACT_REFERENCE_MATERIAL_LINE = /artifact hash|completed version|ownership interest in each related|decision-independence|officer, director, or manager|financing support provided|guarantees given or received|family, proxy, or nominee|source of each stated fact/i;
const ARTIFACT_BEARING_SLUGS = new Set(['contractor-equipment-financing-election-acknowledgment', 'related-party-disclosure-attachment']);

function isPreSigningMaterialLine(documentSlug: string, line: string): boolean {
  if (PRE_SIGNING_MATERIAL_LINE.test(line)) return true;
  if (ARTIFACT_BEARING_SLUGS.has(documentSlug) && ARTIFACT_REFERENCE_MATERIAL_LINE.test(line)) return true;
  return false;
}

export function scanUnresolvedContractFields(documentSlug: string, sections: ContractSection[]): UnresolvedFieldReportEntry[] {
  const entries: UnresolvedFieldReportEntry[] = [];
  for (const section of sections) {
    for (const rawLine of section.body.split(/\n+/)) {
      const line = rawLine.trim();
      if (!line) continue;
      const hasUnresolvedToken = /BUSINESS INPUT REQUIRED|\[____\]|\[____________\]|\[________________________________\]|\[[^\]\n]*(?:____|\/)[^\]\n]*\]|\$\[[^\]\n]*\]/i.test(line);
      if (!hasUnresolvedToken || /^\[[ xX]?\]/.test(line)) continue;
      const material = isPreSigningMaterialLine(documentSlug, line);
      const futureEvent = !material && (/signature|printed name|\bdate:\s*\[|initials|inspection|observation|approval:\s*\[name\/date\]|GO \/ NO GO|payoff quote good through|training on \[date\]/i.test(line) || /signed artifact is hash-pinned/.test(line) || /using your own figures/.test(line));
      const missingTransactionInput = material || /\$\[(?:30,000–70,000|500–750|500–850[^\]]*|750–850[^\]]*)\]|\[(?:12 months \/ 18 months \/ 24 months \/ 30 months|12 \/ 18 \/ 24 \/ 30|12\/18\/24\/30)\]|\[CONTRACTOR LEGAL NAME\]|\[year\/make\/model\]/i.test(line);
      const classification: UnresolvedFieldClassification = futureEvent ? 'intentional_future_event' : missingTransactionInput ? 'missing_transaction_input' : 'unresolved_legal_or_business_decision';
      const blockingScope: UnresolvedBlockingScope = material
        ? 'pre_signing_material'
        : classification === 'intentional_future_event'
          ? 'future_event_or_signature_completion'
          : classification === 'missing_transaction_input'
            ? 'pre_signing_material'
            : 'counsel_or_business_decision_blocker';
      entries.push({
        documentSlug,
        heading: section.heading,
        line: line.slice(0, 500),
        classification,
        blockingScope,
        reason: material
          ? 'Material pre-signing transaction fact (canonically enumerated) remained unpopulated; generation must fail closed.'
          : futureEvent
            ? 'Future event, signature, approval, observation, or event date remains blank until the event actually occurs.'
            : missingTransactionInput
              ? 'A material structured transaction field remained unpopulated and requires correction or an explicit inapplicability decision.'
              : 'Unresolved legal, business, or transaction-specific decision was not inferred from unrelated fields.'
      });
    }
  }
  return entries;
}

export type VerifiedArtifactRenderContext = {
  templateVersions?: Record<string, { version: string; htmlSha256: string }>;
  election?: {
    id: string;
    structure: 'contractor_owned' | 'independent_third_party_financing' | 'equipment_group_in_house';
    canonicalPayloadHash: string;
    providerLegalName: string | null;
    providerAddress: string | null;
    providerEmail: string | null;
  };
  matrix?: {
    id: string;
    version: number;
    contentSha256: string;
    rows: Array<{ legalName: string; role: string; ownershipPercentType: Array<{ entityLegalName: string; ownershipPercentBasisPoints: number; ownershipType: string }>; officerDirectorManagerOverlap: boolean | null; financingSupport: boolean | null; guaranteesGivenOrReceived: boolean | null; familyProxyNomineeRelationship: boolean | null; decisionIndependenceFacts: string | null; evidenceSource: string | null; evidenceDate: string | null; evidenceReference: string | null }>;
  };
};

// C2A-R3 rendering support — populate enumerated pre-signing material lines from canonical
// payload facts and verified artifacts. These facts exist in the transaction input; blanks
// are never acceptable in a signing-ready package. Lines whose facts have no canonical source
// remain blank and classify as blockers rather than being fabricated.
function populatePreSigningMaterialLine(line: string, payload: ContractTransactionPayload, documentSlug: string, artifacts?: VerifiedArtifactRenderContext): string {
  let result = line;
  const isWalkaway = payload.transactionType === 'walkaway_lease';
  // party-identification legal names (distinct from future-event signature/printed-name lines)
  result = result.replace(/(Contractor(?: \([^)]*\))? legal name: )\[_{4,}\]/g, (_match, prefix: string) => `${prefix}${payload.contractorLegalName}`);
  result = result.replace(/(Contractor(?: \([^)]*\))? legal name: )\[____\]/g, (_match, prefix: string) => `${prefix}${payload.contractorLegalName}`);
  if (/Equipment financing provider legal name: \[_{4,}\]/.test(result)) {
    const providerName = artifacts?.election?.providerLegalName ?? payload.lessorLegalName;
    result = result.replace(/Equipment financing provider legal name: \[_{4,}\]/, () => `Equipment financing provider legal name: ${providerName}`);
  }
  if (/Equipment seller\/financing provider legal name: \[_{4,}\]/.test(result)) {
    const providerName = artifacts?.election?.providerLegalName ?? payload.lessorLegalName;
    result = result.replace(/Equipment seller\/financing provider legal name: \[_{4,}\]/, () => `Equipment seller/financing provider legal name: ${providerName}`);
  }
  if (/^Equipment lessor or financing provider legal name: \[____\]\.?$/.test(result.trim()) || /Equipment lessor or financing provider legal name: \[____\]/.test(result)) {
    const providerName = artifacts?.election?.providerLegalName ?? payload.lessorLegalName;
    result = result.replace('Equipment lessor or financing provider legal name: [____]', () => `Equipment lessor or financing provider legal name: ${providerName}`);
  }
  // walk-away minimum initial term selection mirrors the canonical payment term
  if (/\[____ months selected\]/.test(result)) {
    result = result.replace('[____ months selected]', () => `[${payload.paymentTermMonths} months selected]`);
  }
  // BUSINESS INPUT REQUIRED party-identity/effective-date lines — populated from canonical
  // payload facts and verified artifacts, never fabricated.
  const providerNameAny = artifacts?.election?.providerLegalName ?? payload.lessorLegalName;
  const providerAddressAny = artifacts?.election?.providerAddress ?? payload.lessorAddress;
  const providerEmailAny = artifacts?.election?.providerEmail ?? payload.lessorEmail;
  if (/^Effective date: BUSINESS INPUT REQUIRED/.test(result)) {
    result = result.replace('Effective date: BUSINESS INPUT REQUIRED', () => `Effective date: ${payload.effectiveDate}`);
  }
  if (/^Contractor legal name: BUSINESS INPUT REQUIRED/.test(result)) {
    result = result.replace('Contractor legal name: BUSINESS INPUT REQUIRED', () => `Contractor legal name: ${payload.contractorLegalName}`);
  }
  if (/^Equipment or unit number, if applicable: BUSINESS INPUT REQUIRED/.test(result)) {
    result = result.replace('Equipment or unit number, if applicable: BUSINESS INPUT REQUIRED', () => `Equipment or unit number, if applicable: ${payload.tractorUnitNumber}`);
  }
  if (/Equipment lessor\/financing provider legal name, address, and email: BUSINESS INPUT REQUIRED/.test(result)) {
    result = result.replace(/Equipment lessor\/financing provider legal name, address, and email: BUSINESS INPUT REQUIRED/, () => `Equipment lessor/financing provider legal name, address, and email: ${providerNameAny}, ${providerAddressAny}, ${providerEmailAny}`);
  }
  if (/^Equipment lessor legal name: BUSINESS INPUT REQUIRED/.test(result)) {
    result = result.replace(/Equipment lessor legal name: BUSINESS INPUT REQUIRED/, () => `Equipment lessor legal name: ${providerNameAny}`);
  }
  if (/^Equipment lessor address: BUSINESS INPUT REQUIRED/.test(result)) {
    result = result.replace('Equipment lessor address: BUSINESS INPUT REQUIRED', () => `Equipment lessor address: ${providerAddressAny}`);
  }
  if (/^Equipment lessor email: BUSINESS INPUT REQUIRED/.test(result)) {
    result = result.replace('Equipment lessor email: BUSINESS INPUT REQUIRED', () => `Equipment lessor email: ${providerEmailAny}`);
  }
  // TP-LP-011 insurance election lines. No affirmative election evidence means no coverage is
  // provided through the program and no deduction applies — the machine truth, rendered without
  // asserting a declination the contractor never made. Elected-coverge cost facts are required
  // pre-signing inputs; until insurance-program cost inputs exist, an elected line remains a
  // visible blocker rather than a fabrication.
  if (documentSlug === 'insurance-elections-certificates') {
    // only the no-election state is rendered affirmatively; an elected line's cost/deductible/
    // insurer facts have no canonical input source yet, so its blanks are left visible for the
    // scanner to classify as pre-signing material — generation fails closed rather than fabricating.
    const insuranceLine = (label: string, elected: boolean): string | null => {
      if (elected) return null;
      return `${label}: no affirmative election recorded — no coverage is provided through the program for this line; weekly cost $0.00; no deduction applies`;
    };
    // Positive election rendering: exact canonical cost facts only. Validation refuses the
    // payload upstream when an election lacks facts, so a missing-facts elected line here
    // still leaves the bracket visible — fail-closed invariant preserved at every layer.
    const facts = payload.insuranceCoverageFacts;
    if (/^- Physical damage: \[elected \/ declined \/ independently provided\]/.test(result)) {
      const physicalElected = payload.insuranceElections.tractorPhysicalDamage || payload.insuranceElections.trailerPhysicalDamage;
      if (physicalElected && facts?.physicalDamage) {
        const line = facts.physicalDamage;
        result = result.replace(/^- Physical damage: \[elected \/ declined \/ independently provided\]\. Weekly cost: \$\[____\]\. Deductible: \$\[____\]\./,
          () => `- Physical damage: elected. Weekly cost: ${money(line.weeklyCostCents)}. Deductible: ${money(line.deductibleCents)}. Insurer: ${line.insurer}. Coverage limits: ${line.coverageLimitsSummary}. Exclusions: ${line.exclusionsSummary}. Cancellation rights: ${line.cancellationRightsSummary}. Administrative margin portion of the weekly cost: ${money(line.administrativeMarginCents)}.`);
      } else {
        result = insuranceLine('- Physical damage', physicalElected) ?? result;
      }
    }
    if (/^- Bobtail \/ non-trucking liability: \[elected \/ declined \/ independently provided\]/.test(result)) {
      if (payload.insuranceElections.nonTruckingLiability && facts?.nonTruckingLiability) {
        const line = facts.nonTruckingLiability;
        result = result.replace(/^- Bobtail \/ non-trucking liability: \[elected \/ declined \/ independently provided\]\. Weekly cost: \$\[____\]\./,
          () => `- Bobtail / non-trucking liability: elected. Weekly cost: ${money(line.weeklyCostCents)}. Insurer: ${line.insurer}. Coverage limits: ${line.coverageLimitsSummary}. Exclusions: ${line.exclusionsSummary}. Cancellation rights: ${line.cancellationRightsSummary}. Administrative margin portion of the weekly cost: ${money(line.administrativeMarginCents)}.`);
      } else {
        result = insuranceLine('- Bobtail / non-trucking liability', payload.insuranceElections.nonTruckingLiability) ?? result;
      }
    }
    if (/^- Occupational accident: \[elected \/ declined\]/.test(result)) {
      if (payload.insuranceElections.occupationalAccident && facts?.occupationalAccident) {
        const line = facts.occupationalAccident;
        result = result.replace(/^- Occupational accident: \[elected \/ declined\]\. Weekly cost: \$\[____\]\./,
          () => `- Occupational accident: elected. Weekly cost: ${money(line.weeklyCostCents)}. Insurer: ${line.insurer}. Coverage limits: ${line.coverageLimitsSummary}. Exclusions: ${line.exclusionsSummary}. Cancellation rights: ${line.cancellationRightsSummary}. Administrative margin portion of the weekly cost: ${money(line.administrativeMarginCents)}.`);
      } else {
        result = insuranceLine('- Occupational accident', payload.insuranceElections.occupationalAccident) ?? result;
      }
    }
  }
  // TP-LP-036 per-service election rows: rows render only for signed affirmative elections,
  // fully populated with exact pricing-version identifier/hash, provider/recipient, price,
  // cancellation mechanics, and effective date. With no elections the artifact states that
  // fact affirmatively; blank or pre-marked rows are never rendered.
  if (documentSlug === 'optional-services-election-disclosure' && /service name: \[____\]/.test(result)) {
    const elections = payload.ancillaryServiceElections ?? [];
    if (elections.length === 0) {
      result = result.replace(/service name: \[____\][\s\S]*$/, () => 'no optional ancillary services are elected in this transaction — no affirmative signed election rows exist, and no ancillary service charge may be imposed. Election rows can never be blank, pre-marked, defaulted, or bundled; any future election arises only through a signed affirmative TP-LP-036 election row before package regeneration.');
    } else {
      const rows = elections.map((service) => `service name: ${service.name}; elected: yes — affirmative signed election row ${service.electionId} recorded before package generation; service provider and the recipient of every charge: ${service.thirdPartyProvider ?? 'carrier program'}; pricing-version reference — exact version identifier and content hash of the effective pricing version: version ${service.pricingVersion ?? service.priceVersionId}, hash ${service.pricingVersionHash ?? 'unavailable — blocker'}; contractor price ${money(service.contractorPriceCents)} per ${service.billingFrequency}; cancellation or withdrawal method, notice mechanics, and effective date: ${service.cancellationSummary ?? 'per the signed election terms'}, effective ${service.effectiveFrom ?? 'per election row'}`);
      result = result.replace(/service name: \[____\][\s\S]*?(?= An election without an affirmative yes marking|$)/, () => rows.join('\n'));
    }
  }
  // trailer owner/lessor identity — explicit canonical inputs, required when rental/interchange applies
  if (/^Trailer owner\/lessor legal name: BUSINESS INPUT REQUIRED/.test(result) && payload.trailerOwnerLessorLegalName) {
    result = result.replace('Trailer owner/lessor legal name: BUSINESS INPUT REQUIRED', () => `Trailer owner/lessor legal name: ${payload.trailerOwnerLessorLegalName}`);
  }
  if (/^Trailer owner\/lessor address: BUSINESS INPUT REQUIRED/.test(result) && payload.trailerOwnerLessorAddress) {
    result = result.replace('Trailer owner/lessor address: BUSINESS INPUT REQUIRED', () => `Trailer owner/lessor address: ${payload.trailerOwnerLessorAddress}`);
  }
  if (/^Trailer owner\/lessor email: BUSINESS INPUT REQUIRED/.test(result) && payload.trailerOwnerLessorEmail) {
    result = result.replace('Trailer owner/lessor email: BUSINESS INPUT REQUIRED', () => `Trailer owner/lessor email: ${payload.trailerOwnerLessorEmail}`);
  }
  // equipment-schedule acquisition/fair-market/markup disclosure — evidence-bound canonical inputs
  if (/Lessor acquisition cost: \$\[____\] — mandatory pre-signing disclosure/.test(result)) {
    if (isWalkaway) {
      result = result
        .replace('Lessor acquisition cost: $[____]', () => `Lessor acquisition cost: ${WALKAWAY_NO_OWNERSHIP_NEGATION}`)
        .replace('Independent fair-market value or appraisal source and date: [____]', () => 'Independent fair-market value or appraisal source and date: not applicable — no sale or purchase economics exist in this walk-away lease')
        .replace('Markup or margin over acquisition cost: $[____]', () => 'Markup or margin over acquisition cost: not applicable — no acquisition or markup exists in this walk-away lease');
    } else {
      const valuation = payload.valuationEvidence;
      const econ = payload.acceleratedOwnershipEconomics;
      result = result
        .replace('Lessor acquisition cost: $[____]', () => `Lessor acquisition cost: ${money((payload.documentedVehiclePurchaseCostCents ?? 0) + (payload.documentedReconditioningCostCents ?? 0))}`)
        .replace('Independent fair-market value or appraisal source and date: [____]', () => `Independent fair-market value or appraisal source and date: ${valuation ? `${valuation.providerOrSource}, ${valuation.valuationDate}, ${money(valuation.valuationAmountCents)}` : 'NOT PROVIDED'}`)
        .replace('Markup or margin over acquisition cost: $[____]', () => `Markup or margin over acquisition cost: ${money(econ?.markupAmountCents ?? 0)}`);
    }
  }
  if (/\[CONTRACTOR-SELECTED INDEPENDENT EQUIPMENT LESSOR\/SECURED PARTY\]/.test(result)) {
    const providerName = artifacts?.election?.providerLegalName ?? payload.lessorLegalName;
    const providerAddress = artifacts?.election?.providerAddress ?? payload.lessorAddress;
    result = result.replace('[CONTRACTOR-SELECTED INDEPENDENT EQUIPMENT LESSOR/SECURED PARTY]', () => `${providerName}, ${providerAddress}`);
  }
  // TP-LP-001 initial term — the transaction term is a canonical payload fact
  if (/The initial term is \[____\]/.test(result)) {
    result = result.replace('The initial term is [____]', () => `The initial term is ${payload.paymentTermMonths} months`);
  }
  if (documentSlug === 'equipment-purchase-financial-disclosure') {
    // acquisition/valuation facts — evidence-bound canonical inputs for accelerated ownership;
    // walk-away negation for walk-away leases (no purchase economics exist).
    if (/\[source\/date\/amount or NOT PROVIDED\]/.test(result)) {
      const valuation = payload.valuationEvidence;
      const rendered = isWalkaway
        ? WALKAWAY_NO_OWNERSHIP_NEGATION
        : valuation
          ? `${valuation.providerOrSource} / ${valuation.valuationDate} / ${money(valuation.valuationAmountCents)}`
          : 'NOT PROVIDED';
      result = result.replace('[source/date/amount or NOT PROVIDED]', () => rendered);
    }
    if (/Lessor acquisition cost, if required for review: \$\[____\]/.test(result)) {
      result = result.replace('Lessor acquisition cost, if required for review: $[____]', () => `Lessor acquisition cost, if required for review: ${isWalkaway ? WALKAWAY_NO_OWNERSHIP_NEGATION : money(payload.documentedVehiclePurchaseCostCents ?? 0)}`);
    }
    if (/Documented reconditioning cost included in price: \$\[____\]/.test(result)) {
      result = result.replace('Documented reconditioning cost included in price: $[____]', () => `Documented reconditioning cost included in price: ${isWalkaway ? WALKAWAY_NO_OWNERSHIP_NEGATION : money(payload.documentedReconditioningCostCents ?? 0)}`);
    }
    // payment schedule dates derived from canonical schedule facts: the first two weekly
    // payments are deferred, so collection begins at commencement + 14 days on the weekly
    // cadence; the final (deferred) payment lands two weeks beyond the nominal stream.
    if (/Payment due day: \[____\]/.test(result) && payload.commencementDate) {
      const commencement = new Date(`${payload.commencementDate}T00:00:00Z`);
      const firstPayment = new Date(commencement.getTime() + 14 * 24 * 3600 * 1000);
      const dayName = firstPayment.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
      const iso = (d: Date) => d.toISOString().slice(0, 10);
      const count = payload.acceleratedOwnershipEconomics?.paymentCount ?? payload.paymentTermWeeks;
      const lastPayment = new Date(firstPayment.getTime() + (count + 1 - 2) * 7 * 24 * 3600 * 1000);
      result = result
        .replace('Payment due day: [____]', () => `Payment due day: ${dayName}`)
        .replace('First payment date: [____]', () => `First payment date: ${iso(firstPayment)}`)
        .replace('Last scheduled payment date: [____]', () => `Last scheduled payment date: ${iso(lastPayment)}`);
    }
  }
  // TP-LP-042 startup-deferral confirmation — every fact is derivable from canonical
  // transaction inputs: equipment identity, controlling agreement identity/version/hash
  // (template snapshot), weekly payment, deferral amounts and dates (fixed two-week
  // deferral arithmetic), and the schedule-end addition dates of the deferred payments.
  if (documentSlug === 'startup-deferral-confirmation') {
    const isoDate = (d: Date) => d.toISOString().slice(0, 10);
    const DAY = 24 * 3600 * 1000;
    const commencement = payload.commencementDate ? new Date(`${payload.commencementDate}T00:00:00Z`) : null;
    result = result
      .replace('Equipment VIN: [____]. Equipment unit number: [____].', () => `Equipment VIN: ${payload.tractorVin}. Equipment unit number: ${payload.tractorUnitNumber}.`)
      .replace('Weekly payment amount: $[____].', () => `Weekly payment amount: ${money(payload.weeklyPaymentCents ?? 0)}.`)
      .replace('Contractor legal name: [____].', () => `Contractor legal name: ${payload.contractorLegalName}.`);
    const controllingSlug = isWalkaway ? 'walk-away-lease-option-addendum' : 'lease-purchase-agreement';
    const controllingId = isWalkaway ? 'TP-LP-004 Walk-Away Lease Option Addendum' : 'TP-LP-003 Accelerated Lease-Purchase Agreement';
    const controllingVersion = artifacts?.templateVersions?.[controllingSlug];
    if (controllingVersion) {
      result = result.replace(/Controlling agreement: \[TP-LP-003 Accelerated Lease-Purchase Agreement \/ TP-LP-004 Walk-Away Lease Option Addendum\], version and hash: \[____\]\./, () => `Controlling agreement: ${controllingId}, version ${controllingVersion.version}, hash: ${controllingVersion.htmlSha256}.`);
    }
    if (commencement) {
      const firstOriginal = new Date(commencement.getTime() + 7 * DAY);
      const secondOriginal = new Date(commencement.getTime() + 14 * DAY);
      const count = payload.acceleratedOwnershipEconomics?.paymentCount ?? payload.paymentTermWeeks ?? 0;
      const weekly = money(payload.weeklyPaymentCents ?? 0);
      result = result
        .replace('First deferred payment amount and original due date: $[____] / [____].', () => `First deferred payment amount and original due date: ${weekly} / ${isoDate(firstOriginal)}.`)
        .replace('Second deferred payment amount and original due date: $[____] / [____].', () => `Second deferred payment amount and original due date: ${weekly} / ${isoDate(secondOriginal)}.`);
      if (count > 0) {
        const firstPayment = new Date(commencement.getTime() + 14 * DAY);
        const lastPayment = new Date(firstPayment.getTime() + (count + 1 - 2) * 7 * DAY);
        const penultimate = new Date(lastPayment.getTime() - 7 * DAY);
        result = result.replace('Schedule-end addition dates for the two deferred payments: [____] and [____].', () => `Schedule-end addition dates for the two deferred payments: ${isoDate(penultimate)} and ${isoDate(lastPayment)}.`);
      }
    }
  }
  // TP-LP-005 equipment schedule — derivable transaction facts: agreed cash value (canonical
  // cash-price equality), carrier-lease term dates, security-interest cross-reference.
  if (documentSlug === 'equipment-schedule') {
    if (/Agreed cash value: \$\[____\] within the program range/.test(result)) {
      const cashPrice = isWalkaway ? null : (payload.acceleratedOwnershipEconomics?.cashPriceCents ?? payload.purchasePriceCents ?? null);
      if (cashPrice !== null) {
        result = result.replace(/Agreed cash value: \$\[____\] within the program range/, () => `Agreed cash value: ${money(cashPrice)} within the program range`);
      }
    }
    if (/Carrier-lease start date and time: \[____\]/.test(result)) {
      const endText = payload.endDate ? `${payload.endDate} end of day, or earlier completion of the payment schedule or termination per the controlling agreement` : 'completion of the payment schedule or termination per the controlling agreement';
      result = result.replace(/Carrier-lease start date and time: \[____\]\. Carrier-lease end date and time or circumstance: \[____\]\./, () => `Carrier-lease start date and time: ${payload.commencementDate ?? payload.effectiveDate} start of day. Carrier-lease end date and time or circumstance: ${endText}.`);
    }
    if (/Security-interest scope cross-reference \(TP-LP-003 sec\.16\): \[____\]/.test(result)) {
      result = result.replace('Security-interest scope cross-reference (TP-LP-003 sec.16): [____].', () => isWalkaway
        ? 'Security-interest scope cross-reference (TP-LP-003 sec.16): not applicable — this walk-away lease creates no purchase money security interest; equipment ownership remains with the lessor.'
        : 'Security-interest scope cross-reference (TP-LP-003 sec.16): the security interest secures only the documented cash-price balance evidenced in the Equipment Schedule and TP-LP-003 payment schedule — acquisition cost basis plus exactly-25-percent markup, nothing more.');
    }
  }
  // TP-LP-024 security interest/UCC — debtor and secured party identities are canonical party facts
  if (documentSlug === 'security-interest-ucc-authorization') {
    result = result.replace(/Debtor\/Contractor: \[____\]\. Secured party\/Lessor: BUSINESS INPUT REQUIRED/, () => `Debtor/Contractor: ${payload.contractorLegalName}. Secured party/Lessor: ${providerNameAny}`);
  }
  // TP-LP-021 walk-away milestone — canonical term fact for walk-away transactions; an honest
  // nonavailability statement for accelerated transactions (the tracks are mutually exclusive).
  if (/You may walk away after \[____\] under the written procedure/.test(result)) {
    result = result.replace('You may walk away after [____] under the written procedure', () => isWalkaway
      ? `You may walk away after completing the minimum initial term of ${payload.paymentTermMonths} months under the written procedure`
      : 'Walk-away termination is not available in this accelerated ownership transaction — the accelerated and walk-away tracks are mutually exclusive; this disclosure references the written procedure');
  }
  // TP-LP-011 §3 baseline: with positive program elections carrying exact canonical cost
  // facts, actual quoted costs replace the $250/week modeling amount affirmatively. The
  // modeling amount is never a chargeable premium in either state.
  if (documentSlug === 'insurance-elections-certificates' && result.includes('modeled at $250 per week until actual quotes replace it')) {
    const f = payload.insuranceCoverageFacts;
    const hasPositiveExact = (payload.insuranceElections.tractorPhysicalDamage || payload.insuranceElections.trailerPhysicalDamage) && !!f?.physicalDamage
      || payload.insuranceElections.nonTruckingLiability && !!f?.nonTruckingLiability
      || payload.insuranceElections.occupationalAccident && !!f?.occupationalAccident;
    if (hasPositiveExact) {
      result = result.replace('If using the program baseline, the contractor-elected physical damage/bobtail/occupational accident package is modeled at $250 per week until actual quotes replace it.',
        () => 'The contractor-elected coverage package is charged at the exact weekly costs stated in the election lines above — actual canonical program costs apply from the effective date, and the $250 per week modeling amount is not used, is not a premium, and may not be charged.');
    }
  }

  // TP-LP-011 "other coverage" — no other coverage is elected or provided through the program
  if (documentSlug === 'insurance-elections-certificates' && /^- Other coverage: \[____\]\.?$/.test(result.trim())) {
    result = '- Other coverage: none — no other coverage is elected or provided through the program in this transaction.';
  }
  // TP-LP-007 insurance deduction line — with no affirmative signed election the deduction is
  // exactly zero; the modeling placeholder is never a rendered transaction fact.
  if (/physical damage \/ bobtail \/ occupational accident package: \$\[250 modeling placeholder\]/.test(result)) {
    const anyInsuranceElection = payload.insuranceElections.tractorPhysicalDamage || payload.insuranceElections.trailerPhysicalDamage || payload.insuranceElections.occupationalAccident || payload.insuranceElections.nonTruckingLiability;
    if (!anyInsuranceElection) {
      result = result.replace('physical damage / bobtail / occupational accident package: $[250 modeling placeholder] weekly or actual policy cost', () => 'physical damage / bobtail / occupational accident package: $0.00 weekly — no affirmative contractor election recorded; no deduction applies');
    } else {
      const factsPositive = payload.insuranceCoverageFacts;
      const weeklyTotal = (payload.insuranceElections.tractorPhysicalDamage || payload.insuranceElections.trailerPhysicalDamage ? factsPositive?.physicalDamage?.weeklyCostCents ?? 0 : 0)
        + (payload.insuranceElections.nonTruckingLiability ? factsPositive?.nonTruckingLiability?.weeklyCostCents ?? 0 : 0)
        + (payload.insuranceElections.occupationalAccident ? factsPositive?.occupationalAccident?.weeklyCostCents ?? 0 : 0);
      if (weeklyTotal > 0) {
        result = result.replace('physical damage / bobtail / occupational accident package: $[250 modeling placeholder] weekly or actual policy cost', () => `physical damage / bobtail / occupational accident package: $${(weeklyTotal / 100).toFixed(2)} weekly — exact sum of signed affirmative election line costs; the modeling placeholder is not a premium and is never charged`);
      }
    }
  }

  // Batch E — equipment operational facts, allocation elections, program-conditional
  // alternatives, and derivable lease-term facts.
  const anyInsuranceElection = payload.insuranceElections.tractorPhysicalDamage || payload.insuranceElections.trailerPhysicalDamage || payload.insuranceElections.occupationalAccident || payload.insuranceElections.nonTruckingLiability;
  // Weekly insurance cost derives canonically as the exact sum of signed-election line
  // costs — never a management-captured input. With positive elections but missing facts
  // validation has already failed closed upstream; the zero fallback here is unreachable.
  const facts = payload.insuranceCoverageFacts;
  const derivedInsuranceWeeklyCents = (payload.insuranceElections.tractorPhysicalDamage || payload.insuranceElections.trailerPhysicalDamage ? facts?.physicalDamage?.weeklyCostCents ?? 0 : 0)
    + (payload.insuranceElections.nonTruckingLiability ? facts?.nonTruckingLiability?.weeklyCostCents ?? 0 : 0)
    + (payload.insuranceElections.occupationalAccident ? facts?.occupationalAccident?.weeklyCostCents ?? 0 : 0);
  const insuranceWeeklyCents = anyInsuranceElection ? derivedInsuranceWeeklyCents : 0;
  const insuranceCostText = anyInsuranceElection && derivedInsuranceWeeklyCents > 0
    ? `$${(derivedInsuranceWeeklyCents / 100).toFixed(2)} weekly actual elected policy cost — exact sum of the signed affirmative election line costs`
    : '$0.00 weekly — no contractor-elected insurance coverage is provided through the program in this transaction';

  // lease-term facts derivable from commencement/end inputs (376 addendum + carrier-lease facts)
  result = result.replace('The lease begins on [date/time] and ends on [date/time/circumstance]', () => `The lease begins on ${payload.commencementDate} at 00:00 and ends on ${payload.endDate} at 23:59, or earlier payoff, termination, or completion per the controlling agreement`);
  result = result.replace('Carrier-lease start date and time: [____]. Carrier-lease end date and time or circumstance: [____].', () => `Carrier-lease start date and time: ${payload.commencementDate} at 00:00. Carrier-lease end date and time or circumstance: ${payload.endDate} at 23:59, or earlier termination or completion per the controlling agreement.`);

  // program-conditional alternatives resolved by the selected compensation program
  result = result.replace('Contractor percentage [77% under Option A/B/C / 70% under Option D]', () => `Contractor percentage ${payload.contractorPercent}% under the selected trailer program`);
  // revenue definition is fixed canonically by the operative text of the addendum:
  // accessorials pass through at 100% outside the percentage base.
  result = result.replace('initialed here: [linehaul gross plus 100% documented accessorials / linehaul gross only]', () => 'initialed here: linehaul gross only — accessorials pass through at 100% outside the percentage base as fixed by the operative program definition in this addendum');

  // Schedule A allocation elections — management inputs recorded in the election artifact
  result = result.replace(/(- Loading\/unloading\/lumper reimbursement: )\[[^\]]+\]/, (_m, p1: string) => `${p1}${payload.lumperCostAllocation === 'carrier_absorbed' ? 'Carrier-absorbed' : 'Contractor actual documented cost with advance approval'}`);
  result = result.replace(/(- Fuel: )\[[^\]]+\]/, (_m, p1: string) => `${p1}${payload.fuelCostAllocation === 'carrier_absorbed' ? 'Carrier-absorbed' : 'Contractor'}`);
  result = result.replace(/(- Fuel taxes\/IFTA: )\[[^\]]+\]/, (_m, p1: string) => `${p1}${payload.iftaCostAllocation === 'carrier_absorbed' ? 'Carrier-absorbed' : 'Contractor actual documented cost'}`);
  result = result.replace(/(- Permits\/licenses\/base plates: )\[[^\]]+\]/, (_m, p1: string) => `${p1}${payload.permitsPlatesCostAllocation === 'carrier_absorbed' ? 'Carrier-absorbed' : 'Contractor actual documented cost'}`);
  result = result.replace(/(- Ferries\/scales: )\[[^\]]+\]/, (_m, p1: string) => `${p1}${payload.ferriesScalesCostAllocation === 'carrier_absorbed' ? 'Carrier-absorbed' : 'Contractor actual documented cost'}`);

  // equipment operational facts — explicit preparation inputs
  result = result.replace('Engine hours, if applicable: [____]', () => `Engine hours, if applicable: ${payload.tractorEngineHours == null ? 'not applicable — no hour meter equipped' : `${payload.tractorEngineHours} hours`}`);
  result = result.replace('Color and plate: [____]', () => `Color and plate: ${payload.tractorColor} / plate ${payload.tractorPlateNumber}`);
  result = result.replace('Mileage limitation: [none / terms].', () => `Mileage limitation: ${payload.mileageLimitationTerms}.`);
  result = result.replace(/Excess mileage charge: \[[^\]]+\]\./, () => `Excess mileage charge: ${payload.mileageLimitationTerms === 'none' ? '$0 — no mileage limitation applies' : (payload.excessMileageChargeTerms ?? '')}.`);
  result = result.replace('Factory warranty status: [active/expired/type].', () => `Factory warranty status: ${payload.factoryWarrantyStatus}.`);
  result = result.replace('Extended warranty or maintenance plan: [none/provider/coverage].', () => `Extended warranty or maintenance plan: ${payload.extendedWarrantyCoverage}.`);
  result = result.replace('Last PM date and mileage: [____].', () => `Last PM date and mileage: ${payload.tractorLastPmDate ? `${payload.tractorLastPmDate} at ${payload.tractorLastPmMileage ?? 0} miles` : 'no PM recorded since acquisition — first PM due per the preventive-maintenance schedule'}.`);
  result = result.replace('Known defects or deferred maintenance: [____].', () => `Known defects or deferred maintenance: ${payload.tractorKnownDefectsSummary}.`);
  result = result.replace('First evidence submission due date: [____].', () => `First evidence submission due date: ${payload.firstSafetyComplianceEvidenceDueDate}.`);
  result = result.replace('Possession-transfer date and time of day: [____]. Possession-transfer location: [____]. Receipt exchange both directions — issuer: [____]; equipment identification: [____]; date and time of day: [____]', () => `Possession-transfer date and time of day: ${payload.possessionTransferDate} at ${payload.possessionTransferTimeOfDay}. Possession-transfer location: ${payload.possessionTransferLocation}. Receipt exchange both directions — issuer: ${payload.lessorLegalName}; equipment identification: tractor ${payload.tractorUnitNumber} / VIN ${payload.tractorVin}; date and time of day: ${payload.possessionTransferDate} at ${payload.possessionTransferTimeOfDay}`);

  // tax/fee allocation elections
  const partyLabel = (v: string) => v === 'carrier' ? 'Carrier' : 'Contractor';
  result = result.replace('Sales/use tax, if applicable: [Contractor / Carrier]', () => `Sales/use tax, if applicable: ${partyLabel(payload.salesUseTaxAllocation)}`);
  result = result.replace('Title and registration fees: [Contractor / Carrier]', () => `Title and registration fees: ${partyLabel(payload.titleRegistrationFeeAllocation)}`);
  result = result.replace('2290 responsibility (heavy vehicle use tax): [Contractor / Carrier]', () => `2290 responsibility (heavy vehicle use tax): ${partyLabel(payload.heavyVehicleUseTaxAllocation)}`);
  // IRP/plate treatment is a fixed canonical program fact: Carrier-apportioned plates at the fixed $65/week program charge.
  result = result.replace(/IRP\/plate treatment: \[[^\]]+\]/, () => 'IRP/plate treatment: Carrier-apportioned plates under the Carrier IRP account at the fixed $65/week program charge');

  // UCC authorization facts
  result = result.replace('UCC filing responsibility and estimated filing cost: [____]', () => `UCC filing responsibility and estimated filing cost: ${payload.uccFilingResponsibility}`);
  result = result.replace('Title shall be held or lien-noted as follows: [____]', () => `Title shall be held or lien-noted as follows: ${payload.titleHoldingArrangement}`);

  // preventive-maintenance schedule — program service intervals are explicit inputs;
  // the federal periodic-inspection interval is fixed by law (49 CFR 396.17).
  result = result.replace('PM-A safety inspection interval: [____]', () => `PM-A safety inspection interval: ${payload.pmAInterval}`);
  result = result.replace('PM-B oil/filter and chassis service interval: [____]', () => `PM-B oil/filter and chassis service interval: ${payload.pmBInterval}`);
  result = result.replace('PM-C annual or deep inspection interval: [____]', () => `PM-C annual or deep inspection interval: ${payload.pmCInterval}`);
  result = result.replace('Federally required periodic inspection interval: [____]', () => 'Federally required periodic inspection interval: at least once every 12 months per 49 CFR 396.17');
  result = result.replace(/^Brakes: \[____\]\.?$/m, () => `Brakes: ${payload.brakesServiceInterval}.`);
  result = result.replace(/^Tires: \[____\]\.?$/m, () => `Tires: ${payload.tiresServiceInterval}.`);
  result = result.replace(/^Alignment: \[____\]\.?$/m, () => `Alignment: ${payload.alignmentServiceInterval}.`);
  result = result.replace(/^Aftertreatment\/DEF: \[____\]\.?$/m, () => `Aftertreatment/DEF: ${payload.aftertreatmentDefServiceInterval}.`);
  result = result.replace(/^Cooling system: \[____\]\.?$/m, () => `Cooling system: ${payload.coolingSystemServiceInterval}.`);
  result = result.replace(/^Fifth wheel: \[____\]\.?$/m, () => `Fifth wheel: ${payload.fifthWheelServiceInterval}.`);
  result = result.replace(/^Lights: \[____\]\.?$/m, () => `Lights: ${payload.lightsServiceInterval}.`);
  result = result.replace(/^Mudflaps: \[____\]\.?$/m, () => `Mudflaps: ${payload.mudflapsServiceInterval}.`);
  result = result.replace('Whether maintenance-account funds may be used for services in this schedule: [____]', () => `Whether maintenance-account funds may be used for services in this schedule: ${payload.maintenanceAccountUsableForSchedule ? 'yes — contractor-owned maintenance-account funds may be applied to services in this schedule per the maintenance-reserve agreement' : 'no — maintenance-account funds may not be applied to services in this schedule'}`);
  result = result.replace('Whether any portion of the services in this schedule is included in the lease payment: [____]', () => `Whether any portion of the services in this schedule is included in the lease payment: ${payload.leasePaymentIncludesScheduleServices ? 'yes — as stated in the equipment schedule' : 'no — no maintenance services are included in the lease or truck payment'}`);

  // equipment-purchase-financial-disclosure obligation facts — honest machine state
  if (/^Contractor maintenance obligations: \[____\]/.test(result)) {
    result = result.replace('Contractor maintenance obligations: [____].', () => 'Contractor maintenance obligations: Contractor is responsible for all maintenance and repair of the equipment per the preventive-maintenance schedule; no maintenance services are included in the truck payment.');
    result = result.replace('Lessor/warranty obligations: [____].', () => `Lessor/warranty obligations: factory warranty — ${payload.factoryWarrantyStatus}; extended warranty or maintenance plan — ${payload.extendedWarrantyCoverage}; no other lessor warranty or maintenance obligation exists.`);
    result = result.replace('Required insurance coverages and exact disclosed cost: [____].', () => `Required insurance coverages and exact disclosed cost: ${anyInsuranceElection ? insuranceCostText : '$0.00 weekly — no contractor-elected coverage is provided through the program in this transaction; cargo and auto liability are included in Carrier margin and are not separately charged'}.`);
    const electedReserves: string[] = [];
    if (payload.escrowReserveElections.maintenanceReserve) electedReserves.push('maintenance-reserve contributions at the per-mile rate stated in TP-LP-008 Maintenance Reserve Agreement');
    if (payload.escrowReserveElections.tireReserve) electedReserves.push('tire-reserve contributions at the rate stated in TP-LP-009 Tire Reserve Agreement');
    if (payload.escrowReserveElections.securityEscrow) electedReserves.push('security-escrow contributions as stated in TP-LP-010 Security Escrow Agreement');
    result = result.replace('Escrow/reserve contributions, legal owner, permitted uses, interest, accounting, and refund rights: [____].', () => `Escrow/reserve contributions, legal owner, permitted uses, interest, accounting, and refund rights: ${electedReserves.length ? `${electedReserves.join('; ')}; all reserve and escrow balances are contractor funds held in contractor-owned accounts, usable only for their stated purposes, accounted on every settlement, and unused balances are refundable under the applicable controlled agreements` : 'none — no escrow or reserve program is elected in this transaction and no escrow or reserve deduction is authorized'}.`);
  }

  // driver-facing cost disclosure — insurance package, other fixed items, arithmetic total
  result = result.replace('Contractor-elected insurance package: $[250 modeling baseline]', () => `Contractor-elected insurance package: ${anyInsuranceElection ? insuranceCostText : '$0.00 — no contractor-elected insurance package in this transaction'}`);
  if (payload.noAdditionalFeesAttested && payload.applicableFees.length === 0) {
    result = result.replace('Other fixed items: $[____]', () => 'Other fixed items: none — no additional fixed items are authorized or charged in this transaction');
  }
  if (/Total fixed weekly cost before fuel and variable expenses: \$\[____\]/.test(result) && payload.noAdditionalFeesAttested) {
    const totalFixedCents = payload.weeklyPaymentCents + payload.weeklyTrailerRentCents + insuranceWeeklyCents + 4615 + 6500;
    result = result.replace('Total fixed weekly cost before fuel and variable expenses: $[____]', () => `Total fixed weekly cost before fuel and variable expenses: $${(totalFixedCents / 100).toFixed(2)}`);
  }

  // settlement deduction authorization — track-conditional alternatives
  if (!isWalkaway) {
    result = result.replace(', or walk-away lease payment: $[500–850] weekly per Walk-Away Lease Option Addendum', () => ' — the walk-away lease payment alternative is not applicable to this accelerated ownership transaction');
  } else {
    result = result.replace(/- Accelerated ownership truck payment: \$\[[^\]]+\] weekly per Equipment Schedule, or walk-away lease payment: \$\[500–850\]/, (_m) => `- Walk-away lease payment: $${(payload.weeklyPaymentCents / 100).toFixed(2)}`);
  }
  result = result.replace(/(- Trailer rental payment: )\$\[350 standard used flatbed \/ 400 newer-model trailer\]/, (_m, p1: string) => {
    const rentText = payload.weeklyTrailerRentCents === 0 ? '$0.00 — the selected trailer program includes no separate trailer rent' : `$${(payload.weeklyTrailerRentCents / 100).toFixed(2)}`;
    return `${p1}${rentText}`;
  });

  // Batch F — startup-deferred payment schedule facts (derivable: two deferrals added as the
  // final two payment weeks), dollars-at-risk milestone arithmetic, Illinois tax classification
  // input, and the payment-method election.
  const deferralCount = payload.acceleratedOwnershipEconomics?.paymentCount ?? payload.paymentTermWeeks ?? 0;
  if (deferralCount > 0) {
    result = result.replace('Startup-deferred payment 1 amount: $[____], rescheduled to week: [____].', () => `Startup-deferred payment 1 amount: ${money(payload.weeklyPaymentCents)}, rescheduled to week: ${deferralCount + 1}.`);
    result = result.replace('Startup-deferred payment 2 amount: $[____], rescheduled to week: [____].', () => `Startup-deferred payment 2 amount: ${money(payload.weeklyPaymentCents)}, rescheduled to week: ${deferralCount + 2}.`);
    result = result.replace('Running total of deferred amounts: $[____].', () => `Running total of deferred amounts: ${money(payload.weeklyPaymentCents * 2)}.`);
  }
  if (!isWalkaway) {
    const weeksToTenThousand = payload.downPaymentCents >= 1_000_000 ? 0 : Math.ceil((1_000_000 - payload.downPaymentCents) / payload.weeklyPaymentCents);
    const milestonePaidCents = payload.downPaymentCents + weeksToTenThousand * payload.weeklyPaymentCents;
    result = result.replace('payments made of $[____] accrue purchase credit of $[____]', () => `payments made of ${money(milestonePaidCents)} accrue purchase credit of ${money(milestonePaidCents)}`);
  }
  result = result.replace('[ILLINOIS TAX CLASSIFICATION — BUSINESS/TAX-ADVISER INPUT REQUIRED]', () => payload.illinoisTaxClassification);
  result = result.replace('[direct pay / settlement pass-through]', () => payload.equipmentPaymentMethodElection === 'direct_pay' ? 'direct pay' : 'settlement pass-through');

  // trailer-interchange equipment identity — derivable canonical equipment facts
  if (documentSlug === 'trailer-interchange-lease-addendum') {
    result = result.replace('Trailer number: [____].', () => `Trailer number: ${payload.trailerUnitNumber}.`);
    const trailerType = /step-deck|stepdeck/i.test(payload.trailerYearMakeModel) ? 'step-deck' : /flatbed/i.test(payload.trailerYearMakeModel) ? 'flatbed' : null;
    if (trailerType) result = result.replace('Type: [flatbed / step-deck / other].', () => `Type: ${trailerType} — ${payload.trailerYearMakeModel}.`);
    result = result.replace(/^VIN: \[____\]\.$/m, () => `VIN: ${payload.trailerVin}.`);
    result = result.replace('[CONTRACTOR-SELECTED INDEPENDENT TRAILER OWNER/LESSOR — must not be Truck Provider LLC or commonly owned/controlled if relying on the Illinois owner-operator exclusion]', () => `${payload.trailerOwnerLessorLegalName ?? ''}, ${payload.trailerOwnerLessorAddress ?? ''}, ${payload.trailerOwnerLessorEmail ?? ''}`);
  }
  // Batch G — trailer-interchange rental terms: payment method, rental term, substitution procedure
  if (payload.trailerRentalElection) {
    if (payload.trailerPaymentMethodElection) result = result.replace('[direct payment / settlement pass-through]', () => payload.trailerPaymentMethodElection === 'settlement_pass_through' ? 'settlement pass-through' : 'direct payment');
    if (payload.trailerRentalTermElection) result = result.replace('[week-to-week / fixed term ending ____]', () => payload.trailerRentalTermElection === 'fixed_term' ? `fixed term ending ${payload.trailerRentalFixedTermEndDate ?? ''}` : 'week-to-week');
    if (payload.trailerSubstitutionProcedure) result = result.replace('Substitute trailer availability and breakdown procedures are described here: [____].', () => `Substitute trailer availability and breakdown procedures are described here: ${payload.trailerSubstitutionProcedure}.`);
  }
  return result;
}

// H0-R4/H0-R5: artifact-driven rendering. TP-LP-040 shows exactly one selected financing
// option with the other two visibly unselected; the TP-LP-048 reference carries exact artifact
// identity/version/hash. TP-LP-048 rows render the verified matrix facts; the artifact hash
// line carries the full content hash. When artifacts are absent (pure preview paths), lines
// remain unresolved rather than manufacturing facts.
function populateArtifactDrivenLine(line: string, payload: ContractTransactionPayload, documentSlug: string, artifacts?: VerifiedArtifactRenderContext): string {
  if (!artifacts) return line;
  let result = line;
  if (documentSlug === 'contractor-equipment-financing-election-acknowledgment' && artifacts.election) {
    const election = artifacts.election;
    if (/completed version and artifact hash: \[____\]/.test(result) && artifacts.matrix) {
      result = result.replace('completed version and artifact hash: [____]', () => `completed version ${artifacts.matrix!.version} (artifact ${artifacts.matrix!.id}), artifact hash: ${artifacts.matrix!.contentSha256}`);
    }
    if (/^\[ \] OPTION A — Contractor-owned equipment/i.test(result)) {
      if (election.structure === 'contractor_owned') {
        result = result.replace('[ ] OPTION A', () => '[X] OPTION A — SELECTED').replace('Equipment owner legal name: [____]', () => `Equipment owner legal name: ${payload.contractorLegalName}`).replace('Equipment owner address: [____]', () => 'Equipment owner address: on file with carrier');
      } else {
        result = result.replace('Equipment owner legal name: [____]', () => 'Equipment owner legal name: not elected in this transaction').replace('Equipment owner address: [____]', () => 'Equipment owner address: not elected in this transaction');
      }
    }
    if (/^\[ \] OPTION B — Independent third-party equipment financing/i.test(result)) {
      if (election.structure === 'independent_third_party_financing') {
        result = result.replace('[ ] OPTION B', () => '[X] OPTION B — SELECTED').replace('Equipment lessor or financing provider legal name: [____]', () => `Equipment lessor or financing provider legal name: ${election.providerLegalName}`).replace(/Equipment lessor or financing provider address: \[____\]/, () => `Equipment lessor or financing provider address: ${election.providerAddress}`);
      } else {
        result = result.replace('Equipment lessor or financing provider legal name: [____]', () => 'Equipment lessor or financing provider legal name: not elected in this transaction').replace(/Equipment lessor or financing provider address: \[____\]/, () => 'Equipment lessor or financing provider address: not elected in this transaction');
      }
    }
    if (/^\[ \] OPTION C — Equipment Group LLC in-house financing/i.test(result)) {
      if (election.structure === 'equipment_group_in_house') {
        result = result.replace('[ ] OPTION C', () => '[X] OPTION C — SELECTED').replace('Equipment Group LLC legal name: [____]', () => `Equipment Group LLC legal name: ${election.providerLegalName ?? 'Equipment Group LLC'}`).replace('Equipment Group LLC address: [____]', () => `Equipment Group LLC address: ${election.providerAddress ?? 'on file with carrier'}`);
      } else {
        result = result.replace('Equipment Group LLC legal name: [____]', () => 'Equipment Group LLC legal name: not elected in this transaction').replace('Equipment Group LLC address: [____]', () => 'Equipment Group LLC address: not elected in this transaction');
      }
    }
    if (/^Contractor \(equipment financing election declarant\) legal name:/.test(result)) {
      result = result.replace('Contractor (equipment financing election declarant) legal name: [________________________________]', () => `Contractor (equipment financing election declarant) legal name: ${payload.contractorLegalName}`);
    }
  }
  if (documentSlug === 'related-party-disclosure-attachment' && artifacts.matrix) {
    if (/artifact hash: \[____\]/.test(result)) {
      result = result.replace('artifact hash: [____]', () => `artifact hash: ${artifacts.matrix!.contentSha256} (artifact ${artifacts.matrix!.id}, version ${artifacts.matrix!.version})`);
    }
    const renderRowFacts = (legalName: string): string | null => {
      const row = artifacts.matrix!.rows.find((r) => r.legalName.toLowerCase() === legalName.toLowerCase());
      if (!row) return null;
      const ownership = row.ownershipPercentType.map((o) => `${o.ownershipPercentBasisPoints / 100}% ${o.ownershipType} in ${o.entityLegalName}`).join('; ') || 'no ownership interest recorded';
      const yn = (value: boolean | null) => value === null ? 'unknown' : value ? 'yes' : 'no';
      return `role ${row.role}; ownership: ${ownership}; officer/director/manager overlap: ${yn(row.officerDirectorManagerOverlap)}; financing support: ${yn(row.financingSupport)}; guarantees: ${yn(row.guaranteesGivenOrReceived)}; family/proxy/nominee: ${yn(row.familyProxyNomineeRelationship)}; decision independence: ${row.decisionIndependenceFacts ?? 'unknown'}; evidence ${row.evidenceReference ?? 'missing'} dated ${row.evidenceDate ?? 'missing'} (${row.evidenceSource ?? 'missing source'})`;
    };
    if (/^Row: Truck Provider LLC — all fields completed: \[____\]/.test(result)) {
      const facts = renderRowFacts('Truck Provider LLC');
      if (facts) result = result.replace('all fields completed: [____]', () => `all fields completed: ${facts}`);
    }
    if (/^Row: Equipment Group LLC — all fields completed: \[____\]/.test(result)) {
      const facts = renderRowFacts('Equipment Group LLC');
      if (facts) result = result.replace('all fields completed: [____]', () => `all fields completed: ${facts}`);
    }
    if (/^Row: entity or person legal name: \[____\]/.test(result)) {
      // the generic row carries the financing provider/lessor — the mandatory related entity
      // beyond the carrier and Equipment Group rows. When the provider IS Equipment Group (or
      // no further related entity exists), the row renders an explicit none statement; blanks
      // are never completion values in either path.
      const providerRow = artifacts.matrix.rows.find((r) => !['truck provider llc', 'equipment group llc'].includes(r.legalName.toLowerCase()));
      if (!providerRow) {
        result = 'Row: no additional related entity or person beyond the carrier and Equipment Group rows below exists in this transaction — every related entity or person is carried in the completed rows.';
      } else {
        const ownership = providerRow.ownershipPercentType.map((o) => `${o.ownershipPercentBasisPoints / 100}% ${o.ownershipType} in ${o.entityLegalName}`).join('; ') || 'no ownership interest in any related entity recorded';
        const yn = (value: boolean | null) => value === null ? 'unknown' : value ? 'yes' : 'no';
        const blank = /\[____\]/g;
        const replacements = [
          providerRow.legalName,
          providerRow.role,
          ownership,
          `overlap: ${yn(providerRow.officerDirectorManagerOverlap)}`,
          `financing support: ${yn(providerRow.financingSupport)}`,
          `guarantees given or received: ${yn(providerRow.guaranteesGivenOrReceived)}`,
          `family/proxy/nominee relationships: ${yn(providerRow.familyProxyNomineeRelationship)}`,
          providerRow.decisionIndependenceFacts ?? 'unknown',
          `${providerRow.evidenceSource ?? 'missing source'} verified ${providerRow.evidenceDate ?? 'missing date'} (${providerRow.evidenceReference ?? 'missing reference'})`
        ];
        let index = 0;
        result = result.replace(blank, () => replacements[index++] ?? 'none recorded');
      }
    }
    if (/^Additional rows: one completed row for every other related entity or person: \[____\]/.test(result)) {
      const others = artifacts.matrix.rows.filter((r) => !['truck provider llc', 'equipment group llc'].includes(r.legalName.toLowerCase())).slice(1);
      const rendered = others.length
        ? others.map((row) => `${row.legalName} — ${renderRowFacts(row.legalName)}`).join(' | ')
        : 'none — every related entity or person is carried in the rows above';
      result = result.replace('one completed row for every other related entity or person: [____]', () => `one completed row for every other related entity or person: ${rendered}`);
    }
  }
  // TP-LP-028 tri-party lease consent — overlap/control/payment facts render from the verified
  // matrix artifact rows rather than management text. Rows are boolean-complete only when the
  // lessor overlap facts are all negative; affirmative overlap requires named-person detail the
  // matrix schema does not yet carry, so affirmative-overlap transactions remain visible
  // blockers rather than partially-identified facts.
  if (documentSlug === 'equipment-group-tri-party-lease-consent' && artifacts.matrix) {
    const isWalkaway = payload.transactionType === 'walkaway_lease';
    const rows = artifacts.matrix.rows;
    const providerName = (artifacts.election?.providerLegalName ?? payload.lessorLegalName ?? '').toLowerCase();
    const lessorRow = rows.find((r) => r.legalName.toLowerCase() === providerName)
      ?? rows.find((r) => /lessor|financing provider/.test(r.role) && !/equipment group/i.test(r.legalName));
    const yn = (value: boolean | null) => value === null ? 'unknown' : value ? 'yes' : 'no';
    // (a) Equipment Group ownership chain — not applicable when the lessor is not Equipment Group
    const isEquipmentGroupLessor = /equipment group/i.test(providerName);
    if (/^\(a\) Equipment Group LLC ownership chain/.test(result)) {
      if (!isEquipmentGroupLessor) {
        result = result.replace('exact members/owners and percentages: [____], or state not applicable', () => 'exact members/owners and percentages: not applicable — the equipment lessor is not Equipment Group LLC in this transaction');
      } else {
        const egRow = rows.find((r) => /equipment group/i.test(r.legalName));
        const ownership = egRow?.ownershipPercentType.map((o) => `${o.ownershipPercentBasisPoints / 100}% ${o.ownershipType} in ${o.entityLegalName}`).join('; ');
        if (ownership) {
          result = result.replace('exact members/owners and percentages: [____], or state not applicable because the equipment lessor is not Equipment Group LLC.', () => `exact members/owners and percentages: ${ownership}.`);
        }
      }
    }
    if (lessorRow) {
      const allNegative = lessorRow.officerDirectorManagerOverlap === false
        && lessorRow.financingSupport === false
        && lessorRow.guaranteesGivenOrReceived === false
        && lessorRow.familyProxyNomineeRelationship === false;
      if (/^\(b\) Shared members or owners/.test(result)) {
        result = result.replace('[yes / no] — if yes, identify each: [____].', () => allNegative ? 'no — no shared members or owners; no overlap to identify.' : '[yes / no] — if yes, identify each: [____].');
      }
      if (/^\(c\) Shared officers or managers/.test(result)) {
        result = result.replace('[yes / no] — if yes, identify each: [____].', () => lessorRow.officerDirectorManagerOverlap === false ? 'no — no shared officers or managers; no overlap to identify.' : '[yes / no] — if yes, identify each: [____].');
      }
      if (/^\(d\) Shared directors or equivalent control persons/.test(result)) {
        result = result.replace('[yes / no] — if yes, identify each: [____].', () => lessorRow.officerDirectorManagerOverlap === false ? 'no — no shared directors or equivalent control persons; no overlap to identify.' : '[yes / no] — if yes, identify each: [____].');
      }
      if (/^\(e\) Family, proxy, nominee, trust, or power-of-attorney/.test(result)) {
        result = result.replace('[yes / no] — if yes, identify each: [____].', () => lessorRow.familyProxyNomineeRelationship === false ? 'no — no family, proxy, nominee, trust, or power-of-attorney relationships affecting control.' : '[yes / no] — if yes, identify each: [____].');
      }
      if (/^\(f\) Financing support, guarantees, or cross-collateralization/.test(result)) {
        result = result.replace('[yes / no] — if yes, describe: [____].', () => (lessorRow.financingSupport === false && lessorRow.guaranteesGivenOrReceived === false) ? 'no — no financing support, guarantees, or cross-collateralization between the entities.' : '[yes / no] — if yes, describe: [____].');
      }
      if (/^\(g\) Common-control statement/.test(result) && allNegative) {
        result = result.replace('the entities are [commonly controlled / not commonly controlled] as a matter of fact: [____].', () => `the entities are not commonly controlled as a matter of fact: ${lessorRow.decisionIndependenceFacts ?? 'no common ownership, management, control, financing support, guarantee, or family/proxy/nominee relationship is recorded in the verified related-party matrix'} (matrix evidence ${lessorRow.evidenceReference ?? 'reference missing'} dated ${lessorRow.evidenceDate ?? 'date missing'}).`);
      }
    }
    // (h) arms-length pricing support — the canonical accelerated economics evidence chain:
    // documented acquisition cost plus exactly-25-percent markup with independent valuation.
    if (/^\(h\) Arms-length pricing representation/.test(result) && !isWalkaway) {
      const econ = payload.acceleratedOwnershipEconomics;
      if (econ) {
        result = result.replace('supported by: [____], or state not consistent and explain: [____].', () => `supported by: documented vehicle purchase cost evidence ${econ.vehiclePurchaseEvidence.evidenceReference} dated ${econ.vehiclePurchaseEvidence.evidenceDate} plus documented reconditioning evidence ${econ.reconditioningEvidence.evidenceReference} dated ${econ.reconditioningEvidence.evidenceDate} with markup exactly 25 percent disclosed as a separate visible line, and independent valuation evidence ${econ.valuationEvidence.providerOrSource} dated ${econ.valuationEvidence.valuationDate} amount ${money(econ.valuationEvidence.valuationAmountCents)}; the or-state-not-consistent alternative does not apply because the representation is supported.`);
      }
    }
    // payment method — canonical direct-payment continuation fact
    if (/Payment method selected: \[direct payment \/ authorized settlement pass-through\]/.test(result)) {
      result = result.replace('Payment method selected: [direct payment / authorized settlement pass-through].', () => payload.paymentContinuationIndependentOfCarrier
        ? 'Payment method selected: direct payment — contractor pays the equipment lessor directly; continuation independent of the carrier relationship is affirmed in the transaction input.'
        : 'Payment method selected: BLOCKER — direct payment continuation independent of the carrier relationship is not affirmed in the transaction input; the payment method cannot be represented.');
    }
  }
  return result;
}

export function populateTemplateSections(sourceSections: ContractSection[], payload: ContractTransactionPayload, documentSlug: string, artifacts?: VerifiedArtifactRenderContext): ContractSection[] {
  const populated = sourceSections.map((section) => {
    let body = section.body.split(/\n/).map((line) => {
      let result = applyStructuredReplacements(line, payload, STRUCTURED_LINE_REPLACEMENTS, documentSlug);
      result = applyStructuredReplacements(result, payload, STRUCTURED_BODY_REPLACEMENTS, documentSlug);
      result = populateKnownFinancialDisclosureLine(result, payload);
      result = populateOpeningBalanceLine(result, payload);
      result = populateDocumentSpecificFinancialLine(result, payload, documentSlug);
      result = populateArtifactDrivenLine(result, payload, documentSlug, artifacts);
      result = populatePreSigningMaterialLine(result, payload, documentSlug, artifacts);
      return result;
    }).join('\n');
    body = populateStartupDeferral(body, payload);
    body = populateGoverningLaw(body, payload);
    return { heading: section.heading, body };
  });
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
