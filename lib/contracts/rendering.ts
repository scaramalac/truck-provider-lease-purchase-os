import { createHash } from 'node:crypto';
import type { ContractTransactionPayload } from './field-dictionary';
import { renderSectionsPdf } from '@/lib/pdf-renderer';
import { createSimpleDocx } from './docx-writer';
import { financingRateEquivalentPercent } from '@/lib/finance/equipment-group';

export type ContractSection = { heading: string; body: string };
export type UnresolvedFieldClassification = 'intentional_future_event' | 'unresolved_legal_or_business_decision' | 'missing_transaction_input';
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

function transactionEconomics(payload: ContractTransactionPayload) {
  const totalScheduledPaymentsCents = payload.weeklyPaymentCents * payload.paymentTermWeeks;
  const disclosedFeesCents = payload.applicableFees.reduce((sum, fee) => sum + fee.amountCents, 0);
  const totalCostToOwnCents = payload.downPaymentCents + totalScheduledPaymentsCents + payload.residualAmountCents + disclosedFeesCents;
  const arithmeticExcessOverCashPriceCents = totalCostToOwnCents - payload.purchasePriceCents;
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
  const implicitRate = financingRateEquivalentPercent({ financedBalanceCents: Math.max(0, payload.purchasePriceCents - payload.downPaymentCents), weeklyPaymentCents: payload.weeklyPaymentCents, termWeeks: payload.paymentTermWeeks, startupDeferralWeeks: payload.startupDeferralWeeks, finalPaymentCents: payload.residualAmountCents });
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
      `Purchase price: ${money(payload.purchasePriceCents)}. Down payment: ${money(payload.downPaymentCents)}. Weekly truck payment: ${money(payload.weeklyPaymentCents)}. Payment term: ${payload.paymentTermMonths} months (${payload.paymentTermWeeks} weekly payments). Startup deferral: ${payload.startupDeferralWeeks} week(s). Purchase option type: ${payload.purchaseOptionType}. Residual/purchase-option amount: ${money(payload.residualAmountCents)}.`,
      `Financing disclosure input: total financing charge ${money(payload.financingChargeCents)}; nominal annual financing-rate input ${payload.nominalAnnualFinancingRatePercent}%; implicit nominal annual rate equivalent ${implicitRate.implicitNominalAnnualRatePercent}%; effective annual rate equivalent ${implicitRate.effectiveAnnualRateEquivalentPercent}%; equipment payments may continue independently after carrier exit: ${payload.paymentContinuationIndependentOfCarrier ? 'yes' : 'no'}. These are unapproved modeling inputs, not an approved interest rate or APR disclosure.`,
      `Controlled arithmetic disclosure: total scheduled payments ${money(payload.weeklyPaymentCents * payload.paymentTermWeeks)}; itemized applicable fees ${money(payload.applicableFees.reduce((sum, fee) => sum + fee.amountCents, 0))}; total cost to own before tax/registration or later-event charges ${money(payload.downPaymentCents + payload.weeklyPaymentCents * payload.paymentTermWeeks + payload.residualAmountCents + payload.applicableFees.reduce((sum, fee) => sum + fee.amountCents, 0))}; arithmetic excess over stated cash price ${signedMoney(payload.downPaymentCents + payload.weeklyPaymentCents * payload.paymentTermWeeks + payload.residualAmountCents + payload.applicableFees.reduce((sum, fee) => sum + fee.amountCents, 0) - payload.purchasePriceCents)}. This arithmetic is not an interest-rate, APR, or legal financing-characterization approval.`,
      `Compensation program: ${payload.compensationProgramCode}; contractor share ${payload.contractorPercent}%; carrier share ${payload.carrierPercent}%. Weekly trailer rent: ${money(payload.weeklyTrailerRentCents)}; trailer rental election: ${formatBoolean(payload.trailerRentalElection)}. Exact business configuration snapshot: ${payload.businessConfigurationSnapshot.programLabel} (${payload.businessConfigurationSnapshot.programCode}), configuration version ${payload.businessConfigurationSnapshot.configVersion}, hash ${payload.businessConfigurationSnapshot.configHash}, ordinary trailer tires included: ${formatBoolean(payload.businessConfigurationSnapshot.ordinaryTrailerTiresIncluded)}, tractor tires included: ${formatBoolean(payload.businessConfigurationSnapshot.tractorTiresIncluded)}.`,
      `Insurance elections: tractor physical damage ${formatBoolean(payload.insuranceElections.tractorPhysicalDamage)}; trailer physical damage ${formatBoolean(payload.insuranceElections.trailerPhysicalDamage)}; occupational accident ${formatBoolean(payload.insuranceElections.occupationalAccident)}; non-trucking liability ${formatBoolean(payload.insuranceElections.nonTruckingLiability)}.`,
      `Escrow/reserve elections: maintenance reserve ${formatBoolean(payload.escrowReserveElections.maintenanceReserve)}; tire reserve ${formatBoolean(payload.escrowReserveElections.tireReserve)}; security escrow ${formatBoolean(payload.escrowReserveElections.securityEscrow)}. Fuel-card/toll advances: ${formatBoolean(payload.operationalElections.fuelCardTollAdvances)}.`,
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
  'lease-purchase-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'financingProviderType','relatedPartyRelationshipSummary','financingChargeCents','nominalAnnualFinancingRatePercent','paymentContinuationIndependentOfCarrier','lessorLegalName','lessorAddress','lessorEmail','tractorYearMakeModel','tractorOdometerMiles','purchasePriceCents','weeklyPaymentCents','paymentTermMonths','startupDeferralWeeks','residualAmountCents','governingLaw'],
  'walk-away-lease-option-addendum': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','weeklyPaymentCents','weeklyTrailerRentCents','tractorYearMakeModel','tractorOdometerMiles'],
  'equipment-schedule': [...COMMON_TRANSACTION_FIELD_KEYS,'purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','paymentTermWeeks','startupDeferralWeeks','residualAmountCents'],
  'equipment-purchase-financial-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'financingProviderType','financingChargeCents','nominalAnnualFinancingRatePercent','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','residualAmountCents','contractualDeadlines'],
  'equipment-purchase-agreement': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','relatedPartyRelationshipSummary','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','paymentTermWeeks','startupDeferralWeeks','residualAmountCents','financingChargeCents','paymentContinuationIndependentOfCarrier'],
  'equipment-financing-cost-payment-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','paymentTermWeeks','startupDeferralWeeks','residualAmountCents','financingChargeCents','nominalAnnualFinancingRatePercent'],
  'contractor-equipment-financing-election-acknowledgment': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','relatedPartyRelationshipSummary','paymentContinuationIndependentOfCarrier'],
  'equipment-default-cure-repossession-disposition-procedure': [...COMMON_TRANSACTION_FIELD_KEYS,'lessorLegalName','financingProviderType','purchasePriceCents','financingChargeCents','contractualDeadlines'],
  'driver-facing-total-cost-disclosure': [...COMMON_TRANSACTION_FIELD_KEYS,'purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermMonths','residualAmountCents'],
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
  { id: 'financing.purchase_price_range', fieldKeys: ['purchasePriceCents'], pattern: /\$\[30,000–70,000\]|\[30,000–70,000\]/g, render: (payload) => money(payload.purchasePriceCents) },
  { id: 'financing.payment_term_long', fieldKeys: ['paymentTermMonths'], pattern: /\[12 months \/ 18 months \/ 24 months \/ 30 months \/ 36 months\]|\[12 months \/ 18 months \/ 24 months \/ 30 months\]|\[12 \/ 18 \/ 24 \/ 30 \/ 36\]|\[12 \/ 18 \/ 24 \/ 30\]|\[12\/18\/24\/30\/36\]|\[12\/18\/24\/30\]/g, render: (payload) => `${payload.paymentTermMonths} months` },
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

function populateKnownFinancialDisclosureLine(line: string, payload: ContractTransactionPayload) {
  if (!/^Truck value:/i.test(line)) return line;
  return line
    .replace('Purchase option: $[____]', () => `Purchase option: ${money(payload.residualAmountCents)}`)
    .replace('Required down payment: $0', () => `Required down payment: ${money(payload.downPaymentCents)}`);
}

function populateOpeningBalanceLine(line: string, payload: ContractTransactionPayload) {
  if (!/^Opening remaining purchase balance:/i.test(line)) return line;
  return line.replace('Opening remaining purchase balance: $[____]', () => `Opening remaining purchase balance: ${money(payload.purchasePriceCents - payload.downPaymentCents)}`);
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
    if (/^Stated cash price or agreed equipment value:/i.test(result)) result = result.replace('Stated cash price or agreed equipment value: $[____]', () => `Stated cash price or agreed equipment value: ${money(payload.purchasePriceCents)}`);
    if (/^(Initial required payment:|Down payment:)/i.test(result)) {
      result = result
        .replace('Down payment: $[____ configurable; zero is the program baseline]', () => `Down payment: ${money(payload.downPaymentCents)}`)
        .replace('Weekly payment: $[____]', () => `Weekly payment: ${money(payload.weeklyPaymentCents)}`)
        .replace('Number of scheduled weekly payments: [____]', () => `Number of scheduled weekly payments: ${payload.paymentTermWeeks}`)
        .replace(/The first two weekly payments of \$\[____\] each/, () => `The first ${payload.startupDeferralWeeks} weekly payment(s) of ${money(payload.weeklyPaymentCents)} each`)
        .replace('Total of all scheduled payments, including deferred payments: $[____]', () => `Total of all scheduled payments, including deferred payments: ${money(economics.totalScheduledPaymentsCents)}`);
    }
    if (/^Stated interest or finance charge/i.test(result)) {
      result = result
        .replace('Total finance-charge equivalent: $[____]', () => `Total finance-charge equivalent: ${signedMoney(economics.arithmeticExcessOverCashPriceCents)} arithmetic excess over stated cash price before legal/accounting characterization`)
        .replace('Residual or balloon payment, if any: $[____]', () => `Residual or balloon payment, if any: ${money(payload.residualAmountCents)}`)
        .replace('Purchase-option price: $[____]', () => `Purchase-option price: ${money(payload.residualAmountCents)}`)
        .replace('Total cost to acquire ownership, including all required payments, purchase option, and disclosed unavoidable fees: $[____]', () => `Total cost to acquire ownership, including all required payments, purchase option, and disclosed unavoidable fees: ${money(economics.totalCostToOwnCents)}`);
    }
    if (/^Opening remaining purchase balance:/i.test(result)) result = result.replace('Balance as of disclosure date: $[____]', () => `Balance as of disclosure date: ${money(payload.purchasePriceCents - payload.downPaymentCents)} at synthetic preparation before payment events`);
  }
  if (documentSlug === 'equipment-schedule') {
    if (/^Tractor year\/make\/model:/i.test(result)) return `Tractor year/make/model: ${payload.tractorYearMakeModel}`;
    if (/^VIN:/i.test(result)) return `VIN: ${payload.tractorVin}`;
    if (/^Unit number:/i.test(result)) return `Unit number: ${payload.tractorUnitNumber}`;
    if (/^Odometer at delivery:/i.test(result)) return `Odometer at delivery: ${payload.tractorOdometerMiles.toLocaleString('en-US')}`;
    if (/^Program option selected:/i.test(result)) result = result.replace('[accelerated ownership track / walk-away lease option]', () => payload.transactionType === 'accelerated_lease_purchase' ? 'accelerated ownership track' : 'walk-away lease option');
    if (/^Voluntary initial or additional principal credit/i.test(result)) result = result.replace('$[____]', () => money(payload.downPaymentCents));
    if (/^Amount remaining after voluntary principal credit/i.test(result)) result = result.replace('$[____]', () => money(payload.purchasePriceCents - payload.downPaymentCents));
    if (/^Startup deferral:/i.test(result)) {
      result = result
        .replace(/the first two weekly truck payments of \$\[____\] each, totaling \$\[____\]/, () => `the first ${payload.startupDeferralWeeks} weekly truck payment(s) of ${money(payload.weeklyPaymentCents)} each, totaling ${money(payload.weeklyPaymentCents * payload.startupDeferralWeeks)}`);
    }
    if (/^Purchase-option amount at completion:/i.test(result)) result = result.replace('$[____]', () => money(payload.residualAmountCents));
    if (/^Projected date or week when at least \$10,000/i.test(result)) result = result.replace('[____]', () => `week ${economics.weeksToTenThousandPrincipal} under the scheduled-payment arithmetic`);
    if (/^Calculation: weekly payments/i.test(result)) {
      result = result
        .replace('weekly payments of $[____]', () => `weekly payments of ${money(payload.weeklyPaymentCents)}`)
        .replace('for [____] weeks', () => `for ${economics.weeksToTenThousandPrincipal} weeks`)
        .replace('voluntary additional principal of $[____]', () => `voluntary additional principal of ${money(payload.downPaymentCents)}`)
        .replace('equals $[____] paid', () => `equals ${money(payload.downPaymentCents + economics.weeksToTenThousandPrincipal * payload.weeklyPaymentCents)} paid`);
    }
    if (/^Total of scheduled payments:/i.test(result)) result = result.replace('$[____]', () => money(economics.totalScheduledPaymentsCents));
    if (/^Total cost to own/i.test(result)) result = result.replace('$[____]', () => money(economics.totalCostToOwnCents));
    if (/^Finance-charge equivalent/i.test(result)) result = result.replace('$[____]', () => `${signedMoney(economics.arithmeticExcessOverCashPriceCents)} arithmetic excess over stated cash price before legal/accounting characterization`);
  }
  if (documentSlug === 'walk-away-lease-option-addendum' && /^Equipment:/i.test(result)) {
    result = result.replace('Required down payment: $[____ configurable; zero is the program baseline]', () => `Required down payment: ${money(payload.downPaymentCents)}`);
  }
  if (documentSlug === 'driver-facing-total-cost-disclosure') {
    if (/^Truck value:/i.test(result)) {
      result = result
        .replace('Purchase option: $[____]', () => `Purchase option: ${money(payload.residualAmountCents)}`)
        .replace('Total cost to own: $[____]', () => `Total cost to own: ${money(economics.totalCostToOwnCents)}`)
        .replace('Finance-charge equivalent: $[____]', () => `Finance-charge equivalent: ${signedMoney(economics.arithmeticExcessOverCashPriceCents)} arithmetic excess before characterization`);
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
    .replaceAll('the first two weekly truck payments after lease commencement are deferred, not waived', () => payload.startupDeferralWeeks === 0 ? 'no startup weekly truck payments are deferred under this transaction input' : `the first ${payload.startupDeferralWeeks} weekly truck payment(s) after lease commencement are deferred, not waived`)
    .replaceAll('the first two weekly payments deferred', () => `the first ${payload.startupDeferralWeeks} weekly payment(s) deferred`);
}

function populateGoverningLaw(body: string, payload: ContractTransactionPayload) {
  return body.replace(/Governing law: Illinois law\./g, () => `Governing law input: ${payload.governingLaw}. Mandatory federal leasing rules, safety law, worker-classification law, tax law, equipment-finance law, and non-waivable state protections control over conflicting language; final choice-of-law validity remains counsel-reviewed.`);
}

export function scanUnresolvedContractFields(documentSlug: string, sections: ContractSection[]): UnresolvedFieldReportEntry[] {
  const entries: UnresolvedFieldReportEntry[] = [];
  for (const section of sections) {
    for (const rawLine of section.body.split(/\n+/)) {
      const line = rawLine.trim();
      if (!line) continue;
      const hasUnresolvedToken = /BUSINESS INPUT REQUIRED|\[____\]|\[____________\]|\[________________________________\]|\[[^\]\n]*(?:____|\/)[^\]\n]*\]|\$\[[^\]\n]*\]/i.test(line);
      if (!hasUnresolvedToken || /^\[[ xX]?\]/.test(line)) continue;
      const futureEvent = /signature|printed name|\bdate:\s*\[|initials|inspection|observation|approval:\s*\[name\/date\]|GO \/ NO GO|payoff quote good through|training on \[date\]/i.test(line);
      const missingTransactionInput = /\$\[(?:30,000–70,000|500–750|500–850[^\]]*|750–850[^\]]*)\]|\[(?:12 months \/ 18 months \/ 24 months \/ 30 months|12 \/ 18 \/ 24 \/ 30|12\/18\/24\/30)\]|\[CONTRACTOR LEGAL NAME\]|\[year\/make\/model\]/i.test(line);
      entries.push({
        documentSlug,
        heading: section.heading,
        line: line.slice(0, 500),
        classification: futureEvent ? 'intentional_future_event' : missingTransactionInput ? 'missing_transaction_input' : 'unresolved_legal_or_business_decision',
        reason: futureEvent
          ? 'Future event, signature, approval, observation, or event date remains blank until the event actually occurs.'
          : missingTransactionInput
            ? 'A material structured transaction field remained unpopulated and requires correction or an explicit inapplicability decision.'
            : 'Unresolved legal, business, or transaction-specific decision was not inferred from unrelated fields.'
      });
    }
  }
  return entries;
}

export function populateTemplateSections(sourceSections: ContractSection[], payload: ContractTransactionPayload, documentSlug: string): ContractSection[] {
  const populated = sourceSections.map((section) => {
    let body = section.body.split(/\n/).map((line) => {
      let result = applyStructuredReplacements(line, payload, STRUCTURED_LINE_REPLACEMENTS, documentSlug);
      result = applyStructuredReplacements(result, payload, STRUCTURED_BODY_REPLACEMENTS, documentSlug);
      result = populateKnownFinancialDisclosureLine(result, payload);
      result = populateOpeningBalanceLine(result, payload);
      result = populateDocumentSpecificFinancialLine(result, payload, documentSlug);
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
