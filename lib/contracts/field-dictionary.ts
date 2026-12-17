import { createHash } from 'node:crypto';
import { requiredLevelPaymentCount } from '@/lib/lifecycle';
import { canonicalContentSha256, canonicalJson } from './canonical-json';
import { validateTransactionCompletionFacts, type TransactionCompletionFacts } from './completion-facts';
import {
  financingElectionContentFromArtifact,
  relatedPartyMatrixContentFromArtifact,
  validateFinancingElectionArtifactContent,
  validateRelatedPartyMatrixArtifactContent,
  type ContractorFinancingElectionArtifact,
  type RelatedPartyMatrixArtifact
} from './canonical-artifacts';

export const CONTRACT_FIELD_DICTIONARY_VERSION = 'transaction-field-dictionary-v3-canonical-equipment-economics';
export const CANONICAL_PURCHASE_OPTION_TYPE = 'fixed $0 full-amortization ownership completion';

export type ContractTransactionType = 'accelerated_lease_purchase' | 'walkaway_lease';

export type InsuranceCoverageSnapshot = {
  coverageType: 'tractor_physical_damage' | 'trailer_physical_damage' | 'occupational_accident' | 'non_trucking_liability' | 'roadside_assistance' | 'other_supplemental';
  policyNumber: string;
  premiumCents: number;
  deductibleCents: number;
  coverageLimitCents: number;
  insurerApprovalStatus: 'not_required' | 'pending' | 'approved' | 'rejected';
  licensingEvidenceDocumentId: string | null;
  effectiveFrom: string;
  renewalDate: string;
};

export type AncillaryElectionSnapshot = {
  electionId: string;
  priceVersionId: string;
  serviceKey: string;
  name: string;
  category: string;
  contractorPriceCents: number;
  billingFrequency: string;
  priceVersion?: number;
  versionHash?: string;
  serviceProvider?: string;
  responsibleLegalEntity?: string;
  cancellationProrationMethod?: string;
  termsSummary?: string;
  effectiveFrom?: string;
  effectiveStart?: string | null;
  authorizationDocumentId?: string | null;
  insuranceCoverage?: InsuranceCoverageSnapshot;
};

export type AncillaryElectionEvidence = {
  serviceKey: string;
  serviceCatalogId: string;
  priceVersionId: string;
  priceVersionNumber: number;
  priceVersionHash: string;
  electionId: string;
  affirmativeElection: true;
  electedAt: string;
  consentEvidenceReferenceId: string;
  termsDisclosureHash: string;
  termsDisclosureCanonical: string;
  electionRequestKey: string;
  effectiveStart: string | null;
  effectiveEnd: string | null;
  cancellationProrationMethod: string;
};

export type CanonicalApplicabilityFacts = {
  canonicalFactVersion: 'contract-canonical-facts-v1';
  transactionType: ContractTransactionType;
  acceleratedSelected: boolean;
  walkawaySelected: boolean;
  maintenanceReserveRequired: true;
  maintenanceReserveElectionMode: 'standard_program' | 'optional_variant_elected';
  tireReserveRequired: true;
  securityEscrowRequired: false;
  optionalServiceSlugs: string[];
  optionalServiceElectionEvidence: AncillaryElectionEvidence[];
  lifecycleEventKeys: string[];
  canonicalJsonSha256: string;
};

export function canonicalSha256Text(value: string) {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

export function buildCanonicalApplicabilityFacts(input: {
  transactionType: ContractTransactionType;
  optionalServiceElectionEvidence: AncillaryElectionEvidence[];
  lifecycleEventKeys: string[];
  maintenanceReserveElectionMode?: 'standard_program' | 'optional_variant_elected';
}): CanonicalApplicabilityFacts {
  const evidence = [...input.optionalServiceElectionEvidence].sort((left, right) => left.serviceKey.localeCompare(right.serviceKey) || left.electionId.localeCompare(right.electionId));
  const optionalServiceSlugs = [...new Set(evidence.map((row) => row.serviceKey))].sort();
  const facts: Omit<CanonicalApplicabilityFacts, 'canonicalJsonSha256'> = {
    canonicalFactVersion: 'contract-canonical-facts-v1',
    transactionType: input.transactionType,
    acceleratedSelected: input.transactionType === 'accelerated_lease_purchase',
    walkawaySelected: input.transactionType === 'walkaway_lease',
    maintenanceReserveRequired: true,
    maintenanceReserveElectionMode: input.maintenanceReserveElectionMode ?? 'standard_program',
    tireReserveRequired: true,
    securityEscrowRequired: false,
    optionalServiceSlugs,
    optionalServiceElectionEvidence: evidence,
    lifecycleEventKeys: [...new Set(input.lifecycleEventKeys)].sort()
  };
  return { ...facts, canonicalJsonSha256: canonicalContentSha256(facts) };
}

export type EquipmentAcquisitionSnapshot = {
  equipmentAcquisitionRecordId: string;
  equipmentUnitId: string;
  marketValuationId: string;
  acquisitionDate: string;
  acquisitionStatus: string;
  auctionSource: string;
  documentedVehiclePurchaseCostCents: number;
  documentedPreSaleReconditioningCostCents: number;
  documentedAcquisitionCostBasisCents: number;
  fixedProgramMarkupPercent: 25;
  fixedProgramMarkupCents: number;
  cashPriceCents: number;
  fairMarketValueCents: number;
  valuationSource: string;
  valuationDate: string;
  valuationEvidenceSummary: string;
};

export type AcceleratedOwnershipEconomics = {
  economicsVersion: 'accelerated-ownership-economics-v1';
  documentedVehiclePurchaseCostCents: number;
  vehiclePurchaseEvidence: {
    documentObjectId: string;
    evidenceType: 'seller_invoice_or_equivalent';
    evidenceDate: string;
    evidenceReference: string;
  };
  documentedReconditioningCostCents: number;
  reconditioningEvidence: {
    documentObjectId: string;
    evidenceType: 'reconditioning_invoice_or_equivalent';
    evidenceDate: string;
    evidenceReference: string;
  };
  valuationEvidence: {
    documentObjectId: string;
    providerOrSource: string;
    valuationDate: string;
    valuationAmountCents: number;
  };
  acquisitionCostBasisCents: number;
  markupPercentBasisPoints: 2500;
  markupAmountCents: number;
  cashPriceCents: number;
  downPaymentCents: number;
  weeklyPaymentCents: number;
  paymentCount: number;
  scheduledPaymentTotalCents: number;
  startupDeferralWeeks: 2;
  financingChargeCents: 0;
  nominalAnnualFinancingRatePercent: 0;
  residualAmountCents: 0;
  purchaseOptionAmountCents: 0;
  canonicalJsonSha256: string;
};

export type WalkawayLeaseTerms = {
  walkawayTermsVersion: 'walkaway-lease-terms-v1';
  weeklyWalkawayPaymentCents: number;
  maximumLeaseTermYears: number;
  maximumLeaseTermWeeks: number;
  maximumLeaseEndDate: string;
  downPaymentCents: number;
  startupDeferralWeeks: 2;
  noPurchaseRight: true;
  ownershipEquityAccrues: false;
  purchaseCreditAccrues: false;
  separatePurchaseOptionSchedule: null;
  canonicalJsonSha256: string;
};

export function buildAcceleratedOwnershipEconomics(input: {
  acquisition: EquipmentAcquisitionSnapshot;
  downPaymentCents: number;
  weeklyPaymentCents: number;
  paymentCount: number;
}): AcceleratedOwnershipEconomics {
  const economics: Omit<AcceleratedOwnershipEconomics, 'canonicalJsonSha256'> = {
    economicsVersion: 'accelerated-ownership-economics-v1',
    documentedVehiclePurchaseCostCents: input.acquisition.documentedVehiclePurchaseCostCents,
    vehiclePurchaseEvidence: {
      documentObjectId: input.acquisition.equipmentAcquisitionRecordId,
      evidenceType: 'seller_invoice_or_equivalent',
      evidenceDate: input.acquisition.acquisitionDate,
      evidenceReference: `${input.acquisition.equipmentAcquisitionRecordId}:${input.acquisition.auctionSource}`
    },
    documentedReconditioningCostCents: input.acquisition.documentedPreSaleReconditioningCostCents,
    reconditioningEvidence: {
      documentObjectId: input.acquisition.equipmentAcquisitionRecordId,
      evidenceType: 'reconditioning_invoice_or_equivalent',
      evidenceDate: input.acquisition.acquisitionDate,
      evidenceReference: `${input.acquisition.equipmentAcquisitionRecordId}:reconditioning`
    },
    valuationEvidence: {
      documentObjectId: input.acquisition.marketValuationId,
      providerOrSource: input.acquisition.valuationSource,
      valuationDate: input.acquisition.valuationDate,
      valuationAmountCents: input.acquisition.fairMarketValueCents
    },
    acquisitionCostBasisCents: input.acquisition.documentedAcquisitionCostBasisCents,
    markupPercentBasisPoints: 2500,
    markupAmountCents: input.acquisition.fixedProgramMarkupCents,
    cashPriceCents: input.acquisition.cashPriceCents,
    downPaymentCents: input.downPaymentCents,
    weeklyPaymentCents: input.weeklyPaymentCents,
    paymentCount: input.paymentCount,
    scheduledPaymentTotalCents: input.weeklyPaymentCents * input.paymentCount,
    startupDeferralWeeks: 2,
    financingChargeCents: 0,
    nominalAnnualFinancingRatePercent: 0,
    residualAmountCents: 0,
    purchaseOptionAmountCents: 0
  };
  return { ...economics, canonicalJsonSha256: canonicalContentSha256(economics) };
}

export function buildWalkawayLeaseTerms(input: {
  weeklyWalkawayPaymentCents: number;
  maximumLeaseTermYears: number;
  maximumLeaseEndDate: string;
  downPaymentCents: number;
}): WalkawayLeaseTerms {
  const terms: Omit<WalkawayLeaseTerms, 'canonicalJsonSha256'> = {
    walkawayTermsVersion: 'walkaway-lease-terms-v1',
    weeklyWalkawayPaymentCents: input.weeklyWalkawayPaymentCents,
    maximumLeaseTermYears: input.maximumLeaseTermYears,
    maximumLeaseTermWeeks: Math.round(input.maximumLeaseTermYears * 52),
    maximumLeaseEndDate: input.maximumLeaseEndDate,
    downPaymentCents: input.downPaymentCents,
    startupDeferralWeeks: 2,
    noPurchaseRight: true,
    ownershipEquityAccrues: false,
    purchaseCreditAccrues: false,
    separatePurchaseOptionSchedule: null
  };
  return { ...terms, canonicalJsonSha256: canonicalContentSha256(terms) };
}

export type ContractFeeInput = {
  name: string;
  amountCents: number;
  responsibleLegalEntity: string;
  description: string;
};

export type ContractDeadlineInput = {
  key: string;
  date: string;
  description: string;
};

export function payloadWeeklyPaymentCents(payload: Pick<ContractTransactionPayload, 'transactionType' | 'weeklyPaymentCents' | 'acceleratedOwnershipEconomics' | 'walkawayLeaseTerms'>) {
  return payload.transactionType === 'walkaway_lease'
    ? payload.walkawayLeaseTerms?.weeklyWalkawayPaymentCents ?? 0
    : payload.acceleratedOwnershipEconomics?.weeklyPaymentCents ?? payload.weeklyPaymentCents ?? 0;
}

export function payloadPaymentTermWeeks(payload: Pick<ContractTransactionPayload, 'transactionType' | 'paymentTermWeeks' | 'acceleratedOwnershipEconomics' | 'walkawayLeaseTerms'>) {
  return payload.transactionType === 'walkaway_lease'
    ? payload.walkawayLeaseTerms?.maximumLeaseTermWeeks ?? 0
    : payload.acceleratedOwnershipEconomics?.paymentCount ?? payload.paymentTermWeeks ?? 0;
}

export function payloadStartupDeferralWeeks(payload: Pick<ContractTransactionPayload, 'transactionType' | 'startupDeferralWeeks' | 'acceleratedOwnershipEconomics' | 'walkawayLeaseTerms'>) {
  return payload.transactionType === 'walkaway_lease'
    ? payload.walkawayLeaseTerms?.startupDeferralWeeks ?? 2
    : payload.acceleratedOwnershipEconomics?.startupDeferralWeeks ?? payload.startupDeferralWeeks ?? 2;
}

export type ContractTransactionPayload = {
  transactionType: ContractTransactionType;
  effectiveDate: string;
  commencementDate: string;
  endDate: string;
  contractorLegalName: string;
  contractorEmail: string;
  contractorPhone: string;
  contractorStatus: string;
  carrierLegalName: string;
  carrierAddress: string;
  carrierEmail: string;
  carrierUsdot: string;
  carrierMc: string;
  lessorLegalName: string;
  lessorAddress: string;
  lessorEmail: string;
  lessorIndependenceConfirmed: boolean;
  financingProviderType: 'independent_financing_provider' | 'equipment_group_in_house';
  relatedPartyRelationshipSummary: string;
  financingElection: ContractorFinancingElectionArtifact;
  relatedPartyMatrix: RelatedPartyMatrixArtifact;
  applicabilityFacts: CanonicalApplicabilityFacts;
  transactionCompletionFacts: TransactionCompletionFacts;
  ancillaryElectionEvidence: AncillaryElectionEvidence[];
  acceleratedOwnershipEconomics?: AcceleratedOwnershipEconomics;
  walkawayLeaseTerms?: WalkawayLeaseTerms;
  financingChargeCents?: number;
  nominalAnnualFinancingRatePercent?: number;
  paymentContinuationIndependentOfCarrier: boolean;
  tractorUnitId: string;
  tractorUnitNumber: string;
  tractorVin: string;
  tractorYearMakeModel: string;
  tractorOdometerMiles: number;
  trailerUnitId: string;
  trailerUnitNumber: string;
  trailerVin: string;
  trailerYearMakeModel: string;
  equipmentAcquisition?: EquipmentAcquisitionSnapshot;
  purchasePriceCents?: number;
  downPaymentCents?: number;
  weeklyPaymentCents?: number;
  paymentTermMonths: number;
  paymentTermWeeks?: number;
  startupDeferralWeeks?: number;
  purchaseOptionType?: string;
  residualAmountCents?: number;
  businessConfigurationSnapshot: {
    configVersionId: string;
    configVersion: string;
    configHash: string;
    programCode: string;
    programLabel: string;
    contractorPercent: number;
    grossPoolPercent: number;
    weeklyTrailerRentCents: number;
    ordinaryTrailerTiresIncluded: boolean;
    tractorTiresIncluded: boolean;
  };
  compensationProgramCode: string;
  contractorPercent: number;
  carrierPercent: number;
  weeklyTrailerRentCents: number;
  trailerRentalElection: boolean;
  insuranceElections: {
    tractorPhysicalDamage: boolean;
    trailerPhysicalDamage: boolean;
    occupationalAccident: boolean;
    nonTruckingLiability: boolean;
  };
  escrowReserveElections: {
    maintenanceReserve: boolean;
    tireReserve: boolean;
    securityEscrow: boolean;
  };
  operationalElections: {
    fuelCardTollAdvances: boolean;
  };
  ancillaryServiceElections: AncillaryElectionSnapshot[];
  applicableFees: ContractFeeInput[];
  noAdditionalFeesAttested: boolean;
  governingLaw: string;
  jurisdiction: string;
  contractualDeadlines: ContractDeadlineInput[];
  equipmentPurchaseCharacterization: 'counsel_unresolved';
  lifecycleTriggerEvents?: string[];
};

export type ContractFieldDefinition = {
  key: string;
  label: string;
  type: 'string' | 'boolean' | 'integer_cents' | 'integer' | 'decimal_percent' | 'date' | 'array' | 'object';
  required: boolean;
  source: 'contractor_record' | 'equipment_record' | 'program_configuration' | 'ancillary_election' | 'management_input' | 'evidence_input' | 'derived' | 'canonical_artifact' | 'lifecycle_event';
  validation: string;
  crossDocumentDependencies: string[];
};

const moneyValidation = 'safe nonnegative integer cents; no floating-point authoritative storage';
export const CONTRACT_FIELD_DICTIONARY: ContractFieldDefinition[] = [
  { key: 'effectiveDate', label: 'Document preparation effective date', type: 'date', required: true, source: 'management_input', validation: 'ISO date; used only for explicit effective-date fields, never unrelated future-event dates', crossDocumentDependencies: ['all applicable transaction documents'] },
  { key: 'commencementDate', label: 'Original lease commencement date', type: 'date', required: true, source: 'management_input', validation: 'ISO date; preserved as original commencement evidence and not replaced by execution timestamps', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-schedule', 'ownership KPI evidence'] },
  { key: 'endDate', label: 'Scheduled transaction end date', type: 'date', required: true, source: 'management_input', validation: 'ISO date after commencementDate; not automatically a trailer rental or unrelated obligation end date', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-schedule'] },
  { key: 'contractorEmail', label: 'Contractor email', type: 'string', required: true, source: 'contractor_record', validation: 'nonempty contractor source snapshot', crossDocumentDependencies: ['operative agreements', 'notice provisions'] },
  { key: 'contractorPhone', label: 'Contractor telephone', type: 'string', required: true, source: 'contractor_record', validation: 'nonempty contractor source snapshot', crossDocumentDependencies: ['operative agreements', 'notice provisions'] },
  { key: 'carrierUsdot', label: 'Carrier USDOT identifier', type: 'string', required: true, source: 'management_input', validation: 'nonempty synthetic identifier pending production evidence', crossDocumentDependencies: ['independent-contractor-operating-agreement'] },
  { key: 'carrierMc', label: 'Carrier MC identifier', type: 'string', required: true, source: 'management_input', validation: 'nonempty synthetic identifier pending production evidence', crossDocumentDependencies: ['independent-contractor-operating-agreement'] },
  { key: 'lessorIndependenceConfirmed', label: 'Independent financing-provider verification acknowledgment', type: 'boolean', required: true, source: 'derived', validation: 'derived consistency flag only; never sufficient evidence of independence and never a contractor election', crossDocumentDependencies: ['lease-purchase-agreement', 'contractor-equipment-financing-election-acknowledgment', 'illinois-compliance-structural-addendum'] },
  { key: 'financingProviderType', label: 'Equipment financing provider type', type: 'string', required: true, source: 'canonical_artifact', validation: 'derived exactly from the immutable contractor TP-LP-040 financing-election artifact: independent_financing_provider or equipment_group_in_house; Equipment Group affiliation remains counsel-reviewed', crossDocumentDependencies: ['contractor-equipment-financing-election-acknowledgment', 'equipment-purchase-agreement', 'equipment-financing-cost-payment-disclosure'] },
  { key: 'relatedPartyRelationshipSummary', label: 'Related-party relationship summary', type: 'string', required: true, source: 'canonical_artifact', validation: 'deterministic artifact identity/version/hash summary; never a free-text substitute for TP-LP-048 row facts and never a false independence representation', crossDocumentDependencies: ['contractor-equipment-financing-election-acknowledgment', 'equipment-group-tri-party-lease-consent'] },
  { key: 'financingChargeCents', label: 'Total financing charge', type: 'integer_cents', required: true, source: 'derived', validation: 'fixed exactly $0 under zero-charge pure amortization canon', crossDocumentDependencies: ['equipment-financing-cost-payment-disclosure', 'equipment-purchase-financial-disclosure'] },
  { key: 'nominalAnnualFinancingRatePercent', label: 'Nominal annual financing-rate input', type: 'decimal_percent', required: true, source: 'derived', validation: 'fixed exactly 0 because no finance charge or rate exists under the canon', crossDocumentDependencies: ['equipment-financing-cost-payment-disclosure'] },
  { key: 'paymentContinuationIndependentOfCarrier', label: 'Equipment payments can continue after carrier exit', type: 'boolean', required: true, source: 'canonical_artifact', validation: 'derived from the contractor TP-LP-040 payment-continuation acknowledgement; final enforceability remains counsel-reviewed', crossDocumentDependencies: ['contractor-equipment-financing-election-acknowledgment', 'equipment-purchase-agreement'] },
  { key: 'tractorOdometerMiles', label: 'Tractor odometer miles', type: 'integer', required: true, source: 'management_input', validation: 'nonnegative finite number', crossDocumentDependencies: ['equipment-schedule', 'equipment-delivery-condition-report'] },
  { key: 'purchaseOptionType', label: 'Purchase option type', type: 'string', required: true, source: 'derived', validation: 'fixed $0 full-amortization ownership completion; legal characterization remains counsel unresolved', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'trailerRentalElection', label: 'Trailer rental election', type: 'boolean', required: true, source: 'program_configuration', validation: 'derived from selected trailer plus versioned program configuration, not a management checkbox', crossDocumentDependencies: ['trailer-interchange-lease-addendum', 'trailer-program-selection-cost-disclosure'] },
  { key: 'transactionType', label: 'Transaction type', type: 'string', required: true, source: 'management_input', validation: 'accelerated_lease_purchase or walkaway_lease', crossDocumentDependencies: ['lease-purchase-agreement', 'walk-away-lease-option-addendum'] },
  { key: 'contractorLegalName', label: 'Contractor legal name', type: 'string', required: true, source: 'contractor_record', validation: 'nonempty and matches contractor source snapshot', crossDocumentDependencies: ['all operative agreements', 'signature blocks'] },
  { key: 'carrierLegalName', label: 'Carrier legal name', type: 'string', required: true, source: 'management_input', validation: 'nonempty', crossDocumentDependencies: ['all carrier-party documents'] },
  { key: 'lessorLegalName', label: 'Financing provider / lessor legal name', type: 'string', required: true, source: 'derived', validation: 'exactly equal to the immutable TP-LP-040 contractor election selected-provider legal name; independence remains counsel-reviewed', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-schedule', 'security-interest-ucc-authorization'] },
  { key: 'tractorVin', label: 'Tractor VIN', type: 'string', required: true, source: 'equipment_record', validation: '8–32 characters after trimming', crossDocumentDependencies: ['equipment-schedule', 'lease-purchase-agreement', 'title-transfer-bill-sale-lien-release'] },
  { key: 'trailerVin', label: 'Trailer VIN', type: 'string', required: true, source: 'equipment_record', validation: '8–32 characters after trimming', crossDocumentDependencies: ['equipment-schedule', 'trailer-interchange-lease-addendum'] },
  { key: 'purchasePriceCents', label: 'Canonical acquisition-derived cash price', type: 'integer_cents', required: true, source: 'derived', validation: `$${30000}–$${70000}; must equal documented acquisition-cost basis plus exactly 25% markup; ${moneyValidation}`, crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure', 'driver-facing-total-cost-disclosure'] },
  { key: 'downPaymentCents', label: 'Voluntary initial principal credit', type: 'integer_cents', required: true, source: 'management_input', validation: `configurable down payment; zero remains the default program baseline; ${moneyValidation}`, crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'weeklyPaymentCents', label: 'Weekly payment', type: 'integer_cents', required: true, source: 'management_input', validation: `$500–$750 per week accelerated ownership / $500–$850 per week walk-away lease; ${moneyValidation}`, crossDocumentDependencies: ['lease-purchase-agreement', 'settlement-deduction-chargeback-authorization'] },
  { key: 'paymentTermMonths', label: 'Payment term', type: 'integer', required: true, source: 'management_input', validation: '12, 18, 24, 30, or 36 months', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-schedule'] },
  { key: 'startupDeferralWeeks', label: 'Startup deferral weeks', type: 'integer', required: true, source: 'derived', validation: 'fixed exactly 2: the first two weekly payments are deferred without interest or penalty', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'residualAmountCents', label: 'Residual amount', type: 'integer_cents', required: true, source: 'derived', validation: 'fixed exactly $0; no residual, balloon, or further purchase payment is permitted', crossDocumentDependencies: ['equipment-purchase-financial-disclosure', 'title-transfer-bill-sale-lien-release'] },
  { key: 'compensationProgramCode', label: 'Compensation program', type: 'string', required: true, source: 'program_configuration', validation: 'approved program option code', crossDocumentDependencies: ['compensation-accessorial-addendum', 'trailer-program-selection-cost-disclosure'] },
  { key: 'equipmentAcquisition', label: 'Equipment acquisition-cost evidence snapshot', type: 'object', required: true, source: 'equipment_record', validation: 'equipment acquisition record and market valuation identity; documented vehicle purchase cost plus documented pre-sale reconditioning cost; cent-exact exactly-25% markup; unit must match selected tractor', crossDocumentDependencies: ['equipment-schedule', 'equipment-purchase-agreement', 'equipment-financing-cost-payment-disclosure'] },
  { key: 'acceleratedOwnershipEconomics', label: 'Canonical accelerated ownership economics object', type: 'object', required: true, source: 'derived', validation: 'required iff accelerated_lease_purchase; deterministic canonical hash; documented vehicle/reconditioning evidence references; exact acquisition basis + exactly 25% markup = cash price; zero financing charge/rate/residual/purchase option; exact cent amortization', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-schedule', 'equipment-financing-cost-payment-disclosure', 'driver-facing-total-cost-disclosure'] },
  { key: 'walkawayLeaseTerms', label: 'Canonical walk-away lease terms object', type: 'object', required: true, source: 'derived', validation: 'required iff walkaway_lease; deterministic canonical hash; rent-only terms with no purchase right/equity/credit/residual/finance charge or purchase-option economics', crossDocumentDependencies: ['walk-away-lease-option-addendum', 'equipment-schedule', 'driver-facing-total-cost-disclosure'] },
  { key: 'financingElection', label: 'Immutable contractor financing-election artifact reference', type: 'object', required: true, source: 'canonical_artifact', validation: 'exactly-one affirmative TP-LP-040 artifact identity/version/canonical SHA-256 with contract/contractor/equipment lineage', crossDocumentDependencies: ['contractor-equipment-financing-election-acknowledgment', 'equipment-financing-cost-payment-disclosure'] },
  { key: 'relatedPartyMatrix', label: 'Immutable related-party matrix artifact reference', type: 'object', required: true, source: 'canonical_artifact', validation: 'transaction-scoped TP-LP-048 artifact identity/version/canonical SHA-256 with complete evidenced ownership/control/support/guarantee/family-proxy/decision-independence rows', crossDocumentDependencies: ['related-party-conflict-independence-matrix', 'contractor-equipment-financing-election-acknowledgment'] },
  { key: 'applicabilityFacts', label: 'Canonical applicability fact object', type: 'object', required: true, source: 'derived', validation: 'deterministic canonical facts derived from contractor election evidence, program canon, ancillary consent lineage, and persisted lifecycle events; never management checkbox copies', crossDocumentDependencies: ['all applicable transaction documents'] },
  { key: 'ancillaryElectionEvidence', label: 'Ancillary signed-election evidence lineage', type: 'array', required: true, source: 'ancillary_election', validation: 'exact affirmative election/service/price-version/consent/request-key/terms-hash lineage for every optional service document', crossDocumentDependencies: ['optional-services-election-disclosure', 'ancillary-tax-permit-maintenance-rental-terms', 'insurance-elections-certificates'] },
  { key: 'transactionCompletionFacts', label: 'Evidence-bound pre-signing completion facts', type: 'object', required: true, source: 'evidence_input', validation: 'canonical transaction-completion-facts-v1 object; controlled enums/dates/evidence references required, including written termination/dispute decisions; deterministic SHA-256 must match content', crossDocumentDependencies: ['independent-contractor-operating-agreement', 'lease-purchase-agreement', 'equipment-schedule', 'trailer-interchange-lease-addendum', 'security-interest-ucc-authorization', 'preventive-maintenance-schedule', 'part-376-schedule-a-operating-cost-allocation', 'equipment-group-tri-party-lease-consent', 'driver-facing-total-cost-disclosure'] },
  { key: 'lifecycleTriggerEvents', label: 'Authoritative lifecycle trigger keys', type: 'array', required: false, source: 'lifecycle_event', validation: 'sorted mapped keys from persisted contractor lifecycle events only; never desired applicability', crossDocumentDependencies: ['incident-report-corrective-action-form', 'voluntary-walkaway-exit-form', 'equipment-return-condition-disposition-form'] },
  { key: 'weeklyTrailerRentCents', label: 'Weekly trailer rent', type: 'integer_cents', required: true, source: 'program_configuration', validation: moneyValidation, crossDocumentDependencies: ['trailer-interchange-lease-addendum', 'compensation-accessorial-addendum'] },
  { key: 'insuranceElections', label: 'Insurance elections', type: 'object', required: true, source: 'ancillary_election', validation: 'derived booleans reflecting active affirmative service-election rows only', crossDocumentDependencies: ['insurance-elections-certificates', 'supplemental-insurance-participation-disclosure'] },
  { key: 'escrowReserveElections', label: 'Escrow and reserve elections', type: 'object', required: true, source: 'derived', validation: 'canonical fixed reserve structure: maintenance and tire reserves always-on; security escrow never used', crossDocumentDependencies: ['maintenance-reserve-agreement', 'tire-reserve-agreement', 'security-escrow-agreement'] },
  { key: 'ancillaryServiceElections', label: 'Ancillary service elections', type: 'array', required: true, source: 'ancillary_election', validation: 'immutable snapshots of active source elections', crossDocumentDependencies: ['optional-services-election-disclosure', 'ancillary-tax-permit-maintenance-rental-terms'] },
  { key: 'applicableFees', label: 'Applicable fees', type: 'array', required: true, source: 'management_input', validation: 'itemized integer-cent fees or explicit no-additional-fees attestation', crossDocumentDependencies: ['equipment-purchase-financial-disclosure', 'driver-facing-total-cost-disclosure'] },
  { key: 'governingLaw', label: 'Governing law', type: 'string', required: true, source: 'management_input', validation: 'nonempty; unresolved choice remains counsel-reviewed', crossDocumentDependencies: ['operative agreements'] },
  { key: 'jurisdiction', label: 'Jurisdiction', type: 'string', required: true, source: 'management_input', validation: 'nonempty; unresolved forum terms remain counsel-reviewed', crossDocumentDependencies: ['operative agreements', 'settlement-dispute-form'] },
  { key: 'contractualDeadlines', label: 'Contractual deadlines', type: 'array', required: true, source: 'management_input', validation: 'must include payment_due, title_submission_deadline, escrow_refund_deadline with ISO dates', crossDocumentDependencies: ['final-settlement-statement', 'title-transfer-bill-sale-lien-release', 'security-escrow-agreement'] }
];

function isDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}
function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function controlledTextProblem(label: string, value: string, maxLength = 500) {
  if (/[\u0000-\u001f\u007f]/.test(value)) return `${label} must be single-line printable text without control characters`;
  if (value.trim().length > maxLength) return `${label} must not exceed ${maxLength} characters`;
  return null;
}
function cents(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function validateContractTransactionPayload(input: ContractTransactionPayload): string[] {
  const errors: string[] = [];
  const requiredStrings: Array<keyof ContractTransactionPayload> = [
    'effectiveDate','commencementDate','endDate','contractorLegalName','contractorEmail','contractorPhone','contractorStatus','carrierLegalName','carrierAddress','carrierEmail','carrierUsdot','carrierMc','lessorLegalName','lessorAddress','lessorEmail','tractorUnitId','tractorUnitNumber','tractorVin','tractorYearMakeModel','trailerUnitId','trailerUnitNumber','trailerVin','trailerYearMakeModel','compensationProgramCode','governingLaw','jurisdiction'
  ];
  for (const key of requiredStrings) {
    if (!nonempty(input[key])) errors.push(`${String(key)} is required`);
    else {
      const textProblem = controlledTextProblem(String(key), input[key] as string);
      if (textProblem) errors.push(textProblem);
    }
  }
  if (nonempty(input.relatedPartyRelationshipSummary)) {
    const textProblem = controlledTextProblem('relatedPartyRelationshipSummary', input.relatedPartyRelationshipSummary, 1000);
    if (textProblem) errors.push(textProblem);
  }
  for (const key of ['governingLaw','jurisdiction'] as const) if (nonempty(input[key]) && /\bpending\b|\bunresolved\b|\bTBD\b|\bunknown\b|\[____\]|BUSINESS INPUT REQUIRED/i.test(input[key])) errors.push(`${key} must be a completed written transaction decision, not a pending or unresolved placeholder`);
  for (const key of ['effectiveDate','commencementDate','endDate'] as const) if (nonempty(input[key]) && !isDate(input[key])) errors.push(`${key} must be an ISO date`);
  if (isDate(input.commencementDate) && isDate(input.endDate) && input.endDate <= input.commencementDate) errors.push('endDate must be after commencementDate');
  if (!['accelerated_lease_purchase','walkaway_lease'].includes(input.transactionType)) errors.push('transactionType is unsupported');
  if (!cents(input.weeklyTrailerRentCents)) errors.push('weeklyTrailerRentCents must be safe nonnegative integer cents');
  if (![12,18,24,30,36].includes(input.paymentTermMonths)) errors.push('paymentTermMonths must be 12, 18, 24, 30, or 36');
  const maximumTermWeeks = [12,18,24,30,36].includes(input.paymentTermMonths) ? Math.round(input.paymentTermMonths * 52 / 12) : null;

  if (input.transactionType === 'accelerated_lease_purchase') {
    if (!nonempty(input.purchaseOptionType)) errors.push('purchaseOptionType is required for accelerated ownership');
    else {
      if (input.purchaseOptionType !== CANONICAL_PURCHASE_OPTION_TYPE) errors.push('purchaseOptionType must be fixed $0 full-amortization ownership completion under canonical zero-residual economics');
      const textProblem = controlledTextProblem('purchaseOptionType', input.purchaseOptionType);
      if (textProblem) errors.push(textProblem);
    }
    for (const key of ['purchasePriceCents','downPaymentCents','weeklyPaymentCents','residualAmountCents','financingChargeCents','nominalAnnualFinancingRatePercent'] as const) if (!cents(input[key])) errors.push(`${key} must be safe nonnegative integer cents`);
    if (cents(input.purchasePriceCents) && (input.purchasePriceCents < 3_000_000 || input.purchasePriceCents > 7_000_000)) errors.push('purchasePriceCents must be between $30,000 and $70,000');
    if (cents(input.downPaymentCents) && cents(input.purchasePriceCents) && input.downPaymentCents > input.purchasePriceCents) errors.push('down payment cannot exceed purchase price');
    if (cents(input.weeklyPaymentCents) && (input.weeklyPaymentCents < 50_000 || input.weeklyPaymentCents > 75_000)) errors.push('weeklyPaymentCents must be between $500 and $750 for the selected transaction type');
    if (input.startupDeferralWeeks !== 2) errors.push('startupDeferralWeeks must be exactly 2: the first two weekly payments are deferred without interest or penalty');
    if (!Number.isSafeInteger(input.paymentTermWeeks) || (input.paymentTermWeeks ?? 0) <= 0) errors.push('paymentTermWeeks must be a positive integer');
    if (maximumTermWeeks !== null && Number.isSafeInteger(input.paymentTermWeeks) && (input.paymentTermWeeks ?? 0) > maximumTermWeeks) errors.push(`paymentTermWeeks must not exceed the selected maximum term (${maximumTermWeeks} weeks)`);
  } else if (input.transactionType === 'walkaway_lease') {
    for (const key of ['equipmentAcquisition','purchasePriceCents','downPaymentCents','weeklyPaymentCents','paymentTermWeeks','startupDeferralWeeks','purchaseOptionType','residualAmountCents','financingChargeCents','nominalAnnualFinancingRatePercent'] as const) {
      if (input[key] !== undefined) errors.push(`${key} must not exist in a no-purchase-right walk-away payload; use walkawayLeaseTerms instead`);
    }
  }
  if (!Number.isFinite(input.tractorOdometerMiles) || input.tractorOdometerMiles < 0) errors.push('tractorOdometerMiles must be nonnegative');
  if (input.tractorVin.trim().length < 8 || input.tractorVin.trim().length > 32) errors.push('tractorVin must be 8–32 characters');
  if (input.trailerVin.trim().length < 8 || input.trailerVin.trim().length > 32) errors.push('trailerVin must be 8–32 characters');
  if (!Number.isFinite(input.contractorPercent) || input.contractorPercent <= 0 || input.contractorPercent >= 100) errors.push('contractorPercent must be between 0 and 100');
  if (!Number.isFinite(input.carrierPercent) || input.carrierPercent <= 0 || input.carrierPercent >= 100) errors.push('carrierPercent must be between 0 and 100');
  if (Number.isFinite(input.contractorPercent) && Number.isFinite(input.carrierPercent) && Math.abs(input.contractorPercent + input.carrierPercent - 100) > 0.0001) errors.push('contractorPercent and carrierPercent must total 100');
  if (!['independent_financing_provider','equipment_group_in_house'].includes(input.financingProviderType)) errors.push('financingProviderType must be independent_financing_provider or equipment_group_in_house');
  if (input.financingProviderType === 'independent_financing_provider' && input.lessorIndependenceConfirmed !== true) errors.push('independent financing requires lessorIndependenceConfirmed=true; this does not substitute for counsel verification');
  if (input.financingProviderType === 'equipment_group_in_house' && input.lessorIndependenceConfirmed === true) errors.push('Equipment Group LLC must not be represented as independent');
  if (input.financingProviderType === 'equipment_group_in_house' && !/equipment group/i.test(input.lessorLegalName)) errors.push('equipment_group_in_house requires the financing provider legal name to identify Equipment Group');
  if (input.financingProviderType === 'independent_financing_provider' && /equipment group/i.test(input.lessorLegalName)) errors.push('Equipment Group must not be labeled as an independent financing provider');
  if (!nonempty(input.relatedPartyRelationshipSummary)) errors.push('relatedPartyRelationshipSummary is required');
  if (input.financingProviderType === 'equipment_group_in_house' && /no equipment group affiliation|independent third-party/i.test(input.relatedPartyRelationshipSummary)) errors.push('Equipment Group in-house financing requires an actual related-party relationship summary, not an independence disclaimer');

  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const financingElection = input.financingElection;
  if (!financingElection || typeof financingElection !== 'object') errors.push('financingElection immutable contractor artifact reference is required');
  else {
    if (!uuidPattern.test(financingElection.artifactId ?? '') || !uuidPattern.test(financingElection.documentObjectId ?? '')) errors.push('financingElection artifact/document identities must be organization-scoped UUIDs');
    if (!/^[0-9a-f]{64}$/.test(financingElection.canonicalJsonSha256 ?? '')) errors.push('financingElection canonicalJsonSha256 must be the exact lowercase SHA-256');
    const electionContent = financingElectionContentFromArtifact(financingElection);
    for (const error of validateFinancingElectionArtifactContent(electionContent)) errors.push(`financingElection ${error}`);
    if (financingElection.canonicalJsonSha256 && canonicalContentSha256(electionContent) !== financingElection.canonicalJsonSha256) errors.push('financingElection canonicalJsonSha256 does not match exact immutable artifact content');
    if (nonempty(input.tractorUnitId) && electionContent.tractorEquipmentUnitId !== input.tractorUnitId) errors.push('financingElection tractor equipment lineage must match the selected tractor');
    if (electionContent.selectedStructure === 'contractor_owned_equipment') errors.push('contractor-owned equipment election is incompatible with a carrier equipment-financing transaction package; do not generate lease-purchase or walk-away financing documents for contractor-owned equipment');
    if (electionContent.selectedStructure === 'independent_third_party_equipment_financing' && input.financingProviderType !== 'independent_financing_provider') errors.push('financingProviderType must be derived as independent_financing_provider from the contractor financing election artifact');
    if (electionContent.selectedStructure === 'equipment_group_llc_in_house_financing' && input.financingProviderType !== 'equipment_group_in_house') errors.push('financingProviderType must be derived as equipment_group_in_house from the contractor financing election artifact');
    if (nonempty(input.lessorLegalName) && electionContent.selectedProvider.legalName !== input.lessorLegalName) errors.push('lessorLegalName must exactly match the contractor financing election selected provider legal name');
    if (nonempty(input.lessorAddress) && electionContent.selectedProvider.address !== input.lessorAddress) errors.push('lessorAddress must exactly match the contractor financing election selected provider address');
    if (nonempty(input.lessorEmail) && electionContent.selectedProvider.email !== input.lessorEmail) errors.push('lessorEmail must exactly match the contractor financing election selected provider email');
    if (input.paymentContinuationIndependentOfCarrier !== electionContent.paymentContinuationAcknowledged) errors.push('paymentContinuationIndependentOfCarrier must derive exactly from the contractor financing election artifact');
  }
  const relatedPartyMatrix = input.relatedPartyMatrix;
  if (!relatedPartyMatrix || typeof relatedPartyMatrix !== 'object') errors.push('relatedPartyMatrix immutable transaction-scoped artifact reference is required');
  else {
    if (!uuidPattern.test(relatedPartyMatrix.artifactId ?? '') || !uuidPattern.test(relatedPartyMatrix.documentObjectId ?? '')) errors.push('relatedPartyMatrix artifact/document identities must be organization-scoped UUIDs');
    if (!/^[0-9a-f]{64}$/.test(relatedPartyMatrix.canonicalJsonSha256 ?? '')) errors.push('relatedPartyMatrix canonicalJsonSha256 must be the exact lowercase SHA-256');
    const matrixContent = relatedPartyMatrixContentFromArtifact(relatedPartyMatrix);
    for (const error of validateRelatedPartyMatrixArtifactContent(matrixContent)) errors.push(`relatedPartyMatrix ${error}`);
    if (relatedPartyMatrix.canonicalJsonSha256 && canonicalContentSha256(matrixContent) !== relatedPartyMatrix.canonicalJsonSha256) errors.push('relatedPartyMatrix canonicalJsonSha256 does not match exact immutable artifact content');
    if (nonempty(input.lessorLegalName) && Array.isArray(matrixContent.matrixRows) && !matrixContent.matrixRows.some((row) => row.entityOrPersonLegalName === input.lessorLegalName)) errors.push('relatedPartyMatrix must include a completed row for the transaction financing provider/lessor legal name');
  }

  const ancillaryEvidence = input.ancillaryElectionEvidence;
  if (!Array.isArray(ancillaryEvidence)) errors.push('ancillaryElectionEvidence array is required');
  else for (const [index, evidence] of ancillaryEvidence.entries()) {
    if (!evidence || typeof evidence !== 'object') { errors.push(`ancillaryElectionEvidence[${index}] object is required`); continue; }
    for (const key of ['serviceKey','serviceCatalogId','priceVersionId','electionId','consentEvidenceReferenceId','electionRequestKey','cancellationProrationMethod'] as const) if (!nonempty(evidence[key])) errors.push(`ancillaryElectionEvidence[${index}].${key} is required`);
    for (const key of ['serviceCatalogId','priceVersionId','electionId','consentEvidenceReferenceId'] as const) if (nonempty(evidence[key]) && !uuidPattern.test(evidence[key])) errors.push(`ancillaryElectionEvidence[${index}].${key} must be an organization-scoped UUID`);
    if (!Number.isSafeInteger(evidence.priceVersionNumber) || evidence.priceVersionNumber <= 0) errors.push(`ancillaryElectionEvidence[${index}].priceVersionNumber must be a positive integer`);
    for (const key of ['priceVersionHash','termsDisclosureHash'] as const) if (!/^[0-9a-f]{64}$/.test(evidence[key] ?? '')) errors.push(`ancillaryElectionEvidence[${index}].${key} must be the exact lowercase SHA-256`);
    if (evidence.affirmativeElection !== true) errors.push(`ancillaryElectionEvidence[${index}].affirmativeElection must be literal true`);
    if (!nonempty(evidence.electedAt) || Number.isNaN(Date.parse(evidence.electedAt))) errors.push(`ancillaryElectionEvidence[${index}].electedAt must be an exact timestamp`);
    if (!nonempty(evidence.termsDisclosureCanonical)) errors.push(`ancillaryElectionEvidence[${index}].termsDisclosureCanonical is required`);
    else if (/^[0-9a-f]{64}$/.test(evidence.termsDisclosureHash ?? '') && canonicalSha256Text(evidence.termsDisclosureCanonical) !== evidence.termsDisclosureHash) errors.push(`ancillaryElectionEvidence[${index}].termsDisclosureHash must equal SHA-256 of exact disclosed terms content`);
    for (const key of ['effectiveStart','effectiveEnd'] as const) if (evidence[key] !== null && !isDate(evidence[key] ?? '')) errors.push(`ancillaryElectionEvidence[${index}].${key} must be an ISO date or null`);
  }

  const insuranceCoverageTypeByServiceKey: Record<string, InsuranceCoverageSnapshot['coverageType']> = {
    tractor_physical_damage_insurance: 'tractor_physical_damage',
    trailer_physical_damage_insurance: 'trailer_physical_damage',
    occupational_accident_insurance: 'occupational_accident',
    non_trucking_liability_insurance: 'non_trucking_liability'
  };
  for (const service of input.ancillaryServiceElections) {
    const requiredCoverageType = insuranceCoverageTypeByServiceKey[service.serviceKey];
    if (!requiredCoverageType) continue;
    const coverage = service.insuranceCoverage;
    if (!coverage) {
      errors.push(`${service.serviceKey} requires exact insurance coverage evidence before contract generation`);
      continue;
    }
    if (coverage.coverageType !== requiredCoverageType) errors.push(`${service.serviceKey} insurance coverage type must be ${requiredCoverageType}`);
    if (!nonempty(coverage.policyNumber)) errors.push(`${service.serviceKey} insurance policy number is required`);
    if (!cents(coverage.premiumCents)) errors.push(`${service.serviceKey} insurance premium must be safe nonnegative integer cents`);
    if (!cents(coverage.deductibleCents)) errors.push(`${service.serviceKey} insurance deductible must be safe nonnegative integer cents`);
    if (!cents(coverage.coverageLimitCents) || coverage.coverageLimitCents <= 0) errors.push(`${service.serviceKey} insurance coverage limit must be positive integer cents`);
    if (!['approved','not_required'].includes(coverage.insurerApprovalStatus)) errors.push(`${service.serviceKey} insurer approval status must be approved or not_required before contract generation`);
    if (!nonempty(coverage.licensingEvidenceDocumentId ?? '') || !uuidPattern.test(coverage.licensingEvidenceDocumentId ?? '')) errors.push(`${service.serviceKey} insurance certificate/licensing evidence document reference is required`);
    if (!isDate(coverage.effectiveFrom) || !isDate(coverage.renewalDate)) errors.push(`${service.serviceKey} insurance coverage effective and renewal/expiration dates must be ISO dates`);
    if (!nonempty(service.serviceProvider ?? '')) errors.push(`${service.serviceKey} insurer/service provider legal name is required`);
    if (!nonempty(service.cancellationProrationMethod ?? '')) errors.push(`${service.serviceKey} insurance cancellation rights/proration method is required`);
    if (service.billingFrequency !== 'weekly') errors.push(`${service.serviceKey} insurance pricing must use an exact weekly billing frequency for TP-LP-011 disclosure`);
  }

  if (Array.isArray(ancillaryEvidence) && Array.isArray(input.ancillaryServiceElections)) {
    for (const [index, evidence] of ancillaryEvidence.entries()) {
      const snapshot = input.ancillaryServiceElections.find((row) => row.electionId === evidence.electionId);
      if (!snapshot) errors.push(`ancillaryElectionEvidence[${index}] must exactly correspond to an ancillaryServiceElections snapshot electionId`);
      else if (snapshot.serviceKey !== evidence.serviceKey || snapshot.priceVersionId !== evidence.priceVersionId || snapshot.priceVersion !== evidence.priceVersionNumber || snapshot.versionHash !== evidence.priceVersionHash) errors.push(`ancillaryElectionEvidence[${index}] must exactly match the election/service/price-version snapshot lineage`);
    }
    for (const [index, snapshot] of input.ancillaryServiceElections.entries()) if (!ancillaryEvidence.some((evidence) => evidence.electionId === snapshot.electionId)) errors.push(`ancillaryServiceElections[${index}] lacks exact signed consent evidence lineage`);
  }

  const completionFacts = input.transactionCompletionFacts;
  if (!completionFacts || typeof completionFacts !== 'object') errors.push('transactionCompletionFacts canonical object is required');
  else {
    errors.push(...validateTransactionCompletionFacts(completionFacts));
    const maximumWeeks = input.transactionType === 'accelerated_lease_purchase' ? input.paymentTermWeeks : input.walkawayLeaseTerms?.maximumLeaseTermWeeks;
    if (Number.isSafeInteger(maximumWeeks) && completionFacts.driverCostDisclosureScenario.assumedEarlyExitWeek > (maximumWeeks ?? 0)) errors.push('transactionCompletionFacts.driverCostDisclosureScenario.assumedEarlyExitWeek must not exceed the transaction maximum/payment week count');
    const terminationMonths = completionFacts.terminationAndDisputeDecisions?.acceleratedEarlyTerminationNoticeMonths;
    if (nonempty(input.jurisdiction) && nonempty(completionFacts.terminationAndDisputeDecisions?.disputeForumArbitrationFeeTerms) && !completionFacts.terminationAndDisputeDecisions.disputeForumArbitrationFeeTerms.includes(input.jurisdiction)) errors.push('jurisdiction must exactly appear in the evidence-bound disputeForumArbitrationFeeTerms decision text');
    if (input.transactionType === 'accelerated_lease_purchase') {
      if (!Number.isSafeInteger(terminationMonths)) errors.push('transactionCompletionFacts.terminationAndDisputeDecisions.acceleratedEarlyTerminationNoticeMonths is required for accelerated lease-purchase generation');
      else if ((terminationMonths ?? 0) > input.paymentTermMonths) errors.push('transactionCompletionFacts.terminationAndDisputeDecisions.acceleratedEarlyTerminationNoticeMonths must not exceed paymentTermMonths');
    } else if (terminationMonths !== null) errors.push('transactionCompletionFacts.terminationAndDisputeDecisions.acceleratedEarlyTerminationNoticeMonths must be null for walk-away generation');
  }

  const facts = input.applicabilityFacts;
  if (!facts || typeof facts !== 'object') errors.push('applicabilityFacts canonical object is required');
  else {
    if (facts.canonicalFactVersion !== 'contract-canonical-facts-v1') errors.push('applicabilityFacts.canonicalFactVersion must be contract-canonical-facts-v1');
    if (facts.transactionType !== input.transactionType) errors.push('applicabilityFacts.transactionType must exactly match payload transactionType');
    if (facts.acceleratedSelected !== (input.transactionType === 'accelerated_lease_purchase') || facts.walkawaySelected !== (input.transactionType === 'walkaway_lease') || facts.acceleratedSelected === facts.walkawaySelected) errors.push('applicabilityFacts acceleratedSelected XOR walkawaySelected must exactly match transactionType');
    if (facts.maintenanceReserveRequired !== true) errors.push('applicabilityFacts.maintenanceReserveRequired must be true');
    if (!['standard_program','optional_variant_elected'].includes(facts.maintenanceReserveElectionMode)) errors.push('applicabilityFacts.maintenanceReserveElectionMode is unsupported');
    if (facts.tireReserveRequired !== true) errors.push('applicabilityFacts.tireReserveRequired must be true unconditionally');
    if (facts.securityEscrowRequired !== false) errors.push('applicabilityFacts.securityEscrowRequired must be false because TP-LP-010 is reference-only/not operative');
    if (!Array.isArray(facts.optionalServiceSlugs) || facts.optionalServiceSlugs.some((slug) => !nonempty(slug))) errors.push('applicabilityFacts.optionalServiceSlugs must be an array of nonempty service keys');
    else {
      const sortedUnique = [...new Set(facts.optionalServiceSlugs)].sort();
      if (JSON.stringify(facts.optionalServiceSlugs) !== JSON.stringify(sortedUnique)) errors.push('applicabilityFacts.optionalServiceSlugs must be sorted and unique');
      const evidenceSlugs = [...new Set((Array.isArray(ancillaryEvidence) ? ancillaryEvidence : []).map((row) => row.serviceKey))].sort();
      if (JSON.stringify(facts.optionalServiceSlugs) !== JSON.stringify(evidenceSlugs)) errors.push('applicabilityFacts.optionalServiceSlugs must exactly equal the service keys in ancillaryElectionEvidence');
    }
    const sortEvidence = (rows: typeof ancillaryEvidence) => [...(Array.isArray(rows) ? rows : [])].sort((left, right) => left.serviceKey.localeCompare(right.serviceKey) || left.electionId.localeCompare(right.electionId));
    if (!Array.isArray(facts.optionalServiceElectionEvidence) || canonicalJson(sortEvidence(facts.optionalServiceElectionEvidence)) !== canonicalJson(sortEvidence(ancillaryEvidence))) errors.push('applicabilityFacts.optionalServiceElectionEvidence must be the exact canonical ancillary election evidence array');
    if (!Array.isArray(facts.lifecycleEventKeys) || facts.lifecycleEventKeys.some((event) => !nonempty(event))) errors.push('applicabilityFacts.lifecycleEventKeys must contain only nonempty persisted lifecycle event keys');
    if (!/^[0-9a-f]{64}$/.test(facts.canonicalJsonSha256 ?? '')) errors.push('applicabilityFacts.canonicalJsonSha256 must be exact lowercase SHA-256');
    else if (canonicalContentSha256(facts) !== facts.canonicalJsonSha256) errors.push('applicabilityFacts.canonicalJsonSha256 does not match deterministic canonical fact content');
  }

  const acquisition = input.equipmentAcquisition;
  if (input.transactionType === 'accelerated_lease_purchase' && (!acquisition || typeof acquisition !== 'object')) errors.push('equipmentAcquisition snapshot is required for accelerated ownership');
  else if (acquisition && typeof acquisition === 'object') {
    for (const key of ['equipmentAcquisitionRecordId','equipmentUnitId','marketValuationId','acquisitionStatus','auctionSource','valuationSource','valuationEvidenceSummary'] as const) {
      if (!nonempty(acquisition[key])) errors.push(`equipmentAcquisition.${key} is required`);
      else {
        const textProblem = controlledTextProblem(`equipmentAcquisition.${key}`, acquisition[key], key === 'valuationEvidenceSummary' ? 1000 : 500);
        if (textProblem) errors.push(textProblem);
      }
    }
    for (const key of ['acquisitionDate','valuationDate'] as const) if (!isDate(acquisition[key])) errors.push(`equipmentAcquisition.${key} must be an ISO date`);
    for (const key of ['documentedVehiclePurchaseCostCents','documentedPreSaleReconditioningCostCents','documentedAcquisitionCostBasisCents','fixedProgramMarkupCents','cashPriceCents','fairMarketValueCents'] as const) if (!cents(acquisition[key])) errors.push(`equipmentAcquisition.${key} must be safe nonnegative integer cents`);
    if (nonempty(acquisition.equipmentUnitId) && acquisition.equipmentUnitId !== input.tractorUnitId) errors.push('equipmentAcquisition.equipmentUnitId must match the selected tractor equipment unit');
    if (cents(acquisition.documentedVehiclePurchaseCostCents) && cents(acquisition.documentedPreSaleReconditioningCostCents) && cents(acquisition.documentedAcquisitionCostBasisCents)) {
      const expectedBasis = acquisition.documentedVehiclePurchaseCostCents + acquisition.documentedPreSaleReconditioningCostCents;
      if (acquisition.documentedAcquisitionCostBasisCents !== expectedBasis) errors.push('equipmentAcquisition.documentedAcquisitionCostBasisCents must equal documented vehicle purchase cost plus documented pre-sale reconditioning cost');
      if (acquisition.documentedAcquisitionCostBasisCents % 4 !== 0) errors.push('equipmentAcquisition documented acquisition-cost basis must support a cent-exact fixed markup of exactly 25 percent');
      if (cents(acquisition.fixedProgramMarkupCents) && acquisition.fixedProgramMarkupCents !== acquisition.documentedAcquisitionCostBasisCents / 4) errors.push('equipmentAcquisition.fixedProgramMarkupCents must be exactly 25 percent of the documented acquisition-cost basis');
      if (cents(acquisition.cashPriceCents) && acquisition.cashPriceCents !== acquisition.documentedAcquisitionCostBasisCents + acquisition.fixedProgramMarkupCents) errors.push('equipmentAcquisition.cashPriceCents must equal documented acquisition-cost basis plus the exactly-25-percent markup');
    }
    if (acquisition.fixedProgramMarkupPercent !== 25) errors.push('equipmentAcquisition.fixedProgramMarkupPercent must be exactly 25');
    if (cents(acquisition.cashPriceCents) && cents(input.purchasePriceCents) && input.purchasePriceCents !== acquisition.cashPriceCents) errors.push('purchasePriceCents must equal the canonical acquisition-derived cash price');
  }

  if (input.transactionType === 'accelerated_lease_purchase') {
    if (input.walkawayLeaseTerms) errors.push('walkawayLeaseTerms must not exist for an accelerated ownership transaction');
    const economics = input.acceleratedOwnershipEconomics;
    if (!economics || typeof economics !== 'object') errors.push('acceleratedOwnershipEconomics canonical object is required for accelerated ownership');
    else {
      if (economics.economicsVersion !== 'accelerated-ownership-economics-v1') errors.push('acceleratedOwnershipEconomics.economicsVersion must be accelerated-ownership-economics-v1');
      for (const evidenceKey of ['vehiclePurchaseEvidence','reconditioningEvidence'] as const) {
        const evidence = economics[evidenceKey];
        if (!evidence || typeof evidence !== 'object') errors.push(`acceleratedOwnershipEconomics.${evidenceKey} object is required`);
        else {
          if (!nonempty(evidence.documentObjectId) || !uuidPattern.test(evidence.documentObjectId)) errors.push(`acceleratedOwnershipEconomics.${evidenceKey}.documentObjectId must be an organization-scoped evidence UUID`);
          if (evidence.evidenceType !== (evidenceKey === 'vehiclePurchaseEvidence' ? 'seller_invoice_or_equivalent' : 'reconditioning_invoice_or_equivalent')) errors.push(`acceleratedOwnershipEconomics.${evidenceKey}.evidenceType is incorrect`);
          if (!isDate(evidence.evidenceDate)) errors.push(`acceleratedOwnershipEconomics.${evidenceKey}.evidenceDate must be an ISO date`);
          if (!nonempty(evidence.evidenceReference)) errors.push(`acceleratedOwnershipEconomics.${evidenceKey}.evidenceReference is required`);
        }
      }
      const valuationEvidence = economics.valuationEvidence;
      if (!valuationEvidence || typeof valuationEvidence !== 'object') errors.push('acceleratedOwnershipEconomics.valuationEvidence object is required');
      else {
        if (!nonempty(valuationEvidence.documentObjectId) || !uuidPattern.test(valuationEvidence.documentObjectId)) errors.push('acceleratedOwnershipEconomics.valuationEvidence.documentObjectId must be an organization-scoped evidence UUID');
        if (!nonempty(valuationEvidence.providerOrSource)) errors.push('acceleratedOwnershipEconomics.valuationEvidence.providerOrSource is required');
        if (!isDate(valuationEvidence.valuationDate)) errors.push('acceleratedOwnershipEconomics.valuationEvidence.valuationDate must be an ISO date');
        if (!cents(valuationEvidence.valuationAmountCents)) errors.push('acceleratedOwnershipEconomics.valuationEvidence.valuationAmountCents must be safe nonnegative integer cents');
      }
      for (const key of ['documentedVehiclePurchaseCostCents','documentedReconditioningCostCents','acquisitionCostBasisCents','markupAmountCents','cashPriceCents','downPaymentCents','weeklyPaymentCents','paymentCount','scheduledPaymentTotalCents'] as const) if (!cents(economics[key])) errors.push(`acceleratedOwnershipEconomics.${key} must be safe nonnegative integer cents`);
      if (!Number.isSafeInteger(economics.paymentCount) || economics.paymentCount <= 0) errors.push('acceleratedOwnershipEconomics.paymentCount must be a positive integer');
      if (economics.markupPercentBasisPoints !== 2500) errors.push('acceleratedOwnershipEconomics.markupPercentBasisPoints must be exactly 2500');
      if (cents(economics.acquisitionCostBasisCents) && cents(economics.documentedVehiclePurchaseCostCents) && cents(economics.documentedReconditioningCostCents) && economics.acquisitionCostBasisCents !== economics.documentedVehiclePurchaseCostCents + economics.documentedReconditioningCostCents) errors.push('acceleratedOwnershipEconomics.acquisitionCostBasisCents must equal documented vehicle purchase plus reconditioning cost');
      if (cents(economics.acquisitionCostBasisCents) && economics.acquisitionCostBasisCents % 4 !== 0) errors.push('acceleratedOwnershipEconomics acquisition-cost basis must support cent-exact 25 percent markup');
      if (cents(economics.acquisitionCostBasisCents) && cents(economics.markupAmountCents) && economics.markupAmountCents !== economics.acquisitionCostBasisCents / 4) errors.push('acceleratedOwnershipEconomics.markupAmountCents must be exactly 25 percent of acquisition-cost basis');
      if (cents(economics.acquisitionCostBasisCents) && cents(economics.markupAmountCents) && cents(economics.cashPriceCents) && economics.cashPriceCents !== economics.acquisitionCostBasisCents + economics.markupAmountCents) errors.push('acceleratedOwnershipEconomics.cashPriceCents must equal basis plus markup');
      if (cents(economics.downPaymentCents) && cents(economics.weeklyPaymentCents) && Number.isSafeInteger(economics.paymentCount) && cents(economics.cashPriceCents) && economics.downPaymentCents + economics.weeklyPaymentCents * economics.paymentCount !== economics.cashPriceCents) errors.push('acceleratedOwnershipEconomics down payment plus level-payment stream must exactly equal cash price');
      if (cents(economics.weeklyPaymentCents) && Number.isSafeInteger(economics.paymentCount) && economics.scheduledPaymentTotalCents !== economics.weeklyPaymentCents * economics.paymentCount) errors.push('acceleratedOwnershipEconomics.scheduledPaymentTotalCents must equal weekly payment times payment count');
      if (economics.startupDeferralWeeks !== 2) errors.push('acceleratedOwnershipEconomics.startupDeferralWeeks must be exactly 2');
      if (economics.financingChargeCents !== 0 || economics.residualAmountCents !== 0 || economics.purchaseOptionAmountCents !== 0 || economics.nominalAnnualFinancingRatePercent !== 0) errors.push('acceleratedOwnershipEconomics financing charge, residual, purchase-option amount, and nominal rate must all be exactly zero');
      if (!/^[0-9a-f]{64}$/.test(economics.canonicalJsonSha256 ?? '') || canonicalContentSha256(economics) !== economics.canonicalJsonSha256) errors.push('acceleratedOwnershipEconomics.canonicalJsonSha256 does not match deterministic canonical economics content');
      if (input.equipmentAcquisition) {
        const acquisition = input.equipmentAcquisition;
        if (economics.documentedVehiclePurchaseCostCents !== acquisition.documentedVehiclePurchaseCostCents || economics.documentedReconditioningCostCents !== acquisition.documentedPreSaleReconditioningCostCents || economics.acquisitionCostBasisCents !== acquisition.documentedAcquisitionCostBasisCents || economics.markupAmountCents !== acquisition.fixedProgramMarkupCents || economics.cashPriceCents !== acquisition.cashPriceCents) errors.push('acceleratedOwnershipEconomics must exactly mirror the evidence-bound equipmentAcquisition snapshot');
        if (economics.vehiclePurchaseEvidence?.documentObjectId !== acquisition.equipmentAcquisitionRecordId || economics.reconditioningEvidence?.documentObjectId !== acquisition.equipmentAcquisitionRecordId) errors.push('acceleratedOwnershipEconomics acquisition evidence must reference the immutable equipment acquisition record');
        if (economics.valuationEvidence?.documentObjectId !== acquisition.marketValuationId) errors.push('acceleratedOwnershipEconomics valuation evidence must reference the immutable market valuation record');
        if (cents(economics.valuationEvidence?.valuationAmountCents) && economics.valuationEvidence.valuationAmountCents !== acquisition.fairMarketValueCents) errors.push('acceleratedOwnershipEconomics valuation amount must exactly mirror the acquisition snapshot fair market value');
      }
      if (economics.cashPriceCents !== input.purchasePriceCents || economics.downPaymentCents !== input.downPaymentCents || economics.weeklyPaymentCents !== input.weeklyPaymentCents || economics.paymentCount !== input.paymentTermWeeks || economics.startupDeferralWeeks !== input.startupDeferralWeeks || economics.residualAmountCents !== input.residualAmountCents || economics.financingChargeCents !== input.financingChargeCents || economics.nominalAnnualFinancingRatePercent !== input.nominalAnnualFinancingRatePercent) errors.push('acceleratedOwnershipEconomics must be the authoritative object for all mirrored legacy economics fields');
    }
  }
  if (input.transactionType === 'walkaway_lease') {
    if (input.acceleratedOwnershipEconomics) errors.push('acceleratedOwnershipEconomics must not exist for a walk-away lease transaction');
    const terms = input.walkawayLeaseTerms;
    if (!terms || typeof terms !== 'object') errors.push('walkawayLeaseTerms canonical object is required for walk-away lease');
    else {
      if (terms.walkawayTermsVersion !== 'walkaway-lease-terms-v1') errors.push('walkawayLeaseTerms.walkawayTermsVersion must be walkaway-lease-terms-v1');
      if (!cents(terms.weeklyWalkawayPaymentCents) || terms.weeklyWalkawayPaymentCents < 50_000 || terms.weeklyWalkawayPaymentCents > 85_000) errors.push('walkawayLeaseTerms.weeklyWalkawayPaymentCents must be the canonical $500–$850 integer-cent payment');
      if (!Number.isFinite(terms.maximumLeaseTermYears) || terms.maximumLeaseTermYears <= 0 || terms.maximumLeaseTermYears > 3) errors.push('walkawayLeaseTerms.maximumLeaseTermYears must not exceed three years');
      if (!isDate(terms.maximumLeaseEndDate)) errors.push('walkawayLeaseTerms.maximumLeaseEndDate must be an ISO date');
      if (!cents(terms.downPaymentCents)) errors.push('walkawayLeaseTerms.downPaymentCents must be safe nonnegative integer cents');
      if (terms.startupDeferralWeeks !== 2) errors.push('walkawayLeaseTerms.startupDeferralWeeks must be exactly 2');
      if (terms.noPurchaseRight !== true || terms.ownershipEquityAccrues !== false || terms.purchaseCreditAccrues !== false || terms.separatePurchaseOptionSchedule !== null) errors.push('walkawayLeaseTerms must encode no purchase right, no ownership equity, no purchase credit, and no separate purchase-option schedule');
      if (!/^[0-9a-f]{64}$/.test(terms.canonicalJsonSha256 ?? '') || canonicalContentSha256(terms) !== terms.canonicalJsonSha256) errors.push('walkawayLeaseTerms.canonicalJsonSha256 does not match deterministic canonical walk-away terms content');
      if (maximumTermWeeks !== null && terms.maximumLeaseTermWeeks !== maximumTermWeeks) errors.push(`walkawayLeaseTerms.maximumLeaseTermWeeks must exactly equal the selected maximum lease term (${maximumTermWeeks} weeks)`);
      for (const key of ['equipmentAcquisition','purchasePriceCents','purchaseOptionType','residualAmountCents','financingChargeCents','nominalAnnualFinancingRatePercent'] as const) {
        if (input[key] !== undefined) errors.push(`${key} must be absent for a walk-away lease because purchase price, purchase option, residual, and financing economics do not exist in rental-only canon`);
      }
    }
  }

  if (input.transactionType === 'accelerated_lease_purchase') {
    if (input.financingChargeCents !== 0) errors.push('financingChargeCents must be exactly $0 under zero-charge pure amortization canon');
    if (input.nominalAnnualFinancingRatePercent !== 0) errors.push('nominalAnnualFinancingRatePercent must be exactly 0 because no finance charge or rate exists under the canon');
    if (input.residualAmountCents !== 0) errors.push('residualAmountCents must be exactly $0; no residual, balloon, or further purchase payment is permitted');
  }
  if (input.paymentContinuationIndependentOfCarrier !== true) errors.push('paymentContinuationIndependentOfCarrier must be preserved where legally feasible');
  if (input.transactionType === 'accelerated_lease_purchase' && cents(input.purchasePriceCents) && cents(input.downPaymentCents) && cents(input.weeklyPaymentCents) && input.weeklyPaymentCents > 0 && Number.isSafeInteger(input.paymentTermWeeks)) {
    const financedPrincipalCents = input.purchasePriceCents - input.downPaymentCents;
    if (financedPrincipalCents <= 0) errors.push('accelerated ownership requires a positive financed principal balance after any voluntary initial principal credit');
    else if (financedPrincipalCents % input.weeklyPaymentCents !== 0) errors.push('financed principal must be exactly divisible by the level weekly payment; non-exact cent solutions are rejected rather than rounded');
    else {
      const requiredPaymentCount = requiredLevelPaymentCount(financedPrincipalCents, input.weeklyPaymentCents);
      if (input.paymentTermWeeks !== requiredPaymentCount) errors.push(`paymentTermWeeks must equal the exact zero-charge amortization payment count (${requiredPaymentCount}); non-exact cent solutions are rejected rather than rounded`);
    }
  }
  if (input.transactionType === 'walkaway_lease' && maximumTermWeeks !== null && Number.isSafeInteger(input.paymentTermWeeks) && input.paymentTermWeeks !== maximumTermWeeks) errors.push(`walkaway lease paymentTermWeeks must equal the selected maximum lease term (${maximumTermWeeks} weeks)`);
  if (!input.insuranceElections || typeof input.insuranceElections !== 'object') errors.push('insuranceElections object is required');
  else {
    const evidenceKeys = new Set((Array.isArray(input.ancillaryElectionEvidence) ? input.ancillaryElectionEvidence : []).map((row) => row.serviceKey));
    const expectedInsurance = {
      tractorPhysicalDamage: evidenceKeys.has('tractor_physical_damage_insurance'),
      trailerPhysicalDamage: evidenceKeys.has('trailer_physical_damage_insurance'),
      occupationalAccident: evidenceKeys.has('occupational_accident_insurance'),
      nonTruckingLiability: evidenceKeys.has('non_trucking_liability_insurance')
    };
    for (const key of Object.keys(expectedInsurance) as Array<keyof typeof expectedInsurance>) if (input.insuranceElections[key] !== expectedInsurance[key]) errors.push(`insuranceElections.${key} must be derived exactly from affirmative service-election evidence, not management input`);
  }
  if (!input.escrowReserveElections || typeof input.escrowReserveElections !== 'object') errors.push('escrowReserveElections object is required');
  else {
    if (input.escrowReserveElections.maintenanceReserve !== true) errors.push('escrowReserveElections.maintenanceReserve must be canonical true, not a management election');
    if (input.escrowReserveElections.tireReserve !== true) errors.push('escrowReserveElections.tireReserve must be canonical true, not a management election');
    if (input.escrowReserveElections.securityEscrow !== false) errors.push('escrowReserveElections.securityEscrow must be canonical false because TP-LP-010 is not operative');
  }
  if (!input.operationalElections || typeof input.operationalElections !== 'object') errors.push('operationalElections object is required');
  else {
    const fuelEvidence = (Array.isArray(input.ancillaryElectionEvidence) ? input.ancillaryElectionEvidence : []).some((row) => row.serviceKey === 'fuel_administration');
    if (input.operationalElections.fuelCardTollAdvances !== fuelEvidence) errors.push('operationalElections.fuelCardTollAdvances must be derived exactly from affirmative fuel-administration election evidence, not management input');
  }
  const config = input.businessConfigurationSnapshot;
  if (!config || typeof config !== 'object') errors.push('businessConfigurationSnapshot is required');
  else {
    if (!nonempty(config.configVersionId) || !nonempty(config.configVersion) || !nonempty(config.configHash) || !nonempty(config.programCode) || !nonempty(config.programLabel)) errors.push('businessConfigurationSnapshot requires config/program identities');
    for (const key of ['configVersionId','configVersion','configHash','programCode','programLabel'] as const) if (nonempty(config[key])) {
      const textProblem = controlledTextProblem(`businessConfigurationSnapshot.${key}`, config[key]);
      if (textProblem) errors.push(textProblem);
    }
    if (!cents(config.weeklyTrailerRentCents)) errors.push('businessConfigurationSnapshot.weeklyTrailerRentCents must be integer cents');
    if (!Number.isFinite(config.contractorPercent) || !Number.isFinite(config.grossPoolPercent) || Math.abs(config.contractorPercent + config.grossPoolPercent - 100) > 0.0001) errors.push('businessConfigurationSnapshot compensation percentages must total 100');
  }
  if (!Array.isArray(input.ancillaryServiceElections)) errors.push('ancillaryServiceElections array is required');
  else for (const [index, service] of input.ancillaryServiceElections.entries()) {
    if (!nonempty(service.electionId) || !nonempty(service.priceVersionId) || !nonempty(service.serviceKey) || !nonempty(service.name)) errors.push(`ancillaryServiceElections[${index}] requires source election/version/service identity`);
    for (const key of ['electionId','priceVersionId','serviceKey','name','category','billingFrequency'] as const) if (nonempty(service[key])) {
      const textProblem = controlledTextProblem(`ancillaryServiceElections[${index}].${key}`, service[key]);
      if (textProblem) errors.push(textProblem);
    }
    if (!cents(service.contractorPriceCents)) errors.push(`ancillaryServiceElections[${index}].contractorPriceCents must be integer cents`);
    if (service.priceVersion !== undefined && (!Number.isSafeInteger(service.priceVersion) || service.priceVersion <= 0)) errors.push(`ancillaryServiceElections[${index}].priceVersion must be a positive integer`);
    if (service.versionHash !== undefined && !/^[0-9a-f]{64}$/.test(service.versionHash)) errors.push(`ancillaryServiceElections[${index}].versionHash must be the exact pricing-version SHA-256`);
    for (const key of ['serviceProvider','responsibleLegalEntity','cancellationProrationMethod','termsSummary','effectiveFrom'] as const) if (service[key] !== undefined && service[key] !== null && nonempty(service[key])) {
      const textProblem = controlledTextProblem(`ancillaryServiceElections[${index}].${key}`, service[key], key === 'termsSummary' ? 1000 : 500);
      if (textProblem) errors.push(textProblem);
    }
    if (service.effectiveFrom !== undefined && !isDate(service.effectiveFrom)) errors.push(`ancillaryServiceElections[${index}].effectiveFrom must be an ISO date`);
    if (service.effectiveStart !== undefined && service.effectiveStart !== null && !isDate(service.effectiveStart)) errors.push(`ancillaryServiceElections[${index}].effectiveStart must be an ISO date`);
  }
  if (input.lifecycleTriggerEvents !== undefined && (!Array.isArray(input.lifecycleTriggerEvents) || input.lifecycleTriggerEvents.some((event) => !nonempty(event)))) errors.push('lifecycleTriggerEvents must be an array of nonempty trigger identifiers when present');
  if (!Array.isArray(input.applicableFees)) errors.push('applicableFees array is required');
  else for (const [index, fee] of input.applicableFees.entries()) {
    if (!nonempty(fee.name) || !nonempty(fee.responsibleLegalEntity)) errors.push(`applicableFees[${index}] requires name and responsible legal entity`);
    for (const key of ['name','responsibleLegalEntity','description'] as const) if (nonempty(fee[key])) {
      const textProblem = controlledTextProblem(`applicableFees[${index}].${key}`, fee[key], key === 'description' ? 1000 : 500);
      if (textProblem) errors.push(textProblem);
    }
    if (!cents(fee.amountCents)) errors.push(`applicableFees[${index}].amountCents must be integer cents`);
  }
  if ((!Array.isArray(input.applicableFees) || input.applicableFees.length === 0) && input.noAdditionalFeesAttested !== true) errors.push('either itemized applicableFees or noAdditionalFeesAttested=true is required');
  if (!Array.isArray(input.contractualDeadlines) || input.contractualDeadlines.length === 0) errors.push('contractualDeadlines are required');
  else {
    const keys = new Set(input.contractualDeadlines.map((deadline) => deadline.key));
    for (const required of ['payment_due','title_submission_deadline','escrow_refund_deadline']) if (!keys.has(required)) errors.push(`contractualDeadlines missing ${required}`);
    for (const [index, deadline] of input.contractualDeadlines.entries()) {
      if (!nonempty(deadline.key) || !nonempty(deadline.description) || !isDate(deadline.date)) errors.push(`contractualDeadlines[${index}] requires key, ISO date, and description`);
      for (const key of ['key','description'] as const) if (nonempty(deadline[key])) {
        const textProblem = controlledTextProblem(`contractualDeadlines[${index}].${key}`, deadline[key], key === 'description' ? 1000 : 500);
        if (textProblem) errors.push(textProblem);
      }
    }
  }
  if (input.equipmentPurchaseCharacterization !== 'counsel_unresolved') errors.push('equipmentPurchaseCharacterization must remain counsel_unresolved');
  return errors;
}
