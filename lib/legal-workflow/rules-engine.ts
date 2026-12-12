import crypto from 'node:crypto';

export type LegalApplicabilityRule = {
  ruleType: string;
  description: string;
  contractorTypes: string[];
  programCodes: string[];
  equipmentOwnershipStructures: string[];
  optionalServiceSlugs: string[];
  triggerEvent: string | null;
};

export type LegalManifestDocument = {
  documentId: string;
  slug: string;
  title: string;
  currentVersion: string;
  category: string;
  documentType: string;
  applicabilityConfidence: string;
  requiredSignatories: unknown[];
  dependencies: Array<{ dependencyType: string; referencedDocumentId: string | null; referencedSlug?: string; resolutionStatus?: string }>;
  approvalStatus: Record<string, unknown>;
  lifecycleStage: string;
  signingStage: string;
  deliveryStage: string;
  requiredStatus: 'mandatory' | 'conditional' | 'optional' | 'informational' | 'internal_only';
  applicabilityRule: LegalApplicabilityRule;
  signatureRequirement: string;
  electronicSignatureEligibility: string;
  executionBlockingEffect: string;
  blockingExceptions: string[];
};

export type LegalManifest = {
  manifestVersion: string;
  lifecycleStages: string[];
  missingWorkflowDocumentTypes: Array<{
    gapId: string;
    documentType: string;
    lifecycleStage: string;
    status: string;
    blockingEffect: string;
    reason: string;
  }>;
  documents: LegalManifestDocument[];
};

export type LegalTransactionFacts = {
  contractorType?: 'independent_contractor' | 'company_driver';
  contractorEntityType?: 'individual' | 'business_entity';
  driverStructure?: 'single_driver' | 'multi_driver';
  programCode?: 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE';
  jurisdiction?: 'Illinois' | 'Indiana' | 'other';
  equipmentTransactionPresent?: boolean;
  equipmentOwnershipStructure?: 'contractor_owned_tractor' | 'equipment_group_financed_tractor' | 'third_party_financed_tractor';
  equipmentTransactionType?: 'lease' | 'purchase' | 'lease_purchase' | 'financed_purchase';
  ownershipPath?: 'walkaway_lease' | 'accelerated_lease_purchase' | 'equipment_purchase' | 'none';
  walkawaySelected?: boolean;
  maintenanceReserveRequired?: boolean;
  tireReserveRequired?: boolean;
  securityEscrowRequired?: boolean;
  optionalServiceSlugs?: string[];
  triggerEvents?: string[];
};

export type LegalApplicabilityStatus = 'applicable' | 'not_applicable' | 'awaiting_information' | 'internal_only';

export type LegalChecklistItem = {
  documentId: string;
  slug: string;
  title: string;
  lifecycleStage: string;
  requiredStatus: 'required' | 'conditionally_required' | 'optional' | 'informational' | 'internal_only' | 'not_applicable' | 'awaiting_information';
  applicabilityStatus: LegalApplicabilityStatus;
  applicabilityReason: string;
  missingFacts: string[];
  executionBlocked: boolean;
  blockingExceptions: string[];
  signatureRequirement: string;
  electronicSignatureEligibility: string;
  executionBlockingEffect: string;
};

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).sort(([left], [right]) => left.localeCompare(right)).map(([key, entry]) => [key, canonicalize(entry)]));
  }
  return value;
}

export function legalResolutionHash(value: unknown): string {
  return sha256(JSON.stringify(canonicalize(value)));
}

function missing(missingFacts: string[], fact: string): void {
  if (!missingFacts.includes(fact)) missingFacts.push(fact);
}

function evaluateSpecialRule(rule: LegalApplicabilityRule, facts: LegalTransactionFacts, missingFacts: string[]): boolean | null {
  const triggerEvents = facts.triggerEvents ?? [];
  if (rule.triggerEvent) return triggerEvents.includes(rule.triggerEvent);

  switch (rule.ruleType) {
    case 'all_independent_contractor_transactions':
    case 'optional_services_disclosure_required':
      return true;
    case 'trailer_program_or_interchange_selected':
      if (!facts.programCode) { missing(missingFacts, 'programCode'); return null; }
      return rule.programCodes.includes(facts.programCode);
    case 'illinois_operations_or_governing_law':
      if (!facts.jurisdiction) { missing(missingFacts, 'jurisdiction'); return null; }
      return facts.jurisdiction === 'Illinois';
    case 'approved_walkaway_option_selected':
      if (facts.walkawaySelected === undefined) { missing(missingFacts, 'walkawaySelected'); return null; }
      return facts.walkawaySelected;
    case 'accelerated_lease_purchase_selected':
      if (!facts.ownershipPath) { missing(missingFacts, 'ownershipPath'); return null; }
      return facts.ownershipPath === 'accelerated_lease_purchase';
    case 'equipment_purchase_selected':
      if (!facts.equipmentTransactionType) { missing(missingFacts, 'equipmentTransactionType'); return null; }
      return facts.equipmentTransactionType === 'purchase' || facts.equipmentTransactionType === 'financed_purchase';
    case 'maintenance_reserve_required':
      if (facts.maintenanceReserveRequired === undefined) { missing(missingFacts, 'maintenanceReserveRequired'); return null; }
      return facts.maintenanceReserveRequired;
    case 'tire_reserve_required':
      if (facts.tireReserveRequired === undefined) { missing(missingFacts, 'tireReserveRequired'); return null; }
      return facts.tireReserveRequired;
    case 'security_escrow_required':
      if (facts.securityEscrowRequired === undefined) { missing(missingFacts, 'securityEscrowRequired'); return null; }
      return facts.securityEscrowRequired;
    default:
      return null;
  }
}

export function evaluateDocumentApplicability(rule: LegalApplicabilityRule, facts: LegalTransactionFacts): { status: LegalApplicabilityStatus; reason: string; missingFacts: string[] } {
  const missingFacts: string[] = [];
  if (rule.contractorTypes.length === 0) {
    return { status: 'internal_only', reason: 'document is internal-only under the manifest rule and is not presented for contractor execution', missingFacts };
  }
  if (!facts.contractorType) {
    return { status: 'awaiting_information', reason: 'contractor type is required before applicability can be determined', missingFacts: ['contractorType'] };
  }
  if (!rule.contractorTypes.includes(facts.contractorType)) {
    return { status: 'not_applicable', reason: `contractor type ${facts.contractorType} is outside the rule population`, missingFacts };
  }

  if (rule.optionalServiceSlugs.length > 0) {
    if (!facts.optionalServiceSlugs) {
      return { status: 'awaiting_information', reason: 'optional service elections are required before service-specific applicability can be determined', missingFacts: ['optionalServiceSlugs'] };
    }
    const applies = rule.optionalServiceSlugs.some((slug) => facts.optionalServiceSlugs!.includes(slug));
    return { status: applies ? 'applicable' : 'not_applicable', reason: applies ? 'a covered optional service was elected' : 'no covered optional service was elected', missingFacts };
  }

  const special = evaluateSpecialRule(rule, facts, missingFacts);
  if (special !== null || missingFacts.length > 0 || rule.triggerEvent) {
    if (missingFacts.length > 0) return { status: 'awaiting_information', reason: `missing authoritative facts: ${missingFacts.join(', ')}`, missingFacts };
    return { status: special ? 'applicable' : 'not_applicable', reason: `${rule.ruleType} ${special ? 'is satisfied' : 'is not satisfied'} by the authoritative transaction facts`, missingFacts };
  }

  const equipmentRestricted = !(rule.equipmentOwnershipStructures.length === 3 && ['contractor_owned_tractor','equipment_group_financed_tractor','third_party_financed_tractor'].every((structure) => rule.equipmentOwnershipStructures.includes(structure)));
  if (equipmentRestricted) {
    if (facts.equipmentTransactionPresent === false) return { status: 'not_applicable', reason: 'no equipment transaction is present', missingFacts };
    if (facts.equipmentTransactionPresent === undefined) missing(missingFacts, 'equipmentTransactionPresent');
    if (!facts.equipmentOwnershipStructure) missing(missingFacts, 'equipmentOwnershipStructure');
    if (missingFacts.length > 0) return { status: 'awaiting_information', reason: `missing authoritative facts: ${missingFacts.join(', ')}`, missingFacts };
    const applies = rule.equipmentOwnershipStructures.includes(facts.equipmentOwnershipStructure!);
    return { status: applies ? 'applicable' : 'not_applicable', reason: applies ? 'equipment ownership/financing structure is within the rule population' : 'equipment ownership/financing structure is outside the rule population', missingFacts };
  }

  if (rule.programCodes.length !== 4) {
    if (!facts.programCode) return { status: 'awaiting_information', reason: 'program code is required before applicability can be determined', missingFacts: ['programCode'] };
    const applies = rule.programCodes.includes(facts.programCode);
    return { status: applies ? 'applicable' : 'not_applicable', reason: applies ? 'program code is within the rule population' : 'program code is outside the rule population', missingFacts };
  }

  return { status: 'applicable', reason: 'document applies to the transaction population', missingFacts };
}

function requirementFor(document: LegalManifestDocument, status: LegalApplicabilityStatus): LegalChecklistItem['requiredStatus'] {
  if (status === 'internal_only') return 'internal_only';
  if (status === 'not_applicable') return 'not_applicable';
  if (status === 'awaiting_information') return 'awaiting_information';
  if (document.requiredStatus === 'mandatory') return 'required';
  if (document.requiredStatus === 'conditional') return 'conditionally_required';
  if (document.requiredStatus === 'optional') return 'optional';
  if (document.requiredStatus === 'internal_only') return 'internal_only';
  return 'informational';
}

export function resolveLegalChecklist(manifest: LegalManifest, facts: LegalTransactionFacts) {
  const documents = manifest.documents.map((document) => {
    const evaluation = evaluateDocumentApplicability(document.applicabilityRule, facts);
    const requiredStatus = requirementFor(document, evaluation.status);
    return {
      documentId: document.documentId,
      slug: document.slug,
      title: document.title,
      lifecycleStage: document.lifecycleStage,
      requiredStatus,
      applicabilityStatus: evaluation.status,
      applicabilityReason: evaluation.reason,
      missingFacts: evaluation.missingFacts,
      executionBlocked: document.blockingExceptions.length > 0,
      blockingExceptions: [...document.blockingExceptions].sort(),
      signatureRequirement: document.signatureRequirement,
      electronicSignatureEligibility: document.electronicSignatureEligibility,
      executionBlockingEffect: document.executionBlockingEffect
    } satisfies LegalChecklistItem;
  });

  const counts = documents.reduce<Record<string, number>>((accumulator, document) => {
    accumulator[document.requiredStatus] = (accumulator[document.requiredStatus] ?? 0) + 1;
    return accumulator;
  }, {});

  const workflowBlockers = manifest.missingWorkflowDocumentTypes.map((gap) => ({
    blockerType: 'missing_workflow_document_type' as const,
    blockerId: gap.gapId,
    lifecycleStage: gap.lifecycleStage,
    blockingEffect: gap.blockingEffect,
    reason: gap.reason
  }));

  const resolution = {
    manifestVersion: manifest.manifestVersion,
    facts: canonicalize(facts),
    counts,
    documents,
    workflowBlockers,
    activationBlocked: true,
    activationBlockReason: 'legal execution remains blocked pending counsel approval, missing consent/screening documents, complete transaction facts and production authorization'
  };
  return {
    ...resolution,
    resolutionHash: legalResolutionHash(resolution)
  };
}
