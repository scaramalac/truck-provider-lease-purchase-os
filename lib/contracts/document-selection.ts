import manifestJson from '@/legal-package/phase11-legal-document-manifest.json';
import { resolveLegalChecklist, type LegalManifest, type LegalTransactionFacts } from '@/lib/legal-workflow/rules-engine';
import type { ContractTransactionPayload } from './field-dictionary';

export type DocumentApplicability = {
  slug: string;
  reason: string;
  classification: 'operative_agreement' | 'contractor_disclosure' | 'administrative_form' | 'internal_policy_or_checklist' | 'governance_checklist';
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

export function legalFactsFromContractPayload(payload: ContractTransactionPayload): LegalTransactionFacts {
  const optionalServiceSlugs = [...new Set(payload.ancillaryServiceElections.map((service) => service.serviceKey))];
  if (payload.operationalElections.fuelCardTollAdvances && !optionalServiceSlugs.includes('fuel_administration')) optionalServiceSlugs.push('fuel_administration');
  if (payload.insuranceElections.tractorPhysicalDamage && !optionalServiceSlugs.includes('tractor_physical_damage_insurance')) optionalServiceSlugs.push('tractor_physical_damage_insurance');
  if (payload.insuranceElections.trailerPhysicalDamage && !optionalServiceSlugs.includes('trailer_physical_damage_insurance')) optionalServiceSlugs.push('trailer_physical_damage_insurance');
  if (payload.insuranceElections.occupationalAccident && !optionalServiceSlugs.includes('occupational_accident_insurance')) optionalServiceSlugs.push('occupational_accident_insurance');
  if (payload.insuranceElections.nonTruckingLiability && !optionalServiceSlugs.includes('non_trucking_liability_insurance')) optionalServiceSlugs.push('non_trucking_liability_insurance');

  const accelerated = payload.transactionType === 'accelerated_lease_purchase';
  return {
    contractorType: 'independent_contractor',
    programCode: payload.compensationProgramCode as 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE',
    jurisdiction: jurisdiction(payload.jurisdiction || payload.governingLaw),
    equipmentTransactionPresent: true,
    equipmentOwnershipStructure: payload.financingProviderType === 'equipment_group_in_house' ? 'equipment_group_financed_tractor' : 'third_party_financed_tractor',
    equipmentFinancingProviderType: payload.financingProviderType,
    equipmentTransactionType: accelerated ? 'lease_purchase' : 'lease',
    ownershipPath: accelerated ? 'accelerated_lease_purchase' : 'walkaway_lease',
    walkawaySelected: true,
    maintenanceReserveRequired: payload.escrowReserveElections.maintenanceReserve,
    tireReserveRequired: payload.escrowReserveElections.tireReserve,
    securityEscrowRequired: payload.escrowReserveElections.securityEscrow,
    optionalServiceSlugs,
    triggerEvents: []
  };
}

export function selectApplicableContractDocuments(payload: ContractTransactionPayload): DocumentApplicability[] {
  const facts = legalFactsFromContractPayload(payload);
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
        classification: classify(document.documentType, document.category, document.title),
        reason: `${item.documentId}: ${item.applicabilityReason}`
      };
    });
}

export const INTERNAL_POLICY_OR_CHECKLIST_SLUGS = new Set([
  'same-day-launch-readiness-checklist',
  'downtime-repair-market-hardship-policy',
  'indiana-relocation-governance-checklist',
  'indiana-relocation-evidence-artifact-set'
]);
