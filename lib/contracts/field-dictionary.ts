export const CONTRACT_FIELD_DICTIONARY_VERSION = 'transaction-field-dictionary-v3-canon-compliance';

import type { AcceleratedOwnershipEconomics, EvidenceReference, ValuationEvidence, WalkawayLeaseTerms } from './canonical-artifacts';
import { STARTUP_DEFERRAL_WEEKS, scanWalkawayPayloadForbiddenFields, verifyAcceleratedOwnershipEconomics } from './canonical-artifacts';

export type ContractTransactionType = 'accelerated_lease_purchase' | 'walkaway_lease';

export type WalkawayStructureDiscriminator = 'no_purchase_right' | 'separate_purchase_option';

export type AncillaryElectionSnapshot = {
  electionId: string;
  priceVersionId: string;
  serviceKey: string;
  name: string;
  category: string;
  contractorPriceCents: number;
  billingFrequency: string;
  // C2A-R3/TP-LP-036 rendering facts: exact pricing-version identifier and content hash,
  // provider/recipient identity, cancellation mechanics, and effective date. Optional for
  // legacy fixture compatibility; the generation-time loader populates them.
  pricingVersion?: string;
  pricingVersionHash?: string;
  cancellationSummary?: string;
  thirdPartyProvider?: string | null;
  effectiveFrom?: string;
};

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

export type InsuranceCoverageLineFacts = {
  weeklyCostCents: number;
  insurer: string;
  coverageLimitsSummary: string;
  exclusionsSummary: string;
  cancellationRightsSummary: string;
  administrativeMarginCents: number;
};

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
  financingElectionArtifactId?: string;
  financingElectionArtifactSha256?: string;
  relatedPartyMatrixArtifactId?: string;
  relatedPartyMatrixArtifactVersion?: number;
  relatedPartyMatrixArtifactSha256?: string;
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
  // C-2 canonical economics key discipline (spec 5.1): purchase-economics keys exist only
  // on the accelerated track. A walk-away payload must not carry purchase-price, residual,
  // financing-charge, purchase-option, or financing-rate facts — not even as misleading
  // zero placeholders — so these keys are optional in the type, required-present by
  // validation for accelerated transactions, and required-absent for walk-away.
  purchasePriceCents?: number;
  downPaymentCents: number;
  weeklyPaymentCents: number;
  paymentTermMonths: number;
  paymentTermWeeks: number;
  startupDeferralWeeks: number;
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
  // C2A-R3: trailer owner/lessor identity is pre-signing material whenever a trailer rental or
  // interchange arrangement applies. Management input; never fabricated during rendering.
  trailerOwnerLessorLegalName?: string;
  trailerOwnerLessorAddress?: string;
  trailerOwnerLessorEmail?: string;
  // Batch E pre-signing material inputs (C2A-R3 endgame): equipment operational facts,
  // cost-allocation elections, warranty/PM facts, possession-transfer receipt facts, and
  // program service intervals. These are management/equipment inputs captured at preparation;
  // they are never inferred from unrelated fields and never fabricated during rendering.
  tractorEngineHours?: number | null;
  tractorColor: string;
  tractorPlateNumber: string;
  tractorLastPmDate?: string | null;
  tractorLastPmMileage?: number | null;
  tractorKnownDefectsSummary: string;
  factoryWarrantyStatus: string;
  extendedWarrantyCoverage: string;
  mileageLimitationTerms: string;
  excessMileageChargeTerms?: string;
  firstSafetyComplianceEvidenceDueDate: string;
  possessionTransferDate: string;
  possessionTransferTimeOfDay: string;
  possessionTransferLocation: string;
  salesUseTaxAllocation: 'contractor' | 'carrier';
  titleRegistrationFeeAllocation: 'contractor' | 'carrier';
  heavyVehicleUseTaxAllocation: 'contractor' | 'carrier';
  lumperCostAllocation: 'contractor_actual_documented_cost' | 'carrier_absorbed';
  fuelCostAllocation: 'contractor' | 'carrier_absorbed';
  iftaCostAllocation: 'contractor_actual_documented_cost' | 'carrier_absorbed';
  permitsPlatesCostAllocation: 'contractor_actual_documented_cost' | 'carrier_absorbed';
  ferriesScalesCostAllocation: 'contractor_actual_documented_cost' | 'carrier_absorbed';
  uccFilingResponsibility: string;
  titleHoldingArrangement: string;
  pmAInterval: string;
  pmBInterval: string;
  pmCInterval: string;
  brakesServiceInterval: string;
  tiresServiceInterval: string;
  alignmentServiceInterval: string;
  aftertreatmentDefServiceInterval: string;
  coolingSystemServiceInterval: string;
  fifthWheelServiceInterval: string;
  lightsServiceInterval: string;
  mudflapsServiceInterval: string;
  maintenanceAccountUsableForSchedule: boolean;
  leasePaymentIncludesScheduleServices: boolean;
  illinoisTaxClassification: string;
  equipmentPaymentMethodElection: 'direct_pay' | 'settlement_pass_through';
  trailerPaymentMethodElection?: 'direct_payment' | 'settlement_pass_through';
  trailerRentalTermElection?: 'week_to_week' | 'fixed_term';
  trailerRentalFixedTermEndDate?: string;
  trailerSubstitutionProcedure?: string;
  insuranceElections: {
    tractorPhysicalDamage: boolean;
    trailerPhysicalDamage: boolean;
    occupationalAccident: boolean;
    nonTruckingLiability: boolean;
  };
  // Positive-election cost/coverage facts. Canon rule: an affirmative election can only
  // render when the exact pre-signing cost facts exist as explicit inputs — never modeled,
  // never fabricated. Physical damage additionally requires the deductible disclosure.
  // Exact canonical coverage facts for positive insurance elections. Every disclosure
  // element TP-LP-011 §3 requires of an executed election is mandatory per elected line:
  // insurer, exact weekly cost, deductibles, coverage limits, exclusions, cancellation
  // rights, and the administrative-margin portion (zero means none — never omitted).
  insuranceCoverageFacts?: {
    physicalDamage?: InsuranceCoverageLineFacts & { deductibleCents: number };
    nonTruckingLiability?: InsuranceCoverageLineFacts;
    occupationalAccident?: InsuranceCoverageLineFacts;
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
  // C-2 canonical economics objects (spec 5.1/5.4/5.5). Exactly one of
  // acceleratedOwnershipEconomics / walkawayLeaseTerms may exist, matching transactionType.
  // The evidence keys are the management-input cost/evidence facts from which the
  // economics object is derived; the object itself is the authoritative derived artifact.
  documentedVehiclePurchaseCostCents?: number;
  documentedReconditioningCostCents?: number;
  vehiclePurchaseEvidence?: EvidenceReference;
  reconditioningEvidence?: EvidenceReference;
  valuationEvidence?: ValuationEvidence;
  equipmentAcquisitionRecordId?: string | null;
  acceleratedOwnershipEconomics?: AcceleratedOwnershipEconomics;
  walkawayLeaseTerms?: WalkawayLeaseTerms;
  walkawayStructure?: WalkawayStructureDiscriminator;
};

export type ContractFieldDefinition = {
  key: string;
  label: string;
  type: 'string' | 'boolean' | 'integer_cents' | 'integer' | 'decimal_percent' | 'date' | 'array' | 'object';
  required: boolean;
  source: 'contractor_record' | 'equipment_record' | 'program_configuration' | 'ancillary_election' | 'management_input' | 'derived';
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
  { key: 'lessorIndependenceConfirmed', label: 'Independent financing-provider verification acknowledgment', type: 'boolean', required: true, source: 'management_input', validation: 'must be true only for independent financing; must not be used to represent Equipment Group LLC as independent', crossDocumentDependencies: ['lease-purchase-agreement', 'contractor-equipment-financing-election-acknowledgment', 'illinois-compliance-structural-addendum'] },
  { key: 'financingProviderType', label: 'Equipment financing provider type', type: 'string', required: true, source: 'management_input', validation: 'independent_financing_provider or equipment_group_in_house; Equipment Group affiliation remains counsel-reviewed', crossDocumentDependencies: ['contractor-equipment-financing-election-acknowledgment', 'equipment-purchase-agreement', 'equipment-financing-cost-payment-disclosure'] },
  { key: 'relatedPartyRelationshipSummary', label: 'Related-party relationship summary', type: 'string', required: true, source: 'management_input', validation: 'nonempty factual summary or explicit independent-provider statement; never a false independence representation', crossDocumentDependencies: ['contractor-equipment-financing-election-acknowledgment', 'equipment-group-tri-party-lease-consent'] },
  { key: 'financingChargeCents', label: 'Total financing charge', type: 'integer_cents', required: true, source: 'derived', validation: 'fixed canonical zero under program economics; accelerated track only, absent on walk-away', crossDocumentDependencies: ['equipment-financing-cost-payment-disclosure', 'equipment-purchase-financial-disclosure'] },
  { key: 'nominalAnnualFinancingRatePercent', label: 'Nominal annual financing-rate input', type: 'decimal_percent', required: true, source: 'derived', validation: 'fixed canonical zero; no nonzero rate may be rendered as a transaction disclosure; accelerated track only, absent on walk-away', crossDocumentDependencies: ['equipment-financing-cost-payment-disclosure'] },
  { key: 'paymentContinuationIndependentOfCarrier', label: 'Equipment payments can continue after carrier exit', type: 'boolean', required: true, source: 'management_input', validation: 'must be true where legally feasible; final enforceability remains counsel-reviewed', crossDocumentDependencies: ['contractor-equipment-financing-election-acknowledgment', 'equipment-purchase-agreement'] },
  { key: 'tractorOdometerMiles', label: 'Tractor odometer miles', type: 'integer', required: true, source: 'management_input', validation: 'nonnegative finite number', crossDocumentDependencies: ['equipment-schedule', 'equipment-delivery-condition-report'] },
  { key: 'purchaseOptionType', label: 'Purchase option type', type: 'string', required: true, source: 'derived', validation: 'fixed canonical zero_full_amortization; never free text; accelerated track only, absent on walk-away', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'trailerRentalElection', label: 'Trailer rental election', type: 'boolean', required: true, source: 'management_input', validation: 'explicit boolean election', crossDocumentDependencies: ['trailer-interchange-lease-addendum', 'trailer-program-selection-cost-disclosure'] },
  { key: 'transactionType', label: 'Transaction type', type: 'string', required: true, source: 'management_input', validation: 'accelerated_lease_purchase or walkaway_lease', crossDocumentDependencies: ['lease-purchase-agreement', 'walk-away-lease-option-addendum'] },
  { key: 'contractorLegalName', label: 'Contractor legal name', type: 'string', required: true, source: 'contractor_record', validation: 'nonempty and matches contractor source snapshot', crossDocumentDependencies: ['all operative agreements', 'signature blocks'] },
  { key: 'carrierLegalName', label: 'Carrier legal name', type: 'string', required: true, source: 'management_input', validation: 'nonempty', crossDocumentDependencies: ['all carrier-party documents'] },
  { key: 'lessorLegalName', label: 'Independent equipment lessor legal name', type: 'string', required: true, source: 'management_input', validation: 'nonempty; independence remains counsel-reviewed', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-schedule', 'security-interest-ucc-authorization'] },
  { key: 'tractorVin', label: 'Tractor VIN', type: 'string', required: true, source: 'equipment_record', validation: '8–32 characters after trimming', crossDocumentDependencies: ['equipment-schedule', 'lease-purchase-agreement', 'title-transfer-bill-sale-lien-release'] },
  { key: 'trailerVin', label: 'Trailer VIN', type: 'string', required: true, source: 'equipment_record', validation: '8–32 characters after trimming', crossDocumentDependencies: ['equipment-schedule', 'trailer-interchange-lease-addendum'] },
  { key: 'purchasePriceCents', label: 'Cash price (derived)', type: 'integer_cents', required: true, source: 'derived', validation: 'derived value exactly equal to acceleratedOwnershipEconomics.cashPriceCents = documented acquisition cost basis plus exactly-25-percent markup; never independent management input; program range $30,000–$70,000; accelerated track only', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure', 'driver-facing-total-cost-disclosure'] },
  { key: 'downPaymentCents', label: 'Down payment', type: 'integer_cents', required: true, source: 'management_input', validation: `configurable down payment; zero remains the default program baseline; ${moneyValidation}`, crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'weeklyPaymentCents', label: 'Weekly payment', type: 'integer_cents', required: true, source: 'management_input', validation: `$500–$750 per week accelerated ownership / $500–$850 per week walk-away lease; ${moneyValidation}`, crossDocumentDependencies: ['lease-purchase-agreement', 'settlement-deduction-chargeback-authorization'] },
  { key: 'paymentTermMonths', label: 'Payment term', type: 'integer', required: true, source: 'management_input', validation: '12, 18, 24, 30, or 36 months', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-schedule'] },
  { key: 'startupDeferralWeeks', label: 'Startup deferral weeks', type: 'integer', required: true, source: 'derived', validation: 'fixed canonical program constant exactly 2; deferred not waived, added to the end; never a variable input', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'residualAmountCents', label: 'Residual amount', type: 'integer_cents', required: true, source: 'derived', validation: 'fixed canonical zero; cash price fully amortized through scheduled payments; accelerated track only, absent on walk-away', crossDocumentDependencies: ['equipment-purchase-financial-disclosure', 'title-transfer-bill-sale-lien-release'] },
  { key: 'compensationProgramCode', label: 'Compensation program', type: 'string', required: true, source: 'program_configuration', validation: 'approved program option code', crossDocumentDependencies: ['compensation-accessorial-addendum', 'trailer-program-selection-cost-disclosure'] },
  { key: 'weeklyTrailerRentCents', label: 'Weekly trailer rent', type: 'integer_cents', required: true, source: 'program_configuration', validation: moneyValidation, crossDocumentDependencies: ['trailer-interchange-lease-addendum', 'compensation-accessorial-addendum'] },
  { key: 'tractorColor', label: 'Tractor color', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'tractorPlateNumber', label: 'Tractor plate number', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'tractorKnownDefectsSummary', label: 'Known defects or deferred maintenance summary', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'factoryWarrantyStatus', label: 'Factory warranty status', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'extendedWarrantyCoverage', label: 'Extended warranty or maintenance plan coverage', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'mileageLimitationTerms', label: 'Mileage limitation terms', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'firstSafetyComplianceEvidenceDueDate', label: 'First safety-compliance evidence due date', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'possessionTransferDate', label: 'Possession-transfer date', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'possessionTransferTimeOfDay', label: 'Possession-transfer time of day', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'possessionTransferLocation', label: 'Possession-transfer location', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'uccFilingResponsibility', label: 'UCC filing responsibility and cost', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'titleHoldingArrangement', label: 'Title holding or lien-notation arrangement', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'pmAInterval', label: 'PM-A safety inspection interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'pmBInterval', label: 'PM-B oil/filter and chassis service interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'pmCInterval', label: 'PM-C annual or deep inspection interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'brakesServiceInterval', label: 'Brakes service interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'tiresServiceInterval', label: 'Tires service interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'alignmentServiceInterval', label: 'Alignment service interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'aftertreatmentDefServiceInterval', label: 'Aftertreatment/DEF service interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'coolingSystemServiceInterval', label: 'Cooling system service interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'fifthWheelServiceInterval', label: 'Fifth wheel service interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'lightsServiceInterval', label: 'Lights service interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'mudflapsServiceInterval', label: 'Mudflaps service interval', type: 'string', required: true, source: 'management_input', validation: 'nonempty explicit pre-signing material input; never inferred or fabricated', crossDocumentDependencies: ['equipment-schedule', 'preventive-maintenance-schedule', 'security-interest-ucc-authorization'] },
  { key: 'illinoisTaxClassification', label: 'Illinois tax classification', type: 'string', required: true, source: 'management_input', validation: 'nonempty business/tax-adviser input; never inferred', crossDocumentDependencies: ['illinois-compliance-structural-addendum'] },
  { key: 'equipmentPaymentMethodElection', label: 'Equipment payment method election', type: 'string', required: true, source: 'management_input', validation: 'explicit direct_pay or settlement_pass_through election', crossDocumentDependencies: ['settlement-deduction-chargeback-authorization'] },
  { key: 'salesUseTaxAllocation', label: 'Sales/use tax allocation', type: 'string', required: true, source: 'management_input', validation: 'explicit contractor/carrier election recorded in the election artifact', crossDocumentDependencies: ['equipment-schedule', 'part-376-schedule-a-operating-cost-allocation'] },
  { key: 'fuelCostAllocation', label: 'Fuel cost allocation', type: 'string', required: true, source: 'management_input', validation: 'explicit contractor/carrier-absorbed election recorded in the election artifact', crossDocumentDependencies: ['part-376-schedule-a-operating-cost-allocation'] },
  { key: 'maintenanceAccountUsableForSchedule', label: 'Maintenance-account funds usable for schedule services', type: 'boolean', required: true, source: 'management_input', validation: 'explicit boolean', crossDocumentDependencies: ['preventive-maintenance-schedule', 'maintenance-reserve-agreement'] },
  { key: 'leasePaymentIncludesScheduleServices', label: 'Lease payment includes schedule services', type: 'boolean', required: true, source: 'management_input', validation: 'explicit boolean', crossDocumentDependencies: ['preventive-maintenance-schedule', 'equipment-schedule'] },
  { key: 'insuranceElections', label: 'Insurance elections', type: 'object', required: true, source: 'management_input', validation: 'explicit boolean elections', crossDocumentDependencies: ['insurance-elections-certificates', 'supplemental-insurance-participation-disclosure'] },
  { key: 'escrowReserveElections', label: 'Escrow and reserve elections', type: 'object', required: true, source: 'management_input', validation: 'explicit boolean elections', crossDocumentDependencies: ['maintenance-reserve-agreement', 'tire-reserve-agreement', 'security-escrow-agreement'] },
  { key: 'ancillaryServiceElections', label: 'Ancillary service elections', type: 'array', required: true, source: 'ancillary_election', validation: 'immutable snapshots of active source elections', crossDocumentDependencies: ['optional-services-election-disclosure', 'ancillary-tax-permit-maintenance-rental-terms'] },
  { key: 'applicableFees', label: 'Applicable fees', type: 'array', required: true, source: 'management_input', validation: 'itemized integer-cent fees or explicit no-additional-fees attestation', crossDocumentDependencies: ['equipment-purchase-financial-disclosure', 'driver-facing-total-cost-disclosure'] },
  { key: 'governingLaw', label: 'Governing law', type: 'string', required: true, source: 'management_input', validation: 'nonempty; unresolved choice remains counsel-reviewed', crossDocumentDependencies: ['operative agreements'] },
  { key: 'jurisdiction', label: 'Jurisdiction', type: 'string', required: true, source: 'management_input', validation: 'nonempty; unresolved forum terms remain counsel-reviewed', crossDocumentDependencies: ['operative agreements', 'settlement-dispute-form'] },
    { key: 'documentedVehiclePurchaseCostCents', label: 'Documented vehicle purchase cost', type: 'integer_cents', required: true, source: 'management_input', validation: 'evidence-bound nonzero integer cents; invoice or equivalent record required; valuation-fallback price forbidden', crossDocumentDependencies: ['equipment-schedule', 'equipment-purchase-agreement'] },
  { key: 'documentedReconditioningCostCents', label: 'Documented pre-sale reconditioning cost', type: 'integer_cents', required: true, source: 'management_input', validation: 'evidence-bound integer cents; invoice or equivalent record required', crossDocumentDependencies: ['equipment-schedule', 'equipment-purchase-agreement'] },
  { key: 'vehiclePurchaseEvidence', label: 'Vehicle purchase cost evidence', type: 'object', required: true, source: 'management_input', validation: 'evidenceType/evidenceDate/evidenceReference with document object retrieval key', crossDocumentDependencies: ['equipment-schedule'] },
  { key: 'reconditioningEvidence', label: 'Reconditioning cost evidence', type: 'object', required: true, source: 'management_input', validation: 'evidenceType/evidenceDate/evidenceReference with document object retrieval key', crossDocumentDependencies: ['equipment-schedule'] },
  { key: 'valuationEvidence', label: 'Independent valuation evidence', type: 'object', required: true, source: 'management_input', validation: 'providerOrSource/valuationDate/valuationAmountCents with document object retrieval key', crossDocumentDependencies: ['equipment-schedule'] },
  { key: 'acceleratedOwnershipEconomics', label: 'Accelerated ownership economics object', type: 'object', required: true, source: 'derived', validation: 'authoritative derived artifact: basis = purchase + reconditioning; markup exactly 25 percent visible line; cashPrice = basis + markup; zero finance/residual/purchase-option; exact payment-stream equality; fixed two-week deferral; canonical hash', crossDocumentDependencies: ['equipment-schedule', 'equipment-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'walkawayLeaseTerms', label: 'Walk-away lease terms object', type: 'object', required: true, source: 'derived', validation: 'authoritative derived artifact: no purchase right, no equity, no purchase credit; canonical hash; mutually exclusive with accelerated object', crossDocumentDependencies: ['walk-away-lease-option-addendum'] },
  { key: 'walkawayStructure', label: 'Walk-away structure discriminator', type: 'string', required: false, source: 'management_input', validation: 'no_purchase_right or separate_purchase_option; required for walkaway_lease, separate option requires exact schedule artifact identity/version/hash', crossDocumentDependencies: ['walk-away-lease-option-addendum'] },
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
  for (const key of ['effectiveDate','commencementDate','endDate'] as const) if (nonempty(input[key]) && !isDate(input[key])) errors.push(`${key} must be an ISO date`);
  if (isDate(input.commencementDate) && isDate(input.endDate) && input.endDate <= input.commencementDate) errors.push('endDate must be after commencementDate');
  if (!['accelerated_lease_purchase','walkaway_lease'].includes(input.transactionType)) errors.push('transactionType is unsupported');
  for (const key of ['downPaymentCents','weeklyPaymentCents','weeklyTrailerRentCents'] as const) if (!cents(input[key])) errors.push(`${key} must be safe nonnegative integer cents`);
  for (const key of ['purchasePriceCents','residualAmountCents'] as const) if (input[key] !== undefined && !cents(input[key])) errors.push(`${key} must be safe nonnegative integer cents`);
  if (cents(input.purchasePriceCents) && (input.purchasePriceCents < 3_000_000 || input.purchasePriceCents > 7_000_000)) errors.push('purchasePriceCents must be between $30,000 and $70,000');
  if (cents(input.downPaymentCents) && input.downPaymentCents < 0) errors.push('downPaymentCents must be nonnegative');
  if (cents(input.downPaymentCents) && cents(input.purchasePriceCents) && input.downPaymentCents > input.purchasePriceCents) errors.push('down payment cannot exceed purchase price');
  if (cents(input.weeklyPaymentCents)) {
    const walkaway = input.transactionType === 'walkaway_lease';
    const maximumWeeklyPaymentCents = walkaway ? 85_000 : 75_000;
    const maximumWeeklyPaymentLabel = walkaway ? '$850' : '$750';
    if (input.weeklyPaymentCents < 50_000 || input.weeklyPaymentCents > maximumWeeklyPaymentCents) errors.push(`weeklyPaymentCents must be between $500 and ${maximumWeeklyPaymentLabel} for the selected transaction type`);
  }
  if (![12,18,24,30,36].includes(input.paymentTermMonths)) errors.push('paymentTermMonths must be 12, 18, 24, 30, or 36');
  // C2-R4: startup deferral is a derived fixed program fact, exactly two weeks. It is not
  // a variable contract input; any other value fails validation (STARTUP-1 inversion).
  if (input.startupDeferralWeeks !== STARTUP_DEFERRAL_WEEKS) errors.push(`startupDeferralWeeks is a fixed canonical program constant exactly equal to ${STARTUP_DEFERRAL_WEEKS}; any other value is invalid`);
  if (!Number.isSafeInteger(input.paymentTermWeeks) || input.paymentTermWeeks <= 0) errors.push('paymentTermWeeks must be a positive integer');
  if (Number.isSafeInteger(input.paymentTermWeeks) && [12,18,24,30,36].includes(input.paymentTermMonths)) {
    const expectedWeeks = Math.round(input.paymentTermMonths * 52 / 12);
    if (input.paymentTermWeeks !== expectedWeeks) errors.push(`paymentTermWeeks must equal the exact 52-week-year conversion (${expectedWeeks}) for the selected month term`);
  }
  // C2A-R3: a trailer rental/interchange election requires the trailer owner/lessor identity
  // as pre-signing material facts. Applicability is program-derived canonically (C-1): the
  // trailer-interchange lease addendum applies to every transaction in the trailer-program
  // population (B_STANDARD/C_NEWER/D_INCLUSIVE per the manifest rule) independent of any
  // management checkbox, so the identity facts are required whenever the program carries the
  // trailer arrangement — a checkbox can never contract canonical applicability away.
  const trailerProgramApplies = ['B_STANDARD', 'C_NEWER', 'D_INCLUSIVE'].includes(input.compensationProgramCode);
  if (input.trailerRentalElection || trailerProgramApplies) {
    if (!input.trailerOwnerLessorLegalName || input.trailerOwnerLessorLegalName.trim() === '') errors.push('trailerOwnerLessorLegalName is required when a trailer rental or interchange arrangement applies');
    if (!input.trailerOwnerLessorAddress || input.trailerOwnerLessorAddress.trim() === '') errors.push('trailerOwnerLessorAddress is required when a trailer rental or interchange arrangement applies');
    if (!input.trailerOwnerLessorEmail || input.trailerOwnerLessorEmail.trim() === '') errors.push('trailerOwnerLessorEmail is required when a trailer rental or interchange arrangement applies');
  }
  if (!Number.isFinite(input.tractorOdometerMiles) || input.tractorOdometerMiles < 0) errors.push('tractorOdometerMiles must be nonnegative');
  // Batch E operational facts validation — required pre-signing material inputs.
  const batchERequiredStrings: Array<[keyof ContractTransactionPayload, string]> = [
    ['tractorColor','tractorColor'], ['tractorPlateNumber','tractorPlateNumber'],
    ['tractorKnownDefectsSummary','tractorKnownDefectsSummary'], ['factoryWarrantyStatus','factoryWarrantyStatus'],
    ['extendedWarrantyCoverage','extendedWarrantyCoverage'], ['mileageLimitationTerms','mileageLimitationTerms'],
    ['firstSafetyComplianceEvidenceDueDate','firstSafetyComplianceEvidenceDueDate'],
    ['possessionTransferDate','possessionTransferDate'], ['possessionTransferTimeOfDay','possessionTransferTimeOfDay'],
    ['possessionTransferLocation','possessionTransferLocation'], ['uccFilingResponsibility','uccFilingResponsibility'],
    ['titleHoldingArrangement','titleHoldingArrangement'], ['pmAInterval','pmAInterval'], ['pmBInterval','pmBInterval'],
    ['pmCInterval','pmCInterval'], ['brakesServiceInterval','brakesServiceInterval'], ['tiresServiceInterval','tiresServiceInterval'],
    ['alignmentServiceInterval','alignmentServiceInterval'], ['aftertreatmentDefServiceInterval','aftertreatmentDefServiceInterval'],
    ['coolingSystemServiceInterval','coolingSystemServiceInterval'], ['fifthWheelServiceInterval','fifthWheelServiceInterval'],
    ['lightsServiceInterval','lightsServiceInterval'], ['mudflapsServiceInterval','mudflapsServiceInterval']
  ];
  for (const [key, label] of batchERequiredStrings) {
    if (!nonempty((input as Record<string, unknown>)[key] as string)) errors.push(`${label} is a required pre-signing material input (spec C2A-R3); blank equipment/schedule facts are never acceptable`);
  }
  if (input.tractorEngineHours != null && (!Number.isFinite(input.tractorEngineHours) || input.tractorEngineHours < 0)) errors.push('tractorEngineHours must be nonnegative or null when no hour meter applies');
  if (input.tractorLastPmMileage != null && (!Number.isFinite(input.tractorLastPmMileage) || input.tractorLastPmMileage < 0)) errors.push('tractorLastPmMileage must be nonnegative or null');
  for (const key of ['salesUseTaxAllocation','titleRegistrationFeeAllocation','heavyVehicleUseTaxAllocation'] as const) {
    if (!['contractor','carrier'].includes(input[key] as string)) errors.push(`${key} must be an explicit contractor/carrier allocation election`);
  }
  for (const key of ['lumperCostAllocation','iftaCostAllocation','permitsPlatesCostAllocation','ferriesScalesCostAllocation'] as const) {
    if (!['contractor_actual_documented_cost','carrier_absorbed'].includes(input[key] as string)) errors.push(`${key} must be an explicit allocation election recorded at preparation`);
  }
  if (!['contractor','carrier_absorbed'].includes(input.fuelCostAllocation as string)) errors.push('fuelCostAllocation must be an explicit allocation election recorded at preparation');
  if (typeof input.maintenanceAccountUsableForSchedule !== 'boolean') errors.push('maintenanceAccountUsableForSchedule explicit boolean is required');
  if (typeof input.leasePaymentIncludesScheduleServices !== 'boolean') errors.push('leasePaymentIncludesScheduleServices explicit boolean is required');
  if (input.mileageLimitationTerms !== 'none' && !nonempty(input.excessMileageChargeTerms ?? '')) errors.push('excessMileageChargeTerms is required when a mileage limitation applies');
  if (!nonempty(input.illinoisTaxClassification)) errors.push('illinoisTaxClassification is a required business/tax-adviser input; the Illinois lease-tax characterization must be completed before the first invoice or deduction');
  if (!['direct_pay','settlement_pass_through'].includes(input.equipmentPaymentMethodElection as string)) errors.push('equipmentPaymentMethodElection must be an explicit direct_pay or settlement_pass_through election');
  if (input.trailerRentalElection) {
    if (!['direct_payment','settlement_pass_through'].includes(input.trailerPaymentMethodElection as string)) errors.push('trailerPaymentMethodElection is required when a trailer rental applies');
    if (!['week_to_week','fixed_term'].includes(input.trailerRentalTermElection as string)) errors.push('trailerRentalTermElection is required when a trailer rental applies');
    if (input.trailerRentalTermElection === 'fixed_term' && !nonempty(input.trailerRentalFixedTermEndDate ?? '')) errors.push('trailerRentalFixedTermEndDate is required for a fixed-term trailer rental');
    if (!nonempty(input.trailerSubstitutionProcedure ?? '')) errors.push('trailerSubstitutionProcedure is required when a trailer rental applies; substitute-availability and breakdown procedure facts are pre-signing material');
  }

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
  // C2-R3 canonical zero-charge/zero-residual economics. The old nonzero reconciliation
  // rule is replaced, not supplemented: financing charge, nominal financing rate, residual,
  // and purchase-option amounts are exactly zero in the canonical program; no nonzero
  // financing representation may validate (FIN-1 inversion). The keys exist only on the
  // accelerated track and are forbidden entirely on walk-away payloads.
  const walkawayTrack = input.transactionType === 'walkaway_lease';
  if (walkawayTrack) {
    for (const key of ['purchasePriceCents','residualAmountCents','financingChargeCents','nominalAnnualFinancingRatePercent','purchaseOptionType'] as const) {
      if (input[key] !== undefined) errors.push(`${key} must be absent from a walk-away payload; purchase-economics facts are forbidden even as zero placeholders (spec 5.1)`);
    }
  } else {
    if (input.financingChargeCents === undefined) errors.push('financingChargeCents is required on the accelerated track and must be exactly 0');
    else if (input.financingChargeCents !== 0) errors.push('financingChargeCents must be exactly 0 under canonical program economics; nonzero financing-charge input is invalid');
    if (input.nominalAnnualFinancingRatePercent === undefined) errors.push('nominalAnnualFinancingRatePercent is required on the accelerated track and must be exactly 0');
    else if (input.nominalAnnualFinancingRatePercent !== 0) errors.push('nominalAnnualFinancingRatePercent must be exactly 0 under canonical program economics; no nonzero financing-rate input may exist');
    if (input.residualAmountCents === undefined) errors.push('residualAmountCents is required on the accelerated track and must be exactly 0');
    else if (input.residualAmountCents !== 0) errors.push('residualAmountCents must be exactly 0 under canonical program economics; the cash price is fully amortized through scheduled payments');
    if (input.purchasePriceCents === undefined) errors.push('purchasePriceCents is required on the accelerated track as the derived cash price');
    if (!nonempty(input.purchaseOptionType ?? '') || input.purchaseOptionType !== 'zero_full_amortization') errors.push('purchaseOptionType is fixed canonical zero_full_amortization on the accelerated track, never free text');
  }
  if (input.paymentContinuationIndependentOfCarrier !== true) errors.push('paymentContinuationIndependentOfCarrier must be preserved where legally feasible');

  // C-2 canonical economics object validation (spec 5.1/5.4/5.5). Exactly one economics
  // object exists, matching transactionType.
  if (input.transactionType === 'accelerated_lease_purchase') {
    if (input.walkawayLeaseTerms !== undefined) errors.push('walkawayLeaseTerms must be absent for accelerated_lease_purchase (exactly-one economics object invariant)');
    const economics = input.acceleratedOwnershipEconomics;
    if (!economics) {
      errors.push('acceleratedOwnershipEconomics authoritative object is required for accelerated_lease_purchase (spec 5.1); management-entered purchase price is never an independent fact');
    } else {
      const verification = verifyAcceleratedOwnershipEconomics(economics);
      for (const failure of verification.failures) errors.push(`acceleratedOwnershipEconomics: ${failure}`);
      // C2-R2: purchasePriceCents is a derived value exactly equal to cashPriceCents, never
      // an independent user-entered fact. The flat legacy keys must agree exactly with the
      // authoritative object wherever both exist.
      if (cents(input.purchasePriceCents) && input.purchasePriceCents !== economics.cashPriceCents) errors.push(`purchasePriceCents (${input.purchasePriceCents}) must equal the derived canonical cashPriceCents (${economics.cashPriceCents}); purchase price is derived, never free input`);
      if (cents(input.downPaymentCents) && input.downPaymentCents !== economics.downPaymentCents) errors.push('downPaymentCents must agree exactly with acceleratedOwnershipEconomics.downPaymentCents');
      if (cents(input.weeklyPaymentCents) && input.weeklyPaymentCents !== economics.weeklyPaymentCents) errors.push('weeklyPaymentCents must agree exactly with acceleratedOwnershipEconomics.weeklyPaymentCents');
      if (Number.isSafeInteger(input.paymentTermWeeks) && input.paymentTermWeeks !== economics.paymentCount) errors.push('paymentTermWeeks must agree exactly with acceleratedOwnershipEconomics.paymentCount');
      // Evidence keys in the flat input must agree with the object they derive.
      if (input.documentedVehiclePurchaseCostCents !== undefined && input.documentedVehiclePurchaseCostCents !== economics.documentedVehiclePurchaseCostCents) errors.push('documentedVehiclePurchaseCostCents must agree exactly with the authoritative economics object');
      if (input.documentedReconditioningCostCents !== undefined && input.documentedReconditioningCostCents !== economics.documentedReconditioningCostCents) errors.push('documentedReconditioningCostCents must agree exactly with the authoritative economics object');
    }
    // C2-R1: evidence-bound acquisition cost inputs are mandatory even before object
    // derivation; the flat evidence keys are the management-input facts of record.
    if (!cents(input.documentedVehiclePurchaseCostCents) || input.documentedVehiclePurchaseCostCents === 0) errors.push('documentedVehiclePurchaseCostCents is required as nonzero integer cents; canon requires documented vehicle purchase cost evidence, never a valuation-fallback price');
    if (!cents(input.documentedReconditioningCostCents)) errors.push('documentedReconditioningCostCents is required as integer cents (zero is valid when documented)');
    if (!input.vehiclePurchaseEvidence?.evidenceReference || !input.vehiclePurchaseEvidence.evidenceDate) errors.push('vehiclePurchaseEvidence with exact evidence reference and date is required (invoice or equivalent record)');
    if (!input.reconditioningEvidence?.evidenceReference || !input.reconditioningEvidence.evidenceDate) errors.push('reconditioningEvidence with exact evidence reference and date is required (invoice or equivalent record)');
    if (!input.valuationEvidence?.providerOrSource || !input.valuationEvidence.valuationDate || !cents(input.valuationEvidence.valuationAmountCents)) errors.push('valuationEvidence with source, date, and amount is required where the schedule template requires it');
  } else if (input.transactionType === 'walkaway_lease') {
    if (input.acceleratedOwnershipEconomics !== undefined) errors.push('acceleratedOwnershipEconomics must be absent for walkaway_lease (exactly-one economics object invariant)');
    if (!input.walkawayStructure || !['no_purchase_right','separate_purchase_option'].includes(input.walkawayStructure)) errors.push('walkawayStructure discriminator is required for walkaway_lease: no_purchase_right or separate_purchase_option');
    const terms = input.walkawayLeaseTerms;
    if (!terms) errors.push('walkawayLeaseTerms authoritative object is required for walkaway_lease (spec 5.1)');
    else {
      if (terms.noPurchaseRight !== true) errors.push('walkawayLeaseTerms.noPurchaseRight must be literal true');
      if (terms.ownershipEquityAccrues !== false || terms.purchaseCreditAccrues !== false) errors.push('walkawayLeaseTerms must not represent ownership equity or purchase credit accrual');
      if (terms.startupDeferralWeeks !== STARTUP_DEFERRAL_WEEKS) errors.push('walkawayLeaseTerms.startupDeferralWeeks must be exactly 2');
      if (cents(input.weeklyPaymentCents) && terms.weeklyWalkawayPaymentCents !== input.weeklyPaymentCents) errors.push('weeklyPaymentCents must agree exactly with walkawayLeaseTerms.weeklyWalkawayPaymentCents');
      if (input.walkawayStructure === 'no_purchase_right' && terms.separatePurchaseOptionSchedule !== null) errors.push('no_purchase_right structure forbids any separate purchase-option schedule reference');
      if (input.walkawayStructure === 'separate_purchase_option' && terms.separatePurchaseOptionSchedule === null) errors.push('separate_purchase_option structure requires a complete exact purchase-option schedule artifact identity/version/hash before signing');
    }
    // C2-R7: walk-away payloads carry no purchase economics facts. Legacy flat keys are
    // transitional only and must be zero-absent; the normative objects carry no such fields
    // at all. The forbidden-field scan covers the authoritative object namespace.
    if (input.walkawayStructure === 'no_purchase_right') {
      const forbidden = scanWalkawayPayloadForbiddenFields({ walkawayLeaseTerms: input.walkawayLeaseTerms, acceleratedOwnershipEconomics: input.acceleratedOwnershipEconomics });
      for (const key of forbidden) errors.push(`walk-away payload carries forbidden purchase-economics field: ${key}`);
    }
  }
  if (!input.insuranceElections || typeof input.insuranceElections !== 'object') errors.push('insuranceElections object is required');
  else {
    // Positive election requires exact canonical cost/coverage facts — the election line
    // can never render with modeled or fabricated cost. Missing facts fail validation
    // closed; the pre-signing blocker surface is never reached because preparation refuses.
    const facts = input.insuranceCoverageFacts;
    const checkDisclosure = (lineKey: string, line: { insurer?: string; weeklyCostCents?: number; coverageLimitsSummary?: string; exclusionsSummary?: string; cancellationRightsSummary?: string; administrativeMarginCents?: number } | undefined) => {
      if (!line) return;
      if (!nonempty(line.coverageLimitsSummary)) errors.push(`insuranceCoverageFacts.${lineKey}.coverageLimitsSummary is required — an executed election must state exact coverage limits`);
      if (!nonempty(line.exclusionsSummary)) errors.push(`insuranceCoverageFacts.${lineKey}.exclusionsSummary is required — an executed election must state exclusions`);
      if (!nonempty(line.cancellationRightsSummary)) errors.push(`insuranceCoverageFacts.${lineKey}.cancellationRightsSummary is required — an executed election must state cancellation rights`);
      if (!cents(line.administrativeMarginCents) || (line.administrativeMarginCents ?? 0) < 0) errors.push(`insuranceCoverageFacts.${lineKey}.administrativeMarginCents must be non-negative integer cents — zero means no administrative margin, never omitted`);
      if (line.administrativeMarginCents !== undefined && line.weeklyCostCents !== undefined && cents(line.administrativeMarginCents) && cents(line.weeklyCostCents) && (line.administrativeMarginCents ?? 0) > (line.weeklyCostCents ?? 0)) errors.push(`insuranceCoverageFacts.${lineKey}.administrativeMarginCents cannot exceed weeklyCostCents`);
    };
    const anyPhysical = input.insuranceElections.tractorPhysicalDamage || input.insuranceElections.trailerPhysicalDamage;
    if (anyPhysical) {
      const line = facts?.physicalDamage;
      if (!line) errors.push('physical damage insurance election requires insuranceCoverageFacts.physicalDamage with exact weekly cost, deductible, and insurer');
      else {
        if (!cents(line.weeklyCostCents) || line.weeklyCostCents <= 0) errors.push('insuranceCoverageFacts.physicalDamage.weeklyCostCents must be positive integer cents');
        if (!cents(line.deductibleCents) || line.deductibleCents < 0) errors.push('insuranceCoverageFacts.physicalDamage.deductibleCents must be non-negative integer cents');
        if (!nonempty(line.insurer)) errors.push('insuranceCoverageFacts.physicalDamage.insurer is required');
        checkDisclosure('physicalDamage', line);
      }
    }
    if (input.insuranceElections.nonTruckingLiability) {
      const line = facts?.nonTruckingLiability;
      if (!line) errors.push('non-trucking liability election requires insuranceCoverageFacts.nonTruckingLiability with exact weekly cost and insurer');
      else {
        if (!cents(line.weeklyCostCents) || line.weeklyCostCents <= 0) errors.push('insuranceCoverageFacts.nonTruckingLiability.weeklyCostCents must be positive integer cents');
        if (!nonempty(line.insurer)) errors.push('insuranceCoverageFacts.nonTruckingLiability.insurer is required');
        checkDisclosure('nonTruckingLiability', line);
      }
    }
    if (input.insuranceElections.occupationalAccident) {
      const line = facts?.occupationalAccident;
      if (!line) errors.push('occupational accident election requires insuranceCoverageFacts.occupationalAccident with exact weekly cost and insurer');
      else {
        if (!cents(line.weeklyCostCents) || line.weeklyCostCents <= 0) errors.push('insuranceCoverageFacts.occupationalAccident.weeklyCostCents must be positive integer cents');
        if (!nonempty(line.insurer)) errors.push('insuranceCoverageFacts.occupationalAccident.insurer is required');
        checkDisclosure('occupationalAccident', line);
      }
    }
  }
  if (!input.escrowReserveElections || typeof input.escrowReserveElections !== 'object') errors.push('escrowReserveElections object is required');
  if (!input.operationalElections || typeof input.operationalElections !== 'object') errors.push('operationalElections object is required');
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
  }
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
