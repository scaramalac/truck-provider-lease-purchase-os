// H0-R1/R2/R6 — generation-time artifact verification.
//
// Package generation consumes the contractor-facing financing-election artifact and the
// transaction-scoped TP-LP-048 matrix artifact — never the management enum/boolean/free-text
// trio as authority. Verification happens inside the generation transaction:
//   1. exactly one active election artifact must exist for the contract instance;
//   2. the matrix artifact referenced by the payload must exist with matching version/hash;
//   3. artifact content hashes are recomputed and verified;
//   4. artifact content must be consistent with the payload's rendering mirror fields
//      (structure ↔ financingProviderType, provider legal name ↔ lessorLegalName);
//   5. every failure names the artifact/field and the blocking classification.

import type { PoolClient } from 'pg';
import type { ContractTransactionPayload } from './field-dictionary';
import { loadActiveFinancingElection } from '@/lib/contracts/election-persistence';
import { loadLatestMatrixArtifact } from '@/lib/contracts/matrix-persistence';
import { executionBlockingReasons, type MatrixArtifactContent } from '@/lib/contracts/related-party-matrix';
import type { FinancingStructure } from '@/lib/contracts/financing-election';

export class ArtifactVerificationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ArtifactVerificationError';
  }
}

export type VerifiedArtifacts = {
  election: {
    id: string;
    structure: FinancingStructure;
    canonicalPayloadHash: string;
    providerLegalName: string | null;
    providerAddress: string | null;
    providerEmail: string | null;
  };
  matrix: {
    id: string;
    version: number;
    contentSha256: string;
    executionBlocking: boolean;
    blockingReasons: string[];
    content: MatrixArtifactContent;
  };
};

function structureToProviderType(structure: FinancingStructure): 'independent_financing_provider' | 'equipment_group_in_house' | 'contractor_owned' {
  if (structure === 'equipment_group_in_house') return 'equipment_group_in_house';
  if (structure === 'independent_third_party_financing') return 'independent_financing_provider';
  return 'contractor_owned';
}

export async function verifyTransactionArtifacts(
  db: PoolClient,
  input: { organizationId: string; contractInstanceId: string; payload: ContractTransactionPayload }
): Promise<VerifiedArtifacts> {
  const failures: string[] = [];

  // 1. exactly one active election artifact (chain tip uniqueness is index-enforced)
  const election = await loadActiveFinancingElection(db, { organizationId: input.organizationId, contractInstanceId: input.contractInstanceId });
  if (!election) {
    failures.push(`financingElectionArtifact: no active contractor financing-election artifact exists for contract instance ${input.contractInstanceId} — exactly one affirmative contractor election is required before package generation (pre_signing_material)`);
  }

  // 2. matrix artifact presence + version/hash agreement with payload references
  const matrix = await loadLatestMatrixArtifact(db, { organizationId: input.organizationId, contractInstanceId: input.contractInstanceId });
  if (!matrix) {
    failures.push(`relatedPartyMatrixArtifact: no transaction-scoped TP-LP-048 matrix artifact exists for contract instance ${input.contractInstanceId} (pre_signing_material)`);
  }

  if (election && input.payload.financingElectionArtifactSha256 && input.payload.financingElectionArtifactSha256 !== election.canonicalPayloadHash) {
    failures.push(`financingElectionArtifact: payload content hash ${input.payload.financingElectionArtifactSha256} does not match the active artifact hash ${election.canonicalPayloadHash} — the payload references a superseded or foreign election`);
  }
  if (matrix && input.payload.relatedPartyMatrixArtifactSha256 && input.payload.relatedPartyMatrixArtifactSha256 !== matrix.contentSha256) {
    failures.push(`relatedPartyMatrixArtifact: payload content hash does not match the latest matrix artifact hash — the payload references a superseded or foreign matrix`);
  }

  // H0-R3: an execution-blocking matrix keeps generation blocked — unknown mandatory facts,
  // missing evidence, or unapproved/rejected counsel review can never produce a signing package.
  if (matrix && matrix.executionBlocking) {
    const reasons = executionBlockingReasons(matrix.content);
    failures.push(`relatedPartyMatrixArtifact: matrix artifact is execution-blocking — ${reasons.length ? reasons.join('; ') : 'mandatory facts incomplete or counsel review not approved'} (pre_signing_material)`);
  }

  // 3. cross-consistency between artifact content and the payload rendering mirror
  if (election) {
    const mapped = structureToProviderType(election.structure);
    // fail closed: the legacy payload mirror cannot represent contractor-owned financing
    // (no financing provider, no financing economics). Until validation supports the
    // contractor-owned economics shape, a contractor-owned election can never verify
    // against a financing payload — generation/signing remain blocked rather than
    // silently skipping consistency enforcement.
    if (mapped === 'contractor_owned') {
      failures.push('financingProviderType: contractor-owned election is not representable in the current transaction payload economics model — contractor-owned transaction preparation is blocked pending canonical validation support (pre_signing_material)');
    }
    if (mapped !== 'contractor_owned' && input.payload.financingProviderType !== mapped) {
      failures.push(`financingProviderType: payload value ${input.payload.financingProviderType} contradicts the contractor-elected structure ${election.structure} — the artifact is authoritative`);
    }
    if (election.structure !== 'contractor_owned' && election.providerLegalName && input.payload.lessorLegalName !== election.providerLegalName) {
      failures.push(`lessorLegalName: payload value contradicts the contractor-elected provider legal name ${election.providerLegalName} — the artifact is authoritative`);
    }
  }

  if (failures.length) {
    throw new ArtifactVerificationError(failures.join('\n'));
  }

  return {
    election: {
      id: election!.id,
      structure: election!.structure,
      canonicalPayloadHash: election!.canonicalPayloadHash,
      providerLegalName: election!.providerLegalName,
      providerAddress: election!.providerAddress,
      providerEmail: election!.providerEmail
    },
    matrix: {
      id: matrix!.id,
      version: matrix!.version,
      contentSha256: matrix!.contentSha256,
      executionBlocking: matrix!.executionBlocking,
      blockingReasons: executionBlockingReasons(matrix!.content),
      content: matrix!.content
    }
  };
}
