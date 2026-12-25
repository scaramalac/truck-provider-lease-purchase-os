// H0-R1 — contractor-facing financing-election artifact.
//
// Exactly one equipment structure may be elected in writing: contractor-owned equipment,
// independent third-party equipment financing, or Equipment Group LLC in-house financing.
// No box is pre-selected — an artifact exists only through affirmative contractor action.
// Management input may prepare noncontract draft data but is never the contractor election.
// Corrections before signing use supersession lineage; artifact content is immutable.

import { canonicalJsonSha256, canonicalizeJson } from '@/lib/contracts/canonical-json';

export const FINANCING_ELECTION_TEMPLATE_VERSION = 'tp-lp-040-financing-election-v1';

export class FinancingElectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FinancingElectionError';
  }
}

export type FinancingStructure = 'contractor_owned' | 'independent_third_party_financing' | 'equipment_group_in_house';

export type FinancingElectionContent = {
  artifactType: 'tp_lp_040_financing_election';
  artifactTemplateVersion: typeof FINANCING_ELECTION_TEMPLATE_VERSION;
  contractInstanceId: string;
  contractorId: string;
  tractorEquipmentUnitId: string | null;
  trailerEquipmentUnitId: string | null;
  structure: FinancingStructure;
  providerLegalName: string | null;
  providerAddress: string | null;
  providerEmail: string | null;
  affirmationText: string;
  affirmedAt: string;
  evidenceReference: string;
};

export function validateFinancingElectionContent(content: FinancingElectionContent): void {
  if (!content.contractInstanceId) throw new FinancingElectionError('contract instance required');
  if (!content.contractorId) throw new FinancingElectionError('contractor identity required');
  if (content.structure !== 'contractor_owned' && content.structure !== 'independent_third_party_financing' && content.structure !== 'equipment_group_in_house') {
    throw new FinancingElectionError('exactly one financing structure must be elected');
  }
  if (content.structure !== 'contractor_owned') {
    if (!content.providerLegalName || content.providerLegalName.trim() === '') throw new FinancingElectionError('selected provider legal name is required for financing elections');
    if (!content.providerAddress || content.providerAddress.trim() === '') throw new FinancingElectionError('selected provider address is required for financing elections');
  }
  if (!content.affirmationText || content.affirmationText.trim() === '') throw new FinancingElectionError('affirmative typed or signed affirmation text is required');
  if (!content.affirmedAt) throw new FinancingElectionError('affirmation timestamp is required');
  if (!content.evidenceReference || content.evidenceReference.trim() === '') throw new FinancingElectionError('evidence reference is required');
}

// Timestamps must canonicalize identically at write time (ISO input) and at load time
// (database round-trip). Normalizing to epoch-millisecond ISO form makes the hash
// independent of the source representation.
function canonicalContent(content: FinancingElectionContent): FinancingElectionContent {
  const parsed = new Date(content.affirmedAt);
  if (Number.isNaN(parsed.getTime())) throw new FinancingElectionError('affirmation timestamp is not a parseable date/time value');
  return { ...content, affirmedAt: parsed.toISOString() };
}

export function financingElectionCanonicalHash(content: FinancingElectionContent): string {
  validateFinancingElectionContent(content);
  return canonicalJsonSha256(canonicalContent(content));
}

export function serializeFinancingElection(content: FinancingElectionContent): string {
  validateFinancingElectionContent(content);
  return canonicalizeJson(canonicalContent(content));
}

// H0-R4 rendering support: the TP-LP-040 artifact must show exactly one selected option
// with the other two visibly unselected.
export function financingElectionOptionStates(content: FinancingElectionContent): { contractorOwned: boolean; independentThirdParty: boolean; equipmentGroupInHouse: boolean } {
  return {
    contractorOwned: content.structure === 'contractor_owned',
    independentThirdParty: content.structure === 'independent_third_party_financing',
    equipmentGroupInHouse: content.structure === 'equipment_group_in_house'
  };
}

// Logical consistency (H0-R3 necessary-but-not-sufficient layer): Equipment Group in-house
// can never be independent; independent financing cannot name Equipment Group as the provider;
// in-house financing must name Equipment Group.
export function validateProviderConsistency(content: FinancingElectionContent): void {
  const provider = (content.providerLegalName ?? '').toLowerCase();
  const namesEquipmentGroup = provider.includes('equipment group');
  if (content.structure === 'independent_third_party_financing' && namesEquipmentGroup) {
    throw new FinancingElectionError('independent third-party financing cannot name Equipment Group as the provider');
  }
  if (content.structure === 'equipment_group_in_house' && !namesEquipmentGroup) {
    throw new FinancingElectionError('Equipment Group in-house financing must name Equipment Group LLC as the provider');
  }
}
