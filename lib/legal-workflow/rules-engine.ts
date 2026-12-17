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
  equipmentFinancingProviderType?: 'independent_financing_provider' | 'equipment_group_in_house';
  equipmentTransactionType?: 'lease' | 'purchase' | 'lease_purchase' | 'financed_purchase' | undefined;
  ownershipPath?: 'walkaway_lease' | 'accelerated_lease_purchase' | 'equipment_purchase' | 'none';
  walkawaySelected?: boolean;
  maintenanceReserveRequired?: boolean;
  tireReserveRequired?: boolean;
  securityEscrowRequired?: boolean;
  optionalServiceSlugs?: string[];
  triggerEvents?: string[];
};

export type LegalApplicabilityStatus = 'applicable' | 'not_applicable' | 'not_yet_applicable' | 'awaiting_information' | 'internal_only';

export type LegalChecklistItem = {
  documentId: string;
  slug: string;
  title: string;
  lifecycleStage: string;
  requiredStatus: 'required' | 'conditionally_required' | 'optional' | 'informational' | 'internal_only' | 'not_applicable' | 'not_yet_applicable' | 'awaiting_information';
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
  switch (rule.ruleType) {
    case 'all_independent_contractor_transactions':
    case 'optional_services_disclosure_required':
    case 'insurance_verification_required':
    case 'internal_downtime_policy':
    case 'internal_launch_control':
    case 'internal_indiana_relocation_governance':
    case 'related_party_disclosure_attachment_required':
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
      return facts.equipmentTransactionType === 'purchase' || facts.equipmentTransactionType === 'financed_purchase' || facts.equipmentTransactionType === 'lease_purchase';
    case 'equipment_purchase_or_financing_selected':
      if (!facts.equipmentTransactionType && !facts.equipmentFinancingProviderType) { missing(missingFacts, 'equipmentTransactionType'); missing(missingFacts, 'equipmentFinancingProviderType'); return null; }
      return facts.ownershipPath === 'accelerated_lease_purchase' || ['purchase', 'financed_purchase', 'lease_purchase'].includes(facts.equipmentTransactionType ?? '');
    case 'carrier_or_affiliate_equipment_use':
    case 'equipment_transaction_present':
      if (facts.equipmentTransactionPresent === undefined) { missing(missingFacts, 'equipmentTransactionPresent'); return null; }
      return facts.equipmentTransactionPresent;
    case 'secured_equipment_financing_selected':
    case 'equipment_financing_election':
    case 'equipment_financing_cost_disclosure_required':
    case 'contractor_equipment_financing_election_acknowledgment':
    case 'equipment_financing_default_procedure_required':
      if (!facts.equipmentTransactionType && !facts.ownershipPath && !facts.equipmentFinancingProviderType) { missing(missingFacts, 'equipmentTransactionType'); missing(missingFacts, 'ownershipPath'); missing(missingFacts, 'equipmentFinancingProviderType'); return null; }
      return Boolean(facts.equipmentFinancingProviderType) || facts.equipmentTransactionType === 'lease_purchase' || facts.equipmentTransactionType === 'financed_purchase' || facts.ownershipPath === 'accelerated_lease_purchase';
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

function contradictoryFacts(facts: LegalTransactionFacts): string[] {
  const conflicts: string[] = [];
  if (facts.equipmentTransactionPresent === false && facts.equipmentTransactionType) conflicts.push('equipmentTransactionPresent=false conflicts with equipmentTransactionType');
  if (facts.equipmentOwnershipStructure === 'contractor_owned_tractor' && ['lease_purchase', 'financed_purchase'].includes(facts.equipmentTransactionType ?? '')) conflicts.push('contractor_owned_tractor conflicts with carrier/affiliate equipment financing');
  if (facts.equipmentOwnershipStructure === 'contractor_owned_tractor' && facts.ownershipPath === 'accelerated_lease_purchase') conflicts.push('contractor_owned_tractor conflicts with accelerated lease-purchase ownership path');
  if (facts.equipmentTransactionPresent === false && facts.ownershipPath && facts.ownershipPath !== 'none') conflicts.push('equipmentTransactionPresent=false conflicts with an equipment ownership path');
  return conflicts;
}

export function evaluateDocumentApplicability(rule: LegalApplicabilityRule, facts: LegalTransactionFacts): { status: LegalApplicabilityStatus; reason: string; missingFacts: string[] } {
  const missingFacts: string[] = [];
  if (rule.ruleType === 'internal_indiana_relocation_governance') {
    return { status: 'not_applicable', reason: 'NOT USED — Illinois is permanent under the owner decision; the Indiana relocation rule type is retained as inactive machinery with an empty population', missingFacts };
  }
  if (rule.ruleType === 'security_escrow_required') {
    return { status: 'not_applicable', reason: 'NOT USED — security escrow is not an operative program structure; legacy operative TP-LP-010 applicability is disabled', missingFacts };
  }
  if (rule.ruleType === 'reference_only_security_escrow_retention') {
    return { status: 'applicable', reason: 'NOT USED — security escrow is not operative; TP-LP-010 is applicable only as reference-only regulatory framework documentation independent of securityEscrowRequired', missingFacts };
  }
  if (rule.contractorTypes.length === 0) {
    return { status: 'internal_only', reason: 'document is internal-only under the manifest rule and is not presented for contractor execution', missingFacts };
  }
  if (!facts.contractorType) {
    return { status: 'awaiting_information', reason: 'contractor type is required before applicability can be determined', missingFacts: ['contractorType'] };
  }
  if (!rule.contractorTypes.includes(facts.contractorType)) {
    return { status: 'not_applicable', reason: `contractor type ${facts.contractorType} is outside the rule population`, missingFacts };
  }

  const conflicts = contradictoryFacts(facts);
  if (conflicts.length > 0) {
    return { status: 'awaiting_information', reason: `contradictory authoritative facts must be resolved: ${conflicts.join('; ')}`, missingFacts: ['consistent equipment transaction facts'] };
  }

  const equipmentRestricted = !(rule.equipmentOwnershipStructures.length === 3 && ['contractor_owned_tractor','equipment_group_financed_tractor','third_party_financed_tractor'].every((structure) => rule.equipmentOwnershipStructures.includes(structure)));
  if (equipmentRestricted) {
    if (facts.equipmentTransactionPresent === false) return { status: 'not_applicable', reason: 'no equipment transaction is present', missingFacts };
    if (facts.equipmentTransactionPresent === undefined) missing(missingFacts, 'equipmentTransactionPresent');
    if (!facts.equipmentOwnershipStructure) missing(missingFacts, 'equipmentOwnershipStructure');
    if (facts.equipmentOwnershipStructure && !rule.equipmentOwnershipStructures.includes(facts.equipmentOwnershipStructure)) {
      return { status: 'not_applicable', reason: `${rule.ruleType}: equipment ownership/financing structure is outside the rule population`, missingFacts };
    }
  }

  if (rule.programCodes.length !== 4) {
    if (!facts.programCode) missing(missingFacts, 'programCode');
    else if (!rule.programCodes.includes(facts.programCode)) {
      return { status: 'not_applicable', reason: `${rule.ruleType}: program code is outside the rule population`, missingFacts };
    }
  }

  if (rule.optionalServiceSlugs.length > 0) {
    if (!facts.optionalServiceSlugs) missing(missingFacts, 'optionalServiceSlugs');
    if (missingFacts.length > 0) return { status: 'awaiting_information', reason: `missing authoritative facts: ${missingFacts.join(', ')}`, missingFacts };
    const applies = rule.optionalServiceSlugs.some((slug) => facts.optionalServiceSlugs!.includes(slug));
    return { status: applies ? 'applicable' : 'not_applicable', reason: applies ? 'a covered optional service was elected' : 'no covered optional service was elected', missingFacts };
  }

  if (rule.triggerEvent) {
    if (!facts.triggerEvents) missing(missingFacts, 'triggerEvents');
    if (missingFacts.length > 0) return { status: 'awaiting_information', reason: `missing authoritative facts: ${missingFacts.join(', ')}`, missingFacts };
    if (!facts.triggerEvents!.includes(rule.triggerEvent)) {
      return { status: 'not_yet_applicable', reason: `${rule.ruleType} has not occurred; the document remains reserved for the future lifecycle event`, missingFacts };
    }
    return { status: 'applicable', reason: `${rule.ruleType} has occurred in the authoritative lifecycle facts`, missingFacts };
  }

  const special = evaluateSpecialRule(rule, facts, missingFacts);
  if (missingFacts.length > 0) return { status: 'awaiting_information', reason: `missing authoritative facts: ${missingFacts.join(', ')}`, missingFacts };
  if (special === null) {
    return { status: 'awaiting_information', reason: `applicability rule type ${rule.ruleType} is not implemented in the deterministic rules engine`, missingFacts: [`implemented rule type ${rule.ruleType}`] };
  }
  return { status: special ? 'applicable' : 'not_applicable', reason: `${rule.ruleType} ${special ? 'is satisfied' : 'is not satisfied'} by the authoritative transaction facts`, missingFacts };
}

function requirementFor(document: LegalManifestDocument, status: LegalApplicabilityStatus): LegalChecklistItem['requiredStatus'] {
  if (status === 'internal_only') return 'internal_only';
  if (status === 'not_applicable') return 'not_applicable';
  if (status === 'not_yet_applicable') return 'not_yet_applicable';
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
