import manifestJson from '@/legal-package/phase11-legal-document-manifest.json';
import { resolveLegalChecklist, type LegalManifest, type LegalTransactionFacts } from '@/lib/legal-workflow/rules-engine';
import type { ContractTransactionPayload } from './field-dictionary';

export type DocumentApplicability = {
  slug: string;
  reason: string;
  classification: 'operative_agreement' | 'contractor_disclosure' | 'administrative_form' | 'internal_policy_or_checklist' | 'governance_checklist' | 'reference_material';
};

const legalManifest = manifestJson as unknown as LegalManifest;

function jurisdiction(value: string): 'Illinois' | 'Indiana' | 'other' {
  if (/illinois/i.test(value)) return 'Illinois';
  if (/indiana/i.test(value)) return 'Indiana';
  return 'other';
}

function classify(documentType: string, category: string, title: string): DocumentApplicability['classification'] {
  const text = `${documentType} ${category} ${title}`.toLowerCase();
  if (text.includes('internal policy') || text.includes('internal checklist') || text.includes('governance checklist')) return 'internal_policy_or_checklist';
  if (text.includes('operative legal agreement')) return 'operative_agreement';
  if (text.includes('disclosure') || text.includes('certification') || text.includes('acknowledgment')) return 'contractor_disclosure';
  if (text.includes('governance')) return 'governance_checklist';
  return 'administrative_form';
}

/**
 * Pure payload adapter over the same canonical fact rules used by the authoritative
 * database deriver (C1-R1). This adapter exists for preview/test rendering only; package
 * generation consumes the authoritative deriver instead. Canonical corrections:
 *
 * - walkawaySelected derives from transactionType, never hard-coded (C1-R4);
 * - reserve facts are canonical program constants per C1-R2: maintenance reserve true
 *   (standard program), tire reserve true unconditionally, security escrow never operative.
 *   Management escrowReserveElections booleans are never evidence;
 * - optionalServiceSlugs contains only payload-recorded ancillary election service keys.
 *   Management insurance/operational checkboxes never manufacture slugs (C1-R3); the
 *   generation path additionally requires signed affirmative election lineage from the
 *   authoritative database evidence.
 */
export function legalFactsFromContractPayload(payload: ContractTransactionPayload): LegalTransactionFacts {
  const optionalServiceSlugs = [...new Set(payload.ancillaryServiceElections.map((service) => service.serviceKey))].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const accelerated = payload.transactionType === 'accelerated_lease_purchase';
  const walkaway = payload.transactionType === 'walkaway_lease';
  return {
    contractorType: 'independent_contractor',
    programCode: payload.compensationProgramCode as 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE',
    jurisdiction: jurisdiction(payload.jurisdiction || payload.governingLaw),
    equipmentTransactionPresent: true,
    equipmentOwnershipStructure: payload.financingProviderType === 'equipment_group_in_house' ? 'equipment_group_financed_tractor' : 'third_party_financed_tractor',
    equipmentFinancingProviderType: payload.financingProviderType,
    equipmentTransactionType: accelerated ? 'lease_purchase' : 'lease',
    ownershipPath: accelerated ? 'accelerated_lease_purchase' : walkaway ? 'walkaway_lease' : 'none',
    walkawaySelected: walkaway,
    maintenanceReserveRequired: true,
    tireReserveRequired: true,
    securityEscrowRequired: false,
    optionalServiceSlugs,
    triggerEvents: []
  };
}

/**
 * Resolve applicable documents from authoritative transaction facts. This is the single
 * applicability path (C1-R1): generation feeds it authoritative database-derived facts;
 * the pure payload adapter feeds it the same-shaped fact object for preview/test only.
 */
export function selectApplicableDocumentsFromFacts(facts: LegalTransactionFacts): DocumentApplicability[] {
  const resolution = resolveLegalChecklist(legalManifest, facts);
  const unresolved = resolution.documents.filter((item) => item.applicabilityStatus === 'awaiting_information');
  if (unresolved.length > 0) {
    throw new Error(`contract generation applicability is unresolved; generation is blocked: ${unresolved.map((item) => `${item.documentId} (${item.missingFacts.join(', ') || item.applicabilityReason})`).join('; ')}`);
  }

  return resolution.documents
    .filter((item) => item.applicabilityStatus === 'applicable' && ['required','conditionally_required','optional','informational'].includes(item.requiredStatus))
    .map((item) => {
      const document = legalManifest.documents.find((entry) => entry.documentId === item.documentId);
      if (!document) throw new Error(`manifest item ${item.documentId} is missing document metadata`);
      return {
        slug: item.slug,
        // C1-R8: reference-only artifacts (NOT USED forms retained as regulatory framework
        // documentation) never carry operative-agreement classification semantics.
        classification: document.applicabilityRule?.ruleType === 'security_escrow_reference_not_used'
          ? 'reference_material'
          : classify(document.documentType, document.category, document.title),
        reason: `${item.documentId}: ${item.applicabilityReason}`
      };
    });
}

/**
 * Thin payload adapter for preview/test rendering. Generation must NOT use this path;
 * it consumes the authoritative database deriver instead (C1-R1).
 */
export function selectApplicableContractDocuments(payload: ContractTransactionPayload): DocumentApplicability[] {
  return selectApplicableDocumentsFromFacts(legalFactsFromContractPayload(payload));
}

export const INTERNAL_POLICY_OR_CHECKLIST_SLUGS = new Set([
  'same-day-launch-readiness-checklist',
  'downtime-repair-market-hardship-policy',
  'indiana-relocation-governance-checklist',
  'indiana-relocation-evidence-artifact-set'
]);
