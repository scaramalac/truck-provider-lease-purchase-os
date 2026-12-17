import { createHash } from 'node:crypto';
import { canonicalContentSha256, canonicalJson } from './canonical-json';

export const FINANCING_STRUCTURE_OPTIONS = ['contractor_owned_equipment','independent_third_party_equipment_financing','equipment_group_llc_in_house_financing'] as const;
export type FinancingStructureOption = typeof FINANCING_STRUCTURE_OPTIONS[number];

export type ContractorFinancingElectionArtifactContent = {
  artifactType: 'contractor_financing_election';
  artifactVersion: 'contractor-financing-election-v1';
  artifactSequence: number;
  supersedesArtifactId: string | null;
  contractInstanceId: string;
  contractorId: string;
  tractorEquipmentUnitId: string;
  electionRequestKey: string;
  electedAt: string;
  selectedStructure: FinancingStructureOption;
  selectedProvider: {
    legalName: string;
    address: string;
    email: string;
  };
  unselectedStructures: FinancingStructureOption[];
  contractorAffirmation: {
    affirmativeElection: true;
    typedLegalName: string;
    electionStatementVersion: 'tp-lp-040-exactly-one-election-v1';
  };
  programParticipationIndependenceAcknowledged: true;
  paymentContinuationAcknowledged: true;
};

export type ContractorFinancingElectionArtifact = ContractorFinancingElectionArtifactContent & {
  artifactId: string;
  documentObjectId: string;
  canonicalJsonSha256: string;
};

export type RelatedPartyMatrixRow = {
  entityOrPersonLegalName: string;
  roleInTransaction: string;
  ownershipInterestFacts: string;
  managementControlFacts: string;
  financingSupportFacts: string;
  guaranteeFacts: string;
  familyProxyNomineeFacts: string;
  decisionIndependenceFacts: string;
  evidenceSource: string;
  evidenceDate: string;
  evidenceDocumentReference: string;
};

export type RelatedPartyMatrixArtifactContent = {
  artifactType: 'related_party_matrix';
  artifactVersion: 'related-party-matrix-v1';
  artifactSequence: number;
  supersedesArtifactId: string | null;
  contractInstanceId: string;
  contractorId: string;
  matrixRows: RelatedPartyMatrixRow[];
  counselReviewStatus: 'pending_counsel_review' | 'approved_with_controls' | 'rejected';
  executionBlockingWhenIncomplete: true;
};

export type RelatedPartyMatrixArtifact = RelatedPartyMatrixArtifactContent & {
  artifactId: string;
  documentObjectId: string;
  canonicalJsonSha256: string;
};

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isoDate(value: unknown) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isoTimestamp(value: unknown) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

export function validateFinancingElectionArtifactContent(value: ContractorFinancingElectionArtifactContent): string[] {
  const errors: string[] = [];
  if (value.artifactType !== 'contractor_financing_election') errors.push('financing election artifactType must be contractor_financing_election');
  if (value.artifactVersion !== 'contractor-financing-election-v1') errors.push('financing election artifactVersion must be contractor-financing-election-v1');
  for (const key of ['contractInstanceId','contractorId','tractorEquipmentUnitId'] as const) if (!nonempty(value[key])) errors.push(`financing election ${key} is required`);
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(value.electionRequestKey ?? '')) errors.push('financing election electionRequestKey must be a durable controlled idempotency key');
  if (!Number.isSafeInteger(value.artifactSequence) || value.artifactSequence < 1) errors.push('financing election artifactSequence must be a positive integer');
  if (value.supersedesArtifactId !== null && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.supersedesArtifactId ?? '')) errors.push('financing election supersedesArtifactId must be null or an artifact UUID');
  if (!isoTimestamp(value.electedAt)) errors.push('financing election electedAt must be an ISO timestamp');
  if (!FINANCING_STRUCTURE_OPTIONS.includes(value.selectedStructure)) errors.push('financing election selectedStructure is not controlled');
  const expectedUnselected = FINANCING_STRUCTURE_OPTIONS.filter((option) => option !== value.selectedStructure);
  if (!Array.isArray(value.unselectedStructures) || value.unselectedStructures.length !== 2 || expectedUnselected.some((option) => !value.unselectedStructures.includes(option)) || value.unselectedStructures.includes(value.selectedStructure)) {
    errors.push('financing election must record exactly one selected structure and exactly two unselected structures');
  }
  if (!value.selectedProvider || !nonempty(value.selectedProvider.legalName) || !nonempty(value.selectedProvider.address) || !nonempty(value.selectedProvider.email)) errors.push('financing election selected provider legal name, address, and email are required');
  if (value.contractorAffirmation?.affirmativeElection !== true || !nonempty(value.contractorAffirmation?.typedLegalName) || value.contractorAffirmation?.electionStatementVersion !== 'tp-lp-040-exactly-one-election-v1') errors.push('financing election requires affirmative contractor election evidence');
  if (value.programParticipationIndependenceAcknowledged !== true) errors.push('financing election requires program-participation independence acknowledgement');
  if (value.paymentContinuationAcknowledged !== true) errors.push('financing election requires carrier-exit payment continuation acknowledgement');
  return errors;
}

export function validateRelatedPartyMatrixArtifactContent(value: RelatedPartyMatrixArtifactContent): string[] {
  const errors: string[] = [];
  if (value.artifactType !== 'related_party_matrix') errors.push('related-party matrix artifactType must be related_party_matrix');
  if (value.artifactVersion !== 'related-party-matrix-v1') errors.push('related-party matrix artifactVersion must be related-party-matrix-v1');
  if (!Number.isSafeInteger(value.artifactSequence) || value.artifactSequence < 1) errors.push('related-party matrix artifactSequence must be a positive integer');
  if (value.supersedesArtifactId !== null && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.supersedesArtifactId ?? '')) errors.push('related-party matrix supersedesArtifactId must be null or an artifact UUID');
  if (!nonempty(value.contractInstanceId) || !nonempty(value.contractorId)) errors.push('related-party matrix contract and contractor lineage are required');
  if (!Array.isArray(value.matrixRows) || value.matrixRows.length < 2) errors.push('related-party matrix requires at least the mandatory Truck Provider LLC and Equipment Group LLC rows');
  const rows = Array.isArray(value.matrixRows) ? value.matrixRows : [];
  for (const mandatory of ['Truck Provider LLC','Equipment Group LLC']) {
    if (!rows.some((row) => row.entityOrPersonLegalName === mandatory)) errors.push(`related-party matrix missing mandatory ${mandatory} row`);
  }
  for (const [index, row] of rows.entries()) {
    for (const key of ['entityOrPersonLegalName','roleInTransaction','ownershipInterestFacts','managementControlFacts','financingSupportFacts','guaranteeFacts','familyProxyNomineeFacts','decisionIndependenceFacts','evidenceSource','evidenceDocumentReference'] as const) {
      if (!nonempty(row[key])) errors.push(`related-party matrix row ${index} ${key} is required`);
      else if (/\bunknown\b/i.test(row[key])) errors.push(`related-party matrix row ${index} ${key} may not be unknown`);
    }
    if (!isoDate(row.evidenceDate)) errors.push(`related-party matrix row ${index} evidenceDate must be an ISO date`);
  }
  if (!['pending_counsel_review','approved_with_controls','rejected'].includes(value.counselReviewStatus)) errors.push('related-party matrix counselReviewStatus must be pending_counsel_review, approved_with_controls, or rejected');
  if (value.executionBlockingWhenIncomplete !== true) errors.push('related-party matrix must be execution-blocking when incomplete');
  return errors;
}

export function financingElectionContentFromArtifact(artifact: ContractorFinancingElectionArtifact): ContractorFinancingElectionArtifactContent {
  const { artifactId: _artifactId, documentObjectId: _documentObjectId, canonicalJsonSha256: _canonicalJsonSha256, ...content } = artifact;
  return content;
}

export function relatedPartyMatrixContentFromArtifact(artifact: RelatedPartyMatrixArtifact): RelatedPartyMatrixArtifactContent {
  const { artifactId: _artifactId, documentObjectId: _documentObjectId, canonicalJsonSha256: _canonicalJsonSha256, ...content } = artifact;
  return content;
}

export function canonicalArtifactBytes<T extends object>(content: T): Buffer {
  return Buffer.from(canonicalJson(content), 'utf8');
}

export function sha256Bytes(bytes: Buffer) {
  return createHash('sha256').update(bytes).digest('hex');
}

export function parseCanonicalArtifactBytes<T extends object>(bytes: Buffer, validate: (value: T) => string[]): { content: T; canonicalJsonSha256: string; errors: string[] } {
  const canonicalJsonSha256 = sha256Bytes(bytes);
  let parsed: T;
  try {
    parsed = JSON.parse(bytes.toString('utf8')) as T;
  } catch {
    return { content: {} as T, canonicalJsonSha256, errors: ['canonical artifact is not valid JSON'] };
  }
  const errors = validate(parsed);
  if (canonicalContentSha256(parsed) !== canonicalJsonSha256) errors.push('canonical artifact bytes are not in canonical JSON form or do not match their content hash');
  return { content: parsed, canonicalJsonSha256, errors };
}
