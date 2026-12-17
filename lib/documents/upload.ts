import type { PoolClient } from 'pg';
import { auditLog, objectHash } from '@/lib/audit';

const documentClassifications = new Set(['public','internal','confidential','restricted','legal_hold']);
const scanStatuses = new Set(['clean','suspicious','infected','not_required']);

export type DocumentUploadRecordInput = {
  organizationId: string;
  contractorId: string | null;
  ownerType: string;
  ownerId: string;
  storageKey: string;
  originalFilename: string;
  contentType: string;
  sizeBytes: number;
  sha256: string;
  classification: string;
  uploadedBy: string;
  malwareScanStatus: string;
  scanEvidenceReference: string;
  contractorVisible: boolean;
  contractorSharedPurpose: string | null;
  idempotencyKey: string;
};

export type DocumentUploadRecordResult =
  | { status: 'created'; documentObjectId: string }
  | { status: 'duplicate'; documentObjectId: string }
  | { status: 'conflict' };

function validKey(value: string) {
  return /^[A-Za-z0-9_-]{16,128}$/.test(value);
}

export function validateDocumentUploadRecordInput(input: DocumentUploadRecordInput) {
  if (!validKey(input.idempotencyKey)) throw new Error('document idempotency key format is invalid');
  if (!documentClassifications.has(input.classification)) throw new Error('document classification is invalid');
  if (!scanStatuses.has(input.malwareScanStatus)) throw new Error('document scan status is invalid');
  if (!/^[0-9a-f]{64}$/.test(input.sha256)) throw new Error('document SHA-256 evidence is invalid');
  if (!Number.isSafeInteger(input.sizeBytes) || input.sizeBytes <= 0) throw new Error('document size is invalid');
  if (input.contractorVisible && (!input.contractorId || !input.contractorSharedPurpose)) throw new Error('contractor-visible document sharing requires a contractor and explicit purpose');
  if ((input.contractorSharedPurpose?.length ?? 0) > 500) throw new Error('contractor shared purpose must not exceed 500 characters');
}

type ExistingDocumentUpload = {
  id: string;
  contractor_id: string | null;
  owner_type: string;
  owner_id: string | null;
  original_filename: string;
  content_type: string;
  size_bytes: string;
  sha256: string;
  classification: string;
  uploaded_by: string | null;
  malware_scan_status: string;
  scan_evidence_reference: string | null;
  contractor_visible: boolean;
  contractor_shared_purpose: string | null;
};

function sameUpload(existing: ExistingDocumentUpload, input: DocumentUploadRecordInput) {
  return existing.contractor_id === input.contractorId
    && existing.owner_type === input.ownerType
    && existing.owner_id === input.ownerId
    && existing.original_filename === input.originalFilename
    && existing.content_type === input.contentType
    && Number(existing.size_bytes) === input.sizeBytes
    && existing.sha256 === input.sha256
    && existing.classification === input.classification
    && existing.uploaded_by === input.uploadedBy
    && existing.malware_scan_status === input.malwareScanStatus
    && existing.scan_evidence_reference === input.scanEvidenceReference
    && existing.contractor_visible === input.contractorVisible
    && existing.contractor_shared_purpose === input.contractorSharedPurpose;
}

export type DocumentUploadRetryCheck =
  | { status: 'none' }
  | { status: 'duplicate'; documentObjectId: string }
  | { status: 'conflict'; documentObjectId: string };

async function findExistingDocumentUpload(db: PoolClient, organizationId: string, idempotencyKey: string) {
  const existingResult = await db.query<ExistingDocumentUpload>(
    `select id,contractor_id,owner_type,owner_id,original_filename,content_type,size_bytes::text,sha256,classification,uploaded_by,malware_scan_status,scan_evidence_reference,contractor_visible,contractor_shared_purpose
       from document_objects
      where organization_id=$1 and idempotency_key=$2`,
    [organizationId,idempotencyKey]
  );
  return existingResult.rows[0];
}

export async function checkDocumentUploadRetry(db: PoolClient, input: DocumentUploadRecordInput): Promise<DocumentUploadRetryCheck> {
  const existing = await findExistingDocumentUpload(db, input.organizationId, input.idempotencyKey);
  if (!existing) return { status: 'none' };
  const exact = sameUpload(existing, input);
  await auditLog({
    organizationId: input.organizationId,
    contractorId: input.contractorId,
    actorUserId: input.uploadedBy,
    actorType: 'management',
    action: exact ? 'document.upload_duplicate_retry' : 'document.upload_idempotency_conflict',
    entityType: 'document_object',
    entityId: existing.id,
    afterHash: objectHash({ idempotencyKey: input.idempotencyKey, exact })
  }, db);
  return exact ? { status: 'duplicate', documentObjectId: existing.id } : { status: 'conflict', documentObjectId: existing.id };
}

export async function recordDocumentUpload(db: PoolClient, input: DocumentUploadRecordInput): Promise<DocumentUploadRecordResult> {
  validateDocumentUploadRecordInput(input);
  const inserted = await db.query<{ id: string }>(
    `insert into document_objects(
       organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,
       malware_scan_status,malware_scan_completed_at,quarantined_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose,idempotency_key
     ) values(
       $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,now(),case when $12 in ('suspicious','infected') then now() else null end,$13,$14,$15,$16
     )
     on conflict (organization_id,idempotency_key) where idempotency_key is not null do nothing
     returning id`,
    [input.organizationId,input.contractorId,input.ownerType,input.ownerId,input.storageKey,input.originalFilename,input.contentType,input.sizeBytes,input.sha256,input.classification,input.uploadedBy,input.malwareScanStatus,input.scanEvidenceReference,input.contractorVisible,input.contractorSharedPurpose,input.idempotencyKey]
  );
  if (inserted.rows[0]) return { status: 'created', documentObjectId: inserted.rows[0].id };

  const retry = await checkDocumentUploadRetry(db, input);
  if (retry.status === 'none') return { status: 'conflict' };
  return retry.status === 'duplicate' ? { status: 'duplicate', documentObjectId: retry.documentObjectId } : { status: 'conflict' };
}

export async function processDocumentUpload(db: PoolClient, input: DocumentUploadRecordInput & { scanDetail: string }): Promise<DocumentUploadRecordResult> {
  const upload = await recordDocumentUpload(db, input);
  if (upload.status !== 'created') return upload;
  await db.query(
    `insert into document_scan_events(organization_id,document_object_id,scanner_adapter,scan_status,evidence_reference,detail,sha256)
     values($1,$2,'local_heuristic_development_scanner',$3,$4,$5,$6)`,
    [input.organizationId,upload.documentObjectId,input.malwareScanStatus,input.scanEvidenceReference,input.scanDetail,input.sha256]
  );
  await auditLog({
    organizationId: input.organizationId,
    contractorId: input.contractorId,
    actorUserId: input.uploadedBy,
    actorType: 'management',
    action: input.malwareScanStatus === 'clean' ? 'document.uploaded' : 'document.uploaded_quarantined',
    entityType: 'document_object',
    entityId: upload.documentObjectId,
    afterHash: input.sha256,
    afterReference: { malwareScanStatus: input.malwareScanStatus, scanEvidenceReference: input.scanEvidenceReference }
  }, db);
  return upload;
}
