import { canonicalContentSha256 } from './canonical-json';

export type CostBearer = 'contractor' | 'carrier';
export type DocumentedCostAllocation = 'contractor_actual_documented_cost' | 'carrier_absorbed';
export type PaymentRoutingMethod = 'direct_payment' | 'authorized_settlement_pass_through';

export type TransactionCompletionFacts = {
  completionFactsVersion: 'transaction-completion-facts-v1';
  equipmentCondition: {
    evidenceDocumentReference: string;
    evidenceDate: string;
    engineHours: string;
    color: string;
    plateNumber: string;
    factoryWarrantyStatus: 'active' | 'expired';
    factoryWarrantyDetails: string;
    extendedWarrantyCoverage: string;
    lastPreventiveMaintenanceDate: string;
    lastPreventiveMaintenanceOdometerMiles: number;
    knownDefectsOrDeferredMaintenance: string;
  };
  mileageLimitation: {
    type: 'none' | 'terms';
    terms: string | null;
  };
  operatingCostAllocations: {
    evidenceArtifactReference: string;
    revenueDefinition: 'linehaul_gross_plus_100pct_documented_accessorials' | 'linehaul_gross_only';
    loadingUnloadingLumper: 'contractor_actual_documented_cost_with_advance_approval' | 'carrier_absorbed';
    fuel: 'contractor' | 'carrier_absorbed';
    fuelTaxesIfta: DocumentedCostAllocation;
    permitsLicensesBasePlates: DocumentedCostAllocation;
    ferriesScales: DocumentedCostAllocation;
    salesUseTax: CostBearer | 'not_applicable';
    titleRegistrationFees: CostBearer;
    periodicInspection: CostBearer;
    irpPlateTreatment: 'carrier_apportioned_fixed_65_weekly' | 'contractor_owned_documented_cost';
    heavyVehicleUseTax: CostBearer;
  };
  paymentRouting: {
    equipmentPaymentMethod: PaymentRoutingMethod;
    equipmentPassThroughEvidenceReference: string | null;
    trailerPaymentMethod: PaymentRoutingMethod;
    trailerPassThroughEvidenceReference: string | null;
  };
  preventiveMaintenanceSchedule: {
    sourceEvidenceReference: string;
    pmAInterval: string;
    pmBInterval: string;
    pmCInterval: string;
    federalPeriodicInspectionInterval: string;
    brakes: string;
    tires: string;
    alignment: string;
    aftertreatmentDef: string;
    coolingSystem: string;
    fifthWheel: string;
    lights: string;
    mudflaps: string;
    maintenanceAccountFundsMayBeUsed: boolean;
    maintenanceAccountUseTerms: string;
    servicesIncludedInLeasePayment: boolean;
    inclusionTerms: string;
  };
  trailerProgram: {
    ownerEvidenceReference: string;
    ownerLessorLegalName: string;
    ownerLessorAddress: string;
    ownerLessorEmail: string;
    trailerType: 'flatbed' | 'step_deck' | 'other';
    trailerTypeOtherDescription: string | null;
    rentalTerm: 'week_to_week' | 'fixed_term';
    fixedTermEndDate: string | null;
    inspectionCostAllocation: 'carrier_paid' | 'included' | 'exact_actual_disclosed_cost' | 'maintenance_reserve_eligible';
    inspectionCostAllocationDetails: string;
    substitutionAndBreakdownProcedure: string;
  };
  securityInterest: {
    evidenceReference: string;
    scopeCrossReference: string;
    uccFilingResponsibilityAndEstimatedCost: string;
    titleHoldingAndLienNotation: string;
  };
  taxCharacterization: {
    illinoisTrailerTaxClassification: string;
    taxAdviserEvidenceReference: string;
    taxAdviserReviewDate: string;
  };
  maintenanceObligations: {
    contractorMaintenanceObligations: string;
    lessorWarrantyObligations: string;
  };
  terminationAndDisputeDecisions: {
    decisionEvidenceReference: string;
    decisionDate: string;
    disputeForumArbitrationFeeTerms: string;
    acceleratedEarlyTerminationNoticeMonths: number | null;
  };
  driverCostDisclosureScenario: {
    assumedEarlyExitWeek: number;
    assumedReserveEscrowBalanceCents: number;
    scenarioExplanation: string;
  };
  canonicalJsonSha256: string;
};

export type TransactionCompletionFactsInput = Omit<TransactionCompletionFacts, 'canonicalJsonSha256'>;

export function buildTransactionCompletionFacts(input: TransactionCompletionFactsInput): TransactionCompletionFacts {
  return { ...input, canonicalJsonSha256: canonicalContentSha256(input) };
}

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isoDate(value: unknown) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function cents(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function textProblem(value: string, max = 1000) {
  if (value.length > max) return `exceeds ${max} characters`;
  if (/\[____\]|BUSINESS INPUT REQUIRED|\bTBD\b|\bunknown\b|\[insert/i.test(value)) return 'contains a placeholder, unknown, or uncontrolled completion token';
  if (/[{}<>]/.test(value)) return 'contains uncontrolled markup or object delimiters';
  return null;
}

function requireText(errors: string[], path: string, value: unknown, max = 1000) {
  if (!nonempty(value)) errors.push(`${path} is required`);
  else {
    const problem = textProblem(value, max);
    if (problem) errors.push(`${path} ${problem}`);
  }
}

function requireEnum<T extends string>(errors: string[], path: string, value: unknown, allowed: readonly T[]) {
  if (!allowed.includes(value as T)) errors.push(`${path} must be one of ${allowed.join(', ')}`);
}

export function validateTransactionCompletionFacts(value: TransactionCompletionFacts): string[] {
  const errors: string[] = [];
  if (!value || typeof value !== 'object') return ['transactionCompletionFacts object is required'];
  if (value.completionFactsVersion !== 'transaction-completion-facts-v1') errors.push('transactionCompletionFacts.completionFactsVersion must be transaction-completion-facts-v1');

  const condition = value.equipmentCondition;
  if (!condition || typeof condition !== 'object') errors.push('transactionCompletionFacts.equipmentCondition object is required');
  else {
    for (const key of ['evidenceDocumentReference','engineHours','color','plateNumber','factoryWarrantyDetails','extendedWarrantyCoverage','knownDefectsOrDeferredMaintenance'] as const) requireText(errors, `transactionCompletionFacts.equipmentCondition.${key}`, condition[key]);
    if (!isoDate(condition.evidenceDate)) errors.push('transactionCompletionFacts.equipmentCondition.evidenceDate must be an ISO date');
    if (!isoDate(condition.lastPreventiveMaintenanceDate)) errors.push('transactionCompletionFacts.equipmentCondition.lastPreventiveMaintenanceDate must be an ISO date');
    requireEnum(errors, 'transactionCompletionFacts.equipmentCondition.factoryWarrantyStatus', condition.factoryWarrantyStatus, ['active','expired'] as const);
    if (!Number.isSafeInteger(condition.lastPreventiveMaintenanceOdometerMiles) || condition.lastPreventiveMaintenanceOdometerMiles < 0) errors.push('transactionCompletionFacts.equipmentCondition.lastPreventiveMaintenanceOdometerMiles must be a nonnegative integer');
  }

  const mileage = value.mileageLimitation;
  if (!mileage || typeof mileage !== 'object') errors.push('transactionCompletionFacts.mileageLimitation object is required');
  else {
    requireEnum(errors, 'transactionCompletionFacts.mileageLimitation.type', mileage.type, ['none','terms'] as const);
    if (mileage.type === 'terms') requireText(errors, 'transactionCompletionFacts.mileageLimitation.terms', mileage.terms);
    if (mileage.type === 'none' && mileage.terms !== null) errors.push('transactionCompletionFacts.mileageLimitation.terms must be null when type is none');
  }

  const allocations = value.operatingCostAllocations;
  if (!allocations || typeof allocations !== 'object') errors.push('transactionCompletionFacts.operatingCostAllocations object is required');
  else {
    requireText(errors, 'transactionCompletionFacts.operatingCostAllocations.evidenceArtifactReference', allocations.evidenceArtifactReference);
    requireEnum(errors, 'transactionCompletionFacts.operatingCostAllocations.revenueDefinition', allocations.revenueDefinition, ['linehaul_gross_plus_100pct_documented_accessorials','linehaul_gross_only'] as const);
    requireEnum(errors, 'transactionCompletionFacts.operatingCostAllocations.loadingUnloadingLumper', allocations.loadingUnloadingLumper, ['contractor_actual_documented_cost_with_advance_approval','carrier_absorbed'] as const);
    requireEnum(errors, 'transactionCompletionFacts.operatingCostAllocations.fuel', allocations.fuel, ['contractor','carrier_absorbed'] as const);
    for (const key of ['fuelTaxesIfta','permitsLicensesBasePlates','ferriesScales'] as const) requireEnum(errors, `transactionCompletionFacts.operatingCostAllocations.${key}`, allocations[key], ['contractor_actual_documented_cost','carrier_absorbed'] as const);
    requireEnum(errors, 'transactionCompletionFacts.operatingCostAllocations.salesUseTax', allocations.salesUseTax, ['contractor','carrier','not_applicable'] as const);
    for (const key of ['titleRegistrationFees','periodicInspection','heavyVehicleUseTax'] as const) requireEnum(errors, `transactionCompletionFacts.operatingCostAllocations.${key}`, allocations[key], ['contractor','carrier'] as const);
    requireEnum(errors, 'transactionCompletionFacts.operatingCostAllocations.irpPlateTreatment', allocations.irpPlateTreatment, ['carrier_apportioned_fixed_65_weekly','contractor_owned_documented_cost'] as const);
  }

  const routing = value.paymentRouting;
  if (!routing || typeof routing !== 'object') errors.push('transactionCompletionFacts.paymentRouting object is required');
  else {
    for (const key of ['equipmentPaymentMethod','trailerPaymentMethod'] as const) requireEnum(errors, `transactionCompletionFacts.paymentRouting.${key}`, routing[key], ['direct_payment','authorized_settlement_pass_through'] as const);
    if (routing.equipmentPaymentMethod === 'authorized_settlement_pass_through') requireText(errors, 'transactionCompletionFacts.paymentRouting.equipmentPassThroughEvidenceReference', routing.equipmentPassThroughEvidenceReference);
    else if (routing.equipmentPassThroughEvidenceReference !== null) errors.push('transactionCompletionFacts.paymentRouting.equipmentPassThroughEvidenceReference must be null for direct equipment payment');
    if (routing.trailerPaymentMethod === 'authorized_settlement_pass_through') requireText(errors, 'transactionCompletionFacts.paymentRouting.trailerPassThroughEvidenceReference', routing.trailerPassThroughEvidenceReference);
    else if (routing.trailerPassThroughEvidenceReference !== null) errors.push('transactionCompletionFacts.paymentRouting.trailerPassThroughEvidenceReference must be null for direct trailer payment');
  }

  const maintenance = value.preventiveMaintenanceSchedule;
  if (!maintenance || typeof maintenance !== 'object') errors.push('transactionCompletionFacts.preventiveMaintenanceSchedule object is required');
  else {
    for (const key of ['sourceEvidenceReference','pmAInterval','pmBInterval','pmCInterval','federalPeriodicInspectionInterval','brakes','tires','alignment','aftertreatmentDef','coolingSystem','fifthWheel','lights','mudflaps','maintenanceAccountUseTerms','inclusionTerms'] as const) requireText(errors, `transactionCompletionFacts.preventiveMaintenanceSchedule.${key}`, maintenance[key], 700);
    if (typeof maintenance.maintenanceAccountFundsMayBeUsed !== 'boolean') errors.push('transactionCompletionFacts.preventiveMaintenanceSchedule.maintenanceAccountFundsMayBeUsed must be boolean');
    if (typeof maintenance.servicesIncludedInLeasePayment !== 'boolean') errors.push('transactionCompletionFacts.preventiveMaintenanceSchedule.servicesIncludedInLeasePayment must be boolean');
  }

  const trailer = value.trailerProgram;
  if (!trailer || typeof trailer !== 'object') errors.push('transactionCompletionFacts.trailerProgram object is required');
  else {
    for (const key of ['ownerEvidenceReference','ownerLessorLegalName','ownerLessorAddress','inspectionCostAllocationDetails','substitutionAndBreakdownProcedure'] as const) requireText(errors, `transactionCompletionFacts.trailerProgram.${key}`, trailer[key], 1000);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trailer.ownerLessorEmail ?? '')) errors.push('transactionCompletionFacts.trailerProgram.ownerLessorEmail must be an email address');
    if (/truck provider|equipment group/i.test(trailer.ownerLessorLegalName ?? '')) errors.push('transactionCompletionFacts.trailerProgram.ownerLessorLegalName must identify the contractor-selected independent trailer owner/lessor, not the carrier or Equipment Group');
    requireEnum(errors, 'transactionCompletionFacts.trailerProgram.trailerType', trailer.trailerType, ['flatbed','step_deck','other'] as const);
    if (trailer.trailerType === 'other') requireText(errors, 'transactionCompletionFacts.trailerProgram.trailerTypeOtherDescription', trailer.trailerTypeOtherDescription);
    requireEnum(errors, 'transactionCompletionFacts.trailerProgram.rentalTerm', trailer.rentalTerm, ['week_to_week','fixed_term'] as const);
    if (trailer.rentalTerm === 'fixed_term' && !isoDate(trailer.fixedTermEndDate)) errors.push('transactionCompletionFacts.trailerProgram.fixedTermEndDate must be an ISO date for a fixed-term rental');
    if (trailer.rentalTerm === 'week_to_week' && trailer.fixedTermEndDate !== null) errors.push('transactionCompletionFacts.trailerProgram.fixedTermEndDate must be null for week-to-week rental');
    requireEnum(errors, 'transactionCompletionFacts.trailerProgram.inspectionCostAllocation', trailer.inspectionCostAllocation, ['carrier_paid','included','exact_actual_disclosed_cost','maintenance_reserve_eligible'] as const);
  }

  const security = value.securityInterest;
  if (!security || typeof security !== 'object') errors.push('transactionCompletionFacts.securityInterest object is required');
  else for (const key of ['evidenceReference','scopeCrossReference','uccFilingResponsibilityAndEstimatedCost','titleHoldingAndLienNotation'] as const) requireText(errors, `transactionCompletionFacts.securityInterest.${key}`, security[key], 1000);

  const tax = value.taxCharacterization;
  if (!tax || typeof tax !== 'object') errors.push('transactionCompletionFacts.taxCharacterization object is required');
  else {
    requireText(errors, 'transactionCompletionFacts.taxCharacterization.illinoisTrailerTaxClassification', tax.illinoisTrailerTaxClassification, 1200);
    requireText(errors, 'transactionCompletionFacts.taxCharacterization.taxAdviserEvidenceReference', tax.taxAdviserEvidenceReference);
    if (!isoDate(tax.taxAdviserReviewDate)) errors.push('transactionCompletionFacts.taxCharacterization.taxAdviserReviewDate must be an ISO date');
  }

  const obligations = value.maintenanceObligations;
  if (!obligations || typeof obligations !== 'object') errors.push('transactionCompletionFacts.maintenanceObligations object is required');
  else {
    requireText(errors, 'transactionCompletionFacts.maintenanceObligations.contractorMaintenanceObligations', obligations.contractorMaintenanceObligations, 1200);
    requireText(errors, 'transactionCompletionFacts.maintenanceObligations.lessorWarrantyObligations', obligations.lessorWarrantyObligations, 1200);
  }

  const decisions = value.terminationAndDisputeDecisions;
  if (!decisions || typeof decisions !== 'object') errors.push('transactionCompletionFacts.terminationAndDisputeDecisions object is required');
  else {
    requireText(errors, 'transactionCompletionFacts.terminationAndDisputeDecisions.decisionEvidenceReference', decisions.decisionEvidenceReference);
    requireText(errors, 'transactionCompletionFacts.terminationAndDisputeDecisions.disputeForumArbitrationFeeTerms', decisions.disputeForumArbitrationFeeTerms, 2000);
    if (!isoDate(decisions.decisionDate)) errors.push('transactionCompletionFacts.terminationAndDisputeDecisions.decisionDate must be an ISO date');
    if (/\bpending\b|\bunresolved\b/i.test(decisions.disputeForumArbitrationFeeTerms ?? '')) errors.push('transactionCompletionFacts.terminationAndDisputeDecisions.disputeForumArbitrationFeeTerms must be a completed written legal/business decision, not a pending or unresolved statement');
    if (decisions.acceleratedEarlyTerminationNoticeMonths !== null && (!Number.isSafeInteger(decisions.acceleratedEarlyTerminationNoticeMonths) || decisions.acceleratedEarlyTerminationNoticeMonths <= 0 || decisions.acceleratedEarlyTerminationNoticeMonths > 36)) errors.push('transactionCompletionFacts.terminationAndDisputeDecisions.acceleratedEarlyTerminationNoticeMonths must be null or a positive integer no greater than 36');
  }

  const scenario = value.driverCostDisclosureScenario;
  if (!scenario || typeof scenario !== 'object') errors.push('transactionCompletionFacts.driverCostDisclosureScenario object is required');
  else {
    if (!Number.isSafeInteger(scenario.assumedEarlyExitWeek) || scenario.assumedEarlyExitWeek <= 0) errors.push('transactionCompletionFacts.driverCostDisclosureScenario.assumedEarlyExitWeek must be a positive integer');
    if (!cents(scenario.assumedReserveEscrowBalanceCents)) errors.push('transactionCompletionFacts.driverCostDisclosureScenario.assumedReserveEscrowBalanceCents must be nonnegative integer cents');
    requireText(errors, 'transactionCompletionFacts.driverCostDisclosureScenario.scenarioExplanation', scenario.scenarioExplanation, 1000);
  }

  if (!/^[0-9a-f]{64}$/.test(value.canonicalJsonSha256 ?? '')) errors.push('transactionCompletionFacts.canonicalJsonSha256 must be exact lowercase SHA-256');
  else if (canonicalContentSha256(value) !== value.canonicalJsonSha256) errors.push('transactionCompletionFacts.canonicalJsonSha256 does not match deterministic canonical completion-fact content');
  return errors;
}

export function parseTransactionCompletionFactsJson(raw: string): TransactionCompletionFacts {
  let parsed: TransactionCompletionFactsInput;
  try {
    parsed = JSON.parse(raw) as TransactionCompletionFactsInput;
  } catch {
    throw new Error('transaction completion facts must be valid JSON');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('transaction completion facts JSON must be an object');
  const copy = { ...(parsed as Record<string, unknown>) };
  delete copy.canonicalJsonSha256;
  return buildTransactionCompletionFacts(copy as unknown as TransactionCompletionFactsInput);
}
