// Persistence helpers for contractor financing-election artifacts (H0-R1).
// Rows are strictly insert-only: corrections are new rows in a supersession chain.
// The active election is the chain tip — the row no other row supersedes.

import type { PoolClient } from 'pg';
import {
  financingElectionCanonicalHash,
  validateFinancingElectionContent,
  validateProviderConsistency,
  type FinancingElectionContent,
  type FinancingStructure
} from '@/lib/contracts/financing-election';

export type PersistedElection = {
  id: string;
  contractInstanceId: string;
  structure: FinancingStructure;
  canonicalPayloadHash: string;
  supersedesId: string | null;
  affirmedAt: string;
};

export async function persistFinancingElection(
  db: PoolClient,
  input: {
    organizationId: string;
    content: FinancingElectionContent;
    actorUserId: string;
    sessionTokenHash: string;
    supersedesId?: string;
  }
): Promise<PersistedElection> {
  validateFinancingElectionContent(input.content);
  validateProviderConsistency(input.content);
  const hash = financingElectionCanonicalHash(input.content);
  if (input.supersedesId) {
    // the superseded row must belong to the same contract instance — linear chain integrity
    const prior = await db.query<{ id: string }>(
      `select id from contractor_financing_election_artifacts where organization_id=$1 and id=$2 and contract_instance_id=$3`,
      [input.organizationId, input.supersedesId, input.content.contractInstanceId]
    );
    if (!prior.rows[0]) throw new Error('superseded election artifact not found in this contract instance chain');
  }
  const inserted = await db.query<{ id: string; affirmed_at: string }>(
    `insert into contractor_financing_election_artifacts(
       organization_id,contract_instance_id,contractor_id,tractor_equipment_unit_id,trailer_equipment_unit_id,
       structure,provider_legal_name,provider_address,provider_email,actor_user_id,session_token_hash,
       affirmation_text,affirmed_at,artifact_template_version,canonical_payload_hash,evidence_reference,supersedes_id)
     values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) returning id,affirmed_at::text`,
    [
      input.organizationId,
      input.content.contractInstanceId,
      input.content.contractorId,
      input.content.tractorEquipmentUnitId,
      input.content.trailerEquipmentUnitId,
      input.content.structure,
      input.content.providerLegalName,
      input.content.providerAddress,
      input.content.providerEmail,
      input.actorUserId,
      input.sessionTokenHash,
      input.content.affirmationText,
      input.content.affirmedAt,
      input.content.artifactTemplateVersion,
      hash,
      input.content.evidenceReference,
      input.supersedesId ?? null
    ]
  );
  return {
    id: inserted.rows[0]!.id,
    contractInstanceId: input.content.contractInstanceId,
    structure: input.content.structure,
    canonicalPayloadHash: hash,
    supersedesId: input.supersedesId ?? null,
    affirmedAt: inserted.rows[0]!.affirmed_at
  };
}

export async function loadActiveFinancingElection(
  db: PoolClient,
  input: { organizationId: string; contractInstanceId: string }
): Promise<(PersistedElection & { providerLegalName: string | null; providerAddress: string | null; providerEmail: string | null }) | null> {
  // chain tip: the row no other row in the same contract instance supersedes
  const row = await db.query<{ id: string; contract_instance_id: string; contractor_id: string; tractor_equipment_unit_id: string | null; trailer_equipment_unit_id: string | null; structure: FinancingStructure; canonical_payload_hash: string; supersedes_id: string | null; affirmed_at: Date; provider_legal_name: string | null; provider_address: string | null; provider_email: string | null; affirmation_text: string; artifact_template_version: string; evidence_reference: string }>(
    `select e.id,e.contract_instance_id,e.contractor_id,e.tractor_equipment_unit_id,e.trailer_equipment_unit_id,e.structure,e.canonical_payload_hash,e.supersedes_id,e.affirmed_at,e.provider_legal_name,e.provider_address,e.provider_email,e.affirmation_text,e.artifact_template_version,e.evidence_reference
       from contractor_financing_election_artifacts e
      where e.organization_id=$1 and e.contract_instance_id=$2
        and not exists (
          select 1 from contractor_financing_election_artifacts s
           where s.organization_id=e.organization_id and s.contract_instance_id=e.contract_instance_id and s.supersedes_id=e.id
        )
      order by e.created_at desc limit 1`,
    [input.organizationId, input.contractInstanceId]
  );
  if (!row.rows[0]) return null;
  const r = row.rows[0]!;
  // REL-H0-HASH-TAMPER: recompute the canonical content hash from the stored columns and
  // verify it against the stored hash before any consumer may trust this artifact.
  if (r.artifact_template_version !== 'tp-lp-040-financing-election-v1') return null;
  const recomputed = financingElectionCanonicalHash({
    artifactType: 'tp_lp_040_financing_election',
    artifactTemplateVersion: r.artifact_template_version,
    contractInstanceId: r.contract_instance_id,
    contractorId: r.contractor_id,
    tractorEquipmentUnitId: r.tractor_equipment_unit_id,
    trailerEquipmentUnitId: r.trailer_equipment_unit_id,
    structure: r.structure,
    providerLegalName: r.provider_legal_name,
    providerAddress: r.provider_address,
    providerEmail: r.provider_email,
    affirmationText: r.affirmation_text,
    affirmedAt: r.affirmed_at.toISOString(),
    evidenceReference: r.evidence_reference
  });
  if (recomputed !== r.canonical_payload_hash) throw new Error(`financing election artifact ${r.id} content hash mismatch — artifact integrity failure`);
  return {
    id: r.id,
    contractInstanceId: r.contract_instance_id,
    structure: r.structure,
    canonicalPayloadHash: r.canonical_payload_hash,
    supersedesId: r.supersedes_id,
    affirmedAt: r.affirmed_at.toISOString(),
    providerLegalName: r.provider_legal_name,
    providerAddress: r.provider_address,
    providerEmail: r.provider_email
  };
}
