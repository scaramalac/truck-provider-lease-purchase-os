export const CONTRACT_FIELD_DICTIONARY_VERSION = 'transaction-field-dictionary-v2-in-house-financing';

export type ContractTransactionType = 'accelerated_lease_purchase' | 'walkaway_lease';

export type AncillaryElectionSnapshot = {
  electionId: string;
  priceVersionId: string;
  serviceKey: string;
  name: string;
  category: string;
  contractorPriceCents: number;
  billingFrequency: string;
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
  financingChargeCents: number;
  nominalAnnualFinancingRatePercent: number;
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
  purchasePriceCents: number;
  downPaymentCents: number;
  weeklyPaymentCents: number;
  paymentTermMonths: number;
  paymentTermWeeks: number;
  startupDeferralWeeks: number;
  purchaseOptionType: string;
  residualAmountCents: number;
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
  { key: 'financingChargeCents', label: 'Total financing charge', type: 'integer_cents', required: true, source: 'management_input', validation: 'safe nonnegative integer cents; must reconcile to scheduled payments, residual and cash price; zero-interest scenarios use 0', crossDocumentDependencies: ['equipment-financing-cost-payment-disclosure', 'equipment-purchase-financial-disclosure'] },
  { key: 'nominalAnnualFinancingRatePercent', label: 'Nominal annual financing-rate input', type: 'decimal_percent', required: true, source: 'management_input', validation: '0–100; unapproved modeling input only, not an approved rate or APR disclosure', crossDocumentDependencies: ['equipment-financing-cost-payment-disclosure'] },
  { key: 'paymentContinuationIndependentOfCarrier', label: 'Equipment payments can continue after carrier exit', type: 'boolean', required: true, source: 'management_input', validation: 'must be true where legally feasible; final enforceability remains counsel-reviewed', crossDocumentDependencies: ['contractor-equipment-financing-election-acknowledgment', 'equipment-purchase-agreement'] },
  { key: 'tractorOdometerMiles', label: 'Tractor odometer miles', type: 'integer', required: true, source: 'management_input', validation: 'nonnegative finite number', crossDocumentDependencies: ['equipment-schedule', 'equipment-delivery-condition-report'] },
  { key: 'purchaseOptionType', label: 'Purchase option type', type: 'string', required: true, source: 'management_input', validation: 'nonempty; legal characterization remains counsel unresolved', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'trailerRentalElection', label: 'Trailer rental election', type: 'boolean', required: true, source: 'management_input', validation: 'explicit boolean election', crossDocumentDependencies: ['trailer-interchange-lease-addendum', 'trailer-program-selection-cost-disclosure'] },
  { key: 'transactionType', label: 'Transaction type', type: 'string', required: true, source: 'management_input', validation: 'accelerated_lease_purchase or walkaway_lease', crossDocumentDependencies: ['lease-purchase-agreement', 'walk-away-lease-option-addendum'] },
  { key: 'contractorLegalName', label: 'Contractor legal name', type: 'string', required: true, source: 'contractor_record', validation: 'nonempty and matches contractor source snapshot', crossDocumentDependencies: ['all operative agreements', 'signature blocks'] },
  { key: 'carrierLegalName', label: 'Carrier legal name', type: 'string', required: true, source: 'management_input', validation: 'nonempty', crossDocumentDependencies: ['all carrier-party documents'] },
  { key: 'lessorLegalName', label: 'Independent equipment lessor legal name', type: 'string', required: true, source: 'management_input', validation: 'nonempty; independence remains counsel-reviewed', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-schedule', 'security-interest-ucc-authorization'] },
  { key: 'tractorVin', label: 'Tractor VIN', type: 'string', required: true, source: 'equipment_record', validation: '8–32 characters after trimming', crossDocumentDependencies: ['equipment-schedule', 'lease-purchase-agreement', 'title-transfer-bill-sale-lien-release'] },
  { key: 'trailerVin', label: 'Trailer VIN', type: 'string', required: true, source: 'equipment_record', validation: '8–32 characters after trimming', crossDocumentDependencies: ['equipment-schedule', 'trailer-interchange-lease-addendum'] },
  { key: 'purchasePriceCents', label: 'Purchase price', type: 'integer_cents', required: true, source: 'management_input', validation: `$${30000}–$${70000}; ${moneyValidation}`, crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure', 'driver-facing-total-cost-disclosure'] },
  { key: 'downPaymentCents', label: 'Down payment', type: 'integer_cents', required: true, source: 'management_input', validation: `configurable down payment; zero remains the default program baseline; ${moneyValidation}`, crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'weeklyPaymentCents', label: 'Weekly payment', type: 'integer_cents', required: true, source: 'management_input', validation: `$500–$750 per week accelerated ownership / $500–$850 per week walk-away lease; ${moneyValidation}`, crossDocumentDependencies: ['lease-purchase-agreement', 'settlement-deduction-chargeback-authorization'] },
  { key: 'paymentTermMonths', label: 'Payment term', type: 'integer', required: true, source: 'management_input', validation: '12, 18, 24, 30, or 36 months', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-schedule'] },
  { key: 'startupDeferralWeeks', label: 'Startup deferral weeks', type: 'integer', required: true, source: 'management_input', validation: 'integer 0–8', crossDocumentDependencies: ['lease-purchase-agreement', 'equipment-purchase-financial-disclosure'] },
  { key: 'residualAmountCents', label: 'Residual amount', type: 'integer_cents', required: true, source: 'management_input', validation: moneyValidation, crossDocumentDependencies: ['equipment-purchase-financial-disclosure', 'title-transfer-bill-sale-lien-release'] },
  { key: 'compensationProgramCode', label: 'Compensation program', type: 'string', required: true, source: 'program_configuration', validation: 'approved program option code', crossDocumentDependencies: ['compensation-accessorial-addendum', 'trailer-program-selection-cost-disclosure'] },
  { key: 'weeklyTrailerRentCents', label: 'Weekly trailer rent', type: 'integer_cents', required: true, source: 'program_configuration', validation: moneyValidation, crossDocumentDependencies: ['trailer-interchange-lease-addendum', 'compensation-accessorial-addendum'] },
  { key: 'insuranceElections', label: 'Insurance elections', type: 'object', required: true, source: 'management_input', validation: 'explicit boolean elections', crossDocumentDependencies: ['insurance-elections-certificates', 'supplemental-insurance-participation-disclosure'] },
  { key: 'escrowReserveElections', label: 'Escrow and reserve elections', type: 'object', required: true, source: 'management_input', validation: 'explicit boolean elections', crossDocumentDependencies: ['maintenance-reserve-agreement', 'tire-reserve-agreement', 'security-escrow-agreement'] },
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
    'effectiveDate','commencementDate','endDate','contractorLegalName','contractorEmail','contractorPhone','contractorStatus','carrierLegalName','carrierAddress','carrierEmail','carrierUsdot','carrierMc','lessorLegalName','lessorAddress','lessorEmail','tractorUnitId','tractorUnitNumber','tractorVin','tractorYearMakeModel','trailerUnitId','trailerUnitNumber','trailerVin','trailerYearMakeModel','purchaseOptionType','compensationProgramCode','governingLaw','jurisdiction'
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
  for (const key of ['purchasePriceCents','downPaymentCents','weeklyPaymentCents','residualAmountCents','weeklyTrailerRentCents'] as const) if (!cents(input[key])) errors.push(`${key} must be safe nonnegative integer cents`);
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
  if (!Number.isSafeInteger(input.startupDeferralWeeks) || input.startupDeferralWeeks < 0 || input.startupDeferralWeeks > 8) errors.push('startupDeferralWeeks must be an integer from 0 through 8');
  if (!Number.isSafeInteger(input.paymentTermWeeks) || input.paymentTermWeeks <= 0) errors.push('paymentTermWeeks must be a positive integer');
  if (Number.isSafeInteger(input.paymentTermWeeks) && [12,18,24,30,36].includes(input.paymentTermMonths)) {
    const expectedWeeks = Math.round(input.paymentTermMonths * 52 / 12);
    if (input.paymentTermWeeks !== expectedWeeks) errors.push(`paymentTermWeeks must equal the exact 52-week-year conversion (${expectedWeeks}) for the selected month term`);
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
  if (!cents(input.financingChargeCents)) errors.push('financingChargeCents must be safe nonnegative integer cents');
  if (!Number.isFinite(input.nominalAnnualFinancingRatePercent) || input.nominalAnnualFinancingRatePercent < 0 || input.nominalAnnualFinancingRatePercent > 100) errors.push('nominalAnnualFinancingRatePercent must be 0–100');
  if (input.paymentContinuationIndependentOfCarrier !== true) errors.push('paymentContinuationIndependentOfCarrier must be preserved where legally feasible');
  if (cents(input.purchasePriceCents) && cents(input.downPaymentCents) && cents(input.weeklyPaymentCents) && Number.isSafeInteger(input.paymentTermWeeks) && cents(input.residualAmountCents) && cents(input.financingChargeCents)) {
    const scheduledFinancingExcess = input.downPaymentCents + input.weeklyPaymentCents * input.paymentTermWeeks + input.residualAmountCents - input.purchasePriceCents;
    if (scheduledFinancingExcess !== input.financingChargeCents) errors.push('financingChargeCents must reconcile exactly to down payment + scheduled payments + residual - purchase price');
  }
  if (!input.insuranceElections || typeof input.insuranceElections !== 'object') errors.push('insuranceElections object is required');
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
