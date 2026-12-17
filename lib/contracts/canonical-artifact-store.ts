import { createHash } from 'node:crypto';
import type { PoolClient } from 'pg';
import { readDocumentBytes, storeDocumentBytes } from '@/lib/storage';
import {
  canonicalArtifactBytes,
  parseCanonicalArtifactBytes,
  validateFinancingElectionArtifactContent,
  validateRelatedPartyMatrixArtifactContent,
  type ContractorFinancingElectionArtifact,
  type ContractorFinancingElectionArtifactContent,
  type RelatedPartyMatrixArtifact,
  type RelatedPartyMatrixArtifactContent
} from './canonical-artifacts';

type Db = Pick<PoolClient, 'query'>;

export const financingElectionArtifactPurpose = 'contractor equipment financing election canonical artifact';
export const relatedPartyMatrixArtifactPurpose = 'related-party matrix canonical artifact';

type ArtifactRow = {
  artifact_id: string;
  evidence_type: string;
  evidence_hash: string;
  evidence_payload_hash: string;
  subject_content_hash: string | null;
  purpose: string;
  contractor_id: string | null;
  contract_instance_id: string | null;
  equipment_unit_id: string | null;
  document_object_id: string;
  storage_key: string;
  document_sha256: string;
  immutable_generated: boolean;
  malware_scan_status: string;
};

async function artifactRow(db: Db, organizationId: string, artifactId: string) {
  const result = await db.query<ArtifactRow>(
    `select er.id artifact_id,er.evidence_type,er.evidence_hash,er.evidence_payload_hash,er.subject_content_hash,er.purpose,er.contractor_id,er.contract_instance_id,er.equipment_unit_id,
            d.id document_object_id,d.storage_key,d.sha256 document_sha256,d.immutable_generated,d.malware_scan_status
       from evidence_references er
       join document_objects d on d.id=er.document_object_id and d.organization_id=er.organization_id
      where er.organization_id=$1 and er.id=$2`,
    [organizationId, artifactId]
  );
  return result.rows[0] ?? null;
}

function validateArtifactRow(row: ArtifactRow, input: { evidenceType: string; purpose: string; contractInstanceId: string; contractorId: string; equipmentUnitId?: string }) {
  const errors: string[] = [];
  if (row.evidence_type !== input.evidenceType) errors.push(`artifact evidence type must be ${input.evidenceType}`);
  if (row.purpose !== input.purpose) errors.push('artifact evidence purpose is not the controlled canonical-artifact purpose');
  if (row.contractor_id !== input.contractorId || row.contract_instance_id !== input.contractInstanceId) errors.push('artifact contract/contractor lineage mismatch');
  if (input.equipmentUnitId && row.equipment_unit_id !== input.equipmentUnitId) errors.push('artifact equipment lineage mismatch');
  if (!row.immutable_generated) errors.push('artifact document must be immutable-generated');
  if (!['clean','not_required'].includes(row.malware_scan_status)) errors.push('artifact document scan state is not acceptable evidence');
  if (row.evidence_hash !== row.document_sha256 || row.evidence_payload_hash !== row.document_sha256 || row.subject_content_hash !== row.document_sha256) errors.push('artifact evidence hashes are not bound to the exact artifact document');
  return errors;
}

export async function loadFinancingElectionArtifact(db: Db, input: { organizationId: string; artifactId: string; contractInstanceId: string; contractorId: string; tractorEquipmentUnitId: string }): Promise<ContractorFinancingElectionArtifact> {
  const row = await artifactRow(db, input.organizationId, input.artifactId);
  if (!row) throw new Error('contractor financing election artifact not found');
  const rowErrors = validateArtifactRow(row, { evidenceType: 'contractor_consent', purpose: financingElectionArtifactPurpose, contractInstanceId: input.contractInstanceId, contractorId: input.contractorId, equipmentUnitId: input.tractorEquipmentUnitId });
  if (rowErrors.length) throw new Error(`contractor financing election artifact evidence invalid: ${rowErrors.join('; ')}`);
  const bytes = await readDocumentBytes(row.storage_key);
  const parsed = parseCanonicalArtifactBytes<ContractorFinancingElectionArtifactContent>(bytes, validateFinancingElectionArtifactContent);
  if (parsed.canonicalJsonSha256 !== row.document_sha256) throw new Error('contractor financing election artifact storage hash mismatch');
  if (parsed.errors.length) throw new Error(`contractor financing election artifact invalid: ${parsed.errors.join('; ')}`);
  if (parsed.content.contractInstanceId !== input.contractInstanceId || parsed.content.contractorId !== input.contractorId || parsed.content.tractorEquipmentUnitId !== input.tractorEquipmentUnitId) throw new Error('contractor financing election artifact content lineage mismatch');
  return { ...parsed.content, artifactId: row.artifact_id, documentObjectId: row.document_object_id, canonicalJsonSha256: parsed.canonicalJsonSha256 };
}

export async function loadRelatedPartyMatrixArtifact(db: Db, input: { organizationId: string; artifactId: string; contractInstanceId: string; contractorId: string }): Promise<RelatedPartyMatrixArtifact> {
  const row = await artifactRow(db, input.organizationId, input.artifactId);
  if (!row) throw new Error('related-party matrix artifact not found');
  const rowErrors = validateArtifactRow(row, { evidenceType: 'other', purpose: relatedPartyMatrixArtifactPurpose, contractInstanceId: input.contractInstanceId, contractorId: input.contractorId });
  if (rowErrors.length) throw new Error(`related-party matrix artifact evidence invalid: ${rowErrors.join('; ')}`);
  const bytes = await readDocumentBytes(row.storage_key);
  const parsed = parseCanonicalArtifactBytes<RelatedPartyMatrixArtifactContent>(bytes, validateRelatedPartyMatrixArtifactContent);
  if (parsed.canonicalJsonSha256 !== row.document_sha256) throw new Error('related-party matrix artifact storage hash mismatch');
  if (parsed.errors.length) throw new Error(`related-party matrix artifact invalid: ${parsed.errors.join('; ')}`);
  if (parsed.content.contractInstanceId !== input.contractInstanceId || parsed.content.contractorId !== input.contractorId) throw new Error('related-party matrix artifact content lineage mismatch');
  return { ...parsed.content, artifactId: row.artifact_id, documentObjectId: row.document_object_id, canonicalJsonSha256: parsed.canonicalJsonSha256 };
}

export async function loadActiveCanonicalTransactionArtifacts(db: Db, input: {
  organizationId: string;
  contractInstanceId: string;
  contractorId: string;
  tractorEquipmentUnitId: string;
}) {
  const electionRows = await db.query<{ id: string }>(
    `select id from evidence_references where organization_id=$1 and contract_instance_id=$2 and contractor_id=$3 and equipment_unit_id=$4 and purpose=$5 order by created_at,id`,
    [input.organizationId,input.contractInstanceId,input.contractorId,input.tractorEquipmentUnitId,financingElectionArtifactPurpose]
  );
  if (electionRows.rows.length < 1) throw new Error('exactly one active affirmative contractor financing election artifact is required for the transaction; found none');
  const matrixRows = await db.query<{ id: string }>(
    `select id from evidence_references where organization_id=$1 and contract_instance_id=$2 and contractor_id=$3 and purpose=$4 order by created_at,id`,
    [input.organizationId,input.contractInstanceId,input.contractorId,relatedPartyMatrixArtifactPurpose]
  );
  if (matrixRows.rows.length < 1) throw new Error('exactly one active immutable transaction-scoped related-party matrix artifact is required; found none');
  const elections = [];
  for (const row of electionRows.rows) elections.push(await loadFinancingElectionArtifact(db, { organizationId: input.organizationId, artifactId: row.id, contractInstanceId: input.contractInstanceId, contractorId: input.contractorId, tractorEquipmentUnitId: input.tractorEquipmentUnitId }));
  elections.sort((left, right) => left.artifactSequence - right.artifactSequence);
  if (new Set(elections.map((artifact) => artifact.artifactSequence)).size !== elections.length) throw new Error('contractor financing election artifact sequence chain has duplicate versions');
  for (const [index, artifact] of elections.entries()) {
    if (artifact.artifactSequence !== index + 1) throw new Error('contractor financing election artifact sequence chain is incomplete');
    if ((index === 0 && artifact.supersedesArtifactId !== null) || (index > 0 && artifact.supersedesArtifactId !== elections[index - 1]!.artifactId)) throw new Error('contractor financing election supersession lineage is invalid');
  }
  const matrices = [];
  for (const row of matrixRows.rows) matrices.push(await loadRelatedPartyMatrixArtifact(db, { organizationId: input.organizationId, artifactId: row.id, contractInstanceId: input.contractInstanceId, contractorId: input.contractorId }));
  matrices.sort((left, right) => left.artifactSequence - right.artifactSequence);
  if (new Set(matrices.map((artifact) => artifact.artifactSequence)).size !== matrices.length) throw new Error('related-party matrix artifact sequence chain has duplicate versions');
  for (const [index, artifact] of matrices.entries()) {
    if (artifact.artifactSequence !== index + 1) throw new Error('related-party matrix artifact sequence chain is incomplete');
    if ((index === 0 && artifact.supersedesArtifactId !== null) || (index > 0 && artifact.supersedesArtifactId !== matrices[index - 1]!.artifactId)) throw new Error('related-party matrix supersession lineage is invalid');
  }
  return { financingElection: elections.at(-1)!, relatedPartyMatrix: matrices.at(-1)!, electionVersions: elections, matrixVersions: matrices };
}

async function insertArtifactDocument(db: Db, input: {
  organizationId: string;
  contractorId: string;
  contractInstanceId: string;
  uploadedBy: string;
  filename: string;
  bytes: Buffer;
  sha256: string;
}) {
  const stored = await storeDocumentBytes(input.organizationId, input.bytes);
  if (stored.sha256 !== input.sha256) throw new Error('canonical artifact storage integrity mismatch');
  const document = await db.query<{ id: string }>(
    `insert into document_objects(organization_id,contractor_id,contract_instance_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,retention_class,immutable_generated,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose)
     values($1,$2,$3,'contract_instance',$3,$4,$5,'application/json',$6,$7,'restricted','contract_lifecycle',true,$8,'not_required',now(),'canonical-json-artifact-scan-not-required-v1',true,'contractor-visible canonical contract election/disclosure artifact') returning id`,
    [input.organizationId,input.contractorId,input.contractInstanceId,stored.storageKey,input.filename,input.bytes.length,stored.sha256,input.uploadedBy]
  );
  return { documentObjectId: document.rows[0]!.id, storageKey: stored.storageKey, sha256: stored.sha256 };
}

async function existingArtifact(db: Db, organizationId: string, evidenceType: string, requestKey: string) {
  const result = await db.query<{ id: string; evidence_hash: string }>(
    `select id,evidence_hash from evidence_references where organization_id=$1 and evidence_type=$2 and idempotency_key=$3`,
    [organizationId, evidenceType, requestKey]
  );
  return result.rows[0] ?? null;
}

export async function createFinancingElectionArtifact(db: Db, input: {
  organizationId: string;
  submittedBy: string;
  content: ContractorFinancingElectionArtifactContent;
}) {
  const errors = validateFinancingElectionArtifactContent(input.content);
  if (errors.length) throw new Error(`contractor financing election artifact invalid: ${errors.join('; ')}`);
  const bytes = canonicalArtifactBytes(input.content);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const existing = await existingArtifact(db, input.organizationId, 'contractor_consent', input.content.electionRequestKey);
  if (existing) {
    if (existing.evidence_hash !== sha256) throw new Error('contractor financing election request key conflict with different artifact content');
    return { artifactId: existing.id, canonicalJsonSha256: sha256, duplicate: true };
  }
  const document = await insertArtifactDocument(db, {
    organizationId: input.organizationId,
    contractorId: input.content.contractorId,
    contractInstanceId: input.content.contractInstanceId,
    uploadedBy: input.submittedBy,
    filename: `contractor-financing-election-${input.content.contractInstanceId}.json`,
    bytes,
    sha256
  });
  const evidence = await db.query<{ id: string }>(
    `insert into evidence_references(organization_id,evidence_type,document_object_id,evidence_hash,evidence_payload_hash,purpose,contractor_id,contract_instance_id,equipment_unit_id,source_system,revision_identifier,idempotency_key,submitted_by,subject_content_hash)
     values($1,'contractor_consent',$2,$3,$3,$4,$5,$6,$7,'internal','contractor-financing-election-v1',$8,$9,$3) returning id`,
    [input.organizationId,document.documentObjectId,sha256,financingElectionArtifactPurpose,input.content.contractorId,input.content.contractInstanceId,input.content.tractorEquipmentUnitId,input.content.electionRequestKey,input.submittedBy]
  );
  return { artifactId: evidence.rows[0]!.id, canonicalJsonSha256: sha256, duplicate: false };
}

export async function createRelatedPartyMatrixArtifact(db: Db, input: {
  organizationId: string;
  submittedBy: string;
  requestKey: string;
  content: RelatedPartyMatrixArtifactContent;
}) {
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(input.requestKey)) throw new Error('related-party matrix artifact requires a durable controlled request key');
  const errors = validateRelatedPartyMatrixArtifactContent(input.content);
  if (errors.length) throw new Error(`related-party matrix artifact invalid: ${errors.join('; ')}`);
  const bytes = canonicalArtifactBytes(input.content);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const existing = await existingArtifact(db, input.organizationId, 'other', input.requestKey);
  if (existing) {
    if (existing.evidence_hash !== sha256) throw new Error('related-party matrix request key conflict with different artifact content');
    return { artifactId: existing.id, canonicalJsonSha256: sha256, duplicate: true };
  }
  const document = await insertArtifactDocument(db, {
    organizationId: input.organizationId,
    contractorId: input.content.contractorId,
    contractInstanceId: input.content.contractInstanceId,
    uploadedBy: input.submittedBy,
    filename: `related-party-matrix-${input.content.contractInstanceId}.json`,
    bytes,
    sha256
  });
  const evidence = await db.query<{ id: string }>(
    `insert into evidence_references(organization_id,evidence_type,document_object_id,evidence_hash,evidence_payload_hash,purpose,contractor_id,contract_instance_id,source_system,revision_identifier,idempotency_key,submitted_by,subject_content_hash)
     values($1,'other',$2,$3,$3,$4,$5,$6,'internal','related-party-matrix-v1',$7,$8,$3) returning id`,
    [input.organizationId,document.documentObjectId,sha256,relatedPartyMatrixArtifactPurpose,input.content.contractorId,input.content.contractInstanceId,input.requestKey,input.submittedBy]
  );
  return { artifactId: evidence.rows[0]!.id, canonicalJsonSha256: sha256, duplicate: false };
}
